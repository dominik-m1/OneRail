import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ProductImage } from '@/components/atoms/ProductImage';

it('recovers from a broken image when its source changes without remounting', () => {
  const { rerender } = render(
    <ProductImage src="https://example.com/broken.jpg" alt="Product cover" />,
  );
  fireEvent.error(screen.getByRole('img', { name: 'Product cover' }));
  expect(screen.queryByRole('img')).not.toBeInTheDocument();
  rerender(<ProductImage src="https://example.com/new.jpg" alt="New cover" />);
  expect(screen.getByRole('img', { name: 'New cover' })).toHaveAttribute(
    'src',
    'https://example.com/new.jpg',
  );
});
