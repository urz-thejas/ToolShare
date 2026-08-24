import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import api from './api';

/**
 * Register a new user with email/password.
 * 1. Create Firebase account
 * 2. Update Firebase display name
 * 3. POST profile to our backend (creates MongoDB user doc)
 */
export const registerWithEmail = async ({ name, email, password, phone }) => {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });

  const idToken = await credential.user.getIdToken();
  const { data } = await api.post(
    '/api/auth/register',
    { name, phone },
    { headers: { Authorization: `Bearer ${idToken}` } }
  );
  return data;
};

/**
 * Sign in with email/password via Firebase and ensure MongoDB user profile exists
 */
export const loginWithEmail = async (email, password) => {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const idToken = await credential.user.getIdToken();

  // Ensure user doc exists in MongoDB (upsert / sync)
  await api.post(
    '/api/auth/register',
    { name: credential.user.displayName || credential.user.email },
    { headers: { Authorization: `Bearer ${idToken}` } }
  );

  return credential.user;
};

/**
 * Sign in / register with Google OAuth
 */
export const loginWithGoogle = async () => {
  const credential = await signInWithPopup(auth, googleProvider);
  const idToken = await credential.user.getIdToken();

  // Ensure user doc exists in MongoDB (upsert)
  await api.post(
    '/api/auth/register',
    { name: credential.user.displayName || credential.user.email },
    { headers: { Authorization: `Bearer ${idToken}` } }
  );
  return credential.user;
};

/**
 * Sign out the current user
 */
export const logout = async () => {
  await signOut(auth);
};

/**
 * Send password reset email via Firebase
 */
export const sendPasswordReset = async (email) => {
  await sendPasswordResetEmail(auth, email);
};

/**
 * Fetch current user profile from MongoDB
 */
export const fetchMe = async () => {
  const { data } = await api.get('/api/auth/me');
  return data;
};
