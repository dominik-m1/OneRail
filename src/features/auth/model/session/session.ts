import { z } from 'zod';

export const sessionSchema = z.object({
  accessToken: z.string().min(1),
  id: z.number(),
  username: z.string(),
  firstName: z.string(),
  lastName: z.string(),
});
export type Session = z.infer<typeof sessionSchema>;
const STORAGE_KEY = 'onerail.session';

export function readSession(): Session | null {
  try {
    const parsed: unknown = JSON.parse(
      sessionStorage.getItem(STORAGE_KEY) ?? 'null',
    );
    const result = sessionSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function storeSession(session: Session | null) {
  try {
    if (session) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Private browsing may block storage; the in-memory session still works.
  }
}
