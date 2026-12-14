import { type PropsWithChildren, useCallback, useState } from 'react';
import {
  type Notification,
  NotificationsContext,
} from './notifications-context';
import { Toast } from './Toast';

type Props = PropsWithChildren;

export function NotificationsProvider({ children }: Props) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const notify = useCallback((kind: Notification['kind'], message: string) => {
    setNotifications((previous) => [
      ...previous.slice(-3),
      { id: crypto.randomUUID(), kind, message },
    ]);
  }, []);
  const dismiss = useCallback((id: string) => {
    setNotifications((previous) =>
      previous.filter((notification) => notification.id !== id),
    );
  }, []);
  return (
    <NotificationsContext value={notify}>
      {children}
      <div
        aria-label="Notifications"
        className="fixed right-4 bottom-4 left-4 z-50 flex flex-col gap-3 sm:left-auto sm:w-96"
      >
        {notifications.map((notification) => (
          <Toast
            key={notification.id}
            notification={notification}
            onDismiss={dismiss}
          />
        ))}
      </div>
    </NotificationsContext>
  );
}
