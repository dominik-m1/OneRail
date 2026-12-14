import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { SearchField } from '@/components/molecules/SearchField';
import { useCatalogView, useCategories } from '@/features/products';
import { useDebouncedInput } from '@/hooks/useDebouncedInput/useDebouncedInput';
import { errorMessage } from '@/lib/http/api-error';

function validPrice(value: string) {
  return value === '' || (Number.isFinite(Number(value)) && Number(value) >= 0)
    ? value
    : undefined;
}

export function CatalogFilters() {
  const { view, update, reset } = useCatalogView();
  const categories = useCategories();
  const [searchReset, setSearchReset] = useState(0);
  const commitTitle = useCallback((q: string) => update({ q }, true), [update]);
  const commitMinimum = useCallback(
    (minPrice: string) => update({ minPrice }, true),
    [update],
  );
  const commitMaximum = useCallback(
    (maxPrice: string) => update({ maxPrice }, true),
    [update],
  );
  // Price fields use input events to capture validity changes even when value stays empty.
  const [minimum, setMinimum, invalidMinimum] = useDebouncedInput(
    view.minPrice?.toString() ?? '',
    commitMinimum,
    validPrice,
  );
  const [maximum, setMaximum, invalidMaximum] = useDebouncedInput(
    view.maxPrice?.toString() ?? '',
    commitMaximum,
    validPrice,
  );
  function resetFilters() {
    setSearchReset((version) => version + 1);
    setMinimum('');
    setMaximum('');
    reset();
  }
  const invalidRange =
    view.minPrice !== undefined &&
    view.maxPrice !== undefined &&
    view.minPrice > view.maxPrice;
  const active = Boolean(
    view.title ||
    view.category ||
    view.minPrice !== undefined ||
    view.maxPrice !== undefined,
  );
  return (
    <section
      aria-label="Catalog filters"
      className="rounded-t-2xl border-b border-line p-5 sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <SlidersHorizontal
            aria-hidden="true"
            className="h-4 w-4 text-muted"
          />
          Filter products
        </h2>
        {active && (
          <Button
            variant="ghost"
            onClick={resetFilters}
            className="min-h-8 px-2 py-1 text-xs"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            Reset filters
          </Button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[2fr_1.4fr_1fr_1fr]">
        <SearchField
          key={searchReset}
          value={view.title}
          onCommit={commitTitle}
        />
        <div className="space-y-2">
          <label
            htmlFor="category-filter"
            className="block text-sm font-semibold"
          >
            Category
          </label>
          <select
            id="category-filter"
            className="control"
            value={view.category}
            disabled={!categories.data}
            onChange={(event) => update({ category: event.target.value })}
          >
            <option value="">
              {categories.isPending ? 'Loading categories…' : 'All categories'}
            </option>
            {view.category &&
              !categories.data?.some(
                (category) => category.slug === view.category,
              ) && <option value={view.category}>{view.category}</option>}
            {categories.data?.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="min-price" className="block text-sm font-semibold">
            Min price ($)
          </label>
          <Input
            id="min-price"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={minimum}
            aria-describedby={
              invalidMinimum || invalidMaximum
                ? 'price-value-error'
                : invalidRange
                  ? 'price-range-error'
                  : undefined
            }
            aria-invalid={invalidRange || invalidMinimum}
            onInput={(event) =>
              setMinimum(event.currentTarget.value, {
                invalid: event.currentTarget.validity.badInput,
              })
            }
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="max-price" className="block text-sm font-semibold">
            Max price ($)
          </label>
          <Input
            id="max-price"
            type="number"
            min="0"
            step="0.01"
            placeholder="No limit"
            value={maximum}
            aria-describedby={
              invalidMinimum || invalidMaximum
                ? 'price-value-error'
                : invalidRange
                  ? 'price-range-error'
                  : undefined
            }
            aria-invalid={invalidRange || invalidMaximum}
            onInput={(event) =>
              setMaximum(event.currentTarget.value, {
                invalid: event.currentTarget.validity.badInput,
              })
            }
          />
        </div>
      </div>
      {(invalidMinimum || invalidMaximum) && (
        <p
          id="price-value-error"
          role="alert"
          className="mt-3 text-sm text-danger"
        >
          Enter a valid price of 0 or more.
        </p>
      )}
      {invalidRange && (
        <p
          id="price-range-error"
          role="alert"
          className="mt-3 text-sm text-danger"
        >
          Minimum price must not exceed maximum price.
        </p>
      )}
      {categories.isError && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center gap-3 text-sm text-danger"
        >
          <span>
            Could not load categories. {errorMessage(categories.error)}
          </span>
          <Button variant="secondary" onClick={() => void categories.refetch()}>
            Retry categories
          </Button>
        </div>
      )}
    </section>
  );
}
