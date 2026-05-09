import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import * as dotenv from 'dotenv';

dotenv.config();

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const dbId = "ai-studio-2ba7f048-2226-4cee-81ce-a0b3531b0b3f";
const db = getFirestore(app, dbId);

async function checkData() {
  console.log(`Checking database: ${dbId}`);
  try {
    const snap = await getDocs(collection(db, 'users'));
    console.log(`Found ${snap.docs.length} users:`);
    snap.forEach(doc => console.log(`- User ${doc.id}: ${doc.data().email}`));
    
    const casesSnap = await getDocs(collection(db, 'cases'));
    console.log(`Found ${casesSnap.docs.length} cases:`);
    casesSnap.forEach(doc => console.log(`- Case ${doc.id}: ${doc.data().status}`));
  } catch (e) {
    console.error('Check failed:', e);
  }
}

checkData().catch(console.error);
