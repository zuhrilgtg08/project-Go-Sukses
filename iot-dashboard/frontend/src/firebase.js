import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// =====================================
// FIREBASE CONFIG
// =====================================

const firebaseConfig = {
  apiKey: "AIzaSyD6RDyUMv-AAMhVHkWIsBC0ht23gCURsRc",

  authDomain: "iot-air-monitoring-35ef3.firebaseapp.com",

  projectId: "iot-air-monitoring-35ef3",

  storageBucket: "iot-air-monitoring-35ef3.firebasestorage.app",

  messagingSenderId: "885190914408",

  appId: "1:885190914408:web:a125de5154e5c8f73926dd",
};

// =====================================
// INIT FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);

// =====================================
// FIRESTORE
// =====================================

export const auth = getAuth(app);
export const db = getFirestore(app);
