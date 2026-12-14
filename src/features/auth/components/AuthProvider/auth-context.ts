import { createContext } from 'react';
import type { Session } from '@/features/auth/model/session/session';

type AuthContextValue = {
  session: Session | null;
  expired: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  expireSession: () => void;
};
export const AuthContext = createContext<AuthContextValue | null>(null);
