import { useQuery } from '@tanstack/react-query';
import { useAuthenticatedSession } from '@/features/auth';
import { describeCatalogRequest } from '@/features/products/api/products/catalog-request';
import { fetchProducts } from '@/features/products/api/products/products.api';
import { useCatalogChanges } from '@/features/products/hooks/useCatalogChanges/useCatalogChanges';
import { selectCatalog } from '@/features/products/model/catalog/catalog-changes';
import type { CatalogView } from '@/features/products/model/catalog/catalog-view';

export function useCatalog(view: CatalogView) {
  const session = useAuthenticatedSession();
  const { changes } = useCatalogChanges();
  const candidates = describeCatalogRequest(view);
  const query = useQuery({
    queryKey: candidates.key,
    queryFn: ({ signal }) =>
      fetchProducts(candidates.path, session.accessToken, signal),
  });
  return {
    ...query,
    catalog: selectCatalog(query.data?.products ?? [], changes, view),
  };
}
