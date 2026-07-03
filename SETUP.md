# Setup Guide for The Eleven Squad (HTML/CSS/JS Version)

## How to Run
1. Install Node.js and npm (https://nodejs.org/)
2. Open terminal in this directory
3. Run a simple HTTP server, e.g., using Python:
   ```bash
   python -m http.server 8000
   ```
   OR using Node:
   ```bash
   npx http-server
   ```
4. Visit http://localhost:8000 in your browser

## Firebase Setup (Optional, for Authentication)
1. Go to https://console.firebase.google.com/
2. Create a new project
3. Enable Email/Password and Google sign-in in Authentication
4. Create a Firestore database
5. Copy your Firebase config and paste in `js/firebase-config.js`
