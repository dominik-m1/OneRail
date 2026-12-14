import type { PropsWithChildren } from 'react';
import { SessionProviders } from '@/app/providers/SessionProviders';
import { useAuth } from '@/features/auth';

type Props = PropsWithChildren;

export function SessionBoundary({ children }: Props) {
  const { session } = useAuth();
  return (
    <SessionProviders key={session?.accessToken ?? 'guest'}>
      {children}
    </SessionProviders>
  );
}
