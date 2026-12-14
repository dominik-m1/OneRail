import { ArrowLeft } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { catalogUrl } from '@/features/products';
import { ProductForm, useProductEditor } from '@/features/products/ui';

export function CreateProductPage() {
  const { search } = useLocation();
  const returnTo = catalogUrl(search);
  const editor = useProductEditor(returnTo);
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
        New product
      </h1>
      <p className="mt-3 mb-8 text-sm text-muted">
        Add something new to your catalog.
      </p>
      <ProductForm {...editor} returnTo={returnTo} />
    </div>
  );
}
