import { useEffect, type ReactNode } from "react";
import { create } from "zustand";
import type { User } from "@/types";
import { authApi, tokenManager } from "@/lib/api";

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<string | null>;
  register: (data: { name: string; email: string; password: string; role: string }) => Promise<string | null>;
  requestPasswordReset: (email: string) => Promise<string | null>;
  resetPassword: (token: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  loading: true,

  initialize: async () => {
    const storedToken = tokenManager.getToken();
    const storedUser = localStorage.getItem("auth_user");

    if (!storedToken || !storedUser) {
      set({ loading: false });
      return;
    }

    try {
      const user = JSON.parse(storedUser) as User;
      set({ token: storedToken, user });

      const freshUser = await authApi.me();
      set({ user: freshUser });
      localStorage.setItem("auth_user", JSON.stringify(freshUser));
    } catch {
      tokenManager.clearToken();
      set({ token: null, user: null });
    } finally {
      set({ loading: false });
    }
  },

  login: async (email, password) => {
    try {
      const response = await authApi.login({ email, password });
      tokenManager.setToken(response.token);
      localStorage.setItem("auth_user", JSON.stringify(response.user));
      set({ token: response.token, user: response.user });
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Login failed";
    }
  },

  register: async (data) => {
    try {
      const response = await authApi.register(data);
      tokenManager.setToken(response.token);
      localStorage.setItem("auth_user", JSON.stringify(response.user));
      set({ token: response.token, user: response.user });
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Registration failed";
    }
  },

  requestPasswordReset: async (email) => {
    try {
      await authApi.requestPasswordReset(email);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Failed to send reset email";
    }
  },

  resetPassword: async (token, password) => {
    try {
      await authApi.resetPassword(token, password);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Failed to reset password";
    }
  },

  logout: async () => {
    tokenManager.clearToken();
    set({ token: null, user: null });
  },

  refreshUser: async () => {
    if (!tokenManager.getToken()) return;

    try {
      const freshUser = await authApi.me();
      set({ user: freshUser });
      localStorage.setItem("auth_user", JSON.stringify(freshUser));
    } catch {
      await useAuthStore.getState().logout();
    }
  },
}));

export function AuthProvider({ children }: { children: ReactNode }) {
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  return children;
}

export function useAuth() {
  return useAuthStore();
}
