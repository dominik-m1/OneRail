import { act, renderHook } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { expect, it } from 'vitest';
import { API_BASE_URL } from '@/config/config';
import { AuthProvider, useAuth } from '@/features/auth';
import { session } from '@/test/fixtures/catalog';
import { server } from '@/test/mocks/server';

it('ignores a late 401 belonging to a previous login', async () => {
  sessionStorage.setItem('onerail.session', JSON.stringify(session));
  const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });
  const expirePrevious = result.current.expireSession;
  act(() => result.current.logout());
  const next = { ...session, id: 2 };
  server.use(
    http.post(`${API_BASE_URL}/auth/login`, () => HttpResponse.json(next)),
  );
  await act(() => result.current.login('emilys', 'emilyspass'));
  act(() => expirePrevious());
  expect(result.current.session?.accessToken).toBe(next.accessToken);
  expect(result.current.expired).toBe(false);
  expect(
    JSON.parse(sessionStorage.getItem('onerail.session') ?? 'null'),
  ).toMatchObject({ accessToken: next.accessToken });
  act(() => result.current.expireSession());
  expect(result.current.session).toBeNull();
  expect(result.current.expired).toBe(true);
  expect(sessionStorage.getItem('onerail.session')).toBeNull();
});
