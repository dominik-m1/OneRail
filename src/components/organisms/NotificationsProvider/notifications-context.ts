import { createContext } from 'react';
export type Notification = {
  id: string;
  kind: 'success' | 'error';
  message: string;
};
export const NotificationsContext = createContext<
  ((kind: Notification['kind'], message: string) => void) | null
>(null);
