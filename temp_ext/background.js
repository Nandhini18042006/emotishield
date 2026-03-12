// EmotiShield Background Script
// Handles context menus and extension lifecycle

// Create context menu on install
chrome.runtime.onInstalled.addListener(() => {
  // Create main context menu item first
  chrome.contextMenus.create({
    id: 'emotishield-analyze',
    title: 'Analyze with EmotiShield',
    contexts: ['selection', 'page']
  }, () => {
    // After parent is created, create submenus
    chrome.contextMenus.create({
      id: 'emotishield-analyze-text',
      parentId: 'emotishield-analyze',
      title: 'Analyze Selected Text',
      contexts: ['selection']
    });
    
    chrome.contextMenus.create({
      id: 'emotishield-analyze-page',
      parentId: 'emotishield-analyze',
      title: 'Analyze Entire Page',
      contexts: ['page']
    });
    
    console.log('EmotiShield context menus created');
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'emotishield-analyze-text' && info.selectionText) {
    // Send selected text to content script for analysis
    chrome.tabs.sendMessage(tab.id, {
      action: 'analyzeSelection',
      text: info.selectionText
    }).catch(() => {
      // Content script might not be loaded, inject it
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        function: (text) => {
          window.emotiShieldSelectedText = text;
        },
        args: [info.selectionText]
      });
    });
  }
  
  if (info.menuItemId === 'emotishield-analyze-page') {
    // Analyze entire page
    chrome.tabs.sendMessage(tab.id, {
      action: 'analyzePage'
    }).catch(() => {
      // Content script might not be loaded
    });
  }
});

// Handle messages from content scripts or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getSettings') {
    chrome.storage.local.get(['autoScan', 'showWarnings', 'blockContent', 'soundAlerts'], (result) => {
      sendResponse(result);
    });
    return true;
  }
  
  if (message.action === 'saveAnalysis') {
    chrome.storage.local.get(['history'], (result) => {
      const history = result.history || [];
      history.unshift({
        text: message.text.slice(0, 100),
        severity: message.severity,
        url: sender.tab?.url,
        time: new Date().toISOString()
      });
      
      if (history.length > 100) {
        history.pop();
      }
      
      chrome.storage.local.set({ history });
    });
  }
});

// Badge management
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    chrome.action.setBadgeText({ text: '', tabId: tabId });
  }
});

