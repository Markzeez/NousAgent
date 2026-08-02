import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { AuthUser } from "@/types";
import { supabase } from "@/lib/supabase";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  login: async () => null,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const syncSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const authUser = session?.user;

      if (authUser) {
        setToken(session.access_token);
        setUser({
          id: authUser.id,
          name: authUser.user_metadata?.name ?? authUser.email ?? "User",
          email: authUser.email ?? "",
          role: authUser.user_metadata?.role ?? "PATIENT",
          isVerified: authUser.user_metadata?.isVerified ?? false,
        });
      } else {
        setToken(null);
        setUser(null);
      }

      setLoading(false);
    };

    syncSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setToken(session.access_token);
        setUser({
          id: session.user.id,
          name: session.user.user_metadata?.name ?? session.user.email ?? "User",
          email: session.user.email ?? "",
          role: session.user.user_metadata?.role ?? "PATIENT",
          isVerified: session.user.user_metadata?.isVerified ?? false,
        });
      } else {
        setToken(null);
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function login(email: string, password: string): Promise<string | null> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return error.message || "Login failed";

    const session = data.session;
    const authUser = data.user;

    if (session && authUser) {
      setToken(session.access_token);
      setUser({
        id: authUser.id,
        name: authUser.user_metadata?.name ?? authUser.email ?? "User",
        email: authUser.email ?? "",
        role: authUser.user_metadata?.role ?? "PATIENT",
        isVerified: authUser.user_metadata?.isVerified ?? false,
      });
    }

    return null;
  }

  async function logout() {
    await supabase.auth.signOut();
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
