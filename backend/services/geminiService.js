const { GoogleGenerativeAI } = require("@google/generative-ai");

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.warn(
    "WARNING: GEMINI_API_KEY is not set. Set it in backend/.env before sending chat requests."
  );
}

const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

/**
 * Converts our internal message format into Gemini's expected "contents" format.
 * Gemini uses roles "user" and "model" (not "assistant").
 * @param {Array<{role: string, content: string}>} messages
 * @returns {Array}
 */
function toGeminiHistory(messages) {
  return messages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));
}

/**
 * Sends the full conversation history to Gemini and returns the AI's reply.
 * @param {Array<{role: string, content: string}>} messageHistory - full history including the latest user message
 * @returns {Promise<string>} AI response text
 */
async function getGeminiResponse(messageHistory) {
  if (!genAI) {
    throw new Error(
      "Gemini API key is missing. Please set GEMINI_API_KEY in the backend .env file."
    );
  }

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  // The last message is the new user message; everything before it is history.
  const history = toGeminiHistory(messageHistory.slice(0, -1));
  const latestMessage = messageHistory[messageHistory.length - 1];

  try {
    const chat = model.startChat({ history });
    const result = await chat.sendMessage(latestMessage.content);
    const response = result.response;
    return response.text();
  } catch (err) {
    console.error("Gemini API error:", err.message);
    throw new Error("Failed to get a response from the Gemini API. Please try again.");
  }
}

module.exports = { getGeminiResponse };
