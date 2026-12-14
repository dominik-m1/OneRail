import { AlertCircle, LoaderCircle, PackageSearch } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { AsyncStateKind } from './async-state-kind';

type Props = {
  kind: AsyncStateKind;
  title: string;
  description?: string;
  onRetry?: () => void;
};
export function AsyncState({ kind, title, description, onRetry }: Props) {
  const Icon =
    kind === AsyncStateKind.Loading
      ? LoaderCircle
      : kind === AsyncStateKind.Error
        ? AlertCircle
        : PackageSearch;
  return (
    <div
      role={kind === AsyncStateKind.Error ? 'alert' : 'status'}
      className="flex flex-col items-center gap-3 px-5 py-20 text-center"
    >
      <div className="rounded-2xl bg-canvas p-4">
        <Icon
          aria-hidden="true"
          className={`h-7 w-7 text-muted ${kind === AsyncStateKind.Loading ? 'animate-spin' : ''}`}
        />
      </div>
      <p className="text-lg font-semibold text-ink">{title}</p>
      {description && (
        <p className="max-w-md text-sm text-muted">{description}</p>
      )}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
