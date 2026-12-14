import { ArrowUpRight, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/atoms/Button';
import { ProductImage } from '@/components/atoms/ProductImage';
import { type Product, isLocalProductId } from '@/features/products';
import { categoryName, formatPrice } from '@/lib/format/format';

type Props = {
  products: Product[];
  search: string;
  onDelete: (product: Product) => void;
};
export function ProductList({ products, search, onDelete }: Props) {
  return (
    <div>
      <div
        aria-hidden="true"
        className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1fr)_7rem_7rem] gap-4 border-y border-line bg-canvas/60 px-6 py-3 text-xs font-semibold tracking-wider text-muted uppercase md:grid"
      >
        <span>Product</span>
        <span>Category</span>
        <span>Price</span>
        <span className="text-right">Actions</span>
      </div>
      <ul aria-label="Products" className="divide-y divide-line">
        {products.map((product) => (
          <li
            key={product.id}
            className="p-5 transition-colors hover:bg-canvas/50 sm:px-6"
          >
            <article
              aria-label={product.title}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_7rem_7rem]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <ProductImage
                  src={product.thumbnail ?? product.images[0]}
                  className="h-14 w-14"
                />
                <div className="min-w-0">
                  <Link
                    to={`/products/${product.id}${search}`}
                    className="group inline-flex items-center gap-1 text-sm font-semibold text-ink hover:text-brand"
                  >
                    <span className="line-clamp-2">{product.title}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="hidden h-3.5 w-3.5 shrink-0 group-hover:block"
                    />
                  </Link>
                  <p className="mt-1 text-xs text-muted">
                    {isLocalProductId(product.id)
                      ? 'Created this session'
                      : `PRD-${product.id.padStart(4, '0')}`}
                  </p>
                </div>
              </div>
              <span className="col-start-1 row-start-2 w-fit rounded-md bg-canvas px-2.5 py-1 text-xs font-medium text-muted md:col-start-auto md:row-start-auto">
                {categoryName(product.category)}
              </span>
              <span className="col-start-2 row-start-1 text-sm font-semibold tabular-nums md:col-start-auto md:row-start-auto">
                {formatPrice(product.price)}
              </span>
              <div className="col-start-2 flex justify-end gap-1 md:col-start-auto">
                <Link
                  to={`/products/${product.id}/edit${search}`}
                  aria-label={`Edit ${product.title}`}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-canvas hover:text-brand"
                >
                  <Pencil aria-hidden="true" className="h-4 w-4" />
                </Link>
                <Button
                  variant="ghost"
                  aria-label={`Delete ${product.title}`}
                  className="h-11 w-11 px-0 hover:bg-danger-soft hover:text-danger"
                  onClick={() => onDelete(product)}
                >
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                </Button>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
