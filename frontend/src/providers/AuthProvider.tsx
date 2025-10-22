"use client";

import { createContext, useContext, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '@/services/api';

interface AuthContextType {
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  token: null,
  loading: false,
  isAuthenticated: false,
});

export function AuthProvider({ children }: { children: React.Node }) {
  const auth = useAuth();

  // Set API token when it changes
  useEffect(() => {
    if (auth.token) {
      apiService.setAuthToken(auth.token);
    } else {
      apiService.clearAuthToken();
    }
  }, [auth.token]);

  // Load existing token on mount
  useEffect(() => {
    apiService.loadAuthToken();
  }, []);

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuthContext = () => useContext(AuthContext);
