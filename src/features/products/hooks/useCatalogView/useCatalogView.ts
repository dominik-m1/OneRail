import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { readCatalogView } from '@/features/products/model/catalog/catalog-view';

type CatalogParameters =
  | 'q'
  | 'category'
  | 'minPrice'
  | 'maxPrice'
  | 'sortBy'
  | 'order'
  | 'page'
  | 'pageSize';
type CatalogUpdate = Partial<Record<CatalogParameters, string>>;
export function useCatalogView() {
  const [params, setParams] = useSearchParams();
  const update = useCallback(
    (values: CatalogUpdate, replace = false) => {
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(values)) {
            if (value) {
              next.set(key, value);
            } else {
              next.delete(key);
            }
          }
          if (!('page' in values)) {
            next.delete('page');
          }
          return next;
        },
        { replace, preventScrollReset: true },
      );
    },
    [setParams],
  );
  return {
    view: readCatalogView(params),
    update,
    reset: () => setParams({}, { preventScrollReset: true }),
  };
}
