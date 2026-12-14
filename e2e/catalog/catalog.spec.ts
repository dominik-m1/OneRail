import { type Page, expect, test } from '@playwright/test';
import { categories, products, session } from '@/test/fixtures/catalog';

async function mockApi(page: Page) {
  await page.route('https://example.com/**', (route) => route.abort());
  await page.route('https://dummyjson.com/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    if (path === '/auth/login') {
      await route.fulfill({ json: session });
      return;
    }
    expect(request.headers().authorization).toBe(
      `Bearer ${session.accessToken}`,
    );
    if (path.endsWith('/categories')) {
      await route.fulfill({ json: categories });
    } else if (path.endsWith('/add')) {
      await route.fulfill({
        status: 201,
        json: { ...request.postDataJSON(), id: 4 },
      });
    } else if (/\/products\/\d+$/.test(path)) {
      const product = products.find(
        (item) => String(item.id) === path.split('/').pop(),
      );
      if (request.method() === 'DELETE') {
        await route.fulfill({ json: { id: product?.id, isDeleted: true } });
      } else {
        await route.fulfill({
          json: {
            ...product,
            ...(request.method() === 'PUT' ? request.postDataJSON() : {}),
          },
        });
      }
    } else {
      const category = path.includes('/category/') ? path.split('/').pop() : '';
      const q = url.searchParams.get('q')?.toLowerCase() ?? '';
      const matched = products.filter(
        (product) =>
          (!category || product.category === category) &&
          `${product.title} ${product.description}`.toLowerCase().includes(q),
      );
      await route.fulfill({
        json: {
          products: matched,
          total: matched.length,
          skip: 0,
          limit: matched.length,
        },
      });
    }
  });
}

async function login(page: Page, path = '/') {
  await page.goto(path);
  await page.getByRole('button', { name: 'Fill demo credentials' }).click();
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Product catalog.' }),
  ).toBeVisible();
}

async function create(page: Page, title: string) {
  await page.getByRole('link', { name: 'New product', exact: true }).click();
  await page.getByLabel('Title', { exact: true }).fill(title);
  await page.getByLabel('Price ($)', { exact: true }).fill('25');
  await page.getByLabel('Category', { exact: true }).selectOption('furniture');
  await page.getByLabel('Description').fill('A new product for the session.');
  await page.getByLabel('Images').fill('https://example.com/new.jpg');
  await page
    .getByRole('button', { name: 'Create product', exact: true })
    .click();
  await expect(
    page.getByRole('article', { name: title, exact: true }),
  ).toBeVisible();
}

test.beforeEach(async ({ page }) => mockApi(page));

test('login, active filter, edit and refetch work on desktop and mobile', async ({
  page,
}) => {
  await login(page, '/?category=furniture&maxPrice=100');
  await expect(page.getByRole('article', { name: 'Amber Lamp' })).toBeVisible();
  await page.getByRole('link', { name: 'Edit Amber Lamp' }).click();
  await page.getByLabel('Price ($)', { exact: true }).fill('120');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(
    page.getByRole('heading', { name: 'Product catalog.' }),
  ).toBeVisible();
  await expect(page.getByRole('article', { name: 'Amber Lamp' })).toHaveCount(
    0,
  );
  const response = page.waitForResponse((response) =>
    response.url().includes('/auth/products/category/furniture'),
  );
  await page.getByRole('button', { name: 'Refresh products' }).click();
  await response;
  await expect(
    page.getByRole('button', { name: 'Refresh products' }),
  ).toBeEnabled();
  await expect(page.getByRole('article', { name: 'Amber Lamp' })).toHaveCount(
    0,
  );
  await expect(page.getByRole('article', { name: 'Birch Desk' })).toBeVisible();
  await expect(page).toHaveURL(/category=furniture&maxPrice=100/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: test.info().outputPath('catalog.png'),
    fullPage: true,
  });
});

test('creates with duplicate simulated IDs, edits and deletes local products', async ({
  page,
}) => {
  await login(page);
  await create(page, 'New Lamp One');
  await create(page, 'New Lamp Two');
  await expect(
    page.getByRole('article', { name: 'New Lamp One', exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Edit New Lamp One' }).click();
  await page.getByLabel('Title', { exact: true }).fill('Updated Local Lamp');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(
    page.getByRole('article', { name: 'Updated Local Lamp', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Delete Updated Local Lamp' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole('article', { name: 'Updated Local Lamp' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Delete Updated Local Lamp' }).click();
  await dialog
    .getByRole('button', { name: 'Delete product', exact: true })
    .click();
  await expect(
    page.getByRole('article', { name: 'Updated Local Lamp' }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('article', { name: 'New Lamp Two', exact: true }),
  ).toBeVisible();
});

test('restores URL state after refresh and supports keyboard form validation', async ({
  page,
}) => {
  await login(
    page,
    '/?q=amber&category=furniture&sortBy=price&order=desc&pageSize=20',
  );
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('article', { name: 'Amber Lamp' })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Search title')).toHaveValue('amber');
  await expect(page.getByLabel('Category', { exact: true })).toHaveValue(
    'furniture',
  );
  await expect(page.getByLabel('Sort by')).toHaveValue('price:desc');
  await expect(page.getByLabel('Rows')).toHaveValue('20');
  await page.getByRole('link', { name: 'New product', exact: true }).click();
  await page
    .getByRole('button', { name: 'Create product', exact: true })
    .click();
  await expect(page.getByLabel('Title', { exact: true })).toBeFocused();
  await expect(
    page.getByLabel('Title', { exact: true }),
  ).toHaveAccessibleDescription('Enter a product title.');
  await page.keyboard.type('Keyboard Product');
  await expect(page.getByLabel('Title', { exact: true })).toHaveAttribute(
    'aria-invalid',
    'false',
  );
  await page.getByLabel('Title', { exact: true }).press('Tab');
  await expect(page.getByLabel('Price ($)', { exact: true })).toBeFocused();
});

test('resets pending search, accepts fractional bounds and restores browser history', async ({
  page,
}) => {
  await login(page, '/?category=furniture');
  await page.getByLabel('Search title').fill('amber');
  await page.getByRole('button', { name: 'Reset filters' }).click();
  await expect(page.getByLabel('Search title')).toHaveValue('');
  await page
    .getByLabel('Max price ($)', { exact: true })
    .pressSequentially('45.50');
  await expect
    .poll(() => Number(new URL(page.url()).searchParams.get('maxPrice')))
    .toBe(45.5);
  await expect(page.getByRole('article', { name: 'Amber Lamp' })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(1);
  await page.getByLabel('Category', { exact: true }).selectOption('fragrances');
  await expect(page.getByText('No products found')).toBeVisible();
  await page.goBack();
  await expect(page.getByLabel('Category', { exact: true })).toHaveValue('');
  await expect(page.getByRole('article', { name: 'Amber Lamp' })).toBeVisible();
  await expect(page.getByLabel('Search title')).toHaveValue('');
});

for (const bound of [
  { label: 'Min price ($)', parameter: 'minPrice', initial: '10' },
  { label: 'Max price ($)', parameter: 'maxPrice', initial: '100' },
]) {
  test(`keeps ${bound.parameter} active for invalid native numeric input and allows correction`, async ({
    page,
  }) => {
    await login(page, `/?${bound.parameter}=${bound.initial}`);
    await page.clock.install();
    const field = page.getByLabel(bound.label, { exact: true });
    await field.fill('');
    await field.pressSequentially('1e9999');
    await page.clock.runFor(600);
    expect(new URL(page.url()).searchParams.get(bound.parameter)).toBe(
      bound.initial,
    );
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(
      'Enter a valid price of 0 or more.',
    );
    await field.fill('45.50');
    await page.clock.runFor(600);
    await expect
      .poll(() => Number(new URL(page.url()).searchParams.get(bound.parameter)))
      .toBe(45.5);
    await expect(field).toHaveAttribute('aria-invalid', 'false');
    await field.fill('');
    await field.pressSequentially('-');
    await page.getByRole('button', { name: 'Reset filters' }).click();
    await page.clock.runFor(600);
    expect(new URL(page.url()).search).toBe('');
    await expect(field).toHaveAttribute('aria-invalid', 'false');
  });

  test(`clears ${bound.parameter} invalid price input with the keyboard`, async ({
    page,
  }) => {
    const params = new URLSearchParams({
      category: 'furniture',
      minPrice: bound.parameter === 'minPrice' ? '60' : '10',
      maxPrice: bound.parameter === 'maxPrice' ? '60' : '100',
      sortBy: 'price',
      order: 'desc',
      pageSize: '20',
    });
    await login(page, `/?${params}`);
    await expect(page.getByRole('article')).toHaveCount(1);
    await page.clock.install();
    const field = page.getByLabel(bound.label, { exact: true });
    await field.press('ControlOrMeta+A');
    await field.pressSequentially('1e9999');
    await page.clock.runFor(600);
    expect(new URL(page.url()).searchParams.get(bound.parameter)).toBe('60');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(
      'Enter a valid price of 0 or more.',
    );

    await field.press('ControlOrMeta+A');
    await field.press('Backspace');
    await page.clock.runFor(600);
    await expect(field).toHaveValue('');
    await expect(field).toHaveAttribute('aria-invalid', 'false');
    await expect(
      page.getByText('Enter a valid price of 0 or more.'),
    ).toHaveCount(0);
    await expect
      .poll(() => new URL(page.url()).searchParams.has(bound.parameter))
      .toBe(false);
    for (const [parameter, value] of params) {
      if (parameter !== bound.parameter) {
        expect(new URL(page.url()).searchParams.get(parameter)).toBe(value);
      }
    }
    await expect(page.getByRole('article')).toHaveCount(2);
    await expect(
      page.getByRole('article', { name: 'Amber Lamp' }),
    ).toBeVisible();
    await expect(
      page.getByRole('article', { name: 'Birch Desk' }),
    ).toBeVisible();
  });
}

test('preserves filters, ordering and pagination through the global catalog link', async ({
  page,
}) => {
  const search =
    '?q=amber&category=furniture&minPrice=10&maxPrice=100&sortBy=price&order=desc&page=1&pageSize=20';
  await login(page, `/${search}`);
  await page.getByRole('link', { name: 'Edit Amber Lamp' }).click();
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue(
    'Amber Lamp',
  );
  await page
    .getByRole('banner')
    .getByRole('link', { name: 'Products', exact: true })
    .click();
  await expect(page.getByRole('article', { name: 'Amber Lamp' })).toBeVisible();
  expect(new URL(page.url()).search).toBe(search);
});
