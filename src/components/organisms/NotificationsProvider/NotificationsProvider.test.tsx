import { act, fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import {
  NotificationsProvider,
  useNotify,
} from '@/components/organisms/NotificationsProvider';

function Trigger() {
  const notify = useNotify();
  const count = useRef(0);
  return (
    <button onClick={() => notify('success', `Notice ${++count.current}`)}>
      Notify
    </button>
  );
}
afterEach(() => vi.useRealTimers());
it('expires each notification on schedule even when a later notification is added', () => {
  vi.useFakeTimers();
  render(
    <NotificationsProvider>
      <Trigger />
    </NotificationsProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Notify' }));
  act(() => vi.advanceTimersByTime(6000));
  fireEvent.click(screen.getByRole('button', { name: 'Notify' }));
  act(() => vi.advanceTimersByTime(1000));
  expect(screen.queryByText('Notice 1')).not.toBeInTheDocument();
  expect(screen.getByText('Notice 2')).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(6000));
  expect(screen.queryByText('Notice 2')).not.toBeInTheDocument();
});
