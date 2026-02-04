# Job Application Tracker - MERN Stack with TypeScript

## Overview
This system tracks job applications across all websites using a Chrome extension that sends data to a MERN stack portal with TypeScript.

## Tech Stack
- **M**ongoDB - Database
- **E**xpress.js - Backend API
- **R**eact - Frontend UI
- **N**ode.js - Runtime
- **TypeScript** - Type safety

## Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)
- Chrome browser

### 2. Backend Setup
```bash
cd backend
npm install
npm run dev
```
Server runs on http://localhost:5000

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on http://localhost:3000

### 4. Chrome Extension Installation
1. Open Chrome → `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" → Select `extension` folder

### 5. Usage
- Extension auto-tracks when you click "Apply" on any job site
- View all applications at http://localhost:3000
- Update status, filter, and manage applications

## File Structure
```
job_tracker/
├── backend/
│   ├── src/
│   │   ├── models/Application.ts
│   │   ├── routes/applications.ts
│   │   ├── server.ts
│   │   └── types.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   └── types.ts
│   ├── package.json
│   └── vite.config.ts
└── extension/
    ├── manifest.json
    ├── content.js
    ├── background.js
    ├── popup.html
    └── popup.js
```

## Features
✅ TypeScript for type safety
✅ MongoDB for scalable data storage
✅ React for modern UI
✅ Auto job application tracking
✅ Cross-website compatibility
✅ Real-time status updates
✅ Responsive design