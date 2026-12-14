import { z } from 'zod';
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '@/config/config';
import { ApiError } from '@/lib/http/api-error';

type RequestOptions = Omit<RequestInit, 'body'> & {
  token?: string;
  body?: unknown;
};

export async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestOptions = {},
): Promise<T> {
  const { token, body, signal, ...init } = options;
  const headers = new Headers(init.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  const deadline = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, deadline]) : deadline,
      credentials: 'omit',
      cache: 'no-store',
    });
    let data: unknown;
    try {
      data = await response.json();
    } catch {
      if (deadline.aborted || signal?.aborted) {
        throw new DOMException('The request was aborted.', 'AbortError');
      }
      if (response.ok) {
        throw new ApiError(
          'The service returned unreadable JSON. Please try again.',
          502,
        );
      }
      // Error pages can be HTML or empty. Preserve their HTTP status, especially 401.
    }
    if (!response.ok) {
      const message = z.object({ message: z.string() }).safeParse(data);
      throw new ApiError(
        message.success
          ? message.data.message
          : `Request failed (${response.status}).`,
        response.status,
      );
    }
    const result = schema.safeParse(data);
    if (!result.success) {
      throw new ApiError(
        'The service returned an unexpected response. Please try again.',
        502,
      );
    }
    return result.data;
  } catch (error) {
    if (error instanceof ApiError || signal?.aborted) {
      throw error;
    }
    if (deadline.aborted) {
      throw new ApiError('The request timed out. Please try again.', 408);
    }
    throw new ApiError(
      'Unable to reach the service. Check your connection and try again.',
      0,
    );
  }
}
