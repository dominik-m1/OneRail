import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { expect, it } from 'vitest';
import { API_BASE_URL } from '@/config/config';
import { server } from '@/test/mocks/server';
import { renderApp } from '@/test/rendering/render-app';

it('logs in using the documented demo credentials and restores the requested URL', async () => {
  const user = userEvent.setup();
  const { router } = renderApp('/?category=furniture', false);
  await user.click(
    await screen.findByRole('button', { name: 'Fill demo credentials' }),
  );
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
  await screen.findByRole('article', { name: 'Amber Lamp' });
  expect(router.state.location.search).toBe('?category=furniture');
  expect(sessionStorage.getItem('onerail.session')).toContain(
    'demo-access-token',
  );
  await user.click(screen.getByRole('button', { name: 'Log out' }));
  await screen.findByRole('heading', { name: 'Sign in to your workspace' });
  expect(sessionStorage.getItem('onerail.session')).toBeNull();
});

it('shows field-associated login validation and authentication errors', async () => {
  const user = userEvent.setup();
  renderApp('/login', false);
  await user.click(await screen.findByRole('button', { name: 'Sign in' }));
  expect(screen.getByLabelText('Username')).toHaveAccessibleDescription(
    'Enter your username.',
  );
  expect(screen.getByLabelText('Password')).toHaveAccessibleDescription(
    'Enter your password.',
  );
  await user.type(screen.getByLabelText('Username'), 'wrong');
  await user.type(screen.getByLabelText('Password'), 'wrong');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Invalid credentials',
  );
});

it('expires an authenticated session after a 401 product response', async () => {
  server.use(
    http.get(`${API_BASE_URL}/auth/products`, () =>
      HttpResponse.json({ message: 'Token expired' }, { status: 401 }),
    ),
  );
  renderApp();
  await screen.findByRole('heading', { name: 'Sign in to your workspace' });
  await waitFor(() =>
    expect(sessionStorage.getItem('onerail.session')).toBeNull(),
  );
  expect(screen.getByRole('alert')).toHaveTextContent('session has expired');
});

it('renders a friendly 404 for an unknown route', async () => {
  renderApp('/missing-page', false);
  expect(
    await screen.findByRole('heading', { name: 'A little off track.' }),
  ).toBeInTheDocument();
});

it('expires a session after a non-JSON 401 response', async () => {
  server.use(
    http.get(
      `${API_BASE_URL}/auth/products`,
      () => new HttpResponse(null, { status: 401 }),
    ),
  );
  renderApp();
  await screen.findByRole('heading', { name: 'Sign in to your workspace' });
  expect(screen.getByRole('alert')).toHaveTextContent('session has expired');
  expect(sessionStorage.getItem('onerail.session')).toBeNull();
});

it('restores a protected edit deep link after login', async () => {
  const user = userEvent.setup();
  const { router } = renderApp('/products/1/edit?category=furniture', false);
  await user.click(
    await screen.findByRole('button', { name: 'Fill demo credentials' }),
  );
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByLabelText('Title')).toHaveValue('Amber Lamp');
  expect(router.state.location.pathname + router.state.location.search).toBe(
    '/products/1/edit?category=furniture',
  );
});
