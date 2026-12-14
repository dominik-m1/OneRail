import { expect, it } from 'vitest';
import { loginReturnTo } from '@/features/auth/model/login-redirect/login-redirect';

it.each([
  null,
  {},
  { from: 'https://example.com' },
  { from: '//example.com' },
  { from: '/\\example.com' },
  { from: '/login?next=1' },
])('uses the catalog for an invalid return destination %j', (state) => {
  expect(loginReturnTo(state)).toBe('/');
});
it('preserves local deep links including filters', () => {
  expect(loginReturnTo({ from: '/products/1/edit?category=furniture' })).toBe(
    '/products/1/edit?category=furniture',
  );
});
