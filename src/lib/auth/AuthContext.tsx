'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { AdminUser, AuthState } from '@/types/auth';
import { setStoredToken, getStoredToken, clearStoredToken } from '@/lib/api/client';
import { env } from '@/lib/config/env';

interface AuthContextType extends AuthState {
  loginWithEmail: (email: string, pass: string) => Promise<void>;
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

  // Check initial stored token session on startup
  useEffect(() => {
    const initAuth = async () => {
      const token = getStoredToken();
      if (!token) {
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
        const res = await fetch(`${env.NEXT_PUBLIC_API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });

        if (!res.ok) {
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

        const json = await res.json();
        const userData = json.data?.user;

        if (userData && userData.role === 'admin') {
          setState({
            user: {
              id: userData.id || userData._id,
              email: userData.email,
              name: userData.name || 'KnockMedic Admin',
              role: 'admin',
              firebaseUid: userData.firebaseUid || 'admin_env',
            },
            idToken: token,
            isLoading: false,
            isAuthenticated: true,
            isAdmin: true,
            error: null,
          });
        } else {
          clearStoredToken();
          setState({
            user: null,
            idToken: null,
            isLoading: false,
            isAuthenticated: false,
            isAdmin: false,
            error: 'Access restricted to admin accounts',
          });
        }
      } catch {
        // Fallback for offline dev or server restart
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

    initAuth();
  }, []);

  const loginWithEmail = async (email: string, pass: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const res = await fetch(`${env.NEXT_PUBLIC_API_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Invalid email or password');
      }

      const { accessToken, user } = json.data;
      setStoredToken(accessToken);

      const adminUser: AdminUser = {
        id: user.id || user._id,
        email: user.email,
        name: user.name || 'KnockMedic Admin',
        role: 'admin',
        firebaseUid: 'admin_env',
      };

      setState({
        user: adminUser,
        idToken: accessToken,
        isLoading: false,
        isAuthenticated: true,
        isAdmin: true,
        error: null,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      clearStoredToken();
      setState({
        user: null,
        idToken: null,
        isLoading: false,
        isAuthenticated: false,
        isAdmin: false,
        error: msg,
      });
      throw err;
    }
  };

  const logout = async () => {
    try {
      const token = getStoredToken();
      await fetch(`${env.NEXT_PUBLIC_API_URL}/admin/logout`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: 'include',
      });
    } catch (err) {
      console.warn('Logout endpoint notification failed:', err);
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
