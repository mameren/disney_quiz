import { NextResponse } from 'next/server';
import { z } from 'zod';
import { parseBody, errorResponse } from '@/lib/validation';
import { runWithTable } from '@/lib/history';

const CREATE_SQL = `CREATE TABLE IF NOT EXISTS quiz_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, genre TEXT NOT NULL,
  difficulty INTEGER NOT NULL, correct INTEGER NOT NULL, total INTEGER NOT NULL,
  played_at DATETIME DEFAULT CURRENT_TIMESTAMP)`;

const count = z.coerce.number().int().min(0).max(1000);
const schema = z.object({
  userId: z.string().min(1).max(200),
  genre: z.string().min(1).max(40),
  difficulty: z.coerce.number().int().min(0).max(10),
  correct: count,
  total: count,
});

export async function POST(request) {
  const { data, response } = await parseBody(request, schema);
  if (response) return response;
  try {
    await runWithTable(CREATE_SQL, {
      sql: 'INSERT INTO quiz_history (user_id, genre, difficulty, correct, total) VALUES (?, ?, ?, ?, ?)',
      args: [data.userId, data.genre, data.difficulty, data.correct, data.total],
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    return errorResponse(err, 'Database error', 'quiz-history');
  }
}

export async function GET(request) {
  const userId = request.nextUrl.searchParams.get('userId');
  if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });
  try {
    const result = await runWithTable(CREATE_SQL, {
      sql: `SELECT genre, COUNT(*) as plays, SUM(correct) as total_correct, SUM(total) as total_questions
            FROM quiz_history WHERE user_id = ? GROUP BY genre ORDER BY plays DESC`,
      args: [userId],
    });
    return NextResponse.json(result.rows);
  } catch (err) {
    return errorResponse(err, 'Database error', 'quiz-history');
  }
}
