import { NextResponse } from 'next/server';
import { z } from 'zod';
import { parseBody, errorResponse } from '@/lib/validation';
import { readLimit, runWithTable, makeUserDelete } from '@/lib/history';

const CREATE_SQL = `CREATE TABLE IF NOT EXISTS plan_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, park TEXT NOT NULL, group_type TEXT,
  group_size TEXT, purpose TEXT, pace TEXT, duration TEXT, slots_json TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`;

const opt = z.string().max(40).nullish();
const schema = z.object({
  userId: z.string().min(1).max(200),
  park: z.string().min(1).max(40),
  groupType: opt, groupSize: opt, purpose: opt, pace: opt, duration: opt,
  slots: z.array(z.any()).max(200),
});

export async function POST(request) {
  const { data, response } = await parseBody(request, schema);
  if (response) return response;
  try {
    const result = await runWithTable(CREATE_SQL, {
      sql: `INSERT INTO plan_history (user_id, park, group_type, group_size, purpose, pace, duration, slots_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [data.userId, data.park, data.groupType || '', data.groupSize || '', data.purpose || '',
        data.pace || '', data.duration || '', JSON.stringify(data.slots)],
    });
    return NextResponse.json({ success: true, id: Number(result.lastInsertRowid) });
  } catch (err) {
    return errorResponse(err, 'Database error', 'plan-history');
  }
}

export async function GET(request) {
  const params = request.nextUrl.searchParams;
  const userId = params.get('userId');
  if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });
  try {
    const result = await runWithTable(CREATE_SQL, {
      sql: `SELECT id, park, group_type, group_size, purpose, pace, duration, slots_json, created_at
            FROM plan_history WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`,
      args: [userId, readLimit(params, 20)],
    });
    return NextResponse.json(result.rows);
  } catch (err) {
    return errorResponse(err, 'Database error', 'plan-history');
  }
}

export const DELETE = makeUserDelete('plan_history', 'plan-history');
