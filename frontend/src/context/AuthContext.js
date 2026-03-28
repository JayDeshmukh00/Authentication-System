import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginUser, registerUser, getProfile } from '../services/api';

// ── Create context ────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

// ── AuthProvider — wraps the entire app ──────────────────────────────────────
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);       // Logged-in user object
  const [loading, setLoading] = useState(true); // True while verifying token on load
  const [error, setError] = useState(null);     // Auth error message

  // ── On mount: auto-login if a token exists in localStorage ─────────────────
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        // Verify token is still valid by fetching user profile
        const data = await getProfile();
        setUser(data.user);
      } catch {
        // Token is invalid/expired — clear storage
        localStorage.removeItem('authToken');
        localStorage.removeItem('authUser');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // ── Clear error helper ────────────────────────────────────────────────────
  const clearError = useCallback(() => setError(null), []);

  // ── register ──────────────────────────────────────────────────────────────
  const register = async (name, email, password) => {
    setError(null);
    setLoading(true);
    try {
      const data = await registerUser(name, email, password);
      // Save token and user to localStorage
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('authUser', JSON.stringify(data.user));
      setUser(data.user);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // ── login ─────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    setError(null);
    setLoading(true);
    try {
      const data = await loginUser(email, password);
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('authUser', JSON.stringify(data.user));
      setUser(data.user);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // ── logout ────────────────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    setUser(null);
    setError(null);
  };

  // ── Context value exposed to all children ─────────────────────────────────
  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ── Custom hook for easy context access ──────────────────────────────────────
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
