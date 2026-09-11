// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBzvKnW5dueod1-ubj3wRyehIXTtLON0m8",
  authDomain: "zapshift-8f9b1.firebaseapp.com",
  projectId: "zapshift-8f9b1",
  storageBucket: "zapshift-8f9b1.firebasestorage.app",
  messagingSenderId: "216001978594",
  appId: "1:216001978594:web:a17f5ae90ccaad3bc7bebb"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Configure Google Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Export the app instance
export default app;
