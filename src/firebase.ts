import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";

// Config from firebase-applet-config.json
const firebaseConfig = {
  projectId: "carbide-tine-njlsj",
  appId: "1:68579233605:web:b0bd7a7934b8782832f82c",
  apiKey: "AIzaSyAu0-HZMGT-ko3ochEt8bQZHccnQYNZ9BA",
  authDomain: "carbide-tine-njlsj.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-9f71e8be-4b9d-4604-b87d-b1b2f79d1a51",
  storageBucket: "carbide-tine-njlsj.firebasestorage.app",
  messagingSenderId: "68579233605",
  measurementId: ""
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Use custom database ID in firestore initialization
export const db = initializeFirestore(app, {}, firebaseConfig.firestoreDatabaseId || "(default)");
