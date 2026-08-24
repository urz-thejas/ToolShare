const { initializeApp, getApps, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

if (!getApps().length) {
  const projectId = process.env.FIREBASE_PROJECT_ID || 'community-tool-rental-platform';

  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
      projectId: projectId,
    });
  } else {
    console.warn('Firebase Admin credentials not provided in .env. Initializing default app without credentials for dev mock fallback.');
    initializeApp({
      projectId: projectId,
    });
  }
}

const auth = getAuth();

module.exports = { auth };
