// ─── EmotiShield Chat Analyzer Tab ────────────────────────────────────────────
// ChatTab.jsx

import { useRef, useEffect, useState } from "react";
import { SeverityBadge, BORDER } from "../components/ui.jsx";

export default function ChatTab({ messages, input, setInput, onSend, onVoiceAnalyze }) {
  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false);
  // transcription used internally, lint ignore
  const [_transcription, setTranscription] = useState("");

  // Initialize SpeechRecognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setTranscription(transcript);
        if (onVoiceAnalyze) {
          onVoiceAnalyze(transcript);
        }
        setIsRecording(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
        setTranscription('Error: ' + event.error);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, [onVoiceAnalyze]);

  // Auto-scroll when messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="chat-container" style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
      <div className="chat-messages responsive-padding" style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px" }}>
        {messages.length === 0 && (
        <div style={{ textAlign: "center", marginTop: "80px", color: "rgba(255,255,255,0.18)" }}>
            <div className="responsive-text-title" style={{ fontSize: "52px" }}>💬</div>
            <div style={{ marginTop: "12px", fontSize: "16px" }}>Type a message to start detection</div>
            <div style={{ marginTop: "6px", fontSize: "13px", color: "rgba(255,255,255,0.12)" }}>
              Try: "you are so stupid" or "I will hurt you"
            </div>
          </div>
        )}

        {messages.map(msg => (
          <div key={msg.id}>
            {/* User bubble */}
            {msg.type === "user" && (
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <div className="user-bubble" style={{
                  maxWidth: "70%", background: "linear-gradient(135deg,#7c3aed,#4f46e5)",
                  borderRadius: "18px 18px 4px 18px", padding: "12px 16px",
                  fontSize: "14px", wordBreak: "break-word", lineHeight: 1.5,
                }}>
                  {msg.content}
                </div>
              </div>
            )}

            {/* Analysis bubble */}
            {msg.type === "analysis" && (
              <div className="analysis-bubble" style={{ maxWidth: "74%" }}>
                {msg.content.is_toxic ? (
                  <div style={{
                    background: msg.content.color + "18",
                    border: `1px solid ${msg.content.color}45`,
                    borderRadius: "4px 18px 18px 18px", padding: "13px 16px",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                      <SeverityBadge severity={msg.content.severity} />
                      <span style={{ fontSize: 13, color: "rgba(255,255,255,0.85)" }}>{msg.content.message}</span>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {msg.content.details.map((d, i) => (
                        <span key={i} style={{ background: "rgba(255,255,255,0.08)", borderRadius: 6, padding: "4px 10px", fontSize: 12 }}>{d}</span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.22)", borderRadius: "4px 18px 18px 18px", padding: "12px 16px", fontSize: 14, color: "#86efac" }}>
                    ✅ Content appears safe.
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input bar */}
      <div className="chat-input-bar responsive-padding" style={{ borderTop: `1px solid ${BORDER}`, display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && onSend()}
          placeholder="Type a message to analyze…"
          className="chat-input responsive-text-body"
          style={{ flex: 1, background: "rgba(255,255,255,0.06)", border: `1px solid ${BORDER}`, borderRadius: 12, color: "#fff", outline: "none", minWidth: "180px" }}
        />
        
        {/* Voice Record Button */}
        <button
          onClick={() => {
            if (!recognitionRef.current) {
              alert('Voice recognition not supported in this browser');
              return;
            }
            if (isRecording) {
              recognitionRef.current.stop();
            } else {
              setTranscription("");
              recognitionRef.current.start();
              setIsRecording(true);
            }
          }}
          disabled={isRecording}
          className="voice-btn"
          style={{ 
            background: isRecording ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.2)", 
            border: `1px solid ${isRecording ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.3)"}`, 
            borderRadius: 12, 
            padding: "12px", 
            color: "#fff", 
            fontWeight: 700, 
            cursor: "pointer", 
            fontSize: 16, 
            minWidth: 48, 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            opacity: 1
          }}
          title={isRecording ? "Stop recording" : "🎤 Voice Analyze"}
        >
          {isRecording ? "⏹️" : "🎤"}
        </button>
        
        <button
          onClick={onSend}
          disabled={!input.trim()}
          className="analyze-btn"
          style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5)", border: "none", borderRadius: 12, padding: "12px 22px", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 14, opacity: input.trim() ? 1 : 0.45 }}
        >
          Analyze →
        </button>
        
        {isRecording && (
          <div style={{ 
            background: "rgba(255,193,7,0.2)", 
            borderRadius: 20, 
            padding: "6px 12px", 
            fontSize: 13, 
            fontWeight: 600,
            animation: "pulse 1.5s infinite"
          }}>
            🎙️ Listening...
          </div>
        )}
      </div>


      {/* Responsive styles */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @media (max-width: 768px) {
          .chat-messages {
            padding: 16px 12px !important;
            gap: 10px !important;
          }
          .user-bubble, .analysis-bubble {
            max-width: 80% !important;
          }
          .chat-input-bar {
            padding: 12px 12px !important;
            gap: 8px !important;
            flex-direction: column;
          }
          .chat-input {
            padding: 10px 14px !important;
            min-width: 140px !important;
          }
          .voice-btn, .analyze-btn {
            padding: 10px 16px !important;
            font-size: 13px !important;
            min-width: auto !important;
            width: auto;
          }
        }
        @media (max-width: 480px) {
          .chat-messages {
            padding: 12px 10px !important;
          }
          .user-bubble, .analysis-bubble {
            max-width: 85% !important;
            padding: 10px 14px !important;
            font-size: 13px !important;
          }
          .chat-input-bar {
            padding: 10px !important;
            gap: 6px !important;
          }
          .chat-input {
            padding: 10px 12px !important;
            font-size: 13px !important;
          }
          .voice-btn, .analyze-btn {
            padding: 10px 14px !important;
            font-size: 12px !important;
          }
        }
      `}</style>
    </div>
  );
}
