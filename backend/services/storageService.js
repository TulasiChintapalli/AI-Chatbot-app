const fs = require("fs/promises");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "data", "conversations.json");

/**
 * Ensures the database file exists. Creates it with an empty array if missing.
 */
async function ensureDbFile() {
  try {
    await fs.access(DB_PATH);
  } catch (err) {
    await fs.writeFile(DB_PATH, "[]", "utf-8");
  }
}

/**
 * Reads all conversations from the JSON file.
 * @returns {Promise<Array>} array of conversation objects
 */
async function readConversations() {
  await ensureDbFile();
  const raw = await fs.readFile(DB_PATH, "utf-8");

  try {
    return JSON.parse(raw || "[]");
  } catch (err) {
    // If the file is corrupted, back it up and reset it instead of crashing.
    console.error("conversations.json is corrupted, resetting file:", err.message);
    await fs.writeFile(DB_PATH + ".backup", raw, "utf-8");
    await fs.writeFile(DB_PATH, "[]", "utf-8");
    return [];
  }
}

/**
 * Writes the full conversations array back to the JSON file.
 * @param {Array} conversations
 */
async function writeConversations(conversations) {
  await fs.writeFile(DB_PATH, JSON.stringify(conversations, null, 2), "utf-8");
}

/**
 * Finds a single conversation by ID.
 * @param {string} id
 * @returns {Promise<Object|null>}
 */
async function findConversationById(id) {
  const conversations = await readConversations();
  return conversations.find((c) => c.id === id) || null;
}

/**
 * Saves (inserts or updates) a conversation.
 * @param {Object} conversation
 */
async function saveConversation(conversation) {
  const conversations = await readConversations();
  const index = conversations.findIndex((c) => c.id === conversation.id);

  if (index >= 0) {
    conversations[index] = conversation;
  } else {
    conversations.unshift(conversation);
  }

  await writeConversations(conversations);
  return conversation;
}

/**
 * Deletes a conversation by ID.
 * @param {string} id
 * @returns {Promise<boolean>} true if deleted, false if not found
 */
async function deleteConversation(id) {
  const conversations = await readConversations();
  const filtered = conversations.filter((c) => c.id !== id);

  if (filtered.length === conversations.length) {
    return false;
  }

  await writeConversations(filtered);
  return true;
}

module.exports = {
  readConversations,
  writeConversations,
  findConversationById,
  saveConversation,
  deleteConversation,
};
