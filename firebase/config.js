
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";



const firebaseConfig = {
  apiKey: "AIzaSyCndMc7p73NIqa06HojIwY-z7U55me8Al8",
  authDomain: "jollibee-e0ee5.firebaseapp.com",
  projectId: "jollibee-e0ee5",
  storageBucket: "jollibee-e0ee5.firebasestorage.app",
  messagingSenderId: "923015955702",
  appId: "1:923015955702:web:d27254d5d8f68de38f98d7"
};



const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

