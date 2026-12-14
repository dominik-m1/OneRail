import { ArrowLeft, Pencil } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { buttonClass } from '@/components/atoms/Button';
import { ProductImage } from '@/components/atoms/ProductImage';
import { AsyncState, AsyncStateKind } from '@/components/molecules/AsyncState';
import { RefetchNotice } from '@/components/molecules/RefetchNotice';
import { catalogUrl, useProduct } from '@/features/products';
import { categoryName, formatPrice } from '@/lib/format/format';
import { errorMessage } from '@/lib/http/api-error';

export function ProductDetailsPage() {
  const { id = '' } = useParams();
  const { search } = useLocation();
  const query = useProduct(id);
  const product = query.data;
  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to={catalogUrl(search)}
        className="inline-flex items-center gap-2 py-2 text-sm text-muted hover:text-brand"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to catalog
      </Link>
      {query.refreshError && (
        <RefetchNotice error={query.refreshError} onRetry={query.retry} />
      )}
      {query.isPending ? (
        <AsyncState kind={AsyncStateKind.Loading} title="Loading product…" />
      ) : query.error || !product ? (
        <AsyncState
          kind={AsyncStateKind.Error}
          title="Product unavailable"
          description={errorMessage(query.error)}
          onRetry={query.retry}
        />
      ) : (
        <article className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
          <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-2">
            <div>
              <ProductImage
                src={product.images[0] ?? product.thumbnail}
                alt={product.title}
                className="aspect-square w-full"
              />
              {product.images.length > 1 && (
                <div className="mt-3 grid grid-cols-3 gap-3">
                  {product.images.slice(1).map((src, index) => (
                    <ProductImage
                      key={`${src}-${index}`}
                      src={src}
                      alt={`${product.title}, image ${index + 2}`}
                      className="aspect-square w-full"
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="self-center">
              <span className="inline-block rounded-md bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                {categoryName(product.category)}
              </span>
              <h1 className="mt-5 text-3xl leading-tight font-semibold tracking-tight">
                {product.title}
              </h1>
              <p className="mt-5 text-2xl font-semibold">
                {formatPrice(product.price)}
              </p>
              <p className="mt-5 text-sm leading-relaxed whitespace-pre-wrap text-muted">
                {product.description}
              </p>
              <Link
                to={`/products/${product.id}/edit${search}`}
                className={buttonClass('primary', 'mt-8')}
              >
                <Pencil aria-hidden="true" className="h-4 w-4" />
                Edit product
              </Link>
            </div>
          </div>
        </article>
      )}
    </div>
  );
}
