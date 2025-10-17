// src/firebaseConfig.ts
// FIX: Refactored to use Firebase v8 API to resolve module export errors.
import firebase from 'firebase/app';
import 'firebase/firestore';
import 'firebase/auth';

// TODO: Replace with your app's Firebase project configuration
const firebaseConfig = {
  apiKey: process.env.API_KEY,
  authDomain: process.env.AUTH_DOMAIN,
  projectId: process.env.PROJECT_ID,
  storageBucket: process.env.STORAGE_BUCKET,
  messagingSenderId: process.env.MESSAGING_SENDER_ID,
  appId: process.env.APP_ID
};

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const app = firebase.app();
const db = firebase.firestore();
const auth = firebase.auth();

export { app, db, auth };