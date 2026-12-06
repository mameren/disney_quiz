// Usage: node --env-file=.env db/seed.mjs
// Creates tables from db/schema.sql and upserts db/seed/facilities.json into Turso.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createClient } from '@libsql/client';

const here = dirname(fileURLToPath(import.meta.url));
const COLUMNS = [
  'id', 'name', 'park', 'area', 'category', 'wait_level', 'status', 'tags', 'note', 'official_copy',
  'source_url', 'duration', 'capacity', 'dpa', 'pause_from', 'pause_to', 'price_range', 'priority_seating',
  'verified_at', 'updated_at', 'updated_by',
];

async function main() {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) throw new Error('TURSO_DATABASE_URL is not set');
  const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

  const schema = readFileSync(join(here, 'schema.sql'), 'utf8');
  await db.executeMultiple(schema);

  const items = JSON.parse(readFileSync(join(here, 'seed', 'facilities.json'), 'utf8'));
  const now = new Date().toISOString();
  const placeholders = COLUMNS.map(() => '?').join(', ');
  const updates = COLUMNS.filter((c) => c !== 'id').map((c) => `${c} = excluded.${c}`).join(', ');
  const sql = `INSERT INTO facilities (${COLUMNS.join(', ')}) VALUES (${placeholders})
               ON CONFLICT(id) DO UPDATE SET ${updates}`;

  const stmts = items.map((f) => {
    const row = {
      ...f,
      tags: JSON.stringify(f.tags ?? []),
      dpa: f.dpa ? 1 : 0,
      priority_seating: f.priority_seating ? 1 : 0,
      updated_at: now,
      updated_by: 'seed',
    };
    return { sql, args: COLUMNS.map((c) => row[c] ?? null) };
  });
  await db.batch(stmts, 'write');
  console.log(`Upserted ${stmts.length} facilities.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
