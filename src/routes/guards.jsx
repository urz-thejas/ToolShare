import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common';

/** Requires authenticated user */
export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingSpinner center />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
};

/** Requires owner mode enabled */
export const OwnerRoute = ({ children }) => {
  const { isAuthenticated, isOwnerMode, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingSpinner center />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!isOwnerMode) return <Navigate to="/profile" state={{ ownerRequired: true }} replace />;
  return children;
};

/** Requires admin role */
export const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingSpinner center />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
};

/** Redirect authenticated users away from auth pages */
export const GuestRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingSpinner center />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
};
