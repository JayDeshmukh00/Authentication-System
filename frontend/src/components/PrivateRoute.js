import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

// ── PrivateRoute ──────────────────────────────────────────────────────────────
// Wraps any route that requires authentication.
// - While auth state is loading (checking token on mount): shows a spinner
// - If authenticated: renders the child component
// - If not authenticated: redirects to /login, preserving the intended URL
//   so the user is sent back after logging in (via location state)

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Spinner fullPage message="Verifying session..." />;
  }

  if (!isAuthenticated) {
    // Pass current location so LoginPage can redirect back after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default PrivateRoute;
