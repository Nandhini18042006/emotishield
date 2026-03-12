# EmotiShield Browser Extension - Conversion Plan

## Project Understanding

**EmotiShield** is a cyberbullying detection web application with:
- Text analysis engine (`detector.js`) - detects toxic language, threats, harassment, hate speech, doxxing, stalking
- Image analysis (`imageAnalyzer.js`) - analyzes images for harmful content
- User authentication system (login/signup)
- Dashboard with incident tracking and risk scoring

**Current Tech Stack:**
- React 19 + Vite
- TensorFlow.js (COCO-SSD model)
- Session storage for data

---

## Conversion Plan

### Information Gathered
1. The app is a single-page React application with tab-based navigation
2. Main components: App.jsx, detector.js, imageAnalyzer.js, auth.js
3. Uses sessionStorage for user data persistence
4. Text detection works with regex patterns (no external API needed)
5. Image analysis uses canvas pixel analysis (simplified)

### Plan: Convert to Chrome/Firefox Extension

#### Phase 1: Extension Manifest & Structure
- Create `manifest.json` (Manifest V3 format)
- Define popup, background script, content scripts
- Set permissions for activeTab, storage, scripting

#### Phase 2: Popup Interface
- Create lightweight popup.html/js instead of full app
- Include text analyzer functionality (main feature)
- Quick access to settings and stats

#### Phase 3: Content Script Integration
- Create content script to analyze text inputs on any webpage
- Add context menu for analyzing selected text
- Inject warning badges on detected toxic content

#### Phase 4: Build Configuration
- Update vite.config.js for extension build
- Create separate entry points for popup and background
- Configure output for extension format

#### Phase 5: Refactor Components
- Adapt existing detector.js for extension use
- Use chrome.storage instead of sessionStorage
- Remove full auth system (optional - use browser identity)

---

## Files to be Created/Modified

### New Files:
1. `manifest.json` - Extension manifest
2. `popup.html` - Extension popup UI
3. `popup.js` - Popup logic
4. `content.js` - Content script for page analysis
5. `background.js` - Background service worker

### Modified Files:
1. `vite.config.js` - Add extension build config
2. `package.json` - Add extension build scripts
3. `src/utils/detector.js` - Keep as-is (works in extension)
4. `src/utils/imageAnalyzer.js` - Keep as-is

---

## Follow-up Steps
1. Install extension dependencies (if needed)
2. Build the extension
3. Load in Chrome/Firefox for testing
4. Test text analysis on various websites

