import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { FormField } from '@/components/molecules/FormField';
import { useCategories } from '@/features/products/hooks/useCategories/useCategories';
import type {
  Product,
  ProductInput,
} from '@/features/products/model/product/product';
import {
  type ProductFormValues,
  productFormSchema,
} from '@/features/products/model/product-form/product-form';
import { errorMessage } from '@/lib/http/api-error';

type Props = {
  product?: Product;
  pending: boolean;
  error: unknown;
  returnTo: string;
  onSubmit: (input: ProductInput) => Promise<void>;
};
export function ProductForm({
  product,
  pending,
  error,
  returnTo,
  onSubmit,
}: Props) {
  const categories = useCategories();
  const hasCategoryOptions = Boolean(
    categories.data?.length || product?.category,
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormValues, unknown, ProductInput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      title: product?.title ?? '',
      price: product ? String(product.price) : '',
      description: product?.description ?? '',
      images: product?.images.join('\n') ?? '',
      category: product?.category ?? '',
    },
    mode: 'onTouched',
  });
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-2xl border border-line bg-white"
    >
      <div className="border-b border-line px-5 py-5 sm:px-8">
        <h2 className="text-base font-semibold">Product information</h2>
        <p className="mt-1 text-sm text-muted">
          All fields are required. Prices are in US dollars.
        </p>
      </div>
      <fieldset
        disabled={pending}
        className="space-y-6 p-5 disabled:opacity-70 sm:p-8"
      >
        <legend className="sr-only">Product information</legend>
        <FormField
          id="product-title"
          label="Title"
          error={errors.title?.message}
        >
          {(attributes) => (
            <Input
              {...register('title')}
              {...attributes}
              maxLength={200}
              placeholder="e.g. Studio desk lamp"
            />
          )}
        </FormField>
        <div className="grid gap-6 sm:grid-cols-2">
          <FormField
            id="product-price"
            label="Price ($)"
            error={errors.price?.message}
          >
            {(attributes) => (
              <Input
                {...register('price')}
                {...attributes}
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder="0.00"
              />
            )}
          </FormField>
          <FormField
            id="product-category"
            label="Category"
            error={errors.category?.message}
            hint={categories.isPending ? 'Loading categories…' : undefined}
          >
            {(attributes) => (
              <select
                {...register('category')}
                {...attributes}
                className="control"
                disabled={!hasCategoryOptions}
              >
                <option value="">Select a category</option>
                {product &&
                  !categories.data?.some(
                    (item) => item.slug === product.category,
                  ) && (
                    <option value={product.category}>{product.category}</option>
                  )}
                {categories.data?.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            )}
          </FormField>
        </div>
        {categories.isError && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 text-sm text-danger"
          >
            <span>{errorMessage(categories.error)}</span>
            <Button
              variant="secondary"
              onClick={() => void categories.refetch()}
            >
              Retry categories
            </Button>
          </div>
        )}
        <FormField
          id="product-description"
          label="Description"
          error={errors.description?.message}
        >
          {(attributes) => (
            <textarea
              {...register('description')}
              {...attributes}
              rows={5}
              maxLength={5000}
              className="control resize-y"
              placeholder="Describe the product…"
            />
          )}
        </FormField>
        <FormField
          id="product-images"
          label="Images"
          error={errors.images?.message}
          hint="Enter one HTTP or HTTPS image URL per line. The first image is the cover."
        >
          {(attributes) => (
            <textarea
              {...register('images')}
              {...attributes}
              rows={3}
              className="control resize-y"
              placeholder="https://example.com/product.jpg"
            />
          )}
        </FormField>
      </fieldset>
      {Boolean(error) && (
        <p role="alert" className="px-5 pb-5 text-sm text-danger sm:px-8">
          {errorMessage(error)}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-3 border-t border-line px-5 py-5 sm:px-8">
        {pending ? (
          <Button variant="secondary" disabled>
            Cancel
          </Button>
        ) : (
          <Link to={returnTo} className={buttonClass('secondary')}>
            Cancel
          </Link>
        )}
        <Button type="submit" disabled={pending || !hasCategoryOptions}>
          {pending ? 'Saving…' : product ? 'Save changes' : 'Create product'}
        </Button>
      </div>
    </form>
  );
}
