import { initializeApp } from "firebase/app";

import {
  initializeAuth,
  getReactNativePersistence,
} from "firebase/auth";

import AsyncStorage
from "@react-native-async-storage/async-storage";

import {
  getFirestore,
} from "firebase/firestore";

const firebaseConfig = {

  apiKey:
    "AIzaSyB_jBJqX5Ga6tJJJV8DEPq-dE3dUA74nxI",

  authDomain:
    "friendly-reminder-jumailohero.firebaseapp.com",

  projectId:
    "friendly-reminder-jumailohero",

  storageBucket:
    "friendly-reminder-jumailohero.appspot.com",

  messagingSenderId:
    "75427554757",

  appId:
    "1:75427554757:android:86338933f8a787f20dd7ac",
};

const app =
  initializeApp(firebaseConfig);

export const auth =
  initializeAuth(app, {

    persistence:
      getReactNativePersistence(
        AsyncStorage
      ),
  });

export const db =
  getFirestore(app);

export default app;