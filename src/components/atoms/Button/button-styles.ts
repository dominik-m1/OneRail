const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';
const variants = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'border border-line bg-white text-ink hover:bg-canvas',
  ghost: 'text-muted hover:bg-canvas hover:text-ink',
  danger: 'bg-danger text-white hover:bg-danger-dark',
};
export type ButtonVariant = keyof typeof variants;
export function buttonClass(
  variant: ButtonVariant = 'primary',
  className = '',
) {
  return `${base} ${variants[variant]} ${className}`;
}
