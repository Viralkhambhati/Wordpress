'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const { user: u } = await api.auth.me();
      setUser(u);
    } catch (e) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUser();
  }, [loadUser]);

  const login = async (data) => {
    const { user: u, token } = await api.auth.login(data);
    setUser(u);
    return { user: u, token };
  };

  const register = async (data) => {
    const { user: u, token } = await api.auth.register(data);
    setUser(u);
    return { user: u, token };
  };

  const logout = async () => {
    try { await api.auth.logout(); } catch (e) {}
    setUser(null);
  };

  const value = { user, loading, login, register, logout, isAuthenticated: !!user, isAdmin: user?.role === 'admin' };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
