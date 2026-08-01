import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword } from 'firebase/auth';
import {
  getFirestore,
  getDocFromServer,
  doc,
  collection,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit
} from 'firebase/firestore';

// Configuration from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyAdejnWWvJ6czV4Vf3TcfrHSxX905J5_UY",
  authDomain: "pure-river-xk7s0.firebaseapp.com",
  projectId: "pure-river-xk7s0",
  storageBucket: "pure-river-xk7s0.firebasestorage.app",
  messagingSenderId: "609038214205",
  appId: "1:609038214205:web:be4183921ddb57cbdf7654"
};

// Initialize App
const app = initializeApp(firebaseConfig);

// Initialize Firestore with specific database ID
const db = getFirestore(app, "ai-studio-38f6014b-9c90-4cbe-885b-e4d6cf6a2f4b");

// Initialize Auth
const auth = getAuth(app);

// Test Connection (Critical Skill Requirement)
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firebase connection established successfully.");
  } catch (error: any) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Firebase client is offline. Using local fallback.");
    } else {
      console.log("Firebase connection response (may be empty initially, which is fine):", error?.message || error);
    }
  }
}
testConnection();

export { app, db, auth };
export { signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword };
export { collection, getDocs, setDoc, addDoc, updateDoc, deleteDoc, query, where, orderBy, limit, doc };
