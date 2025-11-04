// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAWEz269t2vdzpFDqnuwzUiOFUcw7gDYfk",
  authDomain: "med-jit.firebaseapp.com",
  projectId: "med-jit",
  storageBucket: "med-jit.firebasestorage.app",
  messagingSenderId: "120745585105",
  appId: "1:120745585105:web:d81dece659097f1536d8f0",
  measurementId: "G-3P0Q8MVMQX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);

export { auth, analytics };
export default app;
