import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authApi } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string, confirmPassword: string) => Promise<void>;
  loginWithGmail: (data: { email: string; password: string; full_name?: string; avatar_url?: string; google_id?: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateUser: (updated: User) => void;
}

const getStoredItem = (key: string): string | null => {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
};

const setStoredItem = (key: string, value: string): void => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {}
};

const removeStoredItem = (key: string): void => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {}
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(getStoredItem('token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentUser = async () => {
    try {
      const storedToken = getStoredItem('token');
      if (storedToken) {
        const res = await authApi.getMe();
        setUser(res.data);
      }
    } catch (err) {
      removeStoredItem('token');
      removeStoredItem('user');
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.login({ email, password });
      const { access_token, user: loggedUser } = res.data;
      setStoredItem('token', access_token);
      setStoredItem('user', JSON.stringify(loggedUser));
      setToken(access_token);
      setUser(loggedUser);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (fullName: string, email: string, password: string, confirmPassword: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.register({
        full_name: fullName,
        email,
        password,
        confirm_password: confirmPassword,
      });
      const { access_token, user: registeredUser } = res.data;
      setStoredItem('token', access_token);
      setStoredItem('user', JSON.stringify(registeredUser));
      setToken(access_token);
      setUser(registeredUser);
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGmail = async (data: { email: string; password: string; full_name?: string; avatar_url?: string; google_id?: string }) => {
    setIsLoading(true);
    try {
      const res = await authApi.loginWithGmail(data);
      const { access_token, user: loggedUser } = res.data;
      setStoredItem('token', access_token);
      setStoredItem('user', JSON.stringify(loggedUser));
      setToken(access_token);
      setUser(loggedUser);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authApi.logout().catch(() => {});
    removeStoredItem('token');
    removeStoredItem('user');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    await fetchCurrentUser();
  };

  const updateUser = (updated: User) => {
    setUser(updated);
    setStoredItem('user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        loginWithGmail,
        logout,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
