export function loginReturnTo(state: unknown): string {
  const from =
    state && typeof state === 'object' && 'from' in state
      ? state.from
      : undefined;
  if (
    typeof from !== 'string' ||
    !from.startsWith('/') ||
    from.startsWith('//') ||
    from.includes('\\')
  ) {
    return '/';
  }
  return from.split(/[?#]/)[0] === '/login' ? '/' : from;
}
