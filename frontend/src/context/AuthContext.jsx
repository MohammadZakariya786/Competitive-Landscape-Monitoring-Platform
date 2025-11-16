import React, { createContext, useEffect, useState } from 'react';
import { login as apiLogin, register as apiRegister } from '../api/authAPI';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [user, setUser] = useState(() => {
    const s = localStorage.getItem('user');
    return s ? JSON.parse(s) : null;
  });

  useEffect(() => {
    if (token) localStorage.setItem('token', token); else localStorage.removeItem('token');
    if (user) localStorage.setItem('user', JSON.stringify(user)); else localStorage.removeItem('user');
  }, [token, user]);

  async function login(email, password) {
    const res = await apiLogin({ email, password });
    if (res.success) {
      setToken(res.data.token);
      setUser(res.data.user);
    }
    return res;
  }

  async function register(name, email, password) {
    const res = await apiRegister({ name, email, password });
    if (res.success) {
      setToken(res.data.token);
      setUser(res.data.user);
    }
    return res;
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  return <AuthContext.Provider value={{ token, user, login, register, logout }}>{children}</AuthContext.Provider>;
}
