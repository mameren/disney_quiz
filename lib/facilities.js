import { z } from 'zod';
import { getDb } from './db.js';

export const PARKS = ['land', 'sea', 'wdw_mk', 'wdw_epcot', 'wdw_hs', 'wdw_ak'];
export const CATEGORIES = ['attraction', 'restaurant', 'show', 'greeting'];
export const STATUSES = ['open', 'paused', 'closed', 'upcoming'];

export const COLUMNS = [
  'id', 'name', 'park', 'area', 'category', 'wait_level', 'status', 'tags', 'note', 'official_copy',
  'source_url', 'duration', 'capacity', 'dpa', 'pause_from', 'pause_to', 'price_range', 'priority_seating',
  'verified_at', 'updated_at', 'updated_by',
];

const text = (max) => z.string().max(max).nullish().transform((v) => (v === '' ? null : v ?? null));
const intOrNull = z.union([z.coerce.number().int(), z.literal(''), z.null()]).optional()
  .transform((v) => (v === '' || v == null ? null : v));

const fields = {
  name: z.string().min(1).max(200),
  park: z.enum(PARKS),
  area: z.string().min(1).max(100),
  category: z.enum(CATEGORIES),
  wait_level: z.enum(['short', 'medium', 'long']).nullish().or(z.literal('').transform(() => null)),
  status: z.enum(STATUSES).default('open'),
  tags: z.array(z.string().max(50)).max(30).optional().default([]),
  note: text(2000),
  official_copy: text(5000),
  source_url: z.union([z.string().url().max(500), z.literal(''), z.null()]).optional()
    .transform((v) => (v ? v : null)),
  duration: text(50),
  capacity: intOrNull,
  dpa: z.coerce.boolean().optional().default(false),
  pause_from: text(20),
  pause_to: text(20),
  price_range: intOrNull.refine((v) => v == null || [1, 2, 3].includes(v), 'price_range must be 1-3'),
  priority_seating: z.coerce.boolean().optional().default(false),
  verified_at: z.string().min(1).max(20),
};

export const createSchema = z.object({ id: z.string().regex(/^[a-z0-9_]{1,64}$/), ...fields });
export const updateSchema = z.object(fields).partial();

/** Converts a validated payload into DB column values. */
function toRow(data) {
  const row = { ...data };
  if ('tags' in row) row.tags = JSON.stringify(row.tags ?? []);
  if ('dpa' in row) row.dpa = row.dpa ? 1 : 0;
  if ('priority_seating' in row) row.priority_seating = row.priority_seating ? 1 : 0;
  return row;
}

/** Parses DB row into API shape. */
export function fromRow(row) {
  let tags = [];
  try { tags = row.tags ? JSON.parse(row.tags) : []; } catch { tags = []; }
  return { ...row, tags, dpa: !!row.dpa, priority_seating: !!row.priority_seating };
}

export async function listFacilities({ park, category, includeClosed = false } = {}) {
  const where = [];
  const args = [];
  if (park) { where.push('park = ?'); args.push(park); }
  if (category) { where.push('category = ?'); args.push(category); }
  if (!includeClosed) where.push("status <> 'closed'");
  const sql = `SELECT ${COLUMNS.join(', ')} FROM facilities${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY park, category, id`;
  const result = await getDb().execute({ sql, args });
  return result.rows.map(fromRow);
}

export async function getFacility(id) {
  const result = await getDb().execute({ sql: `SELECT ${COLUMNS.join(', ')} FROM facilities WHERE id = ?`, args: [id] });
  return result.rows[0] ? fromRow(result.rows[0]) : null;
}

export async function createFacility(data, updatedBy) {
  const row = { ...toRow(data), updated_at: new Date().toISOString(), updated_by: updatedBy };
  const keys = Object.keys(row).filter((k) => COLUMNS.includes(k));
  await getDb().execute({
    sql: `INSERT INTO facilities (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`,
    args: keys.map((k) => row[k] ?? null),
  });
  return getFacility(data.id);
}

export async function updateFacility(id, data, updatedBy) {
  const row = { ...toRow(data), updated_at: new Date().toISOString(), updated_by: updatedBy };
  // keys are whitelisted against COLUMNS; values are bound parameters
  const keys = Object.keys(row).filter((k) => COLUMNS.includes(k) && k !== 'id');
  const result = await getDb().execute({
    sql: `UPDATE facilities SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`,
    args: [...keys.map((k) => row[k] ?? null), id],
  });
  return result.rowsAffected ? getFacility(id) : null;
}

export async function deleteFacility(id) {
  const result = await getDb().execute({ sql: 'DELETE FROM facilities WHERE id = ?', args: [id] });
  return result.rowsAffected > 0;
}
