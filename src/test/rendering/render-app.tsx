import { render } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { AppProviders } from '@/app/providers/AppProviders';
import { routes } from '@/app/routing/routes';
import { session } from '@/test/fixtures/catalog';

export function renderApp(url = '/', authenticated = true) {
  if (authenticated) {
    sessionStorage.setItem('onerail.session', JSON.stringify(session));
  }
  const router = createMemoryRouter(routes, { initialEntries: [url] });
  return {
    ...render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    ),
    router,
  };
}
