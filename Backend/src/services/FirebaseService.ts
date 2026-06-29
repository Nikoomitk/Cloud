import * as path from 'path';

// CLIENT SDK
import { initializeApp as initClientApp } from 'firebase/app';
import { getStorage as getClientStorage } from 'firebase/storage';

// ADMIN SDK
import { cert, initializeApp as initAdminApp } from 'firebase-admin/app';
import { getStorage as getAdminStorage } from 'firebase-admin/storage';

import { env } from '../config/configENV';

// Firebase configuration for public client SDK
export const firebaseConfig = {
    apiKey: env.FIREBASE_API_KEY,
    authDomain: env.FIREBASE_AUTH_DOMAIN,
    projectId: env.FIREBASE_PROJECT_ID,
    storageBucket: env.FIREBASE_STORAGE_BUCKET_CLIENT,
    messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID,
    appId: env.FIREBASE_APP_ID,
};

// Initialize the client SDK
// Used for upload/download operations
const clientApp = initClientApp(firebaseConfig);
export const clientStorage = getClientStorage(clientApp);

// Load the service account key for admin SDK
const serviceAccount = require(path.resolve(
    './src/config/firebaseServiceAccountKey.json'
));

// Initialize Firebase Admin SDK
// Used for privileged operations such as video streaming
const adminApp = initAdminApp({
    credential: cert(serviceAccount),
    storageBucket: env.FIREBASE_STORAGE_BUCKET_ADMIN,
});
export const adminStorage = getAdminStorage(adminApp);
