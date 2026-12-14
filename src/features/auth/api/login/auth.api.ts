import { sessionSchema } from '@/features/auth/model/session/session';
import { request } from '@/lib/http/http';

export function loginRequest(username: string, password: string) {
  return request('/auth/login', sessionSchema, {
    method: 'POST',
    body: { username, password, expiresInMins: 60 },
  });
}
