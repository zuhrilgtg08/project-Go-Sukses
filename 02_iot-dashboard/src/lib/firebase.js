import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// =====================================================
// KONFIGURASI FIREBASE
// Memakai project yang sama dengan dashboard lama
// (iot-air-monitoring-35ef3) — Auth + Firestore.
// =====================================================
export const firebaseConfig = {
  apiKey: "AIzaSyD6RDyUMv-AAMhVHkWIsBC0ht23gCURsRc",
  authDomain: "iot-air-monitoring-35ef3.firebaseapp.com",
  projectId: "iot-air-monitoring-35ef3",
  storageBucket: "iot-air-monitoring-35ef3.firebasestorage.app",
  messagingSenderId: "885190914408",
  appId: "1:885190914408:web:a125de5154e5c8f73926dd",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
