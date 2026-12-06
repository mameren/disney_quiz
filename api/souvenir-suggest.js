import { GoogleGenerativeAI } from '@google/generative-ai';

const PARK_NAMES = {
  land: '東京ディズニーランド',
  sea:  '東京ディズニーシー',
  hkdl: '香港ディズニーランド',
  shdl: '上海ディズニーランド',
  dlp:  'ディズニーランド・パリ',
  dlca: 'ディズニーランド（アナハイム）',
  dca:  'カリフォルニア・アドベンチャー',
  mk:   'ウォルト・ディズニー・ワールド マジック・キングダム',
  ep:   'ウォルト・ディズニー・ワールド エプコット',
  hs:   'ウォルト・ディズニー・ワールド ハリウッド・スタジオ',
  ak:   'ウォルト・ディズニー・ワールド アニマル・キングダム',
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY が設定されていません' });
  }

  const { budget, forWhom, park } = req.body;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });

    const parkName = PARK_NAMES[park] || 'ディズニーパーク';
    const budgetText = budget ? `予算: ${budget}以内` : '予算: 特に指定なし';
    const recipientText = forWhom ? `贈る相手: ${forWhom}` : '贈る相手: 特に指定なし';

    const prompt = `${parkName}で買えるお土産を3〜5つ提案してください。
${budgetText}
${recipientText}

以下のJSON形式のみ返してください（説明文や\`\`\`は不要）：
[
  { "name": "商品名", "reason": "おすすめ理由（30文字以内）", "priceRange": "価格帯（例：800〜1200円）" }
]`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return res.status(500).json({ error: 'AI応答の解析に失敗しました' });
    }
    const suggestions = JSON.parse(jsonMatch[0]);

    return res.status(200).json({ suggestions });
  } catch (err) {
    console.error('souvenir-suggest error:', err);
    return res.status(500).json({ error: err.message || '提案の生成に失敗しました' });
  }
}
