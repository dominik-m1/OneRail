import { type PropsWithChildren, useState } from 'react';
import { ChangesContext } from '@/features/products/components/CatalogChangesProvider/changes-context';
import { emptyChanges } from '@/features/products/model/catalog/catalog-changes';
import type { Product } from '@/features/products/model/product/product';

type Props = PropsWithChildren;

export function CatalogChangesProvider({ children }: Props) {
  const [changes, setChanges] = useState(emptyChanges);
  function upsert(product: Product) {
    setChanges((previous) => ({
      ...previous,
      upserts: new Map(previous.upserts).set(product.id, product),
    }));
  }
  function remove(id: string) {
    setChanges((previous) => ({
      ...previous,
      deleted: new Set(previous.deleted).add(id),
    }));
  }
  return (
    <ChangesContext value={{ changes, upsert, remove }}>
      {children}
    </ChangesContext>
  );
}
