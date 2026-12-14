import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthenticatedSession } from '@/features/auth';
import { deleteProduct } from '@/features/products/api/products/products.api';
import { useCatalogChanges } from '@/features/products/hooks/useCatalogChanges/useCatalogChanges';
import { isLocalProductId } from '@/features/products/model/product/product';

export function useDeleteProduct() {
  const session = useAuthenticatedSession();
  const { remove } = useCatalogChanges();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!isLocalProductId(id)) {
        await deleteProduct(id, session.accessToken);
      }
      return id;
    },
    onSuccess: (id) => {
      remove(id);
      queryClient.removeQueries({ queryKey: ['products', 'detail', id] });
      void queryClient.invalidateQueries({ queryKey: ['products', 'list'] });
    },
  });
}
