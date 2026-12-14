import { z } from 'zod';

function isImageUrl(value: string) {
  try {
    return ['https:', 'http:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export const productFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a product title.')
    .max(200, 'Use 200 characters or fewer.'),
  price: z
    .string()
    .trim()
    .min(1, 'Enter a price.')
    .refine(
      (value) => Number.isFinite(Number(value)) && Number(value) >= 0,
      'Enter a valid price of 0 or more.',
    )
    .transform(Number),
  description: z
    .string()
    .trim()
    .min(1, 'Enter a description.')
    .max(5000, 'Use 5,000 characters or fewer.'),
  images: z
    .string()
    .trim()
    .min(1, 'Add at least one image URL.')
    .refine(
      (value) => value.split(/\r?\n/).every((line) => isImageUrl(line.trim())),
      'Enter one valid HTTP or HTTPS image URL per line.',
    )
    .transform((value) => value.split(/\r?\n/).map((line) => line.trim())),
  category: z.string().min(1, 'Choose a category.'),
});
export type ProductFormValues = z.input<typeof productFormSchema>;
