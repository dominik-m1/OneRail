import { Button } from '@/components/atoms/Button';
import { errorMessage } from '@/lib/http/api-error';

type Props = {
  error: unknown;
  onRetry?: () => void;
};

export function RefetchNotice({ error, onRetry }: Props) {
  return (
    <div
      role="alert"
      className="mb-4 flex flex-wrap items-center gap-3 rounded-lg bg-danger-soft p-3 text-sm text-danger"
    >
      <p>
        Refresh failed. Keeping the last available data. {errorMessage(error)}
      </p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
