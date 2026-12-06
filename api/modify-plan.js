import { GoogleGenerativeAI } from '@google/generative-ai';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY が設定されていません' });

  const { plan, request, context } = req.body;
  if (!plan || !request) return res.status(400).json({ error: 'plan と request は必須です' });

  // Serialize current plan for the AI
  const scheduleText = plan.schedule.map(s => {
    if (s.type === 'section') return `【${s.label}】${s.sublabel || ''}`;
    if (s.type === 'attraction') return `  ${s.time} 🎢 ${s.name}（${s.location}）`;
    if (s.type === 'restaurant') return `  ${s.time} 🍽️ ${s.name}（${s.location}）`;
    if (s.type === 'show')       return `  ${s.time} 🎭 ${s.name}（${s.location}）`;
    return '';
  }).filter(Boolean).join('\n');

  const contextLine = context?.park ? `パーク: ${context.park}` : '';

  const prompt = `あなたはディズニーパーク旅行の専門プランナーです。
${contextLine ? contextLine + '\n' : ''}
【現在のプラン】
${scheduleText}

【修正依頼】
${request}

上記のプランを修正依頼に従って更新してください。Google検索で最新情報も参照してください。

以下のJSON形式のみで返答してください（マークダウンのコードブロックは不要）：
{
  "schedule": [
    {
      "time": "HH:MM",
      "type": "section",
      "label": "セクションラベル",
      "sublabel": "サブラベル（省略可）"
    },
    {
      "time": "09:00",
      "type": "attraction",
      "name": "アトラクション名",
      "location": "エリア名",
      "wait": "待ち時間目安（省略可）",
      "tip": "アドバイス（省略可）"
    }
  ],
  "tips": [
    {"icon": "💡", "text": "アドバイス"}
  ],
  "info": "修正内容のサマリー"
}

JSONのみ返答してください。`;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      tools: [{ googleSearch: {} }],
    });

    const result = await model.generateContent(prompt);
    let text = result.response.text().trim();

    text = text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '').trim();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(500).json({ error: 'AIの応答からJSONを取得できませんでした' });
    }

    const updatedPlan = JSON.parse(jsonMatch[0]);
    return res.status(200).json({ plan: updatedPlan });
  } catch (err) {
    console.error('modify-plan error:', err);
    return res.status(500).json({ error: err.message || 'プラン修正に失敗しました' });
  }
}
