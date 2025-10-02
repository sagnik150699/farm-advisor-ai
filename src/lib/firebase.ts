import { initializeApp, getApp, getApps } from 'firebase/app';

const firebaseConfig = {
  "projectId": "farm-advisor-ai-51172076-2e1c1",
  "appId": "1:1058648451408:web:2c3bb175060cd1a9f0a455",
  "storageBucket": "farm-advisor-ai-51172076-2e1c1.firebasestorage.app",
  "apiKey": "REPLACE_WITH_YOUR_FIREBASE_WEB_API_KEY",
  "authDomain": "farm-advisor-ai-51172076-2e1c1.firebaseapp.com",
  "measurementId": "G-559D3G332G",
  "messagingSenderId": "1058648451408"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export { app, firebaseConfig };
