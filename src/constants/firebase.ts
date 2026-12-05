
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  initializeAuth,
  getAuth,
  // @ts-expect-error Firebase SDK 12 TypeScript export issue
  getReactNativePersistence,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDIgNNgkueN_Ob8yw-vvIRk5rE8dqplqDk",
  authDomain: "pocketmap-d0259.firebaseapp.com",
  projectId: "pocketmap-d0259",
  storageBucket: "pocketmap-d0259.firebasestorage.app",
  messagingSenderId: "422372148038",
  appId: "1:422372148038:web:e48a53de1d7e432da8db47",
};

const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();

export const auth =
  Platform.OS === "web"
    ? getAuth(app)
    : initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });

export const db = getFirestore(app);

export default app;
