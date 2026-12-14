import type { QueryClient } from '@tanstack/react-query';
import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { expect, it, vi } from 'vitest';
import * as queryClients from '@/app/query/query-client';
import { API_BASE_URL } from '@/config/config';
import { products } from '@/test/fixtures/catalog';
import { server } from '@/test/mocks/server';
import { renderApp } from '@/test/rendering/render-app';

function deferred() {
  let release = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { pending, release };
}

it('keeps the next form mounted when an earlier save completes after navigation', async () => {
  const gate = deferred();
  let started = false;
  server.use(
    http.put(`${API_BASE_URL}/auth/products/1`, async ({ request }) => {
      const body = (await request.json()) as object;
      started = true;
      await gate.pending;
      return HttpResponse.json({ ...products[0], ...body });
    }),
  );
  const user = userEvent.setup();
  const { router } = renderApp('/products/1/edit?category=furniture');
  try {
    await user.clear(await screen.findByLabelText('Title'));
    await user.type(screen.getByLabelText('Title'), 'Saved after exit');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(started).toBe(true));
    await user.click(screen.getByRole('link', { name: 'Back to catalog' }));
    await user.click(await screen.findByRole('link', { name: 'New product' }));
    await user.type(
      await screen.findByLabelText('Title'),
      'Unsaved second form',
    );
    gate.release();
    await screen.findByText(/Product updated/);
    expect(router.state.location.pathname).toBe('/products/new');
    expect(screen.getByLabelText('Title')).toHaveValue('Unsaved second form');
    await user.click(screen.getByRole('link', { name: 'Cancel' }));
    await screen.findByRole('article', { name: 'Saved after exit' });
  } finally {
    gate.release();
  }
});

it('keeps a new login and its draft isolated when a previous session save completes', async () => {
  const clients: QueryClient[] = [];
  const createClient = queryClients.createQueryClient;
  vi.spyOn(queryClients, 'createQueryClient').mockImplementation((expire) => {
    const client = createClient(expire);
    clients.push(client);
    return client;
  });
  const gate = deferred();
  let started = false;
  server.use(
    http.put(`${API_BASE_URL}/auth/products/1`, async ({ request }) => {
      const body = (await request.json()) as object;
      started = true;
      await gate.pending;
      return HttpResponse.json({ ...products[0], ...body });
    }),
  );
  const user = userEvent.setup();
  const { router } = renderApp('/products/1/edit?category=furniture');
  try {
    await user.clear(await screen.findByLabelText('Title'));
    await user.type(
      screen.getByLabelText('Title'),
      'Saved in previous session',
    );
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(started).toBe(true));
    await user.click(screen.getByRole('button', { name: 'Log out' }));
    await user.click(
      await screen.findByRole('button', { name: 'Fill demo credentials' }),
    );
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await user.click(
      await screen.findByRole('link', { name: 'Back to catalog' }),
    );
    await user.click(await screen.findByRole('link', { name: 'New product' }));
    await user.type(
      await screen.findByLabelText('Title'),
      'Different session draft',
    );
    await act(async () => {
      gate.release();
      await waitFor(() =>
        expect(clients[0]?.getMutationCache().getAll()[0]?.state.status).toBe(
          'success',
        ),
      );
    });
    expect(router.state.location.pathname).toBe('/products/new');
    expect(screen.getByLabelText('Title')).toHaveValue(
      'Different session draft',
    );
    await user.click(screen.getByRole('link', { name: 'Cancel' }));
    await screen.findByRole('article', { name: 'Amber Lamp' });
    expect(
      screen.queryByRole('article', { name: 'Saved in previous session' }),
    ).not.toBeInTheDocument();
  } finally {
    gate.release();
  }
});

it('validates a simulated create response before adding the submitted product to the session', async () => {
  server.use(
    http.post(`${API_BASE_URL}/auth/products/add`, () =>
      HttpResponse.json({ id: 4 }),
    ),
  );
  const user = userEvent.setup();
  renderApp('/products/new');
  await user.type(
    await screen.findByLabelText('Title'),
    'Invalid response product',
  );
  await user.type(screen.getByLabelText('Price ($)'), '25');
  await waitFor(() => expect(screen.getByLabelText('Category')).toBeEnabled());
  await user.selectOptions(screen.getByLabelText('Category'), 'furniture');
  await user.type(screen.getByLabelText('Description'), 'Description.');
  await user.type(
    screen.getByLabelText('Images'),
    'https://example.com/new.jpg',
  );
  await user.click(screen.getByRole('button', { name: 'Create product' }));
  await screen.findAllByText(/unexpected response/);
  expect(screen.getByLabelText('Title')).toHaveValue(
    'Invalid response product',
  );
  await user.click(screen.getByRole('link', { name: 'Cancel' }));
  await screen.findByRole('article', { name: 'Amber Lamp' });
  expect(
    screen.queryByRole('article', { name: 'Invalid response product' }),
  ).not.toBeInTheDocument();
});

it.each(['sidebar', 'breadcrumb', 'logo'] as const)(
  'preserves the complete catalog URL when returning through the %s link',
  async (link) => {
    const user = userEvent.setup();
    const search =
      '?q=amber&category=furniture&minPrice=10&maxPrice=100&sortBy=price&order=desc&page=1&pageSize=20';
    const { router } = renderApp(`/products/1/edit${search}`);
    await screen.findByLabelText('Title');
    const target =
      link === 'logo'
        ? screen.getByRole('link', { name: 'OneRail home' })
        : screen.getAllByRole('link', { name: 'Products' })[
            link === 'sidebar' ? 0 : 1
          ]!;
    await user.click(target);
    await screen.findByRole('article', { name: 'Amber Lamp' });
    expect(router.state.location.search).toBe(search);
  },
);

it('shows matching session changes while a new query loads, fails and recovers', async () => {
  const user = userEvent.setup();
  renderApp('/products/1/edit');
  await user.clear(await screen.findByLabelText('Title'));
  await user.type(screen.getByLabelText('Title'), 'Review Edited Lamp');
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  await screen.findByRole('article', { name: 'Review Edited Lamp' });
  const gate = deferred();
  server.use(
    http.get(`${API_BASE_URL}/auth/products/search`, async () => {
      await gate.pending;
      return HttpResponse.json(
        { message: 'Search unavailable' },
        { status: 403 },
      );
    }),
  );
  try {
    await user.type(screen.getByLabelText('Search title'), 'Review');
    await screen.findByText(/Loading server products/);
    expect(
      screen.getByRole('article', { name: 'Review Edited Lamp' }),
    ).toBeInTheDocument();
    gate.release();
    await screen.findByText(/Could not load all products/);
    expect(
      screen.getByRole('article', { name: 'Review Edited Lamp' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1–1 of 1 products')).toBeInTheDocument();
    const remote = { ...products[1], id: 2, title: 'Review Remote Desk' };
    server.use(
      http.get(`${API_BASE_URL}/auth/products/search`, () =>
        HttpResponse.json({ products: [remote], total: 1, skip: 0, limit: 1 }),
      ),
    );
    await user.click(screen.getByRole('button', { name: 'Refresh products' }));
    await screen.findByRole('article', { name: 'Review Remote Desk' });
    expect(
      screen.getByRole('article', { name: 'Review Edited Lamp' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1–2 of 2 products')).toBeInTheDocument();
    expect(
      screen.queryByText(/Could not load all products/),
    ).not.toBeInTheDocument();
  } finally {
    gate.release();
  }
});

it.each(['failure', 'empty'] as const)(
  'saves an edit with its existing category when the category list is %s',
  async (kind) => {
    server.use(
      http.get(`${API_BASE_URL}/auth/products/categories`, () =>
        kind === 'failure'
          ? HttpResponse.json(
              { message: 'Categories unavailable' },
              { status: 403 },
            )
          : HttpResponse.json([]),
      ),
    );
    let written: unknown;
    server.use(
      http.put(`${API_BASE_URL}/auth/products/1`, async ({ request }) => {
        const body = (await request.json()) as object;
        written = body;
        return HttpResponse.json({ ...products[0], ...body });
      }),
    );
    const user = userEvent.setup();
    renderApp('/products/1/edit');
    await user.clear(await screen.findByLabelText('Title'));
    await user.type(
      screen.getByLabelText('Title'),
      'Edited with existing category',
    );
    expect(screen.getByLabelText('Category')).toHaveValue('furniture');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await screen.findByRole('article', {
      name: 'Edited with existing category',
    });
    expect(written).toMatchObject({
      category: 'furniture',
      title: 'Edited with existing category',
    });
  },
);

it.each(['failure', 'empty'] as const)(
  'requires category options to create a product when the category list is %s',
  async (kind) => {
    server.use(
      http.get(`${API_BASE_URL}/auth/products/categories`, () =>
        kind === 'failure'
          ? HttpResponse.json(
              { message: 'Categories unavailable' },
              { status: 403 },
            )
          : HttpResponse.json([]),
      ),
    );
    renderApp('/products/new');
    await screen.findByLabelText('Title');
    if (kind === 'failure') {
      await screen.findByText('Categories unavailable');
    } else {
      await waitFor(() =>
        expect(
          screen.queryByText('Loading categories…'),
        ).not.toBeInTheDocument(),
      );
    }
    expect(
      screen.getByRole('button', { name: 'Create product' }),
    ).toBeDisabled();
  },
);
