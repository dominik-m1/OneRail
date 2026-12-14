import { Plus, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button, buttonClass } from '@/components/atoms/Button';
import { AsyncState, AsyncStateKind } from '@/components/molecules/AsyncState';
import { Pagination } from '@/components/molecules/Pagination';
import { CatalogFilters } from '@/components/organisms/CatalogFilters';
import { DeleteProductDialog } from '@/components/organisms/DeleteProductDialog';
import { ProductList } from '@/components/organisms/ProductList';
import {
  PAGE_SIZES,
  type Product,
  useCatalog,
  useCatalogView,
} from '@/features/products';
import { errorMessage } from '@/lib/http/api-error';

export function ProductsPage() {
  const { view, update } = useCatalogView();
  const query = useCatalog(view);
  const { catalog } = query;
  const hasResults = Boolean(query.data) || catalog.total > 0;
  const { search } = useLocation();
  const [deleting, setDeleting] = useState<Product | null>(null);
  useEffect(() => {
    if (query.data && view.page !== catalog.page) {
      update({ page: String(catalog.page) }, true);
    }
  }, [query.data, view.page, catalog.page, update]);
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-semibold tracking-widest text-brand uppercase">
            Your workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Product catalog<span className="text-brand">.</span>
          </h1>
          <p className="mt-3 text-sm text-muted">
            A little organization. A lot of possibilities.
          </p>
        </div>
        <Link to={`/products/new${search}`} className={buttonClass()}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          New product
        </Link>
      </div>
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <CatalogFilters />
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6">
          <p className="flex items-center gap-2 text-sm font-semibold">
            All products
            {hasResults && (
              <span className="rounded-md bg-brand-soft px-2 py-0.5 text-xs text-brand">
                {catalog.total}
              </span>
            )}
            <span role="status" className="text-xs font-normal text-muted">
              {query.isFetching && hasResults ? 'Updating…' : ''}
            </span>
          </p>
          <div className="flex items-center gap-2 sm:gap-3">
            <label htmlFor="sort-products" className="text-xs text-muted">
              Sort by
            </label>
            <select
              id="sort-products"
              value={`${view.sortBy}:${view.order}`}
              onChange={(event) => {
                const [sortBy = 'title', order = 'asc'] =
                  event.target.value.split(':');
                update({ sortBy, order });
              }}
              className="min-h-11 max-w-44 rounded-lg border border-line bg-white px-2 text-sm"
            >
              <option value="title:asc">Title: A–Z</option>
              <option value="title:desc">Title: Z–A</option>
              <option value="price:asc">Price: low to high</option>
              <option value="price:desc">Price: high to low</option>
            </select>
            <Button
              variant="ghost"
              aria-label="Refresh products"
              disabled={query.isFetching}
              className="w-11 px-0"
              onClick={() => void query.refetch()}
            >
              <RefreshCw
                aria-hidden="true"
                className={`h-4 w-4 ${query.isFetching ? 'animate-spin' : ''}`}
              />
            </Button>
          </div>
        </div>
        {query.isPending && !hasResults ? (
          <AsyncState
            kind={AsyncStateKind.Loading}
            title="Loading your catalog…"
          />
        ) : query.isError && !hasResults ? (
          <AsyncState
            kind={AsyncStateKind.Error}
            title="Could not load products"
            description={errorMessage(query.error)}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <>
            {query.isError && (
              <p
                role="alert"
                className="mx-5 mb-4 rounded-lg bg-danger-soft p-3 text-sm text-danger"
              >
                {query.data
                  ? 'Refresh failed. Showing the last available results.'
                  : 'Could not load all products. Showing matching changes from this session.'}{' '}
                {errorMessage(query.error)}
              </p>
            )}
            {!query.data && !query.isError && (
              <p role="status" className="mx-5 mb-4 text-sm text-muted">
                Loading server products. Showing matching changes from this
                session.
              </p>
            )}
            {catalog.total ? (
              <ProductList
                products={catalog.products}
                search={search}
                onDelete={setDeleting}
              />
            ) : (
              <AsyncState
                kind={AsyncStateKind.Empty}
                title="No products found"
                description="Try another title, category, or price range. You can also reset the filters."
              />
            )}
            <Pagination
              pageSizes={PAGE_SIZES}
              {...catalog}
              pageSize={view.pageSize}
              onChange={update}
            />
          </>
        )}
      </div>
      {deleting && (
        <DeleteProductDialog
          product={deleting}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
