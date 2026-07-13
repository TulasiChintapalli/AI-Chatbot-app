const storageService = require("../services/storageService");
const geminiService = require("../services/geminiService");
const { generateId, generateTitleFromMessage } = require("../utils/idGenerator");

/**
 * POST /api/chat
 * Accepts a user message (and optional conversationId), sends the full
 * conversation history to Gemini, saves both messages, and returns the reply.
 */
async function handleChat(req, res) {
  try {
    const { message, conversationId } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "A non-empty 'message' field is required." });
    }

    const now = new Date().toISOString();
    let conversation;

    if (conversationId) {
      conversation = await storageService.findConversationById(conversationId);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found." });
      }
    } else {
      // No conversation ID provided: create a brand new conversation.
      conversation = {
        id: generateId(),
        title: generateTitleFromMessage(message),
        createdAt: now,
        updatedAt: now,
        messages: [],
      };
    }

    // Append the user's message.
    const userMessage = { role: "user", content: message.trim(), timestamp: now };
    conversation.messages.push(userMessage);

    // If this is the first message in an existing-but-empty conversation, set a title too.
    if (conversation.messages.length === 1) {
      conversation.title = generateTitleFromMessage(message);
    }

    // Send full history to Gemini for context-aware responses.
    const aiText = await geminiService.getGeminiResponse(conversation.messages);

    const aiMessage = { role: "assistant", content: aiText, timestamp: new Date().toISOString() };
    conversation.messages.push(aiMessage);
    conversation.updatedAt = new Date().toISOString();

    await storageService.saveConversation(conversation);

    return res.status(200).json({
      conversationId: conversation.id,
      title: conversation.title,
      message: aiMessage,
    });
  } catch (err) {
    console.error("Error in handleChat:", err.message);
    return res.status(500).json({ error: err.message || "Internal server error." });
  }
}

/**
 * GET /api/conversations
 * Returns a lightweight list of all conversations (no full message bodies)
 * sorted by most recently updated.
 */
async function getAllConversations(req, res) {
  try {
    const conversations = await storageService.readConversations();

    const summaries = conversations
      .map((c) => ({
        id: c.id,
        title: c.title,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
        messageCount: c.messages.length,
      }))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    return res.status(200).json(summaries);
  } catch (err) {
    console.error("Error in getAllConversations:", err.message);
    return res.status(500).json({ error: "Failed to load conversations." });
  }
}

/**
 * GET /api/conversations/:id
 * Returns the full conversation, including all messages.
 */
async function getConversationById(req, res) {
  try {
    const { id } = req.params;
    const conversation = await storageService.findConversationById(id);

    if (!conversation) {
      return res.status(404).json({ error: "Conversation not found." });
    }

    return res.status(200).json(conversation);
  } catch (err) {
    console.error("Error in getConversationById:", err.message);
    return res.status(500).json({ error: "Failed to load conversation." });
  }
}

/**
 * DELETE /api/conversations/:id
 * Deletes a conversation by ID.
 */
async function deleteConversationById(req, res) {
  try {
    const { id } = req.params;
    const deleted = await storageService.deleteConversation(id);

    if (!deleted) {
      return res.status(404).json({ error: "Conversation not found." });
    }

    return res.status(200).json({ success: true, id });
  } catch (err) {
    console.error("Error in deleteConversationById:", err.message);
    return res.status(500).json({ error: "Failed to delete conversation." });
  }
}

/**
 * POST /api/new-chat
 * Creates and persists a brand-new empty conversation, returning its ID.
 * Useful for immediately showing a new conversation in the sidebar.
 */
async function createNewChat(req, res) {
  try {
    const now = new Date().toISOString();
    const conversation = {
      id: generateId(),
      title: "New Conversation",
      createdAt: now,
      updatedAt: now,
      messages: [],
    };

    await storageService.saveConversation(conversation);
    return res.status(201).json(conversation);
  } catch (err) {
    console.error("Error in createNewChat:", err.message);
    return res.status(500).json({ error: "Failed to create new conversation." });
  }
}

module.exports = {
  handleChat,
  getAllConversations,
  getConversationById,
  deleteConversationById,
  createNewChat,
};
