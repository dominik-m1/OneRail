import { CheckCircle2, CircleAlert, X } from 'lucide-react';
import { useEffect } from 'react';
import type { Notification } from '@/components/organisms/NotificationsProvider/notifications-context';

type ToastProps = {
  notification: Notification;
  onDismiss: (id: string) => void;
};

export function Toast({ notification, onDismiss }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(notification.id), 7000);
    return () => clearTimeout(timer);
  }, [notification.id, onDismiss]);
  const Icon = notification.kind === 'success' ? CheckCircle2 : CircleAlert;
  return (
    <div
      role={notification.kind === 'error' ? 'alert' : 'status'}
      className="flex items-start gap-3 rounded-xl border border-line bg-white p-4 shadow-lg"
    >
      <Icon
        aria-hidden="true"
        className={`mt-0.5 h-5 w-5 shrink-0 ${notification.kind === 'success' ? 'text-brand' : 'text-danger'}`}
      />
      <p className="flex-1 text-sm">{notification.message}</p>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(notification.id)}
        className="rounded p-1 text-muted hover:text-ink"
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
}
