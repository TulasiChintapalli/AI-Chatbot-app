const { v4: uuidv4 } = require("uuid");

/**
 * Generates a unique conversation ID.
 * @returns {string} UUID string
 */
function generateId() {
  return uuidv4();
}

/**
 * Generates a short, human-readable conversation title
 * based on the first user message.
 * @param {string} firstMessage
 * @returns {string} title
 */
function generateTitleFromMessage(firstMessage) {
  if (!firstMessage || typeof firstMessage !== "string") {
    return "New Conversation";
  }

  const cleaned = firstMessage.trim().replace(/\s+/g, " ");
  const maxLength = 40;

  if (cleaned.length <= maxLength) {
    return cleaned;
  }

  return cleaned.substring(0, maxLength).trim() + "...";
}

module.exports = { generateId, generateTitleFromMessage };
