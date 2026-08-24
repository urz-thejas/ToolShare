import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { fetchMe, logout } from '../services/authService';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [dbUser, setDbUser] = useState(null);       // MongoDB user document
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Refresh user profile from MongoDB
  const refreshUser = useCallback(async () => {
    try {
      const data = await fetchMe();
      setDbUser(data.user);
    } catch (err) {
      console.error('Failed to refresh user profile:', err);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const data = await fetchMe();
          setDbUser(data.user);
        } catch (err) {
          // Profile might not exist in MongoDB yet (e.g. after database reset/restart)
          // Attempt automatic profile synchronization
          try {
            const token = await fbUser.getIdToken();
            const { data } = await api.post(
              '/api/auth/register',
              { name: fbUser.displayName || fbUser.email?.split('@')[0] || 'ToolShare User' },
              { headers: { Authorization: `Bearer ${token}` } }
            );
            setDbUser(data.user);
          } catch (syncErr) {
            console.warn('User profile auto-sync failed:', syncErr.message);
          }
        }
      } else {
        setDbUser(null);
      }
      setLoading(false);
    });

    // Handle global 401
    const handle401 = () => logout();
    window.addEventListener('auth:unauthorized', handle401);

    return () => {
      unsubscribe();
      window.removeEventListener('auth:unauthorized', handle401);
    };
  }, []);

  const signOut = async () => {
    await logout();
    setDbUser(null);
    setFirebaseUser(null);
  };

  const value = {
    firebaseUser,
    user: dbUser,           // MongoDB profile (name, role, isOwnerModeEnabled, etc.)
    loading,
    error,
    isAuthenticated: !!firebaseUser,
    isAdmin: dbUser?.role === 'admin',
    isOwnerMode: dbUser?.isOwnerModeEnabled === true,
    refreshUser,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
