
import { Platform } from 'react-native';

import { initializeApp } from 'firebase/app';

import {
  initializeAuth,
  getAuth,
} from 'firebase/auth';

// @ts-ignore - Firebase React Native persistence export is missing from its TypeScript declarations.
import { getReactNativePersistence } from 'firebase/auth';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBCQvT89wfs5VD6otSiz66jKmXSUEPyibw',
  authDomain: 'the-olive-table.firebaseapp.com',
  projectId: 'the-olive-table',
  storageBucket: 'the-olive-table.firebasestorage.app',
  messagingSenderId: '886829105671',
  appId: '1:886829105671:web:e0a0e6ee65ff1bced6e0a2',
};

const app = initializeApp(firebaseConfig);

export const auth =
  Platform.OS === 'web'
    ? getAuth(app)
    : initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });

export const db = getFirestore(app);
