'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import { AdminUser, AuthState } from '@/types/auth';
import { setStoredToken, clearStoredToken } from '@/lib/api/client';
import { env } from '@/lib/config/env';

interface AuthContextType extends AuthState {
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    idToken: null,
    isLoading: true,
    isAuthenticated: false,
    isAdmin: false,
    error: null,
  });

  const handleUserSession = async (firebaseUser: FirebaseUser | null) => {
    if (!firebaseUser) {
      clearStoredToken();
      setState({
        user: null,
        idToken: null,
        isLoading: false,
        isAuthenticated: false,
        isAdmin: false,
        error: null,
      });
      return;
    }

    try {
      const idToken = await firebaseUser.getIdToken(true);
      const tokenResult = await firebaseUser.getIdTokenResult();

      // Check for admin claim or verify via backend
      let role = (tokenResult.claims.role as string) || null;

      // Verify with backend Express API
      const res = await fetch(`${env.NEXT_PUBLIC_API_URL}/auth/firebase`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });

      if (!res.ok) {
        const errorJson = await res.json().catch(() => ({}));
        throw new Error(errorJson.message || 'Failed to authenticate with backend server');
      }

      const resJson = await res.json();
      const backendUser = resJson.data?.user;
      const backendToken = resJson.data?.accessToken || idToken;

      role = backendUser?.role || role;

      // Admin verification gate: Must have role === 'admin'
      if (role !== 'admin') {
        await firebaseSignOut(auth);
        clearStoredToken();
        setState({
          user: null,
          idToken: null,
          isLoading: false,
          isAuthenticated: false,
          isAdmin: false,
          error: 'Access denied. Account does not have admin privileges.',
        });
        return;
      }

      setStoredToken(backendToken);

      const adminUser: AdminUser = {
        id: backendUser?.id || firebaseUser.uid,
        email: firebaseUser.email,
        name: backendUser?.name || firebaseUser.displayName || 'KnockMedic Admin',
        avatar: backendUser?.avatar || firebaseUser.photoURL,
        role: 'admin',
        firebaseUid: firebaseUser.uid,
      };

      setState({
        user: adminUser,
        idToken: backendToken,
        isLoading: false,
        isAuthenticated: true,
        isAdmin: true,
        error: null,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      console.error('Auth verification error:', msg);
      await firebaseSignOut(auth);
      clearStoredToken();
      setState({
        user: null,
        idToken: null,
        isLoading: false,
        isAuthenticated: false,
        isAdmin: false,
        error: msg,
      });
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      handleUserSession(firebaseUser);
    });
    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, pass: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      await handleUserSession(cred.user);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid credentials';
      setState((prev) => ({ ...prev, isLoading: false, error: msg }));
      throw err;
    }
  };

  const loginWithGoogle = async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await handleUserSession(cred.user);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google authentication failed';
      setState((prev) => ({ ...prev, isLoading: false, error: msg }));
      throw err;
    }
  };

  const logout = async () => {
    setState((prev) => ({ ...prev, isLoading: true }));
    try {
      await firebaseSignOut(auth);
    } finally {
      clearStoredToken();
      setState({
        user: null,
        idToken: null,
        isLoading: false,
        isAuthenticated: false,
        isAdmin: false,
        error: null,
      });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        loginWithEmail,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
