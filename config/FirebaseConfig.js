// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: "anajak-ai.firebaseapp.com",
  projectId: "anajak-ai",
  storageBucket: "anajak-ai.firebasestorage.app",
  messagingSenderId: "627851533379",
  appId: "1:627851533379:web:3295e329d018f1d01408f6",
  measurementId: "G-Q4C2YTXBGS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app,'default');   