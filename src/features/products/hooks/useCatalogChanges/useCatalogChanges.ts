import { useContext } from 'react';
import { ChangesContext } from '@/features/products/components/CatalogChangesProvider/changes-context';

export function useCatalogChanges() {
  const context = useContext(ChangesContext);
  if (!context) {
    throw new Error('useCatalogChanges requires CatalogChangesProvider.');
  }
  return context;
}
