import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getFirestore,
  doc,
  onSnapshot,
  setDoc,
  enableIndexedDbPersistence
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC3v1d-Vy9rZJv3sOCPlXnPmL95aW7H2FI",
  authDomain: "familyapp-2f587.firebaseapp.com",
  projectId: "familyapp-2f587",
  storageBucket: "familyapp-2f587.firebasestorage.app",
  messagingSenderId: "8425185455",
  appId: "1:8425185455:web:9320478b7f6f89b6b6f45a",
  measurementId: "G-C437XHXP2G"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Optional offline cache for spotty mobile reception
enableIndexedDbPersistence(db).catch(() => {});

const boardRef = doc(db, "familyboards", "main-family");

// Expose helpers so the non-module app scripts can sync via Firestore merge
window.cloudBoard = {
  subscribe(onRemoteState) {
    return onSnapshot(boardRef, (snap) => {
      if (snap.exists()) {
        onRemoteState(snap.data());
      }
    });
  },
  async save(statePatch) {
    await setDoc(boardRef, {
      ...statePatch,
      updatedAt: Date.now()
    }, { merge: true });
  }
};

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
