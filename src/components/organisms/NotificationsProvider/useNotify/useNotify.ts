import { useContext } from 'react';
import { NotificationsContext } from '@/components/organisms/NotificationsProvider/notifications-context';

export function useNotify() {
  const notify = useContext(NotificationsContext);
  if (!notify) {
    throw new Error('useNotify requires NotificationsProvider.');
  }
  return notify;
}
