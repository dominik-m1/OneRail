import { HttpResponse, http } from 'msw';
import { API_BASE_URL } from '@/config/config';
import { categories, products, session } from '@/test/fixtures/catalog';

export let listRequests = 0;
export function resetListRequests() {
  listRequests = 0;
}
function listResponse(request: Request, category?: string) {
  listRequests += 1;
  const url = new URL(request.url);
  const q = url.searchParams.get('q')?.toLowerCase() ?? '';
  const matched = products.filter(
    (product) =>
      (!category || product.category === category) &&
      `${product.title} ${product.description}`.toLowerCase().includes(q),
  );
  return HttpResponse.json({
    products: matched,
    total: matched.length,
    skip: 0,
    limit: matched.length,
  });
}

export const handlers = [
  http.post(`${API_BASE_URL}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };
    return body.username === 'emilys' && body.password === 'emilyspass'
      ? HttpResponse.json(session)
      : HttpResponse.json({ message: 'Invalid credentials' }, { status: 400 });
  }),
  http.get(`${API_BASE_URL}/auth/products/categories`, () =>
    HttpResponse.json(categories),
  ),
  http.get(`${API_BASE_URL}/auth/products/search`, ({ request }) =>
    listResponse(request),
  ),
  http.get(
    `${API_BASE_URL}/auth/products/category/:category`,
    ({ request, params }) => listResponse(request, String(params.category)),
  ),
  http.get(`${API_BASE_URL}/auth/products`, ({ request }) =>
    listResponse(request),
  ),
  http.get(`${API_BASE_URL}/auth/products/:id`, ({ params }) => {
    const product = products.find((item) => String(item.id) === params.id);
    return product
      ? HttpResponse.json(product)
      : HttpResponse.json({ message: 'Product not found' }, { status: 404 });
  }),
  http.post(`${API_BASE_URL}/auth/products/add`, async ({ request }) =>
    HttpResponse.json(
      { ...((await request.json()) as object), id: 4 },
      { status: 201 },
    ),
  ),
  http.put(`${API_BASE_URL}/auth/products/:id`, async ({ request, params }) =>
    HttpResponse.json({
      ...products.find((item) => String(item.id) === params.id),
      ...((await request.json()) as object),
      id: Number(params.id),
    }),
  ),
  http.delete(`${API_BASE_URL}/auth/products/:id`, ({ params }) =>
    HttpResponse.json({ id: Number(params.id), isDeleted: true }),
  ),
];
