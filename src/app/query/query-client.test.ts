import { afterEach, expect, it, vi } from 'vitest';
import { createQueryClient } from '@/app/query/query-client';

afterEach(() => vi.useRealTimers());
it('reuses the same product query for 10 seconds, then refetches while retaining the cache', async () => {
  vi.useFakeTimers();
  const client = createQueryClient(() => {});
  const queryFn = vi.fn().mockResolvedValue({ products: [] });
  const options = { queryKey: ['products', 'list'], queryFn };
  try {
    await client.fetchQuery(options);
    await vi.advanceTimersByTimeAsync(9999);
    await client.fetchQuery(options);
    expect(queryFn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(client.getQueryData(options.queryKey)).toEqual({ products: [] });
    await client.fetchQuery(options);
    expect(queryFn).toHaveBeenCalledTimes(2);
  } finally {
    client.clear();
  }
});
