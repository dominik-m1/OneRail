import { expect, it } from 'vitest';
import { readCatalogView } from '@/features/products/model/catalog/catalog-view';
import { describeCatalogRequest } from './catalog-request';

const view = (search: string) => readCatalogView(new URLSearchParams(search));

it('reuses the same candidates for price, pagination and category changes during search', () => {
  const base = describeCatalogRequest(view('q=lamp&category=furniture'));
  const changed = describeCatalogRequest(
    view(
      'q=lamp&category=fragrances&minPrice=5&maxPrice=80&page=3&pageSize=50',
    ),
  );
  expect(changed).toEqual(base);
  const url = new URL(base.path, 'https://dummyjson.com');
  expect(url.pathname).toBe('/auth/products/search');
  expect(url.searchParams.get('q')).toBe('lamp');
  expect(url.searchParams.get('limit')).toBe('0');
});

it('changes both the cache key and request for remote category and sort changes', () => {
  const base = describeCatalogRequest(view('category=furniture'));
  const changed = describeCatalogRequest(
    view('category=fragrances&sortBy=price&order=desc'),
  );
  expect(changed.key).not.toEqual(base.key);
  const url = new URL(changed.path, 'https://dummyjson.com');
  expect(url.pathname).toBe('/auth/products/category/fragrances');
  expect(url.searchParams.get('sortBy')).toBe('price');
  expect(url.searchParams.get('order')).toBe('desc');
});
