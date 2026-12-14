import { z } from 'zod';
import {
  type ProductInput,
  categorySchema,
  productListSchema,
  productSchema,
} from '@/features/products/model/product/product';
import { request } from '@/lib/http/http';

export function fetchProducts(
  path: string,
  token: string,
  signal: AbortSignal,
) {
  return request(path, productListSchema, { token, signal });
}

export function fetchCategories(token: string, signal: AbortSignal) {
  return request('/auth/products/categories', z.array(categorySchema), {
    token,
    signal,
  });
}
export function fetchProduct(id: string, token: string, signal: AbortSignal) {
  return request(`/auth/products/${encodeURIComponent(id)}`, productSchema, {
    token,
    signal,
  });
}
export function createProduct(input: ProductInput, token: string) {
  return request('/auth/products/add', productSchema, {
    method: 'POST',
    token,
    body: input,
  });
}
export function updateProduct(id: string, input: ProductInput, token: string) {
  return request(`/auth/products/${encodeURIComponent(id)}`, productSchema, {
    method: 'PUT',
    token,
    body: input,
  });
}
export function deleteProduct(id: string, token: string) {
  return request(
    `/auth/products/${encodeURIComponent(id)}`,
    z.object({
      id: z.union([z.string(), z.number()]),
      isDeleted: z.literal(true),
    }),
    { method: 'DELETE', token },
  );
}
