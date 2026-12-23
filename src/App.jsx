// ─── EmotiShield Main App Component ───────────────────────────────────────────
// App.jsx — Main application with auth, tabs, and state management

import { useState, useRef } from "react";
import { loadUsers, saveUsers, clearSession, clearRememberedUser } from "./utils/auth.js";
import { analyzeText } from "./utils/detector.js";
import { playAlertSound, playCriticalAlertSound } from "./utils/sound.js";

// Pages
import LoginPage from "./pages/LoginPage.jsx";
import SignUpPage from "./pages/SignUpPage.jsx";
import DashboardTab from "./pages/DashboardTab.jsx";
import ChatTab from "./pages/ChatTab.jsx";
import ImageTab from "./pages/ImageTab.jsx";
import AdminUsersTab from "./pages/AdminUsersTab.jsx";
import GuideTab from "./pages/GuideTab.jsx";

// Shared UI
import { FONT, DARK, CARD, BORDER, AlertPopup } from "./components/ui.jsx";

export default function App() {
  // ── Auth state ─────────────────────────────────────────────────────────────
  const [user, setUser] = useState(null);
  const [view, setView] = useState("login"); // "login" | "signup"

  // ── App state ─────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState("dashboard");
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [incidents, setIncidents] = useState([]);
  const [riskScore, setRiskScore] = useState(0);

  // Message ID counter using useRef (for pure ID generation)
  const messageIdRef = useRef(0);

  // Helper to generate unique IDs
  const generateId = () => {
    messageIdRef.current += 1;
    return messageIdRef.current;
  };

  // Mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Image state
  const [imgPreview, setImgPreview] = useState(null);
  const [imgResult, setImgResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  // Alert popup state
  const [alertData, setAlertData] = useState({
    show: false,
    severity: "SAFE",
    message: "",
    details: [],
  });

  // ── Computed ──────────────────────────────────────────────────────────────
  const isAdmin = user?.role === "admin";

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleLogin = (userData) => setUser(userData);
  const handleLogout = () => {
    clearSession();
    clearRememberedUser();
    setUser(null);
    setMessages([]);
    setIncidents([]);
    setRiskScore(0);
    setImgPreview(null);
    setImgResult(null);
    setActiveTab("dashboard");
  };

  const handleSignUpSuccess = (userData) => setUser(userData);

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    const text = chatInput.trim();
    setChatInput("");

    // Add user message
    const userMsg = { id: generateId(), type: "user", content: text };
    setMessages(prev => [...prev, userMsg]);

    // Analyze
    const result = analyzeText(text);

    // Add analysis
      const analysisMsg = {
      id: generateId(),
      type: "analysis",
      content: result,
    };
    setMessages(prev => [...prev, analysisMsg]);

    // Track incidents and trigger alert
    if (result.is_toxic) {
      const incident = {
        severity: result.severity,
        text: text.slice(0, 60) + (text.length > 60 ? "..." : ""),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setIncidents(prev => [incident, ...prev].slice(0, 50));
      
      // Update user risk score if HIGH or CRITICAL
      const users = loadUsers();
      const currentUser = users.find(u => u.username === user?.username);
      if (currentUser) {
        if (result.severity === 'HIGH') currentUser.riskScore = Math.min((currentUser.riskScore || 0) + 3, 50);
        if (result.severity === 'CRITICAL') currentUser.riskScore = Math.min((currentUser.riskScore || 0) + 5, 50);
        saveUsers(users);
      }
      
      // Trigger alert popup and sound
      triggerAlert(result.severity, result.message, result.details);
    }

    // Update risk score
    setRiskScore(prev => Math.min(prev + result.score, 50));
  };

  const handleVoiceAnalyze = (text) => {
    if (!text.trim()) return;

    // Add user voice message with icon
    const userMsg = { 
      id: generateId(), 
      type: "user", 
      content: `🎤 ${text}`, 
      isVoice: true 
    };
    setMessages(prev => [...prev, userMsg]);

    // Analyze transcribed text
    const result = analyzeText(text);

    // Add analysis
      const analysisMsg = {
      id: generateId(),
      type: "analysis",
      content: result,
    };
    setMessages(prev => [...prev, analysisMsg]);

    // Track incidents and trigger alert (same as text)
    if (result.is_toxic) {
      const incident = {
        severity: result.severity,
        text: `[Voice] ${text.slice(0, 57)}` + (text.length > 60 ? "..." : ""),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setIncidents(prev => [incident, ...prev].slice(0, 50));
      
      // Update user risk score if HIGH or CRITICAL
      const users = loadUsers();
      const currentUser = users.find(u => u.username === user?.username);
      if (currentUser) {
        if (result.severity === 'HIGH') currentUser.riskScore = Math.min((currentUser.riskScore || 0) + 3, 50);
        if (result.severity === 'CRITICAL') currentUser.riskScore = Math.min((currentUser.riskScore || 0) + 5, 50);
        saveUsers(users);
      }
      
      triggerAlert(result.severity, result.message, result.details);
    }

    // Update risk score
    setRiskScore(prev => Math.min(prev + result.score, 50));
  };

  const handleImageIncident = (result) => {
    const incident = {
      severity: result.severity,
      text: "[Image] " + (result.summary?.slice(0, 50) || "Image analysis"),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setIncidents(prev => [incident, ...prev].slice(0, 50));
    if (result.severity === "CRITICAL") setRiskScore(prev => Math.min(prev + 5, 50));
    else if (result.severity === "HIGH") setRiskScore(prev => Math.min(prev + 3, 50));
    else if (result.severity === "MEDIUM") setRiskScore(prev => Math.min(prev + 2, 50));
    else if (result.severity === "LOW") setRiskScore(prev => Math.min(prev + 1, 50));
    
    // Trigger alert popup and sound for harmful images
    // Update user risk score if HIGH or CRITICAL
    const users = loadUsers();
    const currentUser = users.find(u => u.username === user?.username);
    if (currentUser) {
      if (result.severity === 'HIGH') currentUser.riskScore = Math.min((currentUser.riskScore || 0) + 3, 50);
      if (result.severity === 'CRITICAL') currentUser.riskScore = Math.min((currentUser.riskScore || 0) + 5, 50);
      saveUsers(users);
    }
    
    // Trigger alert popup and sound for harmful images
    if (result.is_harmful) {
      const imageMessage = result.summary || "Harmful content detected in image";
      const imageDetails = result.categories?.map(c => `⚠️ ${c}`) || [];
      triggerAlert(result.severity, imageMessage, imageDetails);
    }
  };

  const handleClearData = () => {
    setMessages([]);
    setIncidents([]);
    setRiskScore(0);
    setImgPreview(null);
    setImgResult(null);
  };

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  // Function to trigger alert popup and sound
  const triggerAlert = (severity, message, details) => {
    // Play appropriate sound based on severity
    if (severity === "CRITICAL" || severity === "HIGH") {
      playCriticalAlertSound();
    } else {
      playAlertSound();
    }
    
    // Show alert popup
    setAlertData({
      show: true,
      severity,
      message,
      details,
    });
  };

  // Close alert popup
  const closeAlert = () => {
    setAlertData(prev => ({ ...prev, show: false }));
  };

  // ── Render: Auth pages ────────────────────────────────────────────────────
  if (!user) {
    return view === "signup" ? (
      <SignUpPage
        key="signup-form"
        onBack={() => setView("login")}
        onSuccess={handleSignUpSuccess}
      />
    ) : (
      <LoginPage
        key="login-form"
        onLogin={handleLogin}
        onSignUp={() => setView("signup")}
      />
    );
  }

  // ── Render: Main app ─────────────────────────────────────────────────────
  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "chat", label: "Chat Analyzer", icon: "💬" },
    { id: "image", label: "Image Scanner", icon: "🖼️" },
    { id: "guide", label: "Safety Guide", icon: "📚" },
    ...(isAdmin ? [{ id: "admin", label: "Users", icon: "👥" }] : []),
  ];

  return (
    <div style={{ 
      display: "flex", 
      height: "100vh", 
      background: DARK, 
      fontFamily: FONT, 
      color: "#fff",
      flexDirection: "column",
    }}>
      {/* Mobile Header */}
      <div className="mobile-header" style={{
        display: "none",
        background: "rgba(20,20,35,0.95)",
        borderBottom: `1px solid rgba(124,58,237,0.2)`,
        padding: "12px 16px",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, background: "linear-gradient(135deg,#a78bfa,#7c3aed)",
            borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
          }}>🛡️</div>
          <div style={{ fontWeight: 800, fontSize: 15, color: "#fff" }}>EmotiShield</div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            background: "rgba(255,255,255,0.1)",
            border: "none",
            borderRadius: 8,
            padding: "8px 12px",
            color: "#fff",
            fontSize: 18,
            cursor: "pointer",
          }}
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Main Container */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden", flexDirection: "row" }}>
        {/* Sidebar - Desktop */}
        <div className="desktop-sidebar" style={{
          width: 240, 
          background: "rgba(45, 27, 78, 0.85)", 
          borderRight: `1px solid rgba(124,58,237,0.3)`,
          display: "flex", 
          flexDirection: "column", 
          padding: "20px 0",
        }}>
          {/* Logo */}
          <div style={{ padding: "0 20px 30px", borderBottom: `1px solid ${BORDER}`, marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 40, height: 40, background: "linear-gradient(135deg,#a78bfa,#7c3aed)",
                borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
              }}>🛡️</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16, color: "#fff" }}>EmotiShield</div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>Cyberbullying Shield</div>
              </div>
            </div>
          </div>

          {/* User info */}
          <div style={{ padding: "0 20px 20px", marginBottom: 10 }}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>Signed in as</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: isAdmin ? "linear-gradient(135deg,#7c3aed,#4f46e5)" : "rgba(255,255,255,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
              }}>{isAdmin ? "👑" : "👤"}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: "#fff" }}>{user.username}</div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>{user.role}</div>
              </div>
            </div>
          </div>

          {/* Nav tabs */}
          <nav style={{ flex: 1 }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                style={{
                  width: "100%", padding: "12px 20px",
                  background: activeTab === tab.id ? "rgba(124,58,237,0.2)" : "transparent",
                  border: "none", borderLeft: activeTab === tab.id ? "3px solid #a78bfa" : "3px solid transparent",
                  color: activeTab === tab.id ? "#fff" : "rgba(255,255,255,0.7)",
                  fontSize: 14, fontWeight: 500, cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 10, textAlign: "left",
                  transition: "all 0.15s",
                }}
              >
                <span style={{ fontSize: 16 }}>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Logout */}
          <div style={{ padding: "0 20px" }}>
            <button
              onClick={handleLogout}
              style={{
                width: "100%", padding: "12px",
                background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)",
                borderRadius: 10, color: "#fca5a5", fontSize: 14, fontWeight: 600, cursor: "pointer",
              }}
            >
              🚪 Sign Out
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
          <div className="mobile-menu" style={{
            position: "fixed",
            top: 60,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(20,20,35,0.98)",
            zIndex: 100,
            display: "none",
            flexDirection: "column",
            padding: "20px 0",
            overflowY: "auto",
          }}>
            {/* Mobile User info */}
            <div style={{ padding: "0 20px 20px", borderBottom: `1px solid rgba(124,58,237,0.2)`, marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: isAdmin ? "linear-gradient(135deg,#7c3aed,#4f46e5)" : "rgba(255,255,255,0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
                }}>{isAdmin ? "👑" : "👤"}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 16, color: "#fff" }}>{user.username}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>{user.role}</div>
                </div>
              </div>
            </div>

            {/* Mobile Nav tabs */}
            <nav style={{ flex: 1 }}>
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  style={{
                    width: "100%", padding: "16px 20px",
                    background: activeTab === tab.id ? "rgba(124,58,237,0.2)" : "transparent",
                    border: "none",
                    borderLeft: activeTab === tab.id ? "3px solid #a78bfa" : "3px solid transparent",
                    color: activeTab === tab.id ? "#fff" : "rgba(255,255,255,0.8)",
                    fontSize: 16, fontWeight: 500, cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 14, textAlign: "left",
                    transition: "all 0.15s",
                  }}
                >
                  <span style={{ fontSize: 20 }}>{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>

            {/* Mobile Logout */}
            <div style={{ padding: "20px" }}>
              <button
                onClick={handleLogout}
                style={{
                  width: "100%", padding: "14px",
                  background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)",
                  borderRadius: 12, color: "#fca5a5", fontSize: 15, fontWeight: 600, cursor: "pointer",
                }}
              >
                🚪 Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Main content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {activeTab === "dashboard" && (
            <DashboardTab
              riskScore={riskScore}
              incidents={incidents}
              messages={messages}
              onClear={handleClearData}
            />
          )}
          {activeTab === "chat" && (
            <ChatTab
              messages={messages}
              input={chatInput}
              setInput={setChatInput}
              onSend={handleSendMessage}
              onVoiceAnalyze={handleVoiceAnalyze}
            />
          )}
          {activeTab === "image" && (
            <ImageTab
              imgPreview={imgPreview}
              imgResult={imgResult}
              analyzing={analyzing}
              setImgPreview={setImgPreview}
              setImgResult={setImgResult}
              setAnalyzing={setAnalyzing}
              onIncident={handleImageIncident}
            />
          )}
          {activeTab === "guide" && <GuideTab />}
          {activeTab === "admin" && isAdmin && (
            <AdminUsersTab currentUser={user.username} />
          )}
        </div>
      </div>

      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 768px) {
          .mobile-header {
            display: flex !important;
          }
          .desktop-sidebar {
            display: none !important;
          }
          .mobile-menu {
            display: flex !important;
          }
        }
      `}</style>

      {/* Alert Popup */}
      <AlertPopup
        isOpen={alertData.show}
        severity={alertData.severity}
        message={alertData.message}
        details={alertData.details}
        onClose={closeAlert}
      />
    </div>
  );
}

