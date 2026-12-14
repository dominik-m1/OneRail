import type { ReactNode } from 'react';

type FieldAttributes = {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby'?: string;
};
type Props = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: (attributes: FieldAttributes) => ReactNode;
};
export function FormField({ id, label, error, hint, children }: Props) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error || hint ? `${id}-message` : undefined,
      })}
      {(error || hint) && (
        <p
          id={`${id}-message`}
          className={`text-sm ${error ? 'text-danger' : 'text-muted'}`}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
