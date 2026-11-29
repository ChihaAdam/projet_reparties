import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  clearSession,
  readSession,
  saveSession,
  UNAUTHORIZED_EVENT,
  type Session,
} from '../auth/session';
import { authService, type LoginInput, type RegisterInput } from '../services/authService';

type AuthContextValue = {
  session: Session | null;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(() => readSession());

  // Le cache de requêtes appartient à la session courante : il doit être vidé
  // avant chaque changement d'identité pour ne jamais afficher les données
  // d'un autre utilisateur.
  const activateSession = useCallback(
    (nextSession: Session | null) => {
      queryClient.clear();
      if (nextSession) {
        saveSession(nextSession);
      } else {
        clearSession();
      }
      setSession(nextSession);
    },
    [queryClient],
  );

  useEffect(() => {
    const handleUnauthorized = () => {
      activateSession(null);
    };

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [activateSession]);

  const login = useCallback(
    async (input: LoginInput) => {
      const nextSession = await authService.login(input);
      activateSession(nextSession);
    },
    [activateSession],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const nextSession = await authService.register(input);
      activateSession(nextSession);
    },
    [activateSession],
  );

  const logout = useCallback(() => {
    activateSession(null);
  }, [activateSession]);

  const value = useMemo<AuthContextValue>(
    () => ({ session, isAuthenticated: session !== null, login, register, logout }),
    [session, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth doit être utilisé à l'intérieur de AuthProvider");
  }

  return context;
}
