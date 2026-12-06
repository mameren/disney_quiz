import { NextResponse } from 'next/server';
import { getDb } from './db.js';
import { errorResponse } from './validation.js';
import { requireUserId } from './auth.js';

const MAX_LIMIT = 100;

/** Reads a bounded `limit` query param. */
export function readLimit(params, fallback) {
  return Math.min(Number(params.get('limit')) || fallback, MAX_LIMIT);
}

/** Runs CREATE TABLE IF NOT EXISTS then the given statement; returns the result. */
export async function runWithTable(createSql, stmt) {
  const db = getDb();
  await db.execute(createSql);
  return db.execute(stmt);
}

/** Shared DELETE ?id= handler for per-user history tables (owner = session user). */
export function makeUserDelete(table, label) {
  return async function DELETE(request) {
    const { userId, response } = await requireUserId(request);
    if (response) return response;
    const id = Number(request.nextUrl.searchParams.get('id'));
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    try {
      // table name is a fixed constant from the caller, never user input
      await getDb().execute({ sql: `DELETE FROM ${table} WHERE id = ? AND user_id = ?`, args: [id, userId] });
      return NextResponse.json({ success: true });
    } catch (err) {
      return errorResponse(err, 'Database error', label);
    }
  };
}
