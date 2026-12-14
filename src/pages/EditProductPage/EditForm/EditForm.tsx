import type { Product } from '@/features/products';
import { ProductForm, useProductEditor } from '@/features/products/ui';

type Props = {
  product: Product;
  returnTo: string;
};

export function EditForm({ product, returnTo }: Props) {
  const editor = useProductEditor(returnTo, product);
  return <ProductForm product={product} {...editor} returnTo={returnTo} />;
}
