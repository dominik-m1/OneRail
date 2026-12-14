import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/atoms/Button';

type Props = {
  pageSizes: readonly number[];
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  start: number;
  onChange: (values: Record<string, string>) => void;
};
export function Pagination({
  pageSizes,
  page,
  pageCount,
  pageSize,
  total,
  start,
  onChange,
}: Props) {
  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-4 border-t border-line p-5 text-sm sm:px-6"
    >
      <div className="flex flex-wrap items-center gap-4 text-muted">
        <p>
          {total ? start + 1 : 0}–{Math.min(start + pageSize, total)} of {total}{' '}
          products
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor="page-size">Rows</label>
          <select
            id="page-size"
            value={pageSize}
            onChange={(event) => onChange({ pageSize: event.target.value })}
            className="min-h-11 rounded-lg border border-line bg-white px-2 text-ink"
          >
            {pageSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          disabled={page <= 1}
          aria-label="Previous page"
          className="w-11 px-0"
          onClick={() => onChange({ page: String(page - 1) })}
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        </Button>
        <span aria-live="polite" className="text-sm text-muted">
          Page <span className="font-semibold text-ink">{page}</span> of{' '}
          {pageCount}
        </span>
        <Button
          variant="secondary"
          disabled={page >= pageCount}
          aria-label="Next page"
          className="w-11 px-0"
          onClick={() => onChange({ page: String(page + 1) })}
        >
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
}
