import { useAuth } from '@/features/auth/hooks/useAuth/useAuth';

export function useAuthenticatedSession() {
  const { session } = useAuth();
  if (!session) {
    throw new Error('An authenticated session is required.');
  }
  return session;
}
