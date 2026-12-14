import { createContext } from 'react';
import type { CatalogChanges } from '@/features/products/model/catalog/catalog-changes';
import type { Product } from '@/features/products/model/product/product';

type ChangesContextValue = {
  changes: CatalogChanges;
  upsert: (product: Product) => void;
  remove: (id: string) => void;
};
export const ChangesContext = createContext<ChangesContextValue | null>(null);
