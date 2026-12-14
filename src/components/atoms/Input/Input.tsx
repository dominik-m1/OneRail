import type { ComponentProps } from 'react';

type Props = ComponentProps<'input'>;

export function Input({ className = '', ...props }: Props) {
  return <input {...props} className={`control ${className}`} />;
}
