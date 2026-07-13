import React, { useEffect, useState, useCallback } from "react";
import Sidebar from "../components/Sidebar.jsx";
import ChatWindow from "../components/ChatWindow.jsx";
import {
  sendMessage,
  fetchConversations,
  fetchConversation,
  deleteConversation,
} from "../services/api.js";

/** Top-level page: owns conversation state and wires Sidebar + ChatWindow together. */
function ChatPage() {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [activeTitle, setActiveTitle] = useState("New Conversation");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("darkMode") === "true");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Apply dark mode class to the document body.
  useEffect(() => {
    document.body.classList.toggle("dark", darkMode);
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  const loadConversations = useCallback(async () => {
    try {
      const data = await fetchConversations();
      setConversations(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load conversations. Is the backend running?");
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const handleSelectConversation = async (id) => {
    try {
      setError(null);
      const conv = await fetchConversation(id);
      setActiveId(conv.id);
      setMessages(conv.messages);
      setActiveTitle(conv.title);
      setSidebarOpen(false);
    } catch (err) {
      console.error(err);
      setError("Failed to load that conversation.");
    }
  };

  const handleNewConversation = () => {
    setActiveId(null);
    setMessages([]);
    setActiveTitle("New Conversation");
    setError(null);
    setSidebarOpen(false);
  };

  const handleDeleteConversation = async (id) => {
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (id === activeId) {
        handleNewConversation();
      }
    } catch (err) {
      console.error(err);
      setError("Failed to delete conversation.");
    }
  };

  const handleSendMessage = async (text) => {
    setError(null);

    // Optimistically show the user's message immediately.
    const userMessage = { role: "user", content: text, timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const data = await sendMessage(text, activeId);

      setActiveId(data.conversationId);
      setActiveTitle(data.title);
      setMessages((prev) => [...prev, data.message]);

      // Refresh sidebar list so titles / ordering stay in sync.
      loadConversations();
    } catch (err) {
      console.error(err);
      const errMsg =
        err.response?.data?.error || "Something went wrong talking to the AI. Please try again.";
      setError(errMsg);
      // Remove the optimistic user message on failure? Keep it, but show error banner instead.
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`app-container ${darkMode ? "dark" : ""}`}>
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelectConversation={handleSelectConversation}
        onNewConversation={handleNewConversation}
        onDeleteConversation={handleDeleteConversation}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        isOpen={sidebarOpen}
        onCloseSidebar={() => setSidebarOpen(false)}
      />

      <div className="main-panel">
        {error && <div className="error-banner">{error}</div>}
        <ChatWindow
          messages={messages}
          isLoading={isLoading}
          onSendMessage={handleSendMessage}
          darkMode={darkMode}
          onOpenSidebar={() => setSidebarOpen(true)}
          title={activeTitle}
        />
      </div>
    </div>
  );
}

export default ChatPage;
