import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAtTawEhfPlDwdrLbSw-a8ozTRbc9hyx6U",
  authDomain: "event-reminder-app-94495.firebaseapp.com",
  projectId: "event-reminder-app-94495",
  storageBucket: "event-reminder-app-94495.firebasestorage.app",
  messagingSenderId: "19599053171",
  appId: "1:19599053171:web:f90eef5e5415fdb5da7506",
  measurementId: "G-Y082EZGFDN"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app); 
