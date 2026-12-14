import { ArrowLeft } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AsyncState, AsyncStateKind } from '@/components/molecules/AsyncState';
import { RefetchNotice } from '@/components/molecules/RefetchNotice';
import { catalogUrl, useProduct } from '@/features/products';
import { errorMessage } from '@/lib/http/api-error';
import { EditForm } from './EditForm';

export function EditProductPage() {
  const { id = '' } = useParams();
  const query = useProduct(id);
  const { search } = useLocation();
  const returnTo = catalogUrl(search);
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to={returnTo}
        className="inline-flex items-center gap-2 py-2 text-sm text-muted hover:text-brand"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to catalog
      </Link>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight">
        Edit product
      </h1>
      <p className="mt-3 mb-8 text-sm text-muted">
        Keep the details up to date.
      </p>
      {query.refreshError && (
        <RefetchNotice error={query.refreshError} onRetry={query.retry} />
      )}
      {query.isPending ? (
        <AsyncState kind={AsyncStateKind.Loading} title="Loading product…" />
      ) : query.error || !query.data ? (
        <AsyncState
          kind={AsyncStateKind.Error}
          title="Product unavailable"
          description={errorMessage(query.error)}
          onRetry={query.retry}
        />
      ) : (
        <EditForm
          key={query.data.id}
          product={query.data}
          returnTo={returnTo}
        />
      )}
    </div>
  );
}
