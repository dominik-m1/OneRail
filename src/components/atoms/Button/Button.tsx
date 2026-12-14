import type { ComponentProps } from 'react';
import { type ButtonVariant, buttonClass } from './button-styles';

type Props = ComponentProps<'button'> & { variant?: ButtonVariant };
export function Button({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={buttonClass(variant, className)}
      {...props}
    />
  );
}
