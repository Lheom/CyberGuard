import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, getDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

async function checkUser(uid: string) {
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  
  console.log(`Checking user ${uid}...`);
  const userDoc = await getDoc(doc(db, "users", uid));
  if (userDoc.exists()) {
    console.log("User Data:", JSON.stringify(userDoc.data(), null, 2));
  } else {
    console.log("User document not found.");
  }
}

// UID from metadata if available, but I'll try to find the user by email too
async function findUserByEmail(email: string) {
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  
  console.log(`Searching for user with email ${email}...`);
  const q = collection(db, "users");
  const snap = await getDocs(q);
  snap.forEach(doc => {
    const data = doc.data();
    if (data.email?.toLowerCase() === email.toLowerCase()) {
      console.log(`Found User [${doc.id}]:`, JSON.stringify(data, null, 2));
    }
  });
}

const email = process.argv[2] || "leomeehal@gmail.com";
findUserByEmail(email).catch(console.error);
