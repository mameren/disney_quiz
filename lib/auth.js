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

/** Returns the current Better Auth session from request headers, or null. */
export async function getSession(headers) {
  try {
    return await getAuth().api.getSession({ headers });
  } catch (err) {
    console.error('getSession error:', err);
    return null;
  }
}
