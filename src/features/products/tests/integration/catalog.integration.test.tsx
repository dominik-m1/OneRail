import { focusManager } from '@tanstack/react-query';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { API_BASE_URL } from '@/config/config';
import { products } from '@/test/fixtures/catalog';
import { listRequests } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { renderApp } from '@/test/rendering/render-app';

async function editPrice(value: string) {
  const user = userEvent.setup();
  await user.click(
    await screen.findByRole('link', { name: 'Edit Amber Lamp' }),
  );
  const price = await screen.findByLabelText('Price ($)');
  await user.clear(price);
  await user.type(price, value);
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
}

describe('product catalog integration', () => {
  it('keeps an edited product outside an active filter after a server refetch', async () => {
    renderApp('/?category=furniture&maxPrice=100');
    await screen.findByRole('article', { name: 'Amber Lamp' });
    await editPrice('120');
    await screen.findByRole('heading', { name: 'Product catalog.' });
    await screen.findByRole('article', { name: 'Birch Desk' });
    expect(
      screen.queryByRole('article', { name: 'Amber Lamp' }),
    ).not.toBeInTheDocument();
    const beforeRefresh = listRequests;
    await userEvent.click(
      screen.getByRole('button', { name: 'Refresh products' }),
    );
    await waitFor(() => expect(listRequests).toBeGreaterThan(beforeRefresh));
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Refresh products' }),
      ).toBeEnabled(),
    );
    expect(
      screen.queryByRole('article', { name: 'Amber Lamp' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('article', { name: 'Birch Desk' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1–1 of 1 products')).toBeInTheDocument();
  });

  it('applies title-only search together with category and price filters', async () => {
    const { router } = renderApp(
      '/?q=amber&category=furniture&maxPrice=100&sortBy=price&order=desc',
    );
    await screen.findByRole('article', { name: 'Amber Lamp' });
    // The server also returns Birch Desk because its description contains amber.
    expect(
      screen.queryByRole('article', { name: 'Birch Desk' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('article', { name: 'Cedar Perfume' }),
    ).not.toBeInTheDocument();
    expect(router.state.location.search).toContain('q=amber');
    expect(screen.getByLabelText('Category')).toHaveValue('furniture');
    expect(screen.getByLabelText('Sort by')).toHaveValue('price:desc');
  });

  it('preserves local edits when switching to a server query that excluded the original product', async () => {
    const user = userEvent.setup();
    renderApp('/?category=furniture');
    await user.click(
      await screen.findByRole('link', { name: 'Edit Amber Lamp' }),
    );
    await user.selectOptions(
      await screen.findByLabelText('Category'),
      'fragrances',
    );
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await screen.findByRole('heading', { name: 'Product catalog.' });
    await user.selectOptions(screen.getByLabelText('Category'), 'fragrances');
    await screen.findByRole('article', { name: 'Cedar Perfume' });
    expect(
      screen.getByRole('article', { name: 'Amber Lamp' }),
    ).toBeInTheDocument();
  });

  it('keeps the previous product when a save request fails', async () => {
    server.use(
      http.put(`${API_BASE_URL}/auth/products/1`, () =>
        HttpResponse.json({ message: 'Save failed' }, { status: 500 }),
      ),
    );
    renderApp('/?maxPrice=100');
    await editPrice('120');
    await screen.findAllByText('Save failed');
    await userEvent.click(
      screen.getByRole('link', { name: 'Back to catalog' }),
    );
    const product = await screen.findByRole('article', { name: 'Amber Lamp' });
    expect(within(product).getByText('$45.00')).toBeInTheDocument();
  });

  it('confirms deletion and keeps a deleted product hidden after a refetch', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(
      await screen.findByRole('button', { name: 'Delete Amber Lamp' }),
    );
    expect(
      screen.getByRole('article', { name: 'Amber Lamp' }),
    ).toBeInTheDocument();
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Delete product',
      }),
    );
    await waitFor(() =>
      expect(
        screen.queryByRole('article', { name: 'Amber Lamp' }),
      ).not.toBeInTheDocument(),
    );
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Refresh products' }),
      ).toBeEnabled(),
    );
    const beforeRefresh = listRequests;
    await user.click(screen.getByRole('button', { name: 'Refresh products' }));
    await waitFor(() => expect(listRequests).toBeGreaterThan(beforeRefresh));
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Refresh products' }),
      ).toBeEnabled(),
    );
    expect(
      screen.queryByRole('article', { name: 'Amber Lamp' }),
    ).not.toBeInTheDocument();
  });

  it('attaches the bearer token to product, category and write requests', async () => {
    const captured: string[] = [];
    server.events.on('request:start', ({ request }) => {
      if (new URL(request.url).pathname.startsWith('/auth/products')) {
        captured.push(request.headers.get('authorization') ?? '');
      }
    });
    try {
      renderApp();
      await editPrice('70');
      await screen.findByRole('heading', { name: 'Product catalog.' });
      expect(captured.length).toBeGreaterThanOrEqual(4);
      expect(
        captured.every((header) => header === 'Bearer demo-access-token'),
      ).toBe(true);
    } finally {
      server.events.removeAllListeners('request:start');
    }
  });

  it('sorts and paginates the complete price-filtered set and clamps an invalid page', async () => {
    const extra = Array.from({ length: 25 }, (_, index) => ({
      ...products[0],
      id: index + 10,
      title: `Item ${String(index).padStart(2, '0')}`,
      price: index + 1,
    }));
    server.use(
      http.get(`${API_BASE_URL}/auth/products`, () =>
        HttpResponse.json({
          products: extra,
          total: extra.length,
          skip: 0,
          limit: extra.length,
        }),
      ),
    );
    const { router } = renderApp(
      '/?minPrice=6&maxPrice=20&sortBy=price&order=desc&page=99&pageSize=10',
    );
    await screen.findByRole('article', { name: 'Item 09' });
    expect(screen.getAllByRole('article')).toHaveLength(5);
    expect(screen.getByText('11–15 of 15 products')).toBeInTheDocument();
    expect(
      screen.queryByRole('article', { name: 'Item 20' }),
    ).not.toBeInTheDocument();
    await waitFor(() =>
      expect(router.state.location.search).toContain('page=2'),
    );
  });
});

it('cancels a pending title search when all filters are reset', async () => {
  const user = userEvent.setup();
  const { router } = renderApp('/?category=furniture');
  await screen.findByRole('article', { name: 'Amber Lamp' });
  await user.type(screen.getByLabelText('Search title'), 'amber');
  await user.click(screen.getByRole('button', { name: 'Reset filters' }));
  expect(screen.getByLabelText('Search title')).toHaveValue('');
  await new Promise((resolve) => setTimeout(resolve, 350));
  expect(router.state.location.search).toBe('');
});

it('keeps unsaved form changes when a stale product refetch fails', async () => {
  const user = userEvent.setup();
  renderApp('/products/1/edit');
  const title = await screen.findByLabelText('Title');
  await user.clear(title);
  await user.type(title, 'Unsaved title');
  server.use(
    http.get(`${API_BASE_URL}/auth/products/1`, () =>
      HttpResponse.json({ message: 'Details refresh failed' }, { status: 403 }),
    ),
  );
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 11_000);
  act(() => {
    focusManager.setFocused(false);
    focusManager.setFocused(true);
  });
  try {
    await screen.findByText(/Details refresh failed/);
    expect(screen.getByLabelText('Title')).toHaveValue('Unsaved title');
  } finally {
    focusManager.setFocused(undefined);
  }
});

it('keeps a product in the catalog after a failed delete request', async () => {
  server.use(
    http.delete(`${API_BASE_URL}/auth/products/1`, () =>
      HttpResponse.json({ message: 'Delete failed' }, { status: 500 }),
    ),
  );
  const user = userEvent.setup();
  renderApp();
  await user.click(
    await screen.findByRole('button', { name: 'Delete Amber Lamp' }),
  );
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: 'Delete product',
    }),
  );
  await screen.findAllByText('Delete failed');
  expect(
    screen.getByRole('article', { name: 'Amber Lamp' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('dialog')).toBeInTheDocument();
});

it('keeps a failed create on the form and does not add a local product', async () => {
  server.use(
    http.post(`${API_BASE_URL}/auth/products/add`, () =>
      HttpResponse.json({ message: 'Create failed' }, { status: 500 }),
    ),
  );
  const user = userEvent.setup();
  renderApp('/products/new');
  await user.type(await screen.findByLabelText('Title'), 'Uncreated product');
  await user.type(screen.getByLabelText('Price ($)'), '20');
  await user.selectOptions(screen.getByLabelText('Category'), 'furniture');
  await user.type(screen.getByLabelText('Description'), 'Description.');
  await user.type(
    screen.getByLabelText('Images'),
    'https://example.com/new.jpg',
  );
  await user.click(screen.getByRole('button', { name: 'Create product' }));
  await screen.findAllByText('Create failed');
  expect(screen.getByLabelText('Title')).toHaveValue('Uncreated product');
  await user.click(screen.getByRole('link', { name: 'Back to catalog' }));
  await screen.findByRole('article', { name: 'Amber Lamp' });
  expect(
    screen.queryByRole('article', { name: 'Uncreated product' }),
  ).not.toBeInTheDocument();
});

it('does not offer an impossible remote retry for a local product lost on refresh', async () => {
  renderApp('/products/local-missing/edit');
  await screen.findByText(
    'This product is no longer available in this session.',
  );
  expect(
    screen.queryByRole('button', { name: 'Try again' }),
  ).not.toBeInTheDocument();
});
