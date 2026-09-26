import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { api } from '../services/api';
import type { User } from '../types';

const STORAGE_KEY = 'foco-session';

export interface Session {
  token: string;
  user: User;
}

interface AuthContextValue {
  session: Session | null;
  login: (email: string, password: string) => Promise<Session>;
  register: (name: string, email: string, password: string) => Promise<void>;
  updateSessionUser: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * O conteúdo do localStorage pode estar corrompido (edição manual, sessão de
 * outra versão do app). Sem esta validação o JSON.parse derruba a renderização
 * inteira antes mesmo de a tela aparecer.
 */
function readStoredSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;

    const { token, user } = parsed as Partial<Session>;
    if (typeof token !== 'string' || !user || typeof user.id !== 'string') {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return { token, user };
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readStoredSession);

  const login = useCallback(async (email: string, password: string) => {
    const next = await api.login({ email, password });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSession(next);
    return next;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    await api.register({ name, email, password });
  }, []);

  const updateSessionUser = useCallback((user: User) => {
    setSession((current) => {
      if (!current) return current;
      const next = { ...current, user };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ session, login, register, updateSessionUser, logout }),
    [session, login, register, updateSessionUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth precisa estar dentro de <AuthProvider>.');
  return context;
}
