import type { CatalogView } from '@/features/products/model/catalog/catalog-view';

export function describeCatalogRequest(view: CatalogView) {
  const candidates = {
    title: view.title,
    category: view.title ? '' : view.category,
    sortBy: view.sortBy,
    order: view.order,
  };
  const params = new URLSearchParams({
    limit: '0',
    skip: '0',
    sortBy: candidates.sortBy,
    order: candidates.order,
  });
  let path = '/auth/products';
  if (candidates.title) {
    path += '/search';
    params.set('q', candidates.title);
  } else if (candidates.category) {
    path += `/category/${encodeURIComponent(candidates.category)}`;
  }
  return {
    key: ['products', 'list', candidates] as const,
    path: `${path}?${params}`,
  };
}
