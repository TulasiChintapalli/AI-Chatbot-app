import React from "react";

/** Animated "AI is typing" indicator shown while waiting for a response. */
function TypingIndicator() {
  return (
    <div className="message-row message-row-ai">
      <div className="message-bubble bubble-ai typing-bubble">
        <span className="dot"></span>
        <span className="dot"></span>
        <span className="dot"></span>
      </div>
    </div>
  );
}

export default TypingIndicator;
