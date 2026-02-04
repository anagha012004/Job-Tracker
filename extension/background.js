// Background service worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('Job Application Tracker installed');
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'trackApplication') {
    // Store locally as backup
    chrome.storage.local.get(['applications'], (result) => {
      const applications = result.applications || [];
      applications.push(request.data);
      chrome.storage.local.set({ applications });
    });
  }
});

// Sync token from web app
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'setToken') {
    chrome.storage.local.set({ authToken: request.token });
    sendResponse({ success: true });
  }
  
  if (request.action === 'getToken') {
    chrome.storage.local.get(['authToken'], (result) => {
      sendResponse({ token: result.authToken });
    });
    return true; // Keep message channel open
  }
});