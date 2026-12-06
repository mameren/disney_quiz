import { createClient } from '@libsql/client';

/**
 * Turso 共有クライアント
 * 全 API ルートからインポートして使う
 *
 * 使い方:
 *   import { turso } from '../lib/turso.js';
 *   const result = await turso.execute({ sql: 'SELECT ...', args: [...] });
 */
export const turso = createClient({
  url:       process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});
