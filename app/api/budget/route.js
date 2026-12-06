import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generateText } from '@/lib/ai/gemini';
import { parseBody, errorResponse } from '@/lib/validation';
import { readLimit, runWithTable, makeUserDelete } from '@/lib/history';

const PARK_NAMES = {
  land: '東京ディズニーランド', sea: '東京ディズニーシー',
  wdw_mk: 'マジック・キングダム', wdw_epcot: 'エプコット', wdw_hs: 'ハリウッド・スタジオ', wdw_ak: 'アニマル・キングダム',
  hkdl: '香港ディズニーランド', shdl: '上海ディズニーランド', dlp: 'ディズニーランド・パリ',
};

const num = z.coerce.number().finite().optional();
const adviceSchema = z.object({
  type: z.enum(['menu', 'summary']),
  park: z.string().max(40).optional(),
  foodBudget: num, foodRemaining: num, totalBudget: num, totalSpent: num,
  categories: z.record(z.string(), z.any()).optional(),
});
const recordSchema = z.object({
  userId: z.string().min(1).max(200),
  park: z.string().min(1).max(40),
  visitDate: z.string().max(40).nullish(),
  groupCount: z.coerce.number().int().min(1).max(100).optional(),
  totalBudget: z.coerce.number().finite(),
  categories: z.record(z.string(), z.any()),
});

const CREATE_SQL = `CREATE TABLE IF NOT EXISTS budget_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, park TEXT NOT NULL, visit_date TEXT,
  group_count INTEGER DEFAULT 1, total_budget INTEGER NOT NULL, categories_json TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`;

function buildAdvicePrompt({ type, park, foodBudget, foodRemaining, totalBudget, totalSpent, categories }) {
  const parkName = PARK_NAMES[park] || 'ディズニーパーク';
  if (type === 'menu') {
    return `${parkName}に行きます。食費予算は${(foodBudget || 0).toLocaleString()}円で、現在の残り予算は${(foodRemaining || 0).toLocaleString()}円です。
この予算内で楽しめるレストランやフードメニューをフレンドリーな日本語で3〜5件提案してください。
具体的な価格帯や特徴も含めて200文字以内で返してください。余計な前置きは不要です。`;
  }
  const cats = categories || {};
  const v = (k) => (Number(cats[k]?.actual) || 0).toLocaleString();
  return `ディズニーパーク訪問の支出振り返りです。
総予算: ${(totalBudget || 0).toLocaleString()}円 / 合計支出: ${(totalSpent || 0).toLocaleString()}円
内訳: 入園チケット${v('ticket')}円、食費${v('food')}円、グッズ${v('goods')}円、フォト・体験${v('photo')}円、ホテル・交通${v('transport')}円
この内容を振り返って、良かった点と次回への予算アドバイスをフレンドリーな日本語で200文字以内で答えてください。余計な前置きは不要です。`;
}

async function handleAdvice(request) {
  const { data, response } = await parseBody(request, adviceSchema);
  if (response) return response;
  try {
    return NextResponse.json({ advice: await generateText(buildAdvicePrompt(data)) });
  } catch (err) {
    return errorResponse(err, 'アドバイス生成に失敗しました', 'budget-advice');
  }
}

export async function POST(request) {
  const peek = await request.clone().json().catch(() => ({}));
  if (peek?.type === 'menu' || peek?.type === 'summary') return handleAdvice(request);

  const { data, response } = await parseBody(request, recordSchema);
  if (response) return response;
  try {
    const result = await runWithTable(CREATE_SQL, {
      sql: `INSERT INTO budget_records (user_id, park, visit_date, group_count, total_budget, categories_json)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [data.userId, data.park, data.visitDate || null, data.groupCount || 1, data.totalBudget, JSON.stringify(data.categories)],
    });
    return NextResponse.json({ success: true, id: Number(result.lastInsertRowid) });
  } catch (err) {
    return errorResponse(err, 'Database error', 'budget');
  }
}

export async function GET(request) {
  const params = request.nextUrl.searchParams;
  const userId = params.get('userId');
  if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });
  try {
    const result = await runWithTable(CREATE_SQL, {
      sql: `SELECT id, park, visit_date, group_count, total_budget, categories_json, created_at
            FROM budget_records WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`,
      args: [userId, readLimit(params, 20)],
    });
    return NextResponse.json(result.rows);
  } catch (err) {
    return errorResponse(err, 'Database error', 'budget');
  }
}

export const DELETE = makeUserDelete('budget_records', 'budget');
