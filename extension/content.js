// Content script to detect job applications
(function() {
  const PORTAL_URL = 'http://localhost:5000/api/applications';
  let lastTracked = null;
  
  // Get token from extension storage
  function getAuthToken() {
    return new Promise((resolve) => {
      try {
        chrome.storage.local.get(['authToken'], (result) => {
          resolve(result.authToken);
        });
      } catch {
        resolve(null);
      }
    });
  }

  function extractJobData() {
    const url = window.location.href;
    const domain = window.location.hostname;
    
    // Extract company name from page content first, fallback to domain
    const companySelectors = [
      '.job-details-jobs-unified-top-card__company-name',
      '.jobs-unified-top-card__company-name',
      '[data-testid="job-company"]',
      '.company-name',
      '.job-company'
    ];
    
    let company = domain.replace('www.', '').split('.')[0];
    company = company.charAt(0).toUpperCase() + company.slice(1);
    
    for (const selector of companySelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        company = element.textContent.trim();
        break;
      }
    }
    
    // Extract job title from common selectors
    const titleSelectors = [
      'h1[data-testid*="job-title"]',
      '.job-title',
      'h1[class*="title"]',
      'h1',
      '[data-testid="job-title"]',
      '.jobsearch-JobInfoHeader-title',
      '[data-automation-id="jobTitle"]'
    ];
    
    let jobTitle = 'Job Application';
    for (const selector of titleSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        jobTitle = element.textContent.trim();
        break;
      }
    }
    
    return {
      company,
      jobTitle,
      url,
      date: new Date().toISOString(),
      status: 'Applied'
    };
  }

  async function sendToPortal(data) {
    // Prevent duplicates
    const key = `${data.company}-${data.jobTitle}-${data.url}`;
    if (lastTracked === key) return;
    lastTracked = key;
    
    const token = await getAuthToken();
    if (!token) {
      showNotification('⚠️ Please login first', '#ffa502');
      return;
    }
    
    try {
      const response = await fetch(PORTAL_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      
      if (response.ok) {
        showNotification('✅ Job application tracked!', '#4CAF50');
      } else {
        showNotification('❌ Failed to track application', '#ff6b6b');
      }
    } catch (err) {
      console.log('Portal not available:', err);
      showNotification('⚠️ Portal not available', '#ffa502');
    }
  }
  
  function showNotification(message, color) {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 10000;
      background: ${color}; color: white; padding: 15px 20px;
      border-radius: 8px; font-family: Arial; font-size: 14px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      animation: slideIn 0.3s ease;
    `;
    notification.innerHTML = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => notification.remove(), 300);
    }, 4000);
  }
  
  // Add CSS for animations
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  // Listen for apply button clicks
  document.addEventListener('click', function(event) {
    const target = event.target;
    if (!target) return;
    
    const text = target.textContent ? target.textContent.toLowerCase() : '';
    const className = target.className ? (typeof target.className === 'string' ? target.className.toLowerCase() : '') : '';
    const id = target.id ? target.id.toLowerCase() : '';
    
    // Check if clicked element is an apply button
    if (text.includes('apply') || className.includes('apply') || id.includes('apply')) {
      console.log('Apply button clicked!');
      const jobData = extractJobData();
      console.log('Job data:', jobData);
      sendToPortal(jobData);
    }
  });
  
  console.log('Job Tracker extension loaded on:', window.location.hostname);
})();