import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD9A6XKXfWLURwQcu7dlUncUqsXe5JCsqE",
  authDomain: "wvpeachfest-b1fae.firebaseapp.com",
  projectId: "wvpeachfest-b1fae",
  storageBucket: "wvpeachfest-b1fae.firebasestorage.app",
  messagingSenderId: "403856379205",
  appId: "1:403856379205:web:fdbf9ea18d27332fac822c",
  measurementId: "G-D3FN8S0SBB"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
