// ─── EmotiShield Login Page ────────────────────────────────────────────────────
// LoginPage.jsx

import { useState } from "react";
import {
  AuthCard, AuthLogo, TextInput, Checkbox,
  PrimaryButton, GhostButton, ErrorBox,
} from "../components/ui.jsx";
import {
  findUser, saveSession,
  setRememberedUser, clearRememberedUser,
} from "../utils/auth.js";

export default function LoginPage({ onLogin, onSignUp }) {
  const [username,    setUsername]    = useState("");
  const [password,    setPassword]    = useState("");
  const [error,       setError]       = useState("");
  const [loading,     setLoading]     = useState(false);
  const [showPw,      setShowPw]      = useState(false);
  const [rememberMe,  setRememberMe]  = useState(false);


  const handleLogin = () => {
    if (!username.trim() || !password) { setError("Please enter your username and password."); return; }
    setLoading(true);
    setTimeout(() => {
      const user = findUser(username.trim(), password);
      if (user) {
        if (rememberMe) setRememberedUser(username.trim());
        else            clearRememberedUser(); // Note: clearRememberedUser requires import if used
        saveSession(user.username, user.role);
        onLogin(user);
      } else {
        setError("Invalid username or password.");
        setLoading(false);
      }
    }, 600);
  };

  return (
    <AuthCard>
      <AuthLogo title="EmotiShield" subtitle="Cyberbullying Detection Platform" />

      <div style={{ marginBottom: 16 }}>
        <label style={{ color: "rgba(255,255,255,0.45)", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase" }}>Username</label>
        <div style={{ marginTop: 8 }}>
          <TextInput
            autoComplete="off"
            value={username}
            onChange={e => { setUsername(e.target.value); setError(""); }}
            placeholder="Enter your username"
            onKeyDown={e => e.key === "Enter" && handleLogin()}
          />
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <label style={{ color: "rgba(255,255,255,0.45)", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase" }}>Password</label>
        <div style={{ position: "relative", marginTop: 8 }}>
          <TextInput
            autoComplete="new-password"
            value={password}
            onChange={e => { setPassword(e.target.value); setError(""); }}
            placeholder="Enter your password"
            type={showPw ? "text" : "password"}
            onKeyDown={e => e.key === "Enter" && handleLogin()}
          />
          <button
            onClick={() => setShowPw(s => !s)}
            style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 16 }}
          >
            {showPw ? "🙈" : "👁️"}
          </button>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Checkbox checked={rememberMe} onChange={setRememberMe} label="Remember me" />
      </div>

      <ErrorBox message={error} />

      <PrimaryButton onClick={handleLogin} disabled={loading || !username || !password} style={{ marginBottom: 12 }}>
        {loading ? "Signing in…" : "Sign In →"}
      </PrimaryButton>

      <GhostButton onClick={onSignUp}>
        Don't have an account? <span style={{ color: "#a78bfa", fontWeight: 700 }}>Sign Up</span>
      </GhostButton>
    </AuthCard>
  );
}
