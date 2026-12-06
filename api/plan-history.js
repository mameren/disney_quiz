import { turso } from './lib/turso.js';

export default async function handler(req, res) {
  try {
    await turso.execute(`
      CREATE TABLE IF NOT EXISTS plan_history (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id      TEXT    NOT NULL,
        park         TEXT    NOT NULL,
        group_type   TEXT,
        group_size   TEXT,
        purpose      TEXT,
        pace         TEXT,
        duration     TEXT,
        slots_json   TEXT    NOT NULL,
        created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    if (req.method === 'POST') {
      const { userId, park, groupType, groupSize, purpose, pace, duration, slots } = req.body;
      if (!userId || !park || !slots) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      const result = await turso.execute({
        sql: `INSERT INTO plan_history
                (user_id, park, group_type, group_size, purpose, pace, duration, slots_json)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          String(userId),
          String(park),
          String(groupType  || ''),
          String(groupSize  || ''),
          String(purpose    || ''),
          String(pace       || ''),
          String(duration   || ''),
          JSON.stringify(slots),
        ],
      });
      return res.status(200).json({ success: true, id: Number(result.lastInsertRowid) });
    }

    if (req.method === 'GET') {
      const { userId, limit = 20 } = req.query;
      if (!userId) return res.status(400).json({ error: 'userId required' });
      const result = await turso.execute({
        sql: `SELECT id, park, group_type, group_size, purpose, pace, duration, slots_json, created_at
              FROM plan_history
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
        sql: 'DELETE FROM plan_history WHERE id = ? AND user_id = ?',
        args: [Number(id), String(userId)],
      });
      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('plan-history error:', err);
    return res.status(500).json({ error: 'Database error', details: err.message });
  }
}
