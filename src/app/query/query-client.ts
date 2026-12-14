import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { CACHE_RETENTION_MS, PRODUCT_STALE_TIME_MS } from '@/config/config';
import { ApiError } from '@/lib/http/api-error';

export function createQueryClient(onUnauthorized: () => void) {
  function onError(error: Error) {
    if (error instanceof ApiError && error.status === 401) {
      onUnauthorized();
    }
  }
  return new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: PRODUCT_STALE_TIME_MS,
        gcTime: CACHE_RETENTION_MS,
        refetchOnMount: true,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        retry: (count, error) =>
          count < 1 &&
          (!(error instanceof ApiError) ||
            error.status === 0 ||
            error.status >= 500),
      },
      mutations: { retry: false },
    },
  });
}
