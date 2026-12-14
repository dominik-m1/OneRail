import { TriangleAlert } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/atoms/Button';
import { useNotify } from '@/components/organisms/NotificationsProvider';
import { type Product, useDeleteProduct } from '@/features/products';
import { errorMessage } from '@/lib/http/api-error';

type Props = {
  product: Product;
  onClose: () => void;
};

export function DeleteProductDialog({ product, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const mutation = useDeleteProduct();
  const notify = useNotify();
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    cancel.current?.focus();
    return () => element?.close();
  }, []);
  async function confirm() {
    try {
      await mutation.mutateAsync(product.id);
      notify('success', `“${product.title}” was deleted.`);
      onClose();
    } catch (error) {
      notify('error', errorMessage(error));
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="delete-heading"
      aria-describedby="delete-description"
      onCancel={(event) => {
        event.preventDefault();
        if (!mutation.isPending) {
          onClose();
        }
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-white p-6 text-ink shadow-xl"
    >
      <div className="mb-5 inline-flex rounded-xl bg-danger-soft p-3">
        <TriangleAlert aria-hidden="true" className="h-6 w-6 text-danger" />
      </div>
      <h2 id="delete-heading" className="text-xl font-semibold">
        Delete product?
      </h2>
      <p id="delete-description" className="mt-3 text-sm text-muted">
        “{product.title}” will be removed from your catalog for this session.
        This action cannot be undone.
      </p>
      {mutation.isError && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {errorMessage(mutation.error)}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-3">
        <Button
          ref={cancel}
          variant="secondary"
          disabled={mutation.isPending}
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          variant="danger"
          disabled={mutation.isPending}
          onClick={() => void confirm()}
        >
          {mutation.isPending ? 'Deleting…' : 'Delete product'}
        </Button>
      </div>
    </dialog>
  );
}
