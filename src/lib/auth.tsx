import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { AuthUser } from "@/types";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  login: async () => null,
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("medcon-token");
    const storedUser = localStorage.getItem("medcon-user");
    if (stored && storedUser) {
      setToken(stored);
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("medcon-token");
        localStorage.removeItem("medcon-user");
      }
    }
    setLoading(false);
  }, []);

  async function login(email: string, password: string): Promise<string | null> {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) return data.error || "Login failed";
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem("medcon-token", data.token);
    localStorage.setItem("medcon-user", JSON.stringify(data.user));
    return null;
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem("medcon-token");
    localStorage.removeItem("medcon-user");
    localStorage.removeItem("medcon-subscription");
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
