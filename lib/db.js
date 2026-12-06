import { createClient } from '@libsql/client';

let client;

/** Lazily-created shared Turso client (server only). */
export function getDb() {
  if (!client) {
    client = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return client;
}
