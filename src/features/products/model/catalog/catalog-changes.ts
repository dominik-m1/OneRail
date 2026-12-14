import type { CatalogView } from '@/features/products/model/catalog/catalog-view';
import type { Product } from '@/features/products/model/product/product';

export type CatalogChanges = {
  upserts: ReadonlyMap<string, Product>;
  deleted: ReadonlySet<string>;
};
export const emptyChanges = (): CatalogChanges => ({
  upserts: new Map(),
  deleted: new Set(),
});

function mergeProducts(
  products: Product[],
  changes: CatalogChanges,
): Product[] {
  const merged = new Map(products.map((product) => [product.id, product]));
  for (const [id, product] of changes.upserts) {
    merged.set(id, product);
  }
  for (const id of changes.deleted) {
    merged.delete(id);
  }
  return [...merged.values()];
}

export function selectCatalog(
  products: Product[],
  changes: CatalogChanges,
  view: CatalogView,
) {
  const title = view.title.toLocaleLowerCase('en');
  const matched = mergeProducts(products, changes).filter(
    (product) =>
      product.title.toLocaleLowerCase('en').includes(title) &&
      (!view.category || product.category === view.category) &&
      (view.minPrice === undefined || product.price >= view.minPrice) &&
      (view.maxPrice === undefined || product.price <= view.maxPrice),
  );
  matched.sort((a, b) => {
    const comparison =
      view.sortBy === 'price'
        ? a.price - b.price
        : a.title.localeCompare(b.title, 'en', { sensitivity: 'base' });
    return (
      (view.order === 'asc' ? comparison : -comparison) ||
      a.id.localeCompare(b.id)
    );
  });
  const total = matched.length;
  const pageCount = Math.max(1, Math.ceil(total / view.pageSize));
  const page = Math.min(view.page, pageCount);
  const start = (page - 1) * view.pageSize;
  return {
    products: matched.slice(start, start + view.pageSize),
    total,
    page,
    pageCount,
    start,
  };
}
