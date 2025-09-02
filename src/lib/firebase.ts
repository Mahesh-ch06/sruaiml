// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAOKxwMcsDipfEA6_74Y_ltODcgQ6GMm0M",
  authDomain: "aiml---club.firebaseapp.com",
  projectId: "aiml---club",
  storageBucket: "aiml---club.firebasestorage.app",
  messagingSenderId: "731544897416",
  appId: "1:731544897416:web:c5ed4b427288376df79c3d",
  measurementId: "G-P6E2H1VS01"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export { analytics };

export default app;
