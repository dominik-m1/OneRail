import { useQuery } from '@tanstack/react-query';
import { useAuthenticatedSession } from '@/features/auth';
import { fetchProduct } from '@/features/products/api/products/products.api';
import { useCatalogChanges } from '@/features/products/hooks/useCatalogChanges/useCatalogChanges';
import { isLocalProductId } from '@/features/products/model/product/product';
import { ApiError } from '@/lib/http/api-error';

export function useProduct(id: string) {
  const session = useAuthenticatedSession();
  const { changes } = useCatalogChanges();
  const local = changes.upserts.get(id);
  const deleted = changes.deleted.has(id);
  const query = useQuery({
    queryKey: ['products', 'detail', id],
    queryFn: ({ signal }) => fetchProduct(id, session.accessToken, signal),
    enabled: !isLocalProductId(id) && !deleted,
  });
  const missingLocal = isLocalProductId(id) && !local;
  const unavailable = deleted || missingLocal;
  const data = unavailable ? undefined : (local ?? query.data);
  const canRefetch = !isLocalProductId(id) && !deleted;
  return {
    data,
    isPending: !data && !unavailable && query.isPending,
    error: unavailable
      ? new ApiError(
          'This product is no longer available in this session.',
          404,
        )
      : data
        ? null
        : query.error,
    refreshError: data ? query.error : null,
    retry: canRefetch
      ? () => {
          void query.refetch();
        }
      : undefined,
  };
}
