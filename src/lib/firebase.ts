'use server';

import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  "projectId": "farm-advisor-ai-51172076-2e1c1",
  "appId": "1:1058648451408:web:2c3bb175060cd1a9f0a455",
  "storageBucket": "farm-advisor-ai-51172076-2e1c1.firebasestorage.app",
  "apiKey": "AIzaSyBzsrR05vucaoPmzDy_9uH6bJyH6QyXlT0",
  "authDomain": "farm-advisor-ai-51172076-2e1c1.firebaseapp.com",
  "measurementId": "G-559D3G332G",
  "messagingSenderId": "1058648451408"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
if (typeof window !== 'undefined') {
  getAnalytics(app);
}


export { app };
