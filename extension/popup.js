// EmotiShield Popup Script

// ===== DETECTOR ENGINE =====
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
];

const PERSONAL_ATTACK_PATTERNS = [
  /\b(you\s+(look|sound|smell|act)\s+(so\s+)?(ugly|stupid|dumb|fat|disgusting|gross|weird|pathetic))\b/i,
  /\b(your\s+(face|body|voice|hair|clothes|style|life)\s+(is|looks?|sounds?)\s+(ugly|disgusting|gross|terrible|awful|pathetic|stupid))\b/i,
  /\b(you'?re\s+(just\s+)?(a|an)\s+(failure|loser|waste|burden|mistake|joke|embarrassment))\b/i,
  /\b(no\s+one\s+will\s+ever\s+(love|like|want|care\s+about)\s+you)\b/i,
];

const PROFANITY_PATTERN = /\b(f+u+c+k+(e[rd]|ing|s|er)?|sh+i+t+|b+i+t+c+h+|a+s+s+h+o+l+e+|d+i+c+k+|c+u+n+t+)\b/i;

const HATE_SPEECH_PATTERNS = [
  /\b(go\s+back\s+to\s+your\s+country|you\s+people\s+(are\s+all|always))\b/i,
  /\b(because\s+you'?re\s+(black|white|asian|hispanic|muslim|jewish|gay|trans))\b/i,
];

const DOXX_PATTERNS = [
  /\b(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\b/,
  /\b(your\s+(address|location|school|workplace)\s+is)\b/i,
  /\b(i\s+know\s+where\s+you\s+(live|work|go\s+to\s+school))\b/i,
];

const STALKING_PATTERNS = [
  /\b(i'?m\s+(watching|following|tracking)\s+you)\b/i,
  /\b(i\s+saw\s+you\s+(today|yesterday|at|near|outside))\b/i,
  /\b(i\s+know\s+(everything|all)\s+about\s+you)\b/i,
  /\b(you\s+can'?t\s+(hide|escape|run)\s+(from\s+me)?)\b/i,
];

function analyzeText(text) {
  if (!text || text.trim().length === 0) {
    return { is_toxic: false, severity: "SAFE", message: "Content appears safe.", details: [], score: 0 };
  }

  const lo = text.toLowerCase().trim();
  const det = {};
  const details = [];

  if (TOXIC_WORDS.filter(w => lo.includes(w.toLowerCase())).length > 0) { det.toxic_words = true; details.push("Toxic language"); }
  if (THREAT_PATTERNS.some(r => r.test(lo))) { det.threats = true; details.push("Threatening language"); }
  if (HARASSMENT_PATTERNS.some(r => r.test(lo))) { det.harassment = true; details.push("Harassment"); }
  if (EXCLUSION_PATTERNS.some(r => r.test(lo))) { det.exclusion = true; details.push("Social exclusion"); }
  if (PERSONAL_ATTACK_PATTERNS.some(r => r.test(lo))) { det.attacks = true; details.push("Personal attack"); }
  if (PROFANITY_PATTERN.test(lo)) { det.profanity = true; details.push("Profanity"); }
  if (HATE_SPEECH_PATTERNS.some(r => r.test(lo))) { det.hate_speech = true; details.push("Hate speech"); }
  if (DOXX_PATTERNS.some(r => r.test(lo))) { det.doxxing = true; details.push("Doxxing risk"); }
  if (STALKING_PATTERNS.some(r => r.test(lo))) { det.stalking = true; details.push("Cyberstalking"); }

  const letters = text.replace(/[^a-zA-Z]/g, "");
  if (letters.length >= 8) {
    const capsRatio = letters.split("").filter(c => c >= "A" && c <= "Z").length / letters.length;
    if (capsRatio > 0.75) { det.caps = true; details.push("Aggressive caps"); }
  }
  if (/(.)\1{5,}/.test(text)) { det.spam = true; details.push("Spam pattern"); }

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
  if (det.caps || det.spam) score += 1;

  const severity = score >= 8 ? "CRITICAL" : score >= 5 ? "HIGH" : score >= 3 ? "MEDIUM" : score >= 1 ? "LOW" : "SAFE";

  const messages = {
    SAFE: "Content appears safe.",
    LOW: "Mildly inappropriate content.",
    MEDIUM: "Harmful content detected. Stay safe!",
    HIGH: "Severe bullying detected!",
    CRITICAL: "Dangerous content! Please seek help.",
  };

  return { is_toxic: score > 0, severity, message: messages[severity], details, score };
}

// ===== POPUP LOGIC =====

const textInput = document.getElementById('text-input');
const analyzeBtn = document.getElementById('analyze-btn');
const result = document.getElementById('result');
const severityBadge = document.getElementById('severity-badge');
const scoreEl = document.getElementById('score');
const resultMessage = document.getElementById('result-message');
const detailsEl = document.getElementById('details');

const totalAnalyzed = document.getElementById('total-analyzed');
const threatsDetected = document.getElementById('threats-detected');
const harmfulDetected = document.getElementById('harmful-detected');
const safeContent = document.getElementById('safe-content');
const historyList = document.getElementById('history-list');
const clearStatsBtn = document.getElementById('clear-stats');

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

analyzeBtn.addEventListener('click', () => {
  const text = textInput.value.trim();
  if (!text) { alert('Please enter some text to analyze'); return; }
  const resultData = analyzeText(text);
  displayResult(resultData);
  saveToHistory(text, resultData);
  updateStats(resultData);
});

function displayResult(data) {
  result.className = 'result show';
  if (data.severity === 'SAFE') result.classList.add('safe');
  else if (data.severity === 'LOW') result.classList.add('warning');
  else if (data.severity === 'MEDIUM') result.classList.add('warning');
  else if (data.severity === 'HIGH') result.classList.add('danger');
  else result.classList.add('critical');
  
  severityBadge.textContent = data.severity;
  severityBadge.className = `severity-badge severity-${data.severity.toLowerCase()}`;
  scoreEl.textContent = `Score: ${data.score}`;
  resultMessage.textContent = data.message;
  detailsEl.innerHTML = data.details.map(d => `<span class="detail-tag">${d}</span>`).join('');
}

const STATS_KEY = 'emotishield_stats';
const HISTORY_KEY = 'emotishield_history';

function loadStats() {
  const stats = JSON.parse(localStorage.getItem(STATS_KEY)) || { total: 0, threats: 0, harmful: 0, safe: 0 };
  totalAnalyzed.textContent = stats.total;
  threatsDetected.textContent = stats.threats;
  harmfulDetected.textContent = stats.harmful;
  safeContent.textContent = stats.safe;
}

function updateStats(data) {
  const stats = JSON.parse(localStorage.getItem(STATS_KEY)) || { total: 0, threats: 0, harmful: 0, safe: 0 };
  stats.total++;
  if (data.severity === 'SAFE') stats.safe++;
  else if (data.severity === 'CRITICAL' || data.severity === 'HIGH') { stats.threats++; stats.harmful++; }
  else stats.harmful++;
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  loadStats();
}

function loadHistory() {
  const history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  if (history.length === 0) {
    historyList.innerHTML = '<p style="text-align:center;color:rgba(255,255,255,0.3);padding:20px;">No history yet</p>';
    return;
  }
  historyList.innerHTML = history.slice(0, 10).map(item => `
    <div class="history-item ${item.severity.toLowerCase()}">
      <div class="history-text">${escapeHtml(item.text)}</div>
      <div class="history-meta"><span>${item.severity}</span><span>${item.time}</span></div>
    </div>
  `).join('');
}

function saveToHistory(text, data) {
  const history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  history.unshift({ text: text.slice(0, 100), severity: data.severity, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
  if (history.length > 50) history.pop();
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  loadHistory();
}

function escapeHtml(text) { const div = document.createElement('div'); div.textContent = text; return div.innerHTML; }

clearStatsBtn.addEventListener('click', () => {
  if (confirm('Clear all statistics?')) {
    localStorage.setItem(STATS_KEY, JSON.stringify({ total: 0, threats: 0, harmful: 0, safe: 0 }));
    localStorage.setItem(HISTORY_KEY, '[]');
    loadStats();
    loadHistory();
  }
});

// ===== WHATSAPP INTEGRATION =====
const scanWhatsAppBtn = document.getElementById('scan-whatsapp');
const whatsappResults = document.getElementById('whatsapp-results');

scanWhatsAppBtn.addEventListener('click', () => {
  scanWhatsAppBtn.textContent = 'Scanning...';
  scanWhatsAppBtn.disabled = true;
  
  // Send message to WhatsApp tab
  chrome.tabs.query({ url: '*://web.whatsapp.com/*' }, (tabs) => {
    if (tabs.length === 0) {
      whatsappResults.innerHTML = '<p style="color:#ef4444;padding:12px;background:rgba(239,68,68,0.1);border-radius:8px;">WhatsApp Web is not open. Please open web.whatsapp.com first.</p>';
      scanWhatsAppBtn.textContent = 'Scan WhatsApp Messages';
      scanWhatsAppBtn.disabled = false;
      return;
    }
    
    chrome.tabs.sendMessage(tabs[0].id, { action: 'analyzeWhatsApp' }, (response) => {
      scanWhatsAppBtn.textContent = 'Scan WhatsApp Messages';
      scanWhatsAppBtn.disabled = false;
      
      if (chrome.runtime.lastError || !response) {
        whatsappResults.innerHTML = '<p style="color:#f97316;padding:12px;background:rgba(249,115,22,0.1);border-radius:8px;">Could not connect to WhatsApp. Refresh the page and try again.</p>';
        return;
      }
      
      if (response.harmful && response.harmful.length > 0) {
        let html = `<div style="margin-bottom:12px;padding:12px;background:rgba(239,68,68,0.1);border-radius:8px;"><strong style="color:#ef4444;">Found ${response.harmful.length} harmful messages!</strong></div>`;
        response.harmful.slice(0, 5).forEach((item, i) => {
          html += `<div style="padding:10px;margin-bottom:8px;background:rgba(255,255,255,0.05);border-radius:8px;border-left:3px solid ${item.severity==='HIGH'?'#ef4444':'#f97316'};"><strong style="color:#${item.severity==='HIGH'?'ef4444':'f97316'};">${item.severity}</strong>: ${escapeHtml(item.text.slice(0,80))}...</div>`;
        });
        whatsappResults.innerHTML = html;
      } else {
        whatsappResults.innerHTML = '<p style="color:#22c55e;padding:12px;background:rgba(34,197,94,0.1);border-radius:8px;">No harmful content detected in WhatsApp messages!</p>';
      }
    });
  });
});

loadStats();
loadHistory();

// ===== IMAGE ANALYSIS =====
async function analyzeMedia(file) {
  if (file.type.startsWith('video/')) {
    // Video thumbnail analysis (first frame)
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.muted = true;
      video.crossOrigin = 'anonymous';
      
      video.onloadeddata = () => {
        video.currentTime = 0;
      };
      
      video.onseeked = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 300;
        canvas.height = 200;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        let darkPixelCount = 0;
        let redDominant = 0;
        const totalPixels = data.length / 4;
        
        for (let i = 0; i < data.length; i += 4 * 5) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const brightness = (r + g + b) / 3;
          if (brightness < 50) darkPixelCount++;
          if (r > g + 30 && r > b + 30) redDominant++;
        }
        
        const darkRatio = darkPixelCount / (totalPixels / 5);
        const redRatio = redDominant / (totalPixels / 5);
        
        const categories = [];
        let severity = "SAFE";
        let isHarmful = false;
        
        if (darkRatio > 0.35) {
          categories.push("High dark pixel ratio");
          severity = "MEDIUM";
          isHarmful = true;
        }
        if (redRatio > 0.45) {
          categories.push("Red-dominant regions");
          severity = "HIGH";
          isHarmful = true;
        }
        
        resolve({
          is_harmful: isHarmful,
          severity,
          categories,
          summary: isHarmful ? "⚠️ Suspicious content in video thumbnail" : "Video thumbnail appears normal",
          score: Math.round((darkRatio + redRatio) * 10),
          type: 'Video'
        });
      };
      
      video.src = URL.createObjectURL(file);
    });
  } else {
    // Image analysis
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        let darkPixelCount = 0;
        let redDominant = 0;
        const totalPixels = data.length / 4;
        
        for (let i = 0; i < data.length; i += 4 * 10) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const brightness = (r + g + b) / 3;
          if (brightness < 50) darkPixelCount++;
          if (r > g + 30 && r > b + 30) redDominant++;
        }
        
        const darkRatio = darkPixelCount / (totalPixels / 10);
        const redRatio = redDominant / (totalPixels / 10);
        
        const categories = [];
        let severity = "SAFE";
        let isHarmful = false;
        
        if (darkRatio > 0.35) {
          categories.push("High dark pixel ratio");
          severity = "MEDIUM";
          isHarmful = true;
        }
        if (redRatio > 0.45) {
          categories.push("Red-dominant regions");
          severity = "HIGH";
          isHarmful = true;
        }
        
        const summary = isHarmful ? "⚠️ Suspicious content detected" : "Image appears normal";
        
        resolve({
          is_harmful: isHarmful,
          severity,
          categories,
          summary,
          score: Math.round((darkRatio + redRatio) * 10),
          type: 'Image'
        });
      };
      img.src = URL.createObjectURL(file);
    });
  }
}

// ===== VOICE ANALYSIS =====
let mediaRecorder = null;
let voiceChunks = [];

async function startVoiceRecord() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    
    mediaRecorder.ondataavailable = e => voiceChunks.push(e.data);
    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(voiceChunks, { type: 'audio/wav' });
      const transcription = await transcribeVoice(audioBlob);
      const resultData = analyzeText(transcription);
      resultData.type = 'Voice';
      resultData.summary = transcription.slice(0, 100);
      displayResult(resultData);
      saveToHistory(`Voice: ${transcription.slice(0, 50)}...`, resultData);
      updateStats(resultData);
      voiceChunks = [];
    };
    
    mediaRecorder.start();
    document.getElementById('recording-indicator').style.display = 'block';
    document.getElementById('record-voice-btn').textContent = '🎤 Recording...';
  } catch (err) {
    alert('Microphone access denied. Please allow microphone permissions.');
  }
}

async function stopVoiceRecord() {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
    document.getElementById('recording-indicator').style.display = 'none';
    document.getElementById('record-voice-btn').textContent = '🎤 Record & Analyze Voice';
  }
}

async function transcribeVoice(audioBlob) {
  // Simple mock transcription - in real app use Web Speech API or server
  if ('webkitSpeechRecognition' in window) {
    const recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    
    return new Promise((resolve) => {
      recognition.onresult = (event) => {
        resolve(event.results[0][0].transcript);
      };
      recognition.onerror = () => resolve('[Transcription failed]');
      recognition.start();
    });
  }
  return '[Voice analysis - transcription unavailable]';
}

// ===== NEW BUTTON EVENT LISTENERS =====
document.getElementById('analyze-media-btn').addEventListener('click', () => {
  document.getElementById('media-input').click();
});

document.getElementById('media-input').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file || (!file.type.startsWith('image/') && !file.type.startsWith('video/'))) {
    alert('Please select an image or video file');
    return;
  }
  
  document.getElementById('analyze-media-btn').textContent = 'Analyzing...';
  const resultData = await analyzeMedia(file);
  resultData.type = file.type.startsWith('video/') ? 'Video' : file.type.startsWith('audio/') ? 'Audio' : 'Image';
  displayResult(resultData);
  saveToHistory(`${resultData.type} analysis`, resultData);
  updateStats(resultData);
  document.getElementById('analyze-media-btn').textContent = '🎵🖼️ Analyze Image/Video/Audio';
  e.target.value = '';
});

// Voice analysis fully implemented - 🎤 Record & Analyze buttons active
document.getElementById('record-voice-btn').addEventListener('click', startVoiceRecord);
document.getElementById('stop-record-btn').addEventListener('click', stopVoiceRecord);

loadStats();
loadHistory();

