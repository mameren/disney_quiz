import { betterAuth } from 'better-auth';
import { LibsqlDialect } from '@libsql/kysely-libsql';
import { getDb } from './db.js';

let authInstance;

/** Lazily creates Better Auth so builds without DB env vars don't fail at import time. */
export function getAuth() {
  if (!authInstance) {
    authInstance = betterAuth({
      // Kysely の LibsqlDialect を使って Turso に接続 (type:'libsql' は未対応)
      database: new LibsqlDialect({ client: getDb() }),
      emailAndPassword: { enabled: true },
      socialProviders: {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        },
      },
      secret: process.env.BETTER_AUTH_SECRET,
      baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
      trustedOrigins: [
        'https://disneyinfoquiz.vercel.app',
        'http://localhost:5173',
        'http://localhost:3000',
      ],
    });
  }
  return authInstance;
}

/**
 * Resolves the logged-in user's id from the session cookie.
 * Never trust a userId sent by the client: per-user data must be keyed by this value.
 * Returns { userId } or { response } (401) when not logged in.
 */
export async function requireUserId(request) {
  const session = await getSession(request.headers);
  const userId = session?.user?.id;
  if (!userId) {
    return { response: Response.json({ error: 'ログインが必要です' }, { status: 401 }) };
  }
  return { userId };
}

/** Returns the current Better Auth session from request headers, or null. */
export async function getSession(headers) {
  try {
    return await getAuth().api.getSession({ headers });
  } catch (err) {
    console.error('getSession error:', err);
    return null;
  }
}
