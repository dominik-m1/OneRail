import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthenticatedSession } from '@/features/auth';
import {
  createProduct,
  updateProduct,
} from '@/features/products/api/products/products.api';
import { useCatalogChanges } from '@/features/products/hooks/useCatalogChanges/useCatalogChanges';
import {
  type Product,
  type ProductInput,
  isLocalProductId,
} from '@/features/products/model/product/product';

export function useSaveProduct(product?: Product) {
  const session = useAuthenticatedSession();
  const { upsert } = useCatalogChanges();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProductInput): Promise<Product> => {
      if (!product) {
        await createProduct(input, session.accessToken);
      } else if (!isLocalProductId(product.id)) {
        await updateProduct(product.id, input, session.accessToken);
      }
      // The API validates success; the session copy uses the submitted values.
      return {
        ...input,
        id: product?.id ?? `local-${crypto.randomUUID()}`,
        thumbnail: input.images[0],
      };
    },
    onSuccess: (saved) => {
      upsert(saved);
      if (!isLocalProductId(saved.id)) {
        queryClient.setQueryData(['products', 'detail', saved.id], saved);
      }
      void queryClient.invalidateQueries({ queryKey: ['products', 'list'] });
    },
  });
}
