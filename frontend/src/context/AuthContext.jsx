import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiService, setCsrfToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      const res = await apiService.me();
      setUser(res.data.user);
      if (res.data.csrfToken) setCsrfToken(res.data.csrfToken);
    } catch {
      setUser(null);
      setCsrfToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (credentials) => {
    const res = await apiService.login(credentials);
    setUser(res.data.user);
    if (res.data.csrfToken) setCsrfToken(res.data.csrfToken);
    return res.data.user;
  };

  const logout = async () => {
    try {
      await apiService.logout();
    } finally {
      setUser(null);
      setCsrfToken(null);
    }
  };

  const hasPermission = useCallback(
    (perm) => {
      if (!user) return false;
      if (user.role?.name === 'SUPER_ADMIN') return true;
      return Array.isArray(user.permissions) && user.permissions.includes(perm);
    },
    [user]
  );

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: Boolean(user), login, logout, checkSession, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
