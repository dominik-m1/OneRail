import { QueryClientProvider } from '@tanstack/react-query';
import { type PropsWithChildren, useState } from 'react';
import { createQueryClient } from '@/app/query/query-client';
import { NotificationsProvider } from '@/components/organisms/NotificationsProvider';
import { useAuth } from '@/features/auth';
import { CatalogChangesProvider } from '@/features/products';

type Props = PropsWithChildren;

export function SessionProviders({ children }: Props) {
  const { expireSession } = useAuth();
  const [client] = useState(() => createQueryClient(expireSession));
  return (
    <QueryClientProvider client={client}>
      <CatalogChangesProvider>
        <NotificationsProvider>{children}</NotificationsProvider>
      </CatalogChangesProvider>
    </QueryClientProvider>
  );
}
