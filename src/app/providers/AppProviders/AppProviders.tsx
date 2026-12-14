import type { PropsWithChildren } from 'react';
import { SessionBoundary } from '@/app/providers/SessionBoundary';
import { AuthProvider } from '@/features/auth';

type Props = PropsWithChildren;

export function AppProviders({ children }: Props) {
  return (
    <AuthProvider>
      <SessionBoundary>{children}</SessionBoundary>
    </AuthProvider>
  );
}
