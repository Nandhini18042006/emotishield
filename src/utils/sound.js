// ─── EmotiShield Sound Utility ──────────────────────────────────────────────
// sound.js — Alert sound generation using Web Audio API

let audioContext = null;

// Initialize audio context on first user interaction
function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioContext;
}

// Play alert sound - creates a distinctive warning tone
export function playAlertSound() {
  try {
    const ctx = getAudioContext();
    
    // Resume context if suspended (browser autoplay policy)
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;

    // Create oscillator for the alert tone
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    // Configure the alert sound
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, now); // A5 note
    oscillator.frequency.exponentialRampToValueAtTime(440, now + 0.15); // Drop to A4
    
    // Volume envelope
    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    // Connect nodes
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Play
    oscillator.start(now);
    oscillator.stop(now + 0.3);

    // Second tone for emphasis
    const oscillator2 = ctx.createOscillator();
    const gainNode2 = ctx.createGain();
    
    oscillator2.type = 'sine';
    oscillator2.frequency.setValueAtTime(660, now + 0.15); // E5 note
    
    gainNode2.gain.setValueAtTime(0, now);
    gainNode2.gain.setValueAtTime(0.25, now + 0.15);
    gainNode2.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    oscillator2.connect(gainNode2);
    gainNode2.connect(ctx.destination);
    
    oscillator2.start(now + 0.15);
    oscillator2.stop(now + 0.45);

  } catch (error) {
    console.warn('Audio playback failed:', error);
  }
}

// Play a more urgent critical alert sound
export function playCriticalAlertSound() {
  try {
    const ctx = getAudioContext();
    
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;

    // Three rapid beeps for critical alert
    for (let i = 0; i < 3; i++) {
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      const startTime = now + (i * 0.12);
      
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(1000, startTime);
      
      gainNode.gain.setValueAtTime(0.15, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.08);
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + 0.08);
    }

  } catch (error) {
    console.warn('Critical audio playback failed:', error);
  }
}

