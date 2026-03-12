# EmotiShield Browser Extension

A Chrome/Firefox extension for detecting cyberbullying, harassment, threats, hate speech, and other harmful content in text.

## Features

- **Text Analysis**: Analyze any text for harmful content including:
  - Toxic language
  - Threats and harassment
  - Hate speech
  - Doxxing attempts
  - Cyberstalking language
  - Profanity
  
- **Page Analysis**: Scan entire web pages for harmful content
- **Context Menu**: Right-click to analyze selected text
- **Statistics**: Track your analysis history and findings

## Installation

### Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right corner)
3. Click "Load unpacked"
4. Select the `extension` folder from this project
5. The extension icon should appear in your toolbar

### Firefox

1. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on..."
3. Navigate to the `extension` folder and select `manifest.json`
4. The extension icon should appear in your toolbar

## Usage

### Quick Analysis
1. Click the EmotiShield icon in your toolbar
2. Type or paste text into the input field
3. Click "Analyze Text"
4. View the results with severity rating

### Context Menu
1. Select any text on a webpage
2. Right-click and choose "Analyze with EmotiShield"
3. View results in the popup

### Page Analysis
1. Navigate to any webpage
2. Right-click and select "Analyze Entire Page"
3. A warning badge will appear if harmful content is detected

## Severity Levels

- **SAFE**: Content appears safe
- **LOW**: Mildly inappropriate content
- **MEDIUM**: Harmful content detected
- **HIGH**: Severe bullying detected
- **CRITICAL**: Threatening or dangerous content

## Files

- `manifest.json` - Extension manifest (Manifest V3)
- `popup.html` - Extension popup UI
- `popup.js` - Popup logic and analysis engine
- `content.js` - Content script for page analysis
- `background.js` - Background service worker

