import { describe, expect, it } from 'vitest';
import { productFormSchema } from '@/features/products/model/product-form/product-form';

const input = {
  title: ' Lamp ',
  price: '12.50',
  category: 'furniture',
  description: ' A lamp. ',
  images: 'https://example.com/a.jpg\nhttp://example.com/b.jpg',
};
describe('product form validation', () => {
  it('trims text, converts prices and accepts multiple image URLs', () => {
    expect(productFormSchema.parse(input)).toEqual({
      title: 'Lamp',
      price: 12.5,
      category: 'furniture',
      description: 'A lamp.',
      images: ['https://example.com/a.jpg', 'http://example.com/b.jpg'],
    });
  });
  it.each(['', '-1', 'Infinity', 'NaN'])(
    'rejects invalid price %j',
    (price) => {
      expect(productFormSchema.safeParse({ ...input, price }).success).toBe(
        false,
      );
    },
  );
  it.each([
    '',
    'javascript:alert(1)',
    'data:image/png;base64,abc',
    'https://example.com/a.jpg\ninvalid',
  ])('rejects invalid image input %j', (images) => {
    expect(productFormSchema.safeParse({ ...input, images }).success).toBe(
      false,
    );
  });
  it('requires title, description and category and accepts a zero price', () => {
    expect(
      productFormSchema.safeParse({
        ...input,
        title: ' ',
        description: ' ',
        category: '',
      }).success,
    ).toBe(false);
    expect(productFormSchema.parse({ ...input, price: '0' }).price).toBe(0);
  });
});
