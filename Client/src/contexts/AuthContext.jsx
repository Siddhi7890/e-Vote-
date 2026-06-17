import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { ADMIN_KEY, TOKEN_KEY } from '../utils/constants';
import { getItem, removeItem, setItem } from '../utils/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => getItem(ADMIN_KEY));
  const [token, setToken] = useState(() => getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(!!getItem(TOKEN_KEY));
  const [error, setError] = useState(null);

  const isAuthenticated = !!token;

  const login = useCallback(async (username, password) => {
    setError(null);
    const response = await authService.login(username, password);
    const { token: newToken, admin: adminData } = response.data;

    setToken(newToken);
    setAdmin(adminData);
    setItem(TOKEN_KEY, newToken);
    setItem(ADMIN_KEY, adminData);

    return response;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setAdmin(null);
    removeItem(TOKEN_KEY);
    removeItem(ADMIN_KEY);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token) return null;
    const response = await authService.getProfile();
    setAdmin(response.data);
    setItem(ADMIN_KEY, response.data);
    return response.data;
  }, [token]);

  useEffect(() => {
    const initAuth = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        await refreshProfile();
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, [token, refreshProfile, logout]);

  const value = useMemo(
    () => ({
      admin,
      token,
      loading,
      error,
      isAuthenticated,
      login,
      logout,
      refreshProfile,
      setError,
    }),
    [admin, token, loading, error, isAuthenticated, login, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
