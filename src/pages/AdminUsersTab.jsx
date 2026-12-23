// ─── EmotiShield Admin: User Management Tab ───────────────────────────────────
// AdminUsersTab.jsx

import { useState } from "react";
import { loadUsers, saveUsers } from "../utils/auth.js";
import { CARD, BORDER, SuccessBox, ErrorBox, SeverityBadge } from "../components/ui.jsx";

export default function AdminUsersTab({ currentUser }) {
  const [users,       setUsers]       = useState(loadUsers());
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole,     setNewRole]     = useState("user");
  const [error,       setError]       = useState("");
  const [success,     setSuccess]     = useState("");

  const addUser = () => {
    setError(""); setSuccess("");
    if (!newUsername.trim())          { setError("Username is required."); return; }
    if (newUsername.trim().length < 3){ setError("Username must be at least 3 characters."); return; }
    if (!newPassword)                 { setError("Password is required."); return; }
    if (newPassword.length < 6)       { setError("Password must be at least 6 characters."); return; }
    if (users.find(u => u.username.toLowerCase() === newUsername.toLowerCase())) {
      setError("Username already exists."); return;
    }
    const newUser = { username: newUsername.trim(), password: newPassword, role: newRole, createdAt: new Date().toISOString().split("T")[0], riskScore: 0 };
    const updated = [...users, newUser];
    saveUsers(updated); setUsers(updated);
    setNewUsername(""); setNewPassword(""); setNewRole("user");
    setSuccess(`User "${newUser.username}" has been added.`);
    setTimeout(() => setSuccess(""), 3000);
  };

  const deleteUser = (username) => {
    if (username === currentUser) return;
    const updated = users.filter(u => u.username !== username);
    saveUsers(updated); setUsers(updated);
  };

  const toggleRole = (username) => {
    if (username === currentUser) return;
    const updated = users.map(u =>
      u.username === username ? { ...u, role: u.role === "admin" ? "user" : "admin" } : u
    );
    saveUsers(updated); setUsers(updated);
  };

  const getRiskSeverity = (score) => {
    if (score > 25) return 'CRITICAL';
    if (score > 15) return 'HIGH';
    if (score > 8) return 'MEDIUM';
    return 'LOW';
  };

  const inputStyle = {
    width: "100%", padding: "11px 14px",
    background: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 10, color: "#fff", fontSize: 14,
    outline: "none", boxSizing: "border-box",
  };

  return (
    <div className="admin-content" style={{ flex: 1, overflowY: "auto", padding: 32 }}>
      <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 6 }}>👥 User Management</h2>
      <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginBottom: 28 }}>
        Add, remove, or change roles for platform users. Only admins can access this page.
      </p>

      {/* Add user form */}
      <div className="add-user-form" style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 24, marginBottom: 28 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16, color: "#c4b5fd" }}>➕ Add New User</div>
        <div className="form-fields" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div className="field-username" style={{ flex: "1 1 150px" }}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.8 }}>Username</div>
            <input autoComplete="off" value={newUsername} onChange={e => { setNewUsername(e.target.value); setError(""); }} placeholder="New username" style={inputStyle} />
          </div>
          <div className="field-password" style={{ flex: "1 1 150px" }}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.8 }}>Password</div>
            <input autoComplete="new-password" value={newPassword} onChange={e => { setNewPassword(e.target.value); setError(""); }} placeholder="Min. 6 characters" type="password" style={inputStyle} />
          </div>
          <div className="field-role" style={{ flex: "0 0 110px" }}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.8 }}>Role</div>
            <select value={newRole} onChange={e => setNewRole(e.target.value)}
              style={{ ...inputStyle, background: "#1a1a2e" }}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button onClick={addUser} className="add-btn" style={{ padding: "11px 22px", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", border: "none", borderRadius: 10, color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer", flexShrink: 0 }}>
            Add User
          </button>
        </div>
        <ErrorBox message={error} />
        <SuccessBox message={success} />
      </div>

      {/* Users list */}
      <div className="users-list-container" style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 16, overflow: "hidden" }}>
        <div style={{ padding: "14px 20px", borderBottom: `1px solid ${BORDER}`, fontWeight: 700, fontSize: 13, color: "rgba(255,255,255,0.45)", textTransform: "uppercase", letterSpacing: 0.5 }}>
          {users.length} Registered User{users.length !== 1 ? "s" : ""}
        </div>

        {users.map((user, i) => (
          <div key={user.username} className="user-row" style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "14px 20px",
            borderBottom: i < users.length - 1 ? `1px solid ${BORDER}` : "none",
            background: user.username === currentUser ? "rgba(124,58,237,0.07)" : "transparent",
            flexWrap: "wrap",
          }}>
            {/* Avatar */}
            <div style={{
              width: 40, height: 40, borderRadius: 12, flexShrink: 0,
              background: user.role === "admin" ? "linear-gradient(135deg,#7c3aed,#4f46e5)" : "rgba(255,255,255,0.07)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
            }}>
              {user.role === "admin" ? "👑" : "👤"}
            </div>

            {/* Info */}
            <div className="user-info" style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {user.username}
                {user.username === currentUser && (
                  <span style={{ fontSize: 10, background: "rgba(124,58,237,0.3)", color: "#c4b5fd", padding: "2px 7px", borderRadius: 10, fontWeight: 600 }}>YOU</span>
                )}
              </div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>Joined {user.createdAt}</div>
            </div>

            {/* Role badge */}
            <span className="role-badge" style={{
              padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, flexShrink: 0,
              background: user.role === "admin" ? "rgba(124,58,237,0.25)" : "rgba(255,255,255,0.06)",
              color: user.role === "admin" ? "#c4b5fd" : "rgba(255,255,255,0.45)",
            }}>
              {user.role}
            </span>

            {/* Risk Score */}
            <SeverityBadge severity={getRiskSeverity(user.riskScore)} />

            {/* Actions */}
            {user.username !== currentUser && (
              <div className="user-actions" style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                <button onClick={() => toggleRole(user.username)}
                  className="action-btn toggle-btn"
                  style={{ padding: "6px 12px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "rgba(255,255,255,0.6)", fontSize: 12, cursor: "pointer", whiteSpace: "nowrap" }}>
                  {user.role === "admin" ? "→ User" : "→ Admin"}
                </button>
                <button onClick={() => deleteUser(user.username)}
                  className="action-btn delete-btn"
                  style={{ padding: "6px 12px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, color: "#fca5a5", fontSize: 12, cursor: "pointer" }}>
                  Remove
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Responsive styles */}
      <style>{`
        @media (max-width: 768px) {
          .admin-content {
            padding: 20px 16px !important;
          }
          .add-user-form {
            padding: 16px !important;
          }
          .form-fields {
            flex-direction: column !important;
            gap: 12px !important;
          }
          .field-username, .field-password, .field-role {
            flex: 1 1 100% !important;
            width: 100% !important;
          }
          .add-btn {
            width: 100% !important;
            padding: 12px !important;
          }
          .user-row {
            padding: 12px !important;
            gap: 10px !important;
          }
          .user-info {
            order: 2;
            width: calc(100% - 60px) !important;
          }
          .role-badge {
            order: 3;
          }
          .user-actions {
            order: 4;
            width: 100% !important;
            margin-top: 8px !important;
          }
          .action-btn {
            flex: 1 !important;
            text-align: center !important;
          }
        }
        @media (max-width: 480px) {
          .admin-content {
            padding: 16px 12px !important;
          }
          .users-list-container {
            borderRadius: 12px !important;
          }
        }
      `}</style>
    </div>
  );
}
