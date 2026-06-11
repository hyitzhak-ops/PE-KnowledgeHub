import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const ADMIN_SESSION_KEY = "pe_knowledgehub_admin";
const SESSION_MS = 8 * 60 * 60 * 1000;

interface AdminSession {
  expiresAt: number;
}

interface AdminAuthContextValue {
  isAdmin: boolean;
  loading: boolean;
  login: (password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function readStoredSession(): boolean {
  try {
    const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as AdminSession;
    if (Date.now() > parsed.expiresAt) {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function persistSession() {
  sessionStorage.setItem(
    ADMIN_SESSION_KEY,
    JSON.stringify({ expiresAt: Date.now() + SESSION_MS })
  );
}

function clearSession() {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIsAdmin(readStoredSession());
    setLoading(false);
  }, []);

  const login = useCallback(async (password: string) => {
    const expected = import.meta.env.VITE_ADMIN_PASSWORD;
    if (!expected) {
      return { ok: false, error: "Admin password is not configured on the server." };
    }
    if (password !== expected) {
      return { ok: false, error: "Incorrect password." };
    }

    persistSession();
    setIsAdmin(true);
    return { ok: true };
  }, []);

  const logout = useCallback(async () => {
    clearSession();
    setIsAdmin(false);
  }, []);

  const value = useMemo(
    () => ({ isAdmin, loading, login, logout }),
    [isAdmin, loading, login, logout]
  );

  return (
    <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return ctx;
}
