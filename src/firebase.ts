import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Validate all required env vars are present at startup
const requiredVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
];

requiredVars.forEach((key) => {
  if (!import.meta.env[key as keyof ImportMetaEnv]) {
    console.error(`Missing required environment variable: ${key}`);
  }
});

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
// Hardcoded ai-studio database ID if needed, but let's default it to what it was:
export const db = getFirestore(app, "ai-studio-2ba7f048-2226-4cee-81ce-a0b3531b0b3f");
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
