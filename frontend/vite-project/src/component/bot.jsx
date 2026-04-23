import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { FaUserCircle } from 'react-icons/fa'

// Inject keyframe animations into the document
const styleSheet = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes fadeSlideUp {
    from { opacity: 0; transform: translateY(16px) scale(0.97); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes fadeSlideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes dot-bounce {
    0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
    40%           { transform: translateY(-6px); opacity: 1; }
  }
  @keyframes pulse-ring {
    0%   { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.35); }
    70%  { box-shadow: 0 0 0 10px rgba(74, 222, 128, 0); }
    100% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0); }
  }
  @keyframes grid-drift {
    0%   { background-position: 0 0; }
    100% { background-position: 40px 40px; }
  }
  @keyframes glow-breathe {
    0%, 100% { opacity: 0.12; }
    50%       { opacity: 0.22; }
  }
  @keyframes logo-flicker {
    0%, 100% { text-shadow: 0 0 8px rgba(74,222,128,0.6); }
    50%       { text-shadow: 0 0 18px rgba(74,222,128,1), 0 0 32px rgba(74,222,128,0.4); }
  }
  @keyframes send-pop {
    0%   { transform: scale(1); }
    50%  { transform: scale(0.88); }
    100% { transform: scale(1); }
  }

  .chat-root {
    font-family: 'DM Mono', monospace;
    background: #080808;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    color: #e5e5e5;
    position: relative;
    overflow: hidden;
  }

  /* Animated grid background */
  .chat-root::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(rgba(74,222,128,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(74,222,128,0.04) 1px, transparent 1px);
    background-size: 40px 40px;
    animation: grid-drift 8s linear infinite;
    pointer-events: none;
    z-index: 0;
  }

  /* Radial ambient glow */
  .chat-root::after {
    content: '';
    position: fixed;
    top: -20%;
    left: 50%;
    transform: translateX(-50%);
    width: 700px;
    height: 500px;
    background: radial-gradient(ellipse, rgba(74,222,128,0.08) 0%, transparent 70%);
    animation: glow-breathe 4s ease-in-out infinite;
    pointer-events: none;
    z-index: 0;
  }

  /* ── Header ── */
  .chat-header {
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 20;
    border-bottom: 1px solid rgba(74,222,128,0.12);
    background: rgba(8,8,8,0.85);
    backdrop-filter: blur(14px);
    animation: fadeSlideDown 0.5s ease both;
  }
  .chat-header-inner {
    max-width: 860px;
    margin: 0 auto;
    padding: 14px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .chat-logo {
    font-family: 'Syne', sans-serif;
    font-size: 1.1rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: #4ade80;
    animation: logo-flicker 3s ease-in-out infinite;
    text-transform: uppercase;
  }
  .chat-avatar {
    color: #4ade80;
    opacity: 0.8;
    transition: opacity 0.2s, transform 0.2s;
    cursor: pointer;
  }
  .chat-avatar:hover { opacity: 1; transform: scale(1.1); }

  /* ── Messages area ── */
  .chat-main {
    flex: 1;
    overflow-y: auto;
    padding: 88px 16px 100px;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    z-index: 1;
    scrollbar-width: thin;
    scrollbar-color: rgba(74,222,128,0.2) transparent;
  }
  .chat-main::-webkit-scrollbar { width: 4px; }
  .chat-main::-webkit-scrollbar-track { background: transparent; }
  .chat-main::-webkit-scrollbar-thumb { background: rgba(74,222,128,0.2); border-radius: 4px; }

  .chat-messages {
    width: 100%;
    max-width: 780px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* ── Welcome ── */
  .chat-welcome {
    text-align: center;
    color: rgba(255,255,255,0.3);
    font-size: 1rem;
    font-family: 'Syne', sans-serif;
    font-weight: 600;
    letter-spacing: 0.04em;
    animation: fadeSlideUp 0.8s ease both;
    margin-top: 30vh;
  }
  .chat-welcome span { color: #4ade80; }

  /* ── Message bubbles ── */
  .msg-bubble {
    padding: 10px 16px;
    border-radius: 16px;
    max-width: 72%;
    font-size: 0.88rem;
    line-height: 1.6;
    animation: fadeSlideUp 0.35s cubic-bezier(0.22, 1, 0.36, 1) both;
    position: relative;
  }
  .msg-user {
    align-self: flex-end;
    background: linear-gradient(135deg, #16a34a, #15803d);
    color: #fff;
    border-bottom-right-radius: 4px;
    box-shadow: 0 4px 20px rgba(74,222,128,0.2);
  }
  .msg-bot {
    align-self: flex-start;
    background: rgba(255,255,255,0.05);
    color: #d1fae5;
    border: 1px solid rgba(74,222,128,0.15);
    border-bottom-left-radius: 4px;
    backdrop-filter: blur(8px);
  }

  /* ── Typing dots ── */
  .typing-bubble {
    align-self: flex-start;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(74,222,128,0.15);
    border-radius: 16px;
    border-bottom-left-radius: 4px;
    padding: 12px 18px;
    display: flex;
    gap: 5px;
    align-items: center;
    animation: fadeSlideUp 0.3s ease both;
  }
  .typing-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: #4ade80;
    animation: dot-bounce 1.2s ease-in-out infinite;
  }
  .typing-dot:nth-child(2) { animation-delay: 0.2s; }
  .typing-dot:nth-child(3) { animation-delay: 0.4s; }

  /* ── Footer / Input ── */
  .chat-footer {
    position: fixed;
    bottom: 0; left: 0; right: 0;
    z-index: 20;
    border-top: 1px solid rgba(74,222,128,0.1);
    background: rgba(8,8,8,0.88);
    backdrop-filter: blur(14px);
    padding: 12px 16px;
    animation: fadeSlideDown 0.5s 0.1s ease both;
    opacity: 0;
    animation-fill-mode: forwards;
  }
  .input-wrap {
    max-width: 780px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(74,222,128,0.18);
    border-radius: 999px;
    padding: 6px 6px 6px 18px;
    transition: border-color 0.25s, box-shadow 0.25s;
  }
  .input-wrap:focus-within {
    border-color: rgba(74,222,128,0.5);
    box-shadow: 0 0 0 3px rgba(74,222,128,0.08), 0 0 20px rgba(74,222,128,0.06);
  }
  .chat-input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    color: #e5e5e5;
    font-family: 'DM Mono', monospace;
    font-size: 0.875rem;
    caret-color: #4ade80;
  }
  .chat-input::placeholder { color: rgba(255,255,255,0.2); }

  .send-btn {
    background: linear-gradient(135deg, #16a34a, #15803d);
    border: none;
    outline: none;
    cursor: pointer;
    color: #fff;
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 0.8rem;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    padding: 8px 20px;
    border-radius: 999px;
    transition: background 0.2s, opacity 0.2s;
    animation: pulse-ring 2.5s ease-in-out infinite;
  }
  .send-btn:hover { background: linear-gradient(135deg, #22c55e, #16a34a); }
  .send-btn:active { animation: send-pop 0.18s ease both; }
  .send-btn:disabled { opacity: 0.4; cursor: not-allowed; animation: none; }
`

function Bot() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  // Inject styles once
  useEffect(() => {
    const el = document.createElement('style')
    el.textContent = styleSheet
    document.head.appendChild(el)
    return () => document.head.removeChild(el)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleSendMessage = async () => {
    if (!input.trim() || loading) return
    setLoading(true)
    try {
      const res = await axios.post("http://localhost:4002/bot/v1/message", { text: input })
      if (res.status === 200) {
        setMessages(prev => [
          ...prev,
          { text: res.data.userMessage, sender: 'user' },
          { text: res.data.botMessage,  sender: 'bot'  }
        ])
      }
    } catch (error) {
      console.log("Error sending message:", error)
    }
    setInput("")
    setLoading(false)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSendMessage()
  }

  return (
    <div className="chat-root">
      {/* Header */}
      <header className="chat-header">
        <div className="chat-header-inner">
          <span className="chat-logo">BotSpoof</span>
          <FaUserCircle size={28} className="chat-avatar" />
        </div>
      </header>

      {/* Messages */}
      <main className="chat-main">
        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="chat-welcome">
              👾 Hi, I'm <span>BotSpoof</span>.<br />
              <span style={{ fontWeight: 400, fontSize: '0.85rem', opacity: 0.6 }}>
                Ask me anything.
              </span>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`msg-bubble ${msg.sender === 'user' ? 'msg-user' : 'msg-bot'}`}
                  style={{ animationDelay: `${(idx % 2) * 0.06}s` }}
                >
                  {msg.text}
                </div>
              ))}

              {loading && (
                <div className="typing-bubble">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="chat-footer">
        <div className="input-wrap">
          <input
            className="chat-input"
            type="text"
            placeholder="Ask BotSpoof..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
          />
          <button
            className="send-btn"
            onClick={handleSendMessage}
            disabled={loading || !input.trim()}
          >
            Send
          </button>
        </div>
      </footer>
    </div>
  )
}

export default Bot