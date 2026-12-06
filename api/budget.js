import { turso } from './lib/turso.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

const PARK_NAMES = {
  land:      '東京ディズニーランド',
  sea:       '東京ディズニーシー',
  wdw_mk:    'マジック・キングダム',
  wdw_epcot: 'エプコット',
  wdw_hs:    'ハリウッド・スタジオ',
  wdw_ak:    'アニマル・キングダム',
  hkdl:      '香港ディズニーランド',
  shdl:      '上海ディズニーランド',
  dlp:       'ディズニーランド・パリ',
};

// ─── AI advice handler ────────────────────────────────────────────────────────

async function handleAdvice(req, res) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY が設定されていません' });

  const { type, park, foodBudget, foodRemaining, totalBudget, totalSpent, categories } = req.body;
  const parkName = PARK_NAMES[park] || 'ディズニーパーク';

  let prompt;
  if (type === 'menu') {
    prompt = `${parkName}に行きます。食費予算は${(foodBudget || 0).toLocaleString()}円で、現在の残り予算は${(foodRemaining || 0).toLocaleString()}円です。
この予算内で楽しめるレストランやフードメニューをフレンドリーな日本語で3〜5件提案してください。
具体的な価格帯や特徴も含めて200文字以内で返してください。余計な前置きは不要です。`;
  } else if (type === 'summary') {
    const cats = categories || {};
    const ticket    = Number(cats.ticket?.actual)    || 0;
    const food      = Number(cats.food?.actual)      || 0;
    const goods     = Number(cats.goods?.actual)     || 0;
    const photo     = Number(cats.photo?.actual)     || 0;
    const transport = Number(cats.transport?.actual) || 0;
    prompt = `ディズニーパーク訪問の支出振り返りです。
総予算: ${(totalBudget || 0).toLocaleString()}円 / 合計支出: ${(totalSpent || 0).toLocaleString()}円
内訳: 入園チケット${ticket.toLocaleString()}円、食費${food.toLocaleString()}円、グッズ${goods.toLocaleString()}円、フォト・体験${photo.toLocaleString()}円、ホテル・交通${transport.toLocaleString()}円
この内容を振り返って、良かった点と次回への予算アドバイスをフレンドリーな日本語で200文字以内で答えてください。余計な前置きは不要です。`;
  } else {
    return res.status(400).json({ error: 'type must be "menu" or "summary"' });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    return res.status(200).json({ advice: result.response.text().trim() });
  } catch (err) {
    console.error('budget-advice error:', err);
    return res.status(500).json({ error: err.message || 'アドバイス生成に失敗しました' });
  }
}

// ─── CRUD handler ─────────────────────────────────────────────────────────────

export default async function handler(req, res) {
  // POST with type='menu'|'summary' → AI advice
  if (req.method === 'POST' && (req.body?.type === 'menu' || req.body?.type === 'summary')) {
    return handleAdvice(req, res);
  }

  try {
    await turso.execute(`
      CREATE TABLE IF NOT EXISTS budget_records (
        id              INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id         TEXT    NOT NULL,
        park            TEXT    NOT NULL,
        visit_date      TEXT,
        group_count     INTEGER DEFAULT 1,
        total_budget    INTEGER NOT NULL,
        categories_json TEXT    NOT NULL,
        created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    if (req.method === 'POST') {
      const { userId, park, visitDate, groupCount, totalBudget, categories } = req.body;
      if (!userId || !park || totalBudget === undefined || !categories) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      const result = await turso.execute({
        sql: `INSERT INTO budget_records
                (user_id, park, visit_date, group_count, total_budget, categories_json)
              VALUES (?, ?, ?, ?, ?, ?)`,
        args: [
          String(userId),
          String(park),
          visitDate ? String(visitDate) : null,
          Number(groupCount) || 1,
          Number(totalBudget),
          JSON.stringify(categories),
        ],
      });
      return res.status(200).json({ success: true, id: Number(result.lastInsertRowid) });
    }

    if (req.method === 'GET') {
      const { userId, limit = 20 } = req.query;
      if (!userId) return res.status(400).json({ error: 'userId required' });
      const result = await turso.execute({
        sql: `SELECT id, park, visit_date, group_count, total_budget, categories_json, created_at
              FROM budget_records
              WHERE user_id = ?
              ORDER BY created_at DESC
              LIMIT ?`,
        args: [String(userId), Number(limit)],
      });
      return res.status(200).json(result.rows);
    }

    if (req.method === 'DELETE') {
      const { id, userId } = req.query;
      if (!id || !userId) return res.status(400).json({ error: 'id and userId required' });
      await turso.execute({
        sql: 'DELETE FROM budget_records WHERE id = ? AND user_id = ?',
        args: [Number(id), String(userId)],
      });
      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('budget error:', err);
    return res.status(500).json({ error: 'Database error', details: err.message });
  }
}
