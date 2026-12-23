// ─── EmotiShield Sign Up Page ──────────────────────────────────────────────────
// SignUpPage.jsx

import { useState } from "react";
import {
  AuthCard, AuthLogo, TextInput, Checkbox,
  PrimaryButton, GhostButton, ErrorBox,
} from "../components/ui.jsx";
import { usernameExists, addUser, saveSession } from "../utils/auth.js";

export default function SignUpPage({ onBack, onSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [error,    setError]    = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [done,     setDone]     = useState(false);

  const handleSignUp = () => {
    setError("");
    if (!username.trim())           { setError("Username is required."); return; }
    if (username.trim().length < 3) { setError("Username must be at least 3 characters."); return; }
    if (!password)                  { setError("Password is required."); return; }
    if (password.length < 6)        { setError("Password must be at least 6 characters."); return; }
    if (password !== confirm)       { setError("Passwords do not match."); return; }
    if (usernameExists(username))   { setError("That username is already taken."); return; }

    const newUser = addUser(username.trim(), password, "user");
    saveSession(newUser.username, newUser.role);
    setDone(true);
    setTimeout(() => onSuccess(newUser), 1400);
  };

  return (
    <AuthCard>
      <AuthLogo title="Create Account" subtitle="Join EmotiShield — it's free" />

      {done ? (
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <div style={{ fontSize: 52, marginBottom: 14 }}>✅</div>
          <div style={{ color: "#86efac", fontWeight: 700, fontSize: 16 }}>Account created! Signing you in…</div>
        </div>
      ) : (
        <>
          {[
            { label: "Username",         val: username, set: setUsername, ph: "Choose a username (min 3 chars)", type: "text" },
            { label: "Password",         val: password, set: setPassword, ph: "Min. 6 characters",              type: showPw ? "text" : "password" },
            { label: "Confirm Password", val: confirm,  set: setConfirm,  ph: "Repeat your password",           type: showPw ? "text" : "password" },
          ].map(f => (
            <div key={f.label} style={{ marginBottom: 14 }}>
              <label style={{ color: "rgba(255,255,255,0.45)", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase" }}>{f.label}</label>
              <div style={{ marginTop: 7 }}>
            <TextInput
                  autoComplete={f.type === "text" ? "off" : "new-password"}
                  value={f.val}
                  onChange={e => { f.set(e.target.value); setError(""); }}
                  placeholder={f.ph}
                  type={f.type}
                  onKeyDown={e => e.key === "Enter" && handleSignUp()}
                />
              </div>
            </div>
          ))}

          <div style={{ marginBottom: 18 }}>
            <Checkbox checked={showPw} onChange={setShowPw} label="Show passwords" />
          </div>

          <ErrorBox message={error} />

          <PrimaryButton onClick={handleSignUp} style={{ marginBottom: 12 }}>
            Create Account →
          </PrimaryButton>

          <GhostButton onClick={onBack}>
            ← Back to Login
          </GhostButton>
        </>
      )}
    </AuthCard>
  );
}
