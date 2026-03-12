# EmotiShield - Cyberbullying Shield Extension

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select this folder (`EmotiShield`)

## Features

### 1. Text Analyzer
- Enter any text to check for cyberbullying, threats, harassment
- Get instant severity rating (SAFE/LOW/MEDIUM/HIGH/CRITICAL)
- View detailed detection categories
- Track your analysis history

### 2. WhatsApp Protection
- Monitor WhatsApp Web for harmful messages
- Click the **WhatsApp** tab in the extension
- Click **Scan WhatsApp Messages** to analyze
- A floating panel will appear showing warnings

### 3. Statistics
- Track total texts analyzed
- Monitor threats and harmful content detected
- View analysis history

## Using with WhatsApp Web

1. Open **WhatsApp Web**: https://web.whatsapp.com
2. Log in to your WhatsApp account
3. Click the **EmotiShield extension icon** in Chrome
4. Go to the **WhatsApp** tab
5. Click **Scan WhatsApp Messages**

The extension will:
- Scan all visible messages in your chats
- Show a floating panel with warnings for harmful content
- Track statistics of detected issues

## How It Works

- All analysis happens **locally** on your device
- No data is sent to any server
- Detects: toxic language, threats, harassment, hate speech, doxxing, stalking, profanity
- Works on: WhatsApp Web, any website, text input

## Files

- `manifest.json` - Extension configuration
- `popup.html` - Extension popup UI
- `popup.js` - Main logic
- `whatsapp.js` - WhatsApp Web integration
- `content.js` - Page content analysis
- `background.js` - Background service worker

