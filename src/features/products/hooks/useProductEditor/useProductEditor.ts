import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotify } from '@/components/organisms/NotificationsProvider';
import { useSaveProduct } from '@/features/products/hooks/useSaveProduct/useSaveProduct';
import type {
  Product,
  ProductInput,
} from '@/features/products/model/product/product';
import { errorMessage } from '@/lib/http/api-error';

export function useProductEditor(returnTo: string, product?: Product) {
  const mutation = useSaveProduct(product);
  const notify = useNotify();
  const navigate = useNavigate();
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  async function onSubmit(input: ProductInput) {
    try {
      await mutation.mutateAsync(input);
      notify(
        'success',
        `Product ${product ? 'updated' : 'created'}. Active filters still apply to your catalog.`,
      );
      if (active.current) {
        void navigate(returnTo);
      }
    } catch (error) {
      notify('error', errorMessage(error));
    }
  }
  return { onSubmit, pending: mutation.isPending, error: mutation.error };
}
