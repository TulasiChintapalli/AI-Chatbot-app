const express = require("express");
const router = express.Router();
const {
  handleChat,
  getAllConversations,
  getConversationById,
  deleteConversationById,
  createNewChat,
} = require("../controllers/chatController");

// POST /api/chat -> send a message and get an AI reply
router.post("/chat", handleChat);

// GET /api/conversations -> list all conversations (summaries)
router.get("/conversations", getAllConversations);

// GET /api/conversations/:id -> get a single full conversation
router.get("/conversations/:id", getConversationById);

// DELETE /api/conversations/:id -> delete a conversation
router.delete("/conversations/:id", deleteConversationById);

// POST /api/new-chat -> create an empty new conversation
router.post("/new-chat", createNewChat);

module.exports = router;
