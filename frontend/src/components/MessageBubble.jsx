import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark, oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function BotIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="9" width="18" height="12" rx="2" />
      <circle cx="8.5" cy="15" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="15" r="1.2" fill="currentColor" stroke="none" />
      <path d="M12 9V5" />
      <circle cx="12" cy="3.5" r="1.2" fill="currentColor" stroke="none" />
      <path d="M3 13H1" />
      <path d="M23 13h-2" />
    </svg>
  );
}
/**
 * Renders a single chat message bubble. User messages align right,
 * AI messages align left. Supports Markdown + code syntax highlighting
 * and a "copy response" button for AI messages.
 */
function MessageBubble({ role, content, timestamp, darkMode }) {
  const [copied, setCopied] = useState(false);
  const isUser = role === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  const formattedTime = timestamp
    ? new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "";

  return (
    <div className={`message-row ${isUser ? "message-row-user" : "message-row-ai"}`}>
      <div className="message-avatar">
        {isUser ? <UserIcon /> : <BotIcon />}
      </div>
      <div className={`message-bubble ${isUser ? "bubble-user" : "bubble-ai"}`}>
        <div className="message-content">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              // Note: react-markdown v9 no longer passes an `inline` prop to the
              // code renderer, so we detect fenced code blocks via the language
              // className instead (set by remark/rehype when a ```lang fence is used).
              code(props) {
                const { className, children, node, ...rest } = props;
                const match = /language-(\w+)/.exec(className || "");
                return match ? (
                  <SyntaxHighlighter
                    style={darkMode ? oneDark : oneLight}
                    language={match[1]}
                    PreTag="div"
                    {...rest}
                  >
                    {String(children).replace(/\n$/, "")}
                  </SyntaxHighlighter>
                ) : (
                  <code className="inline-code" {...rest}>
                    {children}
                  </code>
                );
              },
            }}
          >
            {content}
          </ReactMarkdown>
        </div>

        <div className="message-footer">
          {formattedTime && <span className="message-time">{formattedTime}</span>}
          {!isUser && (
            <button className="copy-btn" onClick={handleCopy} title="Copy response">
              {copied ? "✅ Copied" : "📋 Copy"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default MessageBubble;
