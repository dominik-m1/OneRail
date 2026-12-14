import { useContext } from 'react';
import { AuthContext } from '@/features/auth/components/AuthProvider/auth-context';

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth requires AuthProvider.');
  }
  return context;
}
