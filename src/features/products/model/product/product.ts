import { z } from 'zod';

export const productSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(String),
  title: z.string(),
  price: z.number().finite().nonnegative(),
  description: z.string(),
  images: z.array(z.string()),
  category: z.string(),
  thumbnail: z.string().optional(),
});
export const productListSchema = z.object({
  products: z.array(productSchema),
  total: z.number(),
  skip: z.number(),
  limit: z.number(),
});
export const categorySchema = z.object({ slug: z.string(), name: z.string() });
export type Product = z.infer<typeof productSchema>;
export type ProductInput = Omit<Product, 'id' | 'thumbnail'>;

export function isLocalProductId(id: string) {
  return id.startsWith('local-');
}
