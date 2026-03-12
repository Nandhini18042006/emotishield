// EmotiShield Content Script
// Analyzes text content on web pages

(function() {
  'use strict';

  // Only run once
  if (window.emotiShieldInitialized) return;
  window.emotiShieldInitialized = true;

  // Detector patterns (same as popup)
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
    /\b(kill\s+you|i'?ll\s+kill|going\s+to\s+kill)\b/i,
  ];

  const HARASSMENT_PATTERNS = [
    /\b(you|ur|u)\s+(are|r|'?re)\s+(so\s+)?(ugly|fat|stupid|dumb|disgusting|pathetic|useless|worthless|horrible|awful|terrible)\b/i,
    /\bnobody\s+(likes?|wants?|cares?\s+about|needs?)\s+(you|u)\b/i,
    /\b(everyone\s+hates?\s+you|no\s+one\s+likes?\s+you|people\s+hate\s+you)\b/i,
  ];

  const PROFANITY_PATTERN = /\b(f+u+c+k+(e[rd]|ing|s|er)?|sh+i+t+|b+i+t+c+h+|a+s+s+h+o+l+e+)\b/i;

  function analyzeText(text) {
    if (!text || text.trim().length === 0) {
      return { is_toxic: false, severity: "SAFE", score: 0 };
    }

    const lo = text.toLowerCase().trim();
    let score = 0;

    // Check toxic words
    if (TOXIC_WORDS.filter(w => lo.includes(w.toLowerCase())).length > 0) score += 2;
    
    // Check threats
    if (THREAT_PATTERNS.some(r => r.test(lo))) score += 5;
    
    // Check harassment
    if (HARASSMENT_PATTERNS.some(r => r.test(lo))) score += 3;
    
    // Check profanity
    if (PROFANITY_PATTERN.test(lo)) score += 2;

    const severity = score >= 8 ? "CRITICAL" : 
                    score >= 5 ? "HIGH" : 
                    score >= 3 ? "MEDIUM" : 
                    score >= 1 ? "LOW" : "SAFE";

    return { is_toxic: score > 0, severity, score };
  }

  // Create warning badge element
  function createWarningBadge(text, severity) {
    const badge = document.createElement('div');
    badge.className = 'emotishield-badge';
    
    const colors = {
      'SAFE': '#22c55e',
      'LOW': '#eab308',
      'MEDIUM': '#f97316',
      'HIGH': '#ef4444',
      'CRITICAL': '#dc2626'
    };
    
    const icons = {
      'SAFE': '✅',
      'LOW': '⚡',
      'MEDIUM': '⚠️',
      'HIGH': '🚨',
      'CRITICAL': '🆘'
    };
    
    badge.innerHTML = `
      <span class="emotishield-icon">${icons[severity] || '⚠️'}</span>
      <span class="emotishield-text">EmotiShield: ${severity} content detected</span>
    `;
    badge.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 999999;
      background: ${colors[severity] || '#f97316'};
      color: white;
      padding: 12px 20px;
      border-radius: 10px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 14px;
      font-weight: 600;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      gap: 10px;
      animation: emotishield-slide-in 0.3s ease;
    `;
    
    document.body.appendChild(badge);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      badge.style.animation = 'emotishield-slide-out 0.3s ease';
      setTimeout(() => badge.remove(), 300);
    }, 5000);
  }

  // Add CSS animations
  const style = document.createElement('style');
  style.textContent = `
    @keyframes emotishield-slide-in {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes emotishield-slide-out {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  // Listen for messages from popup or background
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'analyzePage') {
      // Analyze all visible text on the page
      const textElements = document.querySelectorAll('p, span, div, li, td, th, h1, h2, h3, h4, h5, h6, a, button, label, input, textarea');
      let harmfulCount = 0;
      
      textElements.forEach(el => {
        const text = el.textContent?.trim();
        if (text && text.length > 10 && text.length < 500) {
          const result = analyzeText(text);
          if (result.is_toxic && result.severity !== 'LOW') {
            harmfulCount++;
          }
        }
      });
      
      sendResponse({ 
        harmfulElements: harmfulCount,
        analyzed: textElements.length
      });
    }
    
    if (message.action === 'showWarning') {
      createWarningBadge(message.text, message.severity);
    }
    
    return true;
  });

  // Listen for right-click context menu
  document.addEventListener('contextmenu', () => {
    const selection = window.getSelection()?.toString()?.trim();
    if (selection && selection.length > 0) {
      const result = analyzeText(selection);
      if (result.is_toxic) {
        // Store the selected text for the popup to analyze
        window.emotiShieldSelectedText = selection;
      }
    }
  });

  console.log('EmotiShield content script loaded');
})();

