import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authApi,
  getStoredAuthUser,
  setStoredAuthUser,
  subscribeApiLogs,
} from '../services/api';
import type { ApiLogEntry, AuthUser, LoginPayload, RegisterPayload } from '../types/hemoflow';

interface AuthContextValue {
  user: AuthUser | null;
  apiLogs: ApiLogEntry[];
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredAuthUser());
  const [apiLogs, setApiLogs] = useState<ApiLogEntry[]>([]);

  useEffect(() => {
    return subscribeApiLogs(setApiLogs);
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const authenticated = await authApi.login(payload);
    setStoredAuthUser(authenticated);
    setUser(authenticated);
    return authenticated;
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthUser> => {
    const created = await authApi.register(payload);
    setStoredAuthUser(created);
    setUser(created);
    return created;
  }, []);

  const logout = useCallback(() => {
    setStoredAuthUser(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, apiLogs, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
