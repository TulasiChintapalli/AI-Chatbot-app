import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

/**
 * Sends a chat message to the backend.
 * @param {string} message
 * @param {string|null} conversationId
 */
export async function sendMessage(message, conversationId) {
  const { data } = await api.post("/chat", { message, conversationId });
  return data;
}

/** Fetches the list of all conversation summaries. */
export async function fetchConversations() {
  const { data } = await api.get("/conversations");
  return data;
}

/** Fetches a single conversation with full messages. */
export async function fetchConversation(id) {
  const { data } = await api.get(`/conversations/${id}`);
  return data;
}

/** Deletes a conversation by ID. */
export async function deleteConversation(id) {
  const { data } = await api.delete(`/conversations/${id}`);
  return data;
}

/** Creates a new empty conversation. */
export async function createNewChat() {
  const { data } = await api.post("/new-chat");
  return data;
}

export default api;
