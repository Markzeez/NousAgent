import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { User } from "@/types";
import { authApi, tokenManager } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  register: (data: { name: string; email: string; password: string; role: string }) => Promise<string | null>;
  requestPasswordReset: (email: string) => Promise<string | null>;
  resetPassword: (token: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  login: async () => null,
  register: async () => null,
  requestPasswordReset: async () => null,
  resetPassword: async () => null,
  logout: async () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = tokenManager.getToken();
      const storedUser = localStorage.getItem("auth_user");

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          // Refresh user data from server
          const freshUser = await authApi.me();
          setUser(freshUser);
          localStorage.setItem("auth_user", JSON.stringify(freshUser));
        } catch {
          // Token invalid, clear storage
          tokenManager.clearToken();
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  async function login(email: string, password: string): Promise<string | null> {
    try {
      const response = await authApi.login({ email, password });
      setToken(response.token);
      setUser(response.user);
      tokenManager.setToken(response.token);
      localStorage.setItem("auth_user", JSON.stringify(response.user));
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Login failed";
    }
  }

  async function register(data: { name: string; email: string; password: string; role: string }): Promise<string | null> {
    try {
      const response = await authApi.register(data);
      setToken(response.token);
      setUser(response.user);
      tokenManager.setToken(response.token);
      localStorage.setItem("auth_user", JSON.stringify(response.user));
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Registration failed";
    }
  }

  async function requestPasswordReset(email: string): Promise<string | null> {
    try {
      await authApi.requestPasswordReset(email);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Failed to send reset email";
    }
  }

  async function resetPassword(token: string, password: string): Promise<string | null> {
    try {
      await authApi.resetPassword(token, password);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Failed to reset password";
    }
  }

  async function logout() {
    tokenManager.clearToken();
    setToken(null);
    setUser(null);
  }

  async function refreshUser() {
    if (!tokenManager.getToken()) return;
    try {
      const freshUser = await authApi.me();
      setUser(freshUser);
      localStorage.setItem("auth_user", JSON.stringify(freshUser));
    } catch {
      // Token expired
      logout();
    }
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, requestPasswordReset, resetPassword, logout, refreshUser }}>{
      children
    }</AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}