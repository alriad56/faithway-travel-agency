
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyD5vCZJ96WUNKN-GFBVN0f3GoEO5V1YMbc",
        authDomain: "faithway-travel-agency.firebaseapp.com",
        projectId: "faithway-travel-agency",
        storageBucket: "faithway-travel-agency.firebasestorage.app",
        messagingSenderId: "1015664262933",
        appId: "1:1015664262933:web:2fa65b41426a368d24331c"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
