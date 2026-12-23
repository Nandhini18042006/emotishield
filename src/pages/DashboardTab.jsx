// ─── EmotiShield Dashboard Tab ────────────────────────────────────────────────
// DashboardTab.jsx

import { SeverityBadge, CARD, BORDER } from "../components/ui.jsx";

export default function DashboardTab({ riskScore, incidents, messages, onClear }) {
  const riskPct   = Math.min(riskScore * 2, 100);
  const riskColor =
    riskScore > 25 ? "#dc2626" :
    riskScore > 15 ? "#ef4444" :
    riskScore > 8  ? "#f97316" :
    riskScore > 3  ? "#eab308" : "#22c55e";

  const safeCount = messages.filter(m => m.type === "analysis" && !m.content.is_toxic).length;

  const stats = [
    { label: "Risk Score",       value: riskScore,                                          icon: "⚡", color: riskColor      },
    { label: "Total Incidents",  value: incidents.length,                                   icon: "🚨", color: "#ef4444"      },
    { label: "Messages Scanned", value: messages.filter(m => m.type === "user").length,     icon: "💬", color: "#7c3aed"      },
    { label: "Critical Alerts",  value: incidents.filter(i => i.severity === "CRITICAL").length, icon: "🔴", color: "#dc2626" },
    { label: "High Alerts",      value: incidents.filter(i => i.severity === "HIGH").length,     icon: "🟠", color: "#f97316" },
    { label: "Safe Messages",    value: safeCount,                                          icon: "✅", color: "#22c55e"      },
  ];

  return (
    <div className="dashboard-content responsive-padding" style={{ flex: 1, overflowY: "auto" }}>
      <h2 className="responsive-text-title" style={{ fontWeight: 800, marginBottom: "6px" }}>📊 Safety Dashboard</h2>
      <p className="responsive-text-body" style={{ color: "rgba(255,255,255,0.4)", marginBottom: "28px" }}>
        Live overview of detected incidents and platform risk levels.
      </p>

      {/* Stat cards */}
      <div className="stats-grid responsive-grid" style={{ gap: "14px", marginBottom: "28px" }}>
        {stats.map(stat => (
          <div key={stat.label} style={{ background: CARD, borderRadius: 14, padding: "18px", border: `1px solid ${BORDER}` }}>
            <div style={{ fontSize: "22px", marginBottom: "8px" }}>{stat.icon}</div>
            <div className="responsive-text-title" style={{ fontWeight: 900, color: stat.color }}>{stat.value}</div>
            <div className="responsive-text-body" style={{ color: "rgba(255,255,255,0.4)", marginTop: "4px" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Risk bar */}
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 20, marginBottom: 24 }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: "rgba(255,255,255,0.6)" }}>Overall Risk Level</div>
        <div style={{ height: 12, background: "rgba(255,255,255,0.07)", borderRadius: 6, overflow: "hidden" }}>
          <div style={{ width: riskPct + "%", height: "100%", background: `linear-gradient(90deg,#22c55e,${riskColor})`, borderRadius: 6, transition: "all 0.6s" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11, color: "rgba(255,255,255,0.22)" }}>
          <span>Safe</span><span>Low</span><span>Medium</span><span>High</span><span>Critical</span>
        </div>
      </div>

      {/* Recent incidents */}
      <h3 className="responsive-text-body" style={{ fontWeight: 700, marginBottom: "12px", color: "rgba(255,255,255,0.5)" }}>Recent Incidents</h3>
      {incidents.length === 0 ? (
        <div style={{ textAlign: "center", color: "rgba(255,255,255,0.2)", padding: "36px 0" }}>No incidents yet ✅</div>
      ) : (
        <div className="incidents-list" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {incidents.map((inc, i) => (
            <div key={i} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: "11px 16px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <SeverityBadge severity={inc.severity} />
              <span style={{ fontSize: 13, flex: 1, color: "rgba(255,255,255,0.65)", minWidth: "150px" }}>{inc.text}</span>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", flexShrink: 0 }}>{inc.time}</span>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={onClear}
        className="clear-btn full-width-mobile"
        style={{ marginTop: "20px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#fca5a5", borderRadius: 10, padding: "10px 20px", fontSize: "14px", cursor: "pointer" }}
      >
        🗑️ Clear All Data
      </button>

      {/* Inline responsive styles removed - using index.css utilities */}
    </div>
  );
}
