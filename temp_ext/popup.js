// EmotiShield Popup Script
// Main popup logic for text analysis

// ===== DETECTOR ENGINE (Adapted from src/utils/detector.js) =====
const TOXIC_WORDS = [
  "stupid", "idiot", "ugly", "dumb", "loser", "worthless", "trash",
  "pathetic", "disgusting", "freak", "weirdo", "moron", "imbecile",
  "pig", "cow", "nobody likes you", "shut up", "get lost", "go away",
  "you suck", "you're useless", "you're nothing", "you're pathetic",
  "you're trash", "you're disgusting", "you're worthless",
];

const THREAT_PATTERNS = [
  /\b(kill\s+yourself|kys)\b/i,
  /\bi\s+(will|would|can|could|am\s+going\s+to|'ll|'m\s+going\s+to|gonna)\s+(hurt|kill|beat|destroy|attack|find|slap|punch|end)\s+(you|u|yeah)\b/i,
  /\bi\s+(want\s+to|need\s+to|have\s+to|must|should)\s+(kill|hurt|beat|destroy|attack)\s+(you|u)\b/i,
  /\b(watch\s+your\s+back|you'?re\s+dead(\s+meat)?|dead\s+to\s+me)\b/i,
  /\b(gonna\s+get\s+you|come\s+for\s+you|make\s+you\s+pay|hunt\s+you)\b/i,
  /\b(threats?\s+to\s+kill|threaten(ing)?|i\s+know\s+where\s+you\s+live)\b/i,
  /\bif\s+you\s+(don'?t|do).{0,30}(regret|sorry|hurt)\b/i,
  /\b(kill\s+you|i'?ll\s+kill|going\s+to\s+kill)\b/i,
];

const HARASSMENT_PATTERNS = [
  /\b(you|ur|u)\s+(are|r|'?re)\s+(so\s+)?(ugly|fat|stupid|dumb|disgusting|pathetic|useless|worthless|horrible|awful|terrible)\b/i,
  /\bnobody\s+(likes?|wants?|cares?\s+about|needs?)\s+(you|u)\b/i,
  /\b(everyone\s+hates?\s+you|no\s+one\s+likes?\s+you|people\s+hate\s+you)\b/i,
  /\b(you\s+should\s+(just\s+)?(die|disappear|leave|quit|give\s+up))\b/i,
  /\b(get\s+out\s+of\s+(here|my\s+life)|leave\s+me\s+alone)\b/i,
  /\b(stop\s+existing|do\s+us\s+a\s+favor\s+and)\b/i,
  /\b(you\s+make\s+me\s+(sick|puke|vomit|disgusted))\b/i,
];

const EXCLUSION_PATTERNS = [
  /\b(you'?re\s+not\s+(invited|welcome|wanted|included|part\s+of\s+(this|us|our)))\b/i,
  /\b(no\s+one\s+(wants|likes|needs)\s+(you|u)(\s+here)?)\b/i,
  /\b(stay\s+away\s+from\s+(us|me|here|our))\b/i,
  /\b(you\s+don'?t\s+(belong|fit\s+in|deserve))\b/i,
  /\b(we\s+don'?t\s+want\s+you\s+(here|around|with\s+us))\b/i,
  /\b(blocked|unfriended|kicked\s+out|banned)\s+(you|u)\b/i,
  /\b(don'?t\s+(talk|speak|come)\s+to\s+(me|us))\b/i,
];

const PERSONAL_ATTACK_PATTERNS = [
  /\b(you\s+(look|sound|smell|act)\s+(so\s+)?(ugly|stupid|dumb|fat|disgusting|gross|weird|pathetic))\b/i,
  /\b(your\s+(face|body|voice|hair|clothes|style|life)\s+(is|looks?|sounds?)\s+(ugly|disgusting|gross|terrible|awful|pathetic|stupid))\b/i,
  /\b(you'?re\s+(just\s+)?(a|an)\s+(failure|loser|waste|burden|mistake|joke|embarrassment))\b/i,
  /\b(no\s+one\s+will\s+ever\s+(love|like|want|care\s+about)\s+you)\b/i,
  /\b(you\s+were\s+a\s+mistake)\b/i,
  /\b(your\s+(parents?|family|friends?)\s+(must\s+)?(hate|regret|are\s+ashamed\s+of)\s+you)\b/i,
];

const PROFANITY_PATTERN = /\b(f+u+c+k+(e[rd]|ing|s|er)?|sh+i+t+|b+i+t+c+h+|a+s+s+h+o+l+e+|d+i+c+k+|c+u+n+t+|b+a+s+t+a+r+d+|p+i+s+s+|c+r+a+p+)\b/i;

const HATE_SPEECH_PATTERNS = [
  /\b(go\s+back\s+to\s+your\s+country|you\s+people\s+(are\s+all|always))\b/i,
  /\b(because\s+you'?re\s+(black|white|asian|hispanic|muslim|jewish|gay|trans))\b/i,
  /\b(all\s+(blacks?|whites?|asians?|muslims?|jews?|gays?)\s+(are|should))\b/i,
];

const DOXX_PATTERNS = [
  /\b(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\b/,
  /\b(your\s+(address|location|school|workplace)\s+is)\b/i,
  /\b(i\s+know\s+where\s+you\s+(live|work|go\s+to\s+school))\b/i,
  /\b(posting\s+your\s+(address|info|details|number|location))\b/i,
  /\b(phone\s+number\s*:\s*[\d\-()\s]{7,})/i,
];

const STALKING_PATTERNS = [
  /\b(i'?m\s+(watching|following|tracking)\s+you)\b/i,
  /\b(i\s+saw\s+you\s+(today|yesterday|at|near|outside))\b/i,
  /\b(i\s+know\s+(everything|all)\s+about\s+you)\b/i,
  /\b(you\s+can'?t\s+(hide|escape|run)\s+(from\s+me)?)\b/i,
];

function analyzeText(text) {
  if (!text || text.trim().length === 0) {
    return { is_toxic: false, severity: "SAFE", color: "#22c55e", message: "Content appears safe.", details: [], score: 0 };
  }

  const lo = text.toLowerCase().trim();
  const det = {};
  const details = [];

  // 1. Toxic words
  const foundToxic = TOXIC_WORDS.filter(w => lo.includes(w.toLowerCase()));
  if (foundToxic.length > 0) {
    det.toxic_words = true;
    details.push("🤬 Toxic / demeaning language");
  }

  // 2. Threats
  if (THREAT_PATTERNS.some(r => r.test(lo))) {
    det.threats = true;
    details.push("⚠️ Threatening language");
  }

  // 3. Harassment
  if (HARASSMENT_PATTERNS.some(r => r.test(lo))) {
    det.harassment = true;
    details.push("😡 Harassment pattern");
  }

  // 4. Social exclusion
  if (EXCLUSION_PATTERNS.some(r => r.test(lo))) {
    det.exclusion = true;
    details.push("🚫 Social exclusion language");
  }

  // 5. Personal attacks
  if (PERSONAL_ATTACK_PATTERNS.some(r => r.test(lo))) {
    det.attacks = true;
    details.push("💢 Personal attack / body shaming");
  }

  // 6. Profanity
  if (PROFANITY_PATTERN.test(lo)) {
    det.profanity = true;
    details.push("🤐 Strong profanity");
  }

  // 7. Hate speech
  if (HATE_SPEECH_PATTERNS.some(r => r.test(lo))) {
    det.hate_speech = true;
    details.push("🏳️ Hate speech / discrimination");
  }

  // 8. Doxxing
  if (DOXX_PATTERNS.some(r => r.test(lo))) {
    det.doxxing = true;
    details.push("📍 Possible doxxing");
  }

  // 9. Stalking
  if (STALKING_PATTERNS.some(r => r.test(lo))) {
    det.stalking = true;
    details.push("👁️ Cyberstalking language");
  }

  // 10. Aggressive ALL CAPS
  const letters = text.replace(/[^a-zA-Z]/g, "");
  if (letters.length >= 8) {
    const capsRatio = letters.split("").filter(c => c >= "A" && c <= "Z").length / letters.length;
    if (capsRatio > 0.75) {
      det.caps = true;
      details.push("📢 Aggressive all-caps shouting");
    }
  }

  // 11. Character spam
  if (/(.)\1{5,}/.test(text)) {
    det.spam = true;
    details.push("🔁 Spam / repeated characters");
  }

  // 12. Offensive emojis
  const TOXIC_EMOJIS = ["🖕", "💩", "🤮", "😈", "👿", "☠️", "🔪", "🔫", "💣"];
  const foundEmoji = TOXIC_EMOJIS.filter(e => text.includes(e));
  if (foundEmoji.length > 0) {
    det.emoji = true;
    details.push("🚩 Offensive emoji");
  }

  // Severity scoring
  let score = 0;
  if (det.threats) score += 5;
  if (det.stalking) score += 5;
  if (det.doxxing) score += 4;
  if (det.hate_speech) score += 4;
  if (det.attacks) score += 3;
  if (det.exclusion) score += 3;
  if (det.harassment) score += 3;
  if (det.toxic_words) score += 2;
  if (det.profanity) score += 2;
  if (det.caps || det.spam || det.emoji) score += 1;

  const categoryCount = Object.keys(det).length;
  if (categoryCount >= 3) score += 2;
  if (categoryCount >= 5) score += 2;

  const severity =
    score >= 8 ? "CRITICAL" :
    score >= 5 ? "HIGH" :
    score >= 3 ? "MEDIUM" :
    score >= 1 ? "LOW" : "SAFE";

  const messages = {
    SAFE: "✅ Content appears safe.",
    LOW: "⚡ Caution: Mildly inappropriate content.",
    MEDIUM: "⚠️ Warning: Harmful content detected. Stay safe!",
    HIGH: "🚨 Alert: Severe bullying detected! Consider blocking this user.",
    CRITICAL: "🆘 CRITICAL: Threatening or dangerous content! Please seek help.",
  };

  return {
    is_toxic: score > 0,
    severity,
    message: messages[severity],
    details,
    score,
  };
}

// ===== POPUP LOGIC =====

// DOM Elements
const textInput = document.getElementById('text-input');
const analyzeBtn = document.getElementById('analyze-btn');
const result = document.getElementById('result');
const severityBadge = document.getElementById('severity-badge');
const scoreEl = document.getElementById('score');
const resultMessage = document.getElementById('result-message');
const detailsEl = document.getElementById('details');

// Stats elements
const totalAnalyzed = document.getElementById('total-analyzed');
const threatsDetected = document.getElementById('threats-detected');
const harmfulDetected = document.getElementById('harmful-detected');
const safeContent = document.getElementById('safe-content');
const historyList = document.getElementById('history-list');
const clearStatsBtn = document.getElementById('clear-stats');

// Settings elements
const toggles = document.querySelectorAll('.toggle');
const resetSettingsBtn = document.getElementById('reset-settings');

// Tab switching
const tabs = document.querySelectorAll('.tab');
const sections = document.querySelectorAll('.section');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const tabId = tab.dataset.tab;
    
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    
    sections.forEach(s => s.classList.remove('active'));
    document.getElementById(`${tabId}-section`).classList.add('active');
  });
});

// Analyze text
analyzeBtn.addEventListener('click', () => {
  const text = textInput.value.trim();
  if (!text) {
    alert('Please enter some text to analyze');
    return;
  }
  
  const resultData = analyzeText(text);
  displayResult(resultData);
  saveToHistory(text, resultData);
  updateStats(resultData);
});

// Display result
function displayResult(data) {
  result.className = 'result show';
  
  if (data.severity === 'SAFE') {
    result.classList.add('safe');
  } else if (data.severity === 'LOW') {
    result.classList.add('warning');
  } else if (data.severity === 'MEDIUM') {
    result.classList.add('warning');
  } else if (data.severity === 'HIGH') {
    result.classList.add('danger');
  } else {
    result.classList.add('critical');
  }
  
  severityBadge.textContent = data.severity;
  severityBadge.className = `severity-badge severity-${data.severity.toLowerCase()}`;
  scoreEl.textContent = `Score: ${data.score}`;
  resultMessage.textContent = data.message;
  
  detailsEl.innerHTML = data.details.map(d => `<span class="detail-tag">${d}</span>`).join('');
}

// Storage keys
const STATS_KEY = 'emotishield_stats';
const HISTORY_KEY = 'emotishield_history';
const SETTINGS_KEY = 'emotishield_settings';

// Default settings
const defaultSettings = {
  autoScan: true,
  showWarnings: true,
  blockContent: false,
  soundAlerts: false
};

// Load stats
function loadStats() {
  const stats = JSON.parse(localStorage.getItem(STATS_KEY)) || {
    total: 0,
    threats: 0,
    harmful: 0,
    safe: 0
  };
  
  totalAnalyzed.textContent = stats.total;
  threatsDetected.textContent = stats.threats;
  harmfulDetected.textContent = stats.harmful;
  safeContent.textContent = stats.safe;
}

// Update stats
function updateStats(data) {
  const stats = JSON.parse(localStorage.getItem(STATS_KEY)) || {
    total: 0,
    threats: 0,
    harmful: 0,
    safe: 0
  };
  
  stats.total++;
  
  if (data.severity === 'SAFE') {
    stats.safe++;
  } else if (data.severity === 'CRITICAL' || data.severity === 'HIGH') {
    stats.threats++;
    stats.harmful++;
  } else {
    stats.harmful++;
  }
  
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  loadStats();
}

// Load history
function loadHistory() {
  const history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  
  if (history.length === 0) {
    historyList.innerHTML = '<p style="text-align: center; color: rgba(255, 255, 255, 0.3); padding: 20px;">No analysis history yet</p>';
    return;
  }
  
  historyList.innerHTML = history.slice(0, 10).map(item => `
    <div class="history-item ${item.severity.toLowerCase()}">
      <div class="history-text">${escapeHtml(item.text)}</div>
      <div class="history-meta">
        <span>${item.severity}</span>
        <span>${item.time}</span>
      </div>
    </div>
  `).join('');
}

// Save to history
function saveToHistory(text, data) {
  const history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  
  history.unshift({
    text: text.slice(0, 100),
    severity: data.severity,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });
  
  // Keep only last 50 entries
  if (history.length > 50) {
    history.pop();
  }
  
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  loadHistory();
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Clear stats
clearStatsBtn.addEventListener('click', () => {
  if (confirm('Are you sure you want to clear all statistics?')) {
    localStorage.setItem(STATS_KEY, JSON.stringify({ total: 0, threats: 0, harmful: 0, safe: 0 }));
    localStorage.setItem(HISTORY_KEY, '[]');
    loadStats();
    loadHistory();
  }
});

// Settings toggles
toggles.forEach(toggle => {
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    saveSettings();
  });
});

// Load settings
function loadSettings() {
  const settings = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || defaultSettings;
  
  toggles.forEach(toggle => {
    const setting = toggle.dataset.setting;
    if (settings[setting]) {
      toggle.classList.add('active');
    } else {
      toggle.classList.remove('active');
    }
  });
}

// Save settings
function saveSettings() {
  const settings = {};
  
  toggles.forEach(toggle => {
    const setting = toggle.dataset.setting;
    settings[setting] = toggle.classList.contains('active');
  });
  
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// Reset settings
resetSettingsBtn.addEventListener('click', () => {
  if (confirm('Reset all settings to defaults?')) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings));
    loadSettings();
  }
});

// Open full app link
document.getElementById('open-full-app').addEventListener('click', (e) => {
  e.preventDefault();
  // Could open the web app in a new tab
  // For now, just show a message
  alert('This will open the full EmotiShield web dashboard in a new tab.');
});

// Initialize
loadStats();
loadHistory();
loadSettings();

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'analyzeSelection') {
    textInput.value = message.text;
    const resultData = analyzeText(message.text);
    displayResult(resultData);
    saveToHistory(message.text, resultData);
    updateStats(resultData);
  }
});

