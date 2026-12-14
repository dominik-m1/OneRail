import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { request } from '@/lib/http/http';

const schema = z.object({ ok: z.boolean() });
afterEach(() => vi.restoreAllMocks());
describe('HTTP errors', () => {
  it.each([401, 403, 500])(
    'preserves HTTP %i even when the response is not JSON',
    async (status) => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response('Service unavailable', { status }),
      );
      await expect(request('/test', schema)).rejects.toMatchObject({ status });
    },
  );
  it('distinguishes malformed successful JSON from a network failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('not json', { status: 200 }),
    );
    await expect(request('/test', schema)).rejects.toMatchObject({
      status: 502,
    });
  });
  it('preserves a useful API message', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      Response.json({ message: 'Invalid credentials' }, { status: 400 }),
    );
    await expect(request('/test', schema)).rejects.toMatchObject({
      status: 400,
      message: 'Invalid credentials',
    });
  });
});
