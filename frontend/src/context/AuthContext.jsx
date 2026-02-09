import React, { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { loginUser as loginApi } from '../services/api';
import { auth, googleProvider } from '../services/firebase';

const AuthContext = createContext();

export default AuthContext;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authTokens, setAuthTokens] = useState(() =>
    localStorage.getItem('access_token') || null
  );
  const [loading, setLoading] = useState(true);

  const loginUser = async (username, password) => {
    try {
      const response = await loginApi(username, password);
      if (response.status === 200) {
        const { access, refresh } = response.data;
        setAuthTokens(access);
        const decoded = jwtDecode(access);
        setUser(decoded);
        localStorage.setItem('access_token', access);
        localStorage.setItem('refresh_token', refresh);
        return { success: true, user: decoded };
      }
    } catch (error) {
      console.error('Login failed', error);
      const msg =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        'Invalid credentials.';
      return { success: false, message: msg };
    }
    return { success: false, message: 'Unexpected error.' };
  };

  const logoutUser = () => {
    setAuthTokens(null);
    setUser(null);
    setFirebaseUser(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    signOut(auth).catch(() => null);
  };

  const googleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return { success: true, user: result.user };
    } catch (error) {
      return { success: false, message: error.message || 'Google sign-in failed.' };
    }
  };

  useEffect(() => {
    if (authTokens) {
      try {
        setUser(jwtDecode(authTokens));
      } catch {
        logoutUser();
      }
    }

    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser || null);
    });

    setLoading(false);
    return () => unsub();
  }, [authTokens]);

  const contextData = {
    user,
    authTokens,
    firebaseUser,
    loginUser,
    googleSignIn,
    logoutUser,
  };

  return (
    <AuthContext.Provider value={contextData}>
      {loading ? null : children}
    </AuthContext.Provider>
  );
};
