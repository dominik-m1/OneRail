export const PAGE_SIZES = [10, 20, 50] as const;
export type CatalogView = {
  title: string;
  category: string;
  minPrice: number | undefined;
  maxPrice: number | undefined;
  sortBy: 'title' | 'price';
  order: 'asc' | 'desc';
  page: number;
  pageSize: number;
};

function price(value: string | null) {
  if (value === null || value.trim() === '') {
    return undefined;
  }
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}

export function readCatalogView(params: URLSearchParams): CatalogView {
  const requestedPage = Number(params.get('page'));
  const requestedSize = Number(params.get('pageSize'));
  return {
    title: (params.get('q') ?? '').trim(),
    category: params.get('category') ?? '',
    minPrice: price(params.get('minPrice')),
    maxPrice: price(params.get('maxPrice')),
    sortBy: params.get('sortBy') === 'price' ? 'price' : 'title',
    order: params.get('order') === 'desc' ? 'desc' : 'asc',
    page:
      Number.isSafeInteger(requestedPage) && requestedPage > 0
        ? requestedPage
        : 1,
    pageSize: PAGE_SIZES.some((size) => size === requestedSize)
      ? requestedSize
      : 10,
  };
}

export function catalogUrl(search: string) {
  return search ? `/${search.startsWith('?') ? search : `?${search}`}` : '/';
}
