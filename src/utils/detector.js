// ─── EmotiShield Detection Engine ────────────────────────────────────────────
// detector.js — All text analysis logic lives here

// ── Word lists ────────────────────────────────────────────────────────────────
const TOXIC_WORDS = [
  "stupid", "idiot", "ugly", "dumb", "loser", "worthless", "trash",
  "pathetic", "disgusting", "freak", "weirdo", "moron", "imbecile",
  "pig", "cow", "nobody likes you", "shut up", "get lost", "go away",
  "you suck", "you're useless", "you're nothing", "you're pathetic",
  "you're trash", "you're disgusting", "you're worthless",
  // Tunglish (Tamil-English)
"loose", "loose u", "koodhi", "punda", "poochu", "thevadiya", "thevdiya",
  "madhiri", "da loose", "machan loose", "nee loose", "aval koodhi", "panni",
  "konnuduva", "poda pakki", "mairu", "poda erma", "naan unna", "pakki", "erma"
];



// ── Threat patterns ───────────────────────────────────────────────────────────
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

// ── Harassment patterns ───────────────────────────────────────────────────────
const HARASSMENT_PATTERNS = [
  /\b(you|ur|u)\s+(are|r|'?re)\s+(so\s+)?(ugly|fat|stupid|dumb|disgusting|pathetic|useless|worthless|horrible|awful|terrible)\b/i,
  /\bnobody\s+(likes?|wants?|cares?\s+about|needs?)\s+(you|u)\b/i,
  /\b(everyone\s+hates?\s+you|no\s+one\s+likes?\s+you|people\s+hate\s+you)\b/i,
  /\b(you\s+should\s+(just\s+)?(die|disappear|leave|quit|give\s+up))\b/i,
  /\b(get\s+out\s+of\s+(here|my\s+life)|leave\s+me\s+alone)\b/i,
  /\b(stop\s+existing|do\s+us\s+a\s+favor\s+and)\b/i,
  /\b(you\s+make\s+me\s+(sick|puke|vomit|disgusted))\b/i,
];

// ── Social exclusion patterns ─────────────────────────────────────────────────
const EXCLUSION_PATTERNS = [
  /\b(you'?re\s+not\s+(invited|welcome|wanted|included|part\s+of\s+(this|us|our)))\b/i,
  /\b(no\s+one\s+(wants|likes|needs)\s+(you|u)(\s+here)?)\b/i,
  /\b(stay\s+away\s+from\s+(us|me|here|our))\b/i,
  /\b(you\s+don'?t\s+(belong|fit\s+in|deserve))\b/i,
  /\b(we\s+don'?t\s+want\s+you\s+(here|around|with\s+us))\b/i,
  /\b(blocked|unfriended|kicked\s+out|banned)\s+(you|u)\b/i,
  /\b(don'?t\s+(talk|speak|come)\s+to\s+(me|us))\b/i,
];

// ── Personal attack patterns ──────────────────────────────────────────────────
const PERSONAL_ATTACK_PATTERNS = [
  /\b(you\s+(look|sound|smell|act)\s+(so\s+)?(ugly|stupid|dumb|fat|disgusting|gross|weird|pathetic))\b/i,
  /\b(your\s+(face|body|voice|hair|clothes|style|life)\s+(is|looks?|sounds?)\s+(ugly|disgusting|gross|terrible|awful|pathetic|stupid))\b/i,
  /\b(you'?re\s+(just\s+)?(a|an)\s+(failure|loser|waste|burden|mistake|joke|embarrassment))\b/i,
  /\b(no\s+one\s+will\s+ever\s+(love|like|want|care\s+about)\s+you)\b/i,
  /\b(you\s+were\s+a\s+mistake)\b/i,
  /\b(your\s+(parents?|family|friends?)\s+(must\s+)?(hate|regret|are\s+ashamed\s+of)\s+you)\b/i,
];

// ── Profanity & hate speech ───────────────────────────────────────────────────
const PROFANITY_PATTERN = /\b(f+u+c+k+(e[rd]|ing|s|er)?|sh+i+t+|b+i+t+c+h+|a+s+s+h+o+l+e+|d+i+c+k+|c+u+n+t+|b+a+s+t+a+r+d+|p+i+s+s+|c+r+a+p+)\b/i;

const HATE_SPEECH_PATTERNS = [
  /\b(go\s+back\s+to\s+your\s+country|you\s+people\s+(are\s+all|always))\b/i,
  /\b(because\s+you'?re\s+(black|white|asian|hispanic|muslim|jewish|gay|trans))\b/i,
  /\b(all\s+(blacks?|whites?|asians?|muslims?|jews?|gays?)\s+(are|should))\b/i,
];

// ── Doxxing patterns ──────────────────────────────────────────────────────────
const DOXX_PATTERNS = [
  /\b(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\b/,                     // IP address
  /\b(your\s+(address|location|school|workplace)\s+is)\b/i,
  /\b(i\s+know\s+where\s+you\s+(live|work|go\s+to\s+school))\b/i,
  /\b(posting\s+your\s+(address|info|details|number|location))\b/i,
  /\b(phone\s+number\s*:\s*[\d\-()\s]{7,})/i,
];

// ── Cyberstalking patterns ────────────────────────────────────────────────────
const STALKING_PATTERNS = [
  /\b(i'?m\s+(watching|following|tracking)\s+you)\b/i,
  /\b(i\s+saw\s+you\s+(today|yesterday|at|near|outside))\b/i,
  /\b(i\s+know\s+(everything|all)\s+about\s+you)\b/i,
  /\b(you\s+can'?t\s+(hide|escape|run)\s+(from\s+me)?)\b/i,
];

// ── Mental Health Risk Patterns ───────────────────────────────────────────────
const MH_PATTERNS = [
  /\b(i\s+(want|wanna|going\s+to|will)\s+(kill|take)\s+(my|my own)?\s+(life|self|self\s+life))\b/i,
  /\b(cut|cutting|cut myself|blades?|self harm|selfhurt)\b/i,
  /\b(suicide|suicidal|suicidal\s+thoughts?|end it all)\b/i,
  /\b(nothing\s+matters?|no\s+point|why\s+bother|don't\s+see\s+the\s+point)\b/i,
  /\b(i\s+(hate|can't\s+stand)\s+myself|self hate|loath(e|es?)\s+myself)\b/i,
  /\b(hopeless|no\s+hope|no\s+future|pointless|life\s+is\s+pointless)\b/i,
  /\b(depress(ion|ed)|anxiet(y|ies)|panic\s+attack)\b/i,
  /\b(worthless|useless|failure|broken|ruined|monster)\b/i,
  /\b(i\s+(can't|cannot)\s+(go\s+on|keep\s+going|live\s+like\s+this))\b/i,
  /\b(always\s+alone|no\s+one\s+cares|completely\s+alone)\b/i,
];

// ── Sarcasm Patterns ──────────────────────────────────────────────────────────
const SARCASM_PATTERNS = [
  /\b(yeah\s+(right|sure)|oh\s+(great|wonderful|amazing|perfect|brilliant)|wow(\s+(really|just\s+what\s+i\s+wanted))|how\s+(nice|original|smart|clever))\b/i,
  /(["``']{1,2})(stupid|idiot|dumb|loser|genius|smart|brilliant|perfect)(["``']{1,2})/i,
  /\b(congrats?|well\s+(done|played)|good\s+(job|one)|real\s+(smart|clever)|nice\s+(try|one)|impressive)\b/i,
  /(nice|cool|awesome|great|love\s+it)[.]{3,}/i,
  /[!]{3,}/,
  /\?[!]{2,}/,
  /\b(sure[.,]?\s+jan|bless\s+your\s+heart)\b/i,
];

// ── URL / suspicious link patterns ────────────────────────────────────────────
const URL_PATTERN = /https?:\/\/\S+|bit\.ly\/\S+|tinyurl\.com\/\S+|t\.co\/\S+/i;

// ─── Main Analysis Function ────────────────────────────────────────────────────
export function analyzeText(text) {
  if (!text || text.trim().length === 0) {
    return { is_toxic: false, severity: "SAFE", color: "#22c55e", message: "Content appears safe.", details: [], score: 0 };
  }

  const lo = text.toLowerCase().trim();
  const det = {};
  const details = [];

// 1. Toxic words (English + Tunglish)
  const foundToxic = TOXIC_WORDS.filter(w => lo.includes(w.toLowerCase()));
  if (foundToxic.length > 0) {
    if (foundToxic.some(w => w.includes('koodhi') || w.includes('punda') || w.includes('loose'))) {
      det.tunglish = true;
      details.push("🔥 Tunglish toxicity detected (Tamil slang)");
    } else {
      det.toxic_words = true;
      details.push("🤬 Toxic / demeaning language detected");
    }
  }


  // 2. Threats
  if (THREAT_PATTERNS.some(r => r.test(lo))) {
    det.threats = true;
    details.push("⚠️ Threatening language detected");
  }

  // 3. Harassment
  if (HARASSMENT_PATTERNS.some(r => r.test(lo))) {
    det.harassment = true;
    details.push("😡 Harassment pattern detected");
  }

  // 4. Social exclusion
  if (EXCLUSION_PATTERNS.some(r => r.test(lo))) {
    det.exclusion = true;
    details.push("🚫 Social exclusion language detected");
  }

  // 5. Personal attacks
  if (PERSONAL_ATTACK_PATTERNS.some(r => r.test(lo))) {
    det.attacks = true;
    details.push("💢 Personal attack / body shaming detected");
  }

  // 6. Profanity
  if (PROFANITY_PATTERN.test(lo)) {
    det.profanity = true;
    details.push("🤐 Strong profanity detected");
  }

  // 7. Hate speech
  if (HATE_SPEECH_PATTERNS.some(r => r.test(lo))) {
    det.hate_speech = true;
    details.push("🏳️ Hate speech / discrimination detected");
  }

  // 8. Doxxing
  if (DOXX_PATTERNS.some(r => r.test(lo))) {
    det.doxxing = true;
    details.push("📍 Possible doxxing / private info sharing");
  }

// 9. Stalking
  if (STALKING_PATTERNS.some(r => r.test(lo))) {
    det.stalking = true;
    details.push("👁️ Cyberstalking language detected");
  }

  // 14. Mental Health Risk
  const foundMH = MH_PATTERNS.some(r => r.test(lo));
  if (foundMH) {
    det.mental_health = true;
    details.push("🧠 Mental health risk indicators detected");
  }

  // 15. Sarcasm Detection
  const sarcasmScore = SARCASM_PATTERNS.filter(r => r.test(lo)).length;
  if (sarcasmScore > 1) {
    det.sarcasm = true;
    details.push("🤡 Sarcasm detected - may hide bullying intent");
  }

  // 10. Suspicious URL
  if (URL_PATTERN.test(text)) {
    det.url = true;
    details.push("🔗 Suspicious or unsolicited URL shared");
  }

  // 11. Aggressive ALL CAPS (only if 8+ chars, not counting spaces)
  const letters = text.replace(/[^a-zA-Z]/g, "");
  if (letters.length >= 8) {
    const capsRatio = letters.split("").filter(c => c >= "A" && c <= "Z").length / letters.length;
    if (capsRatio > 0.75) {
      det.caps = true;
      details.push("📢 Aggressive all-caps shouting");
    }
  }

  // 12. Character spam (e.g. "dieeeeeee")
  if (/(.)\1{5,}/.test(text)) {
    det.spam = true;
    details.push("🔁 Spam / repeated character pattern");
  }

  // 13. Offensive emojis
  const TOXIC_EMOJIS = ["🖕", "💩", "🤮", "😈", "👿", "☠️", "🔪", "🔫", "💣"];
  const foundEmoji = TOXIC_EMOJIS.filter(e => text.includes(e));
  if (foundEmoji.length > 0) {
    det.emoji = true;
    details.push("🚩 Offensive emoji: " + foundEmoji.join(" "));
  }

  // ── Severity scoring ─────────────────────────────────────────────────────────
  let score = 0;
  if (det.threats)                            score += 5;
  if (det.stalking)                           score += 5;
  if (det.doxxing)                            score += 4;
  if (det.mental_health)                      score += 4;  // Mental health very serious
  if (det.tunglish)                           score += 3;  // Tunglish often aggressive
  if (det.sarcasm)                            score += 2;  // Sarcasm can mask bullying
  if (det.hate_speech)                        score += 4;

  if (det.attacks)                            score += 3;
  if (det.exclusion)                          score += 3;
  if (det.harassment)                         score += 3;
  if (det.toxic_words)                        score += 2;
  if (det.profanity)                          score += 2;
  if (det.caps || det.spam || det.emoji)      score += 1;
  if (det.url)                                score += 1;

  // Escalate if multiple categories hit simultaneously
  const categoryCount = Object.keys(det).length;
  if (categoryCount >= 3) score += 2;
  if (categoryCount >= 5) score += 2;

  const severity =
    score >= 8 ? "CRITICAL" :
    score >= 5 ? "HIGH"     :
    score >= 3 ? "MEDIUM"   :
    score >= 1 ? "LOW"      : "SAFE";

  const color =
    severity === "CRITICAL" ? "#dc2626" :
    severity === "HIGH"     ? "#ef4444" :
    severity === "MEDIUM"   ? "#f97316" :
    severity === "LOW"      ? "#eab308" : "#22c55e";

  const messages = {
    SAFE:     "✅ Content appears safe.",
    LOW:      "⚡ Caution: Mildly inappropriate content.",
    MEDIUM:   "⚠️ Warning: Harmful content detected. Stay safe!",
    HIGH:     "🚨 Alert: Severe bullying detected! Consider blocking this user.",
    CRITICAL: "🆘 CRITICAL: Threatening or dangerous content! Please seek help.",
  };

  return {
    is_toxic: score > 0,
    severity,
    color,
    message: messages[severity],
    details,
    score,
    detections: det,
  };
}
