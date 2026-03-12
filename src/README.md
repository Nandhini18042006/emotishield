# EmotiShield v2.0 — File Structure

## 📁 Project Files

```
src/
├── App.jsx                    ← Root component — assembles everything
│
├── utils/
│   ├── detector.js            ← Text detection engine (13 detection types)
│   └── auth.js                ← User store, session, remember-me helpers
│
├── components/
│   └── ui.js                  ← Shared design tokens + reusable components
│                                 (SeverityBadge, TextInput, Checkbox,
│                                  PrimaryButton, GhostButton, ErrorBox,
│                                  SuccessBox, AuthCard, AuthLogo)
│
└── pages/
    ├── LoginPage.jsx          ← Login screen with Remember Me
    ├── SignUpPage.jsx         ← Self-registration screen
    ├── DashboardTab.jsx       ← Stats, risk meter, incident log
    ├── ChatTab.jsx            ← Live chat message analyzer
    ├── ImageTab.jsx           ← AI image scanner (Claude API)
    ├── AdminUsersTab.jsx      ← Admin-only user management
    └── GuideTab.jsx           ← Detection guide + safety tips
```

---

## 🛡️ Detection Categories (detector.js)

| # | Category         | Severity Weight |
|---|------------------|----------------|
| 1 | Threats          | +5             |
| 2 | Cyberstalking    | +5             |
| 3 | Doxxing          | +4             |
| 4 | Hate Speech      | +4             |
| 5 | Personal Attacks | +3             |
| 6 | Social Exclusion | +3             |
| 7 | Harassment       | +3             |
| 8 | Toxic Words      | +2             |
| 9 | Profanity        | +2             |
|10 | Caps / Spam      | +1             |
|11 | Offensive Emoji  | +1             |
|12 | Suspicious URL   | +1             |
|13 | Image (AI)       | variable       |

**Severity thresholds:** SAFE=0 / LOW=1–2 / MEDIUM=3–4 / HIGH=5–7 / CRITICAL=8+

---

## 🔐 Default Admin Login

```
Username: admin
Password: shield123
```

Users can self-register via the Sign Up button on the login page.
Admins can also create/remove users and change roles in the User Management tab.

---

## ⚙️ Setup (React + Vite)

```bash
npm create vite@latest emotishield -- --template react
cd emotishield
# Replace src/ with the files provided
npm install
npm run dev
```

No extra dependencies required — pure React + browser APIs.

For the **Image Scanner** to work, the app must be served through the Anthropic
Claude.ai artifact environment (API key is handled automatically).
