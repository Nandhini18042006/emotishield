// ─── EmotiShield Safety Guide Tab ─────────────────────────────────────────────
// GuideTab.jsx

import { CARD } from "../components/ui.jsx";

const DETECTION_TYPES = [
  { icon: "⚠️", title: "Threats & Violence",      color: "#dc2626", desc: "Direct threats of harm, violent language, encouragement of self-harm, and intimidation patterns." },
  { icon: "😡", title: "Harassment",              color: "#ef4444", desc: "Sustained targeting, name-calling, mocking, and repeated hostile behaviour toward a person." },
  { icon: "🚫", title: "Social Exclusion",        color: "#f97316", desc: "Language designed to isolate victims — 'you're not welcome', 'no one likes you', 'stay away'." },
  { icon: "💢", title: "Personal Attacks",        color: "#f97316", desc: "Attacks targeting appearance, intelligence, or character with intent to demean or humiliate." },
  { icon: "🤐", title: "Profanity & Hate Speech", color: "#eab308", desc: "Strong offensive language, slurs, and discriminatory content targeting race, gender, religion, etc." },
  { icon: "📍", title: "Doxxing",                 color: "#dc2626", desc: "Sharing or threatening to expose private info — addresses, phone numbers, IP addresses, locations." },
  { icon: "👁️", title: "Cyberstalking",           color: "#dc2626", desc: "Surveillance language — 'I'm watching you', 'I know where you live', tracking threats." },
  { icon: "🔗", title: "Suspicious URLs",         color: "#eab308", desc: "Links that may lead to phishing sites, malware, or harmful external content." },
  { icon: "🖼️", title: "Image Analysis (AI)",    color: "#7c3aed", desc: "Claude AI vision analyzes uploaded images for text, symbols, or content that indicates bullying." },
  { icon: "📢", title: "Caps Abuse & Spam",       color: "#6b7280", desc: "Aggressive all-caps shouting or character spam patterns indicating hostility." },
];

export default function GuideTab() {
  return (
    <div className="guide-content" style={{ flex: 1, overflowY: "auto", padding: 32 }}>
      <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 6 }}>📚 Safety Guide</h2>
      <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginBottom: 28 }}>
        EmotiShield detects 10 categories of cyberbullying and harmful content.
      </p>

      <div className="detection-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 14, marginBottom: 28 }}>
        {DETECTION_TYPES.map(item => (
          <div key={item.title} style={{ background: CARD, borderRadius: 14, padding: 18, border: `1px solid ${item.color}28` }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>{item.icon}</div>
            <div style={{ fontWeight: 700, fontSize: 14, color: item.color, marginBottom: 6 }}>{item.title}</div>
            <div style={{ color: "rgba(255,255,255,0.42)", fontSize: 13, lineHeight: 1.65 }}>{item.desc}</div>
          </div>
        ))}
      </div>

      {/* Severity levels */}
      <div className="severity-section" style={{ background: CARD, border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 22, marginBottom: 20 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>🎚️ Severity Levels Explained</div>
        {[
          { level: "SAFE",     color: "#22c55e", desc: "No harmful content detected." },
          { level: "LOW",      color: "#eab308", desc: "Mildly inappropriate — mild caps or emoji use." },
          { level: "MEDIUM",   color: "#f97316", desc: "Harmful content — profanity, harassment patterns, or toxic language." },
          { level: "HIGH",     color: "#ef4444", desc: "Severe bullying — personal attacks, exclusion, or multiple violations." },
          { level: "CRITICAL", color: "#dc2626", desc: "Dangerous content — threats, doxxing, stalking, or hate speech." },
        ].map(s => (
          <div key={s.level} style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 10 }}>
            <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: s.color, color: s.level === "LOW" ? "#1a1a1a" : "#fff", flexShrink: 0 }}>{s.level}</span>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 1.6 }}>{s.desc}</span>
          </div>
        ))}
      </div>

      {/* Help box */}
      <div className="help-section" style={{ background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.25)", borderRadius: 14, padding: 22 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>🆘 If you're being bullied online:</div>
        <ul style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, lineHeight: 2.3, paddingLeft: 20, margin: 0 }}>
          <li>Don't respond to the bully — it usually escalates things</li>
          <li>Screenshot and save all evidence</li>
          <li>Use Block + Report on the platform where it happened</li>
          <li>Tell a trusted adult, teacher, or school counselor</li>
          <li>Contact a cyberbullying helpline in your region</li>
          <li>Remember: it is never your fault</li>
        </ul>
      </div>

      {/* Responsive styles */}
      <style>{`

@media (max-width: 768px) {
          .guide-content {
            padding: 20px 16px !important;
          }
          .detection-grid {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
          .detection-grid > div {
            padding: 14px !important;
          }
          .severity-section {
            padding: 16px !important;
          }
          .help-section {
            padding: 16px !important;
          }
        }
        @media (max-width: 480px) {
          .guide-content {
            padding: 16px 12px !important;
          }
          .detection-grid {
            grid-template-columns: 1fr !important;
          }
          .detection-grid > div {
            padding: 12px !important;
            borderRadius: 12px !important;
          }
          .detection-grid > div > div:first-child {
            font-size: 20px !important;
          }
          .severity-section {
            padding: 14px !important;
            borderRadius: 12px !important;
          }
          .help-section {
            padding: 14px !important;
            borderRadius: 12px !important;
          }
        }
      `}</style>
    </div>
  );
}
