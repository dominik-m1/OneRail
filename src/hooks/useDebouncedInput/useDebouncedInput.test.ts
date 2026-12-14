import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useDebouncedInput } from './useDebouncedInput';

afterEach(() => vi.useRealTimers());

it('distinguishes an invalid empty draft from deliberately clearing a committed bound', () => {
  vi.useFakeTimers();
  const commit = vi.fn();
  const { result } = renderHook(() => useDebouncedInput('100', commit));
  act(() => result.current[1]('', { invalid: true }));
  act(() => vi.advanceTimersByTime(600));
  expect(result.current[2]).toBe(true);
  expect(commit).not.toHaveBeenCalled();
  act(() => result.current[1](''));
  act(() => vi.advanceTimersByTime(300));
  expect(result.current[2]).toBe(false);
  expect(commit).toHaveBeenCalledWith('');
});

it('restores a valid draft from URL changes and cancels abandoned commits', () => {
  vi.useFakeTimers();
  const commit = vi.fn();
  const { result, rerender, unmount } = renderHook(
    ({ value }) => useDebouncedInput(value, commit),
    { initialProps: { value: '100' } },
  );
  act(() => result.current[1]('', { invalid: true }));
  rerender({ value: '50' });
  expect(result.current[0]).toBe('50');
  expect(result.current[2]).toBe(false);
  act(() => result.current[1]('60'));
  unmount();
  act(() => vi.advanceTimersByTime(300));
  expect(commit).not.toHaveBeenCalled();
});
