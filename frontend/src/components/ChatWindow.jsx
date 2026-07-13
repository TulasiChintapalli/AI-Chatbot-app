import React, { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble.jsx";
import TypingIndicator from "./TypingIndicator.jsx";
import InputBox from "./InputBox.jsx";

/** Main chat panel: message list (auto-scrolling) + input box. */
function ChatWindow({ messages, isLoading, onSendMessage, darkMode, onOpenSidebar, title }) {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <main className="chat-window">
      <header className="chat-header">
        <button className="hamburger-btn" onClick={onOpenSidebar} aria-label="Open sidebar">
          ☰
        </button>
        <h1>{title || "New Conversation"}</h1>
      </header>

      <div className="messages-container">
        {messages.length === 0 && !isLoading && (
          <div className="empty-chat">
            <h2>👋 Start a conversation</h2>
            <p>Ask me anything — I'll remember our chat as we go.</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <MessageBubble
            key={idx}
            role={msg.role}
            content={msg.content}
            timestamp={msg.timestamp}
            darkMode={darkMode}
          />
        ))}

        {isLoading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      <InputBox onSend={onSendMessage} disabled={isLoading} />
    </main>
  );
}

export default ChatWindow;
