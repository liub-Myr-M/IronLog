import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
const firebaseConfig = {
  apiKey: 'AIzaSyD0Yx8LnOmmtIEkfpFSCYIX0LXEzOq8JxU',
  authDomain: 'iron-bfe80.firebaseapp.com',
  projectId: 'iron-bfe80',
  storageBucket: 'iron-bfe80.firebasestorage.app',
  messagingSenderId: '9397094312',
  appId: '1:9397094312:web:bf6f4818122bf9f4bd7f9d',
  measurementId: 'G-W89LV5ZN4Y',
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
