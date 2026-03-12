// ─── EmotiShield Shared UI ─────────────────────────────────────────────────────
// ui.js — Design tokens and tiny reusable components

export const FONT   = "'Outfit', sans-serif";
export const DARK   = "#1a0a2e";
export const CARD   = "rgba(255,255,255,0.04)";
export const BORDER = "rgba(255,255,255,0.08)";
export const AUTH_BG = "linear-gradient(135deg,#1a0a2e,#2d1b4e,#1a0a2e)";

// ── SeverityBadge ─────────────────────────────────────────────────────────────
export function SeverityBadge({ severity }) {
  const bg =
    severity === "CRITICAL" ? "#991b1b" :
    severity === "HIGH"     ? "#ef4444" :
    severity === "MEDIUM"   ? "#f97316" :
    severity === "LOW"      ? "#eab308" : "#22c55e";
  const textColor = severity === "LOW" ? "#1a1a1a" : "#fff";
  return (
    <span style={{
      padding: "3px 10px", borderRadius: 20, fontSize: 11,
      fontWeight: 700, background: bg, color: textColor, flexShrink: 0,
    }}>
      {severity}
    </span>
  );
}

// ── TextInput ─────────────────────────────────────────────────────────────────
export function TextInput({ value, onChange, placeholder, type = "text", onKeyDown }) {
  return (
    <input
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      type={type}
      onKeyDown={onKeyDown}
      style={{
        width: "100%", padding: "13px 16px",
        background: "rgba(255,255,255,0.07)",
        border: "1px solid rgba(255,255,255,0.13)",
        borderRadius: 11, color: "#fff", fontSize: 14,
        outline: "none", boxSizing: "border-box",
      }}
    />
  );
}

// ── Checkbox ──────────────────────────────────────────────────────────────────
export function Checkbox({ checked, onChange, label }) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", userSelect: "none" }}>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: 18, height: 18, borderRadius: 5,
          border: `2px solid ${checked ? "#7c3aed" : "rgba(255,255,255,0.25)"}`,
          background: checked ? "#7c3aed" : "transparent",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0, transition: "all 0.2s",
        }}
      >
        {checked && <span style={{ color: "#fff", fontSize: 11, fontWeight: 900, lineHeight: 1 }}>✓</span>}
      </div>
      <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{label}</span>
    </label>
  );
}

// ── PrimaryButton ─────────────────────────────────────────────────────────────
export function PrimaryButton({ onClick, disabled, children, style = {} }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: "100%", padding: 14,
        background: disabled ? "rgba(124,58,237,0.4)" : "linear-gradient(135deg,#7c3aed,#4f46e5)",
        border: "none", borderRadius: 12, color: "#fff",
        fontSize: 15, fontWeight: 700, cursor: disabled ? "default" : "pointer",
        ...style,
      }}
    >
      {children}
    </button>
  );
}

// ── GhostButton ──────────────────────────────────────────────────────────────
export function GhostButton({ onClick, children, style = {} }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%", padding: 12,
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 12, color: "rgba(255,255,255,0.55)",
        fontSize: 14, cursor: "pointer", fontWeight: 500,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

// ── ErrorBox ──────────────────────────────────────────────────────────────────
export function ErrorBox({ message }) {
  if (!message) return null;
  return (
    <div style={{
      background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)",
      borderRadius: 10, padding: "10px 14px", color: "#fca5a5",
      fontSize: 13, marginBottom: 14,
    }}>
      ⚠️ {message}
    </div>
  );
}

// ── SuccessBox ────────────────────────────────────────────────────────────────
export function SuccessBox({ message }) {
  if (!message) return null;
  return (
    <div style={{
      background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.25)",
      borderRadius: 10, padding: "10px 14px", color: "#86efac",
      fontSize: 13, marginTop: 12,
    }}>
      ✅ {message}
    </div>
  );
}

// ── AuthCard ──────────────────────────────────────────────────────────────────
export function AuthCard({ children }) {
  return (
    <div style={{
      minHeight: "100vh", background: AUTH_BG,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: FONT, padding: "20px 16px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700;900&display=swap" rel="stylesheet" />
      <div className="auth-card" style={{
        width: 420,
        maxWidth: "100%",
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(20px)",
        borderRadius: 24, padding: "48px 40px",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 32px 80px rgba(0,0,0,0.5)",
      }}>
        {children}
      </div>
      {/* Responsive styles for auth card */}
      <style>{`
        @media (max-width: 768px) {
          .auth-card {
            padding: 32px 24px !important;
            borderRadius: 20px !important;
          }
        }
        @media (max-width: 480px) {
          .auth-card {
            padding: 24px 16px !important;
            borderRadius: 16px !important;
            box-shadow: 0 16px 40px rgba(0,0,0,0.5) !important;
          }
        }
      `}</style>
    </div>
  );
}

// ── AuthLogo ──────────────────────────────────────────────────────────────────
export function AuthLogo({ title, subtitle }) {
  return (
    <div className="auth-logo" style={{ textAlign: "center", marginBottom: 32 }}>
      <div className="logo-icon" style={{
        width: 68, height: 68, background: "linear-gradient(135deg,#a78bfa,#7c3aed)",
        borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center",
        margin: "0 auto 14px", fontSize: 30, boxShadow: "0 8px 32px rgba(124,58,237,0.4)",
      }}>🛡️</div>
      <h1 className="logo-title" style={{ color: "#fff", fontSize: 28, fontWeight: 900, letterSpacing: -0.5, margin: 0 }}>{title}</h1>
      <p className="logo-subtitle" style={{ color: "rgba(255,255,255,0.8)", fontSize: 13, marginTop: 6 }}>{subtitle}</p>
      {/* Responsive styles */}
      <style>{`
        @media (max-width: 480px) {
          .logo-icon {
            width: 56px !important;
            height: 56px !important;
            fontSize: 24px !important;
            borderRadius: 16px !important;
          }
          .logo-title {
            fontSize: 24px !important;
          }
          .logo-subtitle {
            fontSize: 12px !important;
          }
        }
      `}</style>
    </div>
  );
}

// ── AlertPopup ────────────────────────────────────────────────────────────────
export function AlertPopup({ isOpen, severity, message, details, onClose }) {
  if (!isOpen) return null;

  const bgColor = 
    severity === "CRITICAL" ? "rgba(220,38,38,0.95)" :
    severity === "HIGH"     ? "rgba(239,68,68,0.95)" :
    severity === "MEDIUM"   ? "rgba(249,115,22,0.95)" :
    "rgba(234,179,8,0.95)";

  const borderColor = 
    severity === "CRITICAL" ? "#ef4444" :
    severity === "HIGH"     ? "#f87171" :
    severity === "MEDIUM"   ? "#fb923c" : "#facc15";

  return (
    <div 
      className="alert-popup-overlay"
      onClick={onClose}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: 20,
        animation: "fadeIn 0.2s ease-out",
      }}
    >
      <div 
        className="alert-popup-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: bgColor,
          borderRadius: 20,
          padding: 28,
          maxWidth: 420,
          width: "100%",
          border: `2px solid ${borderColor}`,
          boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 40px ${borderColor}40`,
          animation: "slideUp 0.3s ease-out",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{
            width: 48, height: 48,
            background: "rgba(255,255,255,0.2)",
            borderRadius: 14,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 26,
          }}>
            {severity === "CRITICAL" ? "🆘" : severity === "HIGH" ? "🚨" : severity === "MEDIUM" ? "⚠️" : "⚡"}
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20, color: "#fff" }}>⚠️ Harmful Content Detected</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 }}>Severity: {severity}</div>
          </div>
        </div>

        {/* Message */}
        <div style={{ 
          background: "rgba(0,0,0,0.2)", 
          borderRadius: 12, 
          padding: 14, 
          marginBottom: 16,
          fontSize: 14,
          color: "#fff",
          lineHeight: 1.5,
        }}>
          {message}
        </div>

        {/* Details */}
        {details && details.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", marginBottom: 8, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>
              Detection Details
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {details.map((detail, i) => (
                <span key={i} style={{ 
                  background: "rgba(255,255,255,0.15)", 
                  borderRadius: 8, 
                  padding: "6px 12px", 
                  fontSize: 12,
                  color: "#fff",
                }}>
                  {detail}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action button */}
        <button
          onClick={onClose}
          style={{
            width: "100%",
            padding: 14,
            background: "rgba(255,255,255,0.2)",
            border: "1px solid rgba(255,255,255,0.3)",
            borderRadius: 12,
            color: "#fff",
            fontSize: 15,
            fontWeight: 700,
            cursor: "pointer",
            transition: "all 0.2s",
          }}
          onMouseOver={(e) => e.target.style.background = "rgba(255,255,255,0.3)"}
          onMouseOut={(e) => e.target.style.background = "rgba(255,255,255,0.2)"}
        >
          I Understand
        </button>
      </div>

      {/* Animation styles */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
