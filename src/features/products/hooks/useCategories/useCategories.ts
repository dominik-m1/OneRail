import { useQuery } from '@tanstack/react-query';
import { CATEGORY_STALE_TIME_MS } from '@/config/config';
import { useAuthenticatedSession } from '@/features/auth';
import { fetchCategories } from '@/features/products/api/products/products.api';

export function useCategories() {
  const session = useAuthenticatedSession();
  return useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => fetchCategories(session.accessToken, signal),
    staleTime: CATEGORY_STALE_TIME_MS,
  });
}
