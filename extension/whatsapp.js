// EmotiShield WhatsApp Web Integration
// Monitors chats and shows warnings for harmful content

(function() {
  'use strict';
  
  if (window.emotiShieldWhatsAppLoaded) return;
  window.emotiShieldWhatsAppLoaded = true;

  console.log('EmotiShield: WhatsApp Web integration loaded');

  // Same detector from popup
  const TOXIC_WORDS = [
    "stupid", "idiot", "ugly", "dumb", "loser", "worthless", "trash",
    "pathetic", "disgusting", "freak", "weirdo", "moron", "imbecile",
    "pig", "cow", "nobody likes you", "shut up", "get lost", "go away",
    "you suck", "you're useless", "you're nothing", "you're pathetic",
    "you suck", "hate you", "die", "kill yourself", "kys"
  ];

  const THREAT_PATTERNS = [
    /\b(kill\s+yourself|kys)\b/i,
    /\bi\s+(will|would|can|could)\s+(hurt|kill|beat|destroy|attack)\s+(you|u)\b/i,
    /\b(threaten|threat| i'll| i will)\b/i,
  ];

  const HARASSMENT_PATTERNS = [
    /\b(you|ur|u)\s+(are|r|'?re)\s+(so\s+)?(ugly|fat|stupid|dumb|disgusting|pathetic|useless)\b/i,
    /\bnobody\s+(likes?|wants?)\s+(you|u)\b/i,
    /\b(everyone\s+hates?|no\s+one\s+likes?)\s+(you|u)\b/i,
  ];

  const PROFANITY_PATTERN = /\b(fuck|shit|ass|bitch|damn|hell|crap)\b/i;

  function analyzeText(text) {
    if (!text || text.trim().length === 0) {
      return { is_toxic: false, severity: "SAFE", score: 0 };
    }

    const lo = text.toLowerCase().trim();
    let score = 0;
    let issues = [];

    if (TOXIC_WORDS.filter(w => lo.includes(w.toLowerCase())).length > 0) {
      score += 2;
      issues.push("Toxic language");
    }
    
    if (THREAT_PATTERNS.some(r => r.test(lo))) {
      score += 5;
      issues.push("Threat detected");
    }
    
    if (HARASSMENT_PATTERNS.some(r => r.test(lo))) {
      score += 3;
      issues.push("Harassment");
    }
    
    if (PROFANITY_PATTERN.test(lo)) {
      score += 1;
      issues.push("Profanity");
    }

    const severity = score >= 5 ? "HIGH" : 
                    score >= 3 ? "MEDIUM" : 
                    score >= 1 ? "LOW" : "SAFE";

    return { is_toxic: score > 0, severity, score, issues };
  }

  // Create floating warning panel
  function createWarningPanel() {
    const panel = document.createElement('div');
    panel.id = 'emotishield-panel';
    panel.innerHTML = `
      <div class="emotishield-header">
        <span class="emotishield-logo">🛡️</span>
        <span>EmotiShield</span>
        <button class="emotishield-close">&times;</button>
      </div>
      <div class="emotishield-content">
        <div class="emotishield-status">Monitoring WhatsApp...</div>
        <div class="emotishield-stats">
          <div class="stat"><span id="es-messages">0</span> analyzed</div>
          <div class="stat"><span id="es-warnings">0</span> warnings</div>
        </div>
        <div class="emotishield-alerts" id="es-alerts"></div>
      </div>
    `;
    
    panel.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 280px;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.4);
      z-index: 99999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      overflow: hidden;
      animation: es-slide-up 0.3s ease;
    `;
    
    document.body.appendChild(panel);
    
    // Add styles
    const style = document.createElement('style');
    style.textContent = `
      @keyframes es-slide-up {
        from { transform: translateY(100px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      .emotishield-header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 16px;
        background: rgba(124, 58, 237, 0.2);
        border-bottom: 1px solid rgba(124, 58, 237, 0.3);
        color: #fff;
        font-weight: 600;
      }
      .emotishield-logo { font-size: 20px; }
      .emotishield-close {
        margin-left: auto;
        background: none;
        border: none;
        color: rgba(255,255,255,0.6);
        font-size: 20px;
        cursor: pointer;
      }
      .emotishield-content { padding: 16px; }
      .emotishield-status {
        font-size: 12px;
        color: rgba(255,255,255,0.5);
        margin-bottom: 12px;
      }
      .emotishield-stats {
        display: flex;
        gap: 16px;
        margin-bottom: 16px;
      }
      .stat {
        flex: 1;
        background: rgba(255,255,255,0.05);
        padding: 10px;
        border-radius: 8px;
        text-align: center;
      }
      .stat span {
        display: block;
        font-size: 20px;
        font-weight: 700;
        color: #a78bfa;
      }
      .stat div {
        font-size: 10px;
        color: rgba(255,255,255,0.4);
        text-transform: uppercase;
      }
      .emotishield-alerts {
        max-height: 150px;
        overflow-y: auto;
      }
      .es-alert {
        padding: 10px;
        margin-bottom: 8px;
        border-radius: 8px;
        font-size: 12px;
        animation: es-fade-in 0.3s ease;
      }
      .es-alert.high {
        background: rgba(239, 68, 68, 0.2);
        border-left: 3px solid #ef4444;
      }
      .es-alert.medium {
        background: rgba(249, 115, 22, 0.2);
        border-left: 3px solid #f97316;
      }
      .es-alert.low {
        background: rgba(234, 179, 8, 0.2);
        border-left: 3px solid #eab308;
      }
      @keyframes es-fade-in {
        from { opacity: 0; transform: translateX(-10px); }
        to { opacity: 1; transform: translateX(0); }
      }
    `;
    document.head.appendChild(style);
    
    // Close button
    panel.querySelector('.emotishield-close').addEventListener('click', () => {
      panel.style.animation = 'es-slide-up 0.3s ease reverse';
      setTimeout(() => panel.remove(), 300);
    });
    
    return panel;
  }

  // Add alert to panel
  let messageCount = 0;
  let warningCount = 0;
  let panel = null;

  function addAlert(text, severity) {
    messageCount++;
    warningCount++;
    
    if (!panel) {
      panel = createWarningPanel();
    }
    
    document.getElementById('es-messages').textContent = messageCount;
    document.getElementById('es-warnings').textContent = warningCount;
    
    const alertsContainer = document.getElementById('es-alerts');
    const alert = document.createElement('div');
    alert.className = `es-alert ${severity.toLowerCase()}`;
    alert.innerHTML = `<strong>${severity}:</strong> ${text.slice(0, 50)}...`;
    alertsContainer.insertBefore(alert, alertsContainer.firstChild);
    
    // Keep only last 5 alerts
    while (alertsContainer.children.length > 5) {
      alertsContainer.removeChild(alertsContainer.lastChild);
    }
  }

  // Monitor WhatsApp messages
  function monitorMessages() {
    // Look for incoming message bubbles
  const messageSelectors = [
    'div.message-in', 
    'div[title*="message"] span.selectable-text',
    'div.message-text *',
    'span.selectable-text',
    'div.copyable-text'
  ];

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) {
            const textNodes = node.matches(messageSelectors.join(', ')) ? [node] : node.querySelectorAll(messageSelectors.join(', '));
            textNodes.forEach((msgNode) => {
              setTimeout(() => {
                let text = msgNode.textContent || msgNode.innerText || '';
                text = text.trim();
                if (text.length > 3 && text.length < 1000 && !text.includes('EmotiShield')) {
                  const result = analyzeText(text);
                  if (result.is_toxic && result.severity !== 'LOW') {
                    addAlert(text, result.severity);
                  }
                }
              }, 300);
            });
          }
        });
      }
    });
  });

    // Start observing
    const app = document.querySelector('#app');
    if (app) {
      observer.observe(app, { childList: true, subtree: true });
      console.log('EmotiShield: Monitoring started');
    } else {
      setTimeout(monitorMessages, 1000);
    }
  }

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'analyzeWhatsApp') {
      // Get current chat messages
      const messages = document.querySelectorAll('.message-text, .selectable-text');
      let results = [];
      
      messages.forEach((el, i) => {
        const text = el.textContent?.trim();
        if (text && text.length > 5) {
          const result = analyzeText(text);
          if (result.is_toxic) {
            results.push({ text: text.slice(0, 100), ...result });
          }
        }
      });
      
      sendResponse({ 
        total: messages.length,
        harmful: results,
        stats: { messages: messageCount, warnings: warningCount }
      });
    }
    
    return true;
  });

  // Initialize after WhatsApp loads
  setTimeout(monitorMessages, 2000);
})();

