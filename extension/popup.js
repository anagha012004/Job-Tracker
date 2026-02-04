// Popup functionality
document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in by trying to get token from portal
  checkLoginStatus();
  
  // Load stats
  chrome.storage.local.get(['applications'], (result) => {
    const apps = result.applications || [];
    document.getElementById('totalApps').textContent = apps.length;
    
    const thisMonth = apps.filter(app => {
      const appDate = new Date(app.date);
      const now = new Date();
      return appDate.getMonth() === now.getMonth() && appDate.getFullYear() === now.getFullYear();
    });
    document.getElementById('monthApps').textContent = thisMonth.length;
  });
  
  async function checkLoginStatus() {
    try {
      // Try to get token from portal's localStorage
      const [tab] = await chrome.tabs.query({url: 'http://localhost:3000/*'});
      if (tab) {
        const results = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => localStorage.getItem('token')
        });
        
        if (results[0]?.result) {
          const token = results[0].result;
          chrome.storage.local.set({ authToken: token });
          updateLoginStatus(true);
          return;
        }
      }
    } catch (error) {
      console.log('Could not sync token from portal');
    }
    
    // Check extension storage
    chrome.storage.local.get(['authToken'], (result) => {
      updateLoginStatus(!!result.authToken);
    });
  }
  
  function updateLoginStatus(isLoggedIn) {
    const loginStatus = document.getElementById('loginStatus');
    if (isLoggedIn) {
      loginStatus.textContent = '✅ Logged In';
      loginStatus.style.color = '#4CAF50';
    } else {
      loginStatus.textContent = '❌ Not Logged In';
      loginStatus.style.color = '#ff6b6b';
    }
  }
  
  // View portal button
  document.getElementById('viewPortal').addEventListener('click', () => {
    chrome.tabs.create({ url: 'http://localhost:3000' });
  });
  
  // Manual add button
  document.getElementById('manualAdd').addEventListener('click', async () => {
    const company = prompt('Company name:');
    const jobTitle = prompt('Job title:');
    const url = prompt('Job URL (optional):') || '';
    
    if (company && jobTitle) {
      const data = {
        company,
        jobTitle,
        url,
        date: new Date().toISOString(),
        status: 'Applied'
      };
      
      // Get token
      chrome.storage.local.get(['authToken'], async (result) => {
        if (!result.authToken) {
          alert('Please login to Job Tracker first!');
          return;
        }
        
        // Send to portal
        try {
          const response = await fetch('http://localhost:5000/api/applications', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${result.authToken}`
            },
            body: JSON.stringify(data)
          });
          
          if (response.ok) {
            alert('Application added successfully!');
          } else {
            alert('Failed to add application');
          }
        } catch (err) {
          console.log('Portal not available:', err);
          alert('Portal not available');
        }
        
        // Store locally as backup
        chrome.storage.local.get(['applications'], (result) => {
          const applications = result.applications || [];
          applications.push(data);
          chrome.storage.local.set({ applications });
          window.close();
        });
      });
    }
  });
});