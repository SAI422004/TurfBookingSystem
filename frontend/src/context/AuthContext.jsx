import { createContext, useContext, useState, useEffect } from 'react';
import { authApi, walletApi } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch {}
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await authApi.login({ email, password });
    localStorage.setItem('token', data.accessToken);
    const userData = { id: data.userId, email: data.email, name: data.name, role: data.role };
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    // Auto-create wallet
    try { await walletApi.create(data.userId); } catch {}
    return userData;
  };

  const register = async (formData) => {
    const { data } = await authApi.register(formData);
    localStorage.setItem('token', data.accessToken);
    const userData = { id: data.userId, email: data.email, name: data.name, role: data.role };
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    // Auto-create wallet
    try { await walletApi.create(data.userId); } catch {}
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
