import {
  type PropsWithChildren,
  useCallback,
  useEffect,
  useState,
} from 'react';
import { loginRequest } from '@/features/auth/api/login/auth.api';
import { AuthContext } from '@/features/auth/components/AuthProvider/auth-context';
import {
  type Session,
  readSession,
  storeSession,
} from '@/features/auth/model/session/session';

type AuthState = { session: Session | null; expired: boolean };

type Props = PropsWithChildren;

export function AuthProvider({ children }: Props) {
  const [state, setState] = useState<AuthState>(() => ({
    session: readSession(),
    expired: false,
  }));
  useEffect(() => storeSession(state.session), [state.session]);

  const login = useCallback(async (username: string, password: string) => {
    const session = await loginRequest(username, password);
    setState({ session, expired: false });
  }, []);
  const logout = useCallback(
    () => setState({ session: null, expired: false }),
    [],
  );
  const expireSession = useCallback(() => {
    // Bind expiry to this login instance, even if a later login returns the same token.
    const expectedSession = state.session;
    setState((current) =>
      current.session && current.session === expectedSession
        ? { session: null, expired: true }
        : current,
    );
  }, [state.session]);

  return (
    <AuthContext value={{ ...state, login, logout, expireSession }}>
      {children}
    </AuthContext>
  );
}
