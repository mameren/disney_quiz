import { NextResponse } from 'next/server';
import { z } from 'zod';
import { parseBody, errorResponse } from '@/lib/validation';
import { readLimit, runWithTable } from '@/lib/history';

const CREATE_SQL = `CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, score INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`;

const schema = z.object({
  name: z.string().min(1).max(50),
  score: z.coerce.number().int().min(0).max(1000000),
});

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const result = await runWithTable(CREATE_SQL, {
      sql: 'SELECT id, name, score, created_at FROM scores ORDER BY score DESC LIMIT ?',
      args: [readLimit(request.nextUrl.searchParams, 10)],
    });
    return NextResponse.json(result.rows);
  } catch (err) {
    return errorResponse(err, 'Database error', 'leaderboard');
  }
}

export async function POST(request) {
  const { data, response } = await parseBody(request, schema);
  if (response) return response;
  try {
    await runWithTable(CREATE_SQL, { sql: 'INSERT INTO scores (name, score) VALUES (?, ?)', args: [data.name, data.score] });
    return NextResponse.json({ success: true });
  } catch (err) {
    return errorResponse(err, 'Database error', 'leaderboard');
  }
}
