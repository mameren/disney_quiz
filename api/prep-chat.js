import { GoogleGenerativeAI } from '@google/generative-ai';

// ─── prep-plan logic ──────────────────────────────────────────────────────────

const PARK_NAMES = {
  land: '東京ディズニーランド', sea: '東京ディズニーシー',
  hkdl: '香港ディズニーランド', shdl: '上海ディズニーランド',
  dlp: 'ディズニーランド・パリ', wdw_mk: 'マジック・キングダム',
  wdw_epcot: 'エプコット', wdw_hs: 'ハリウッド・スタジオ',
  wdw_ak: 'アニマル・キングダム',
};
const GROUP_LABELS  = { solo: '1人旅', couple: 'カップル', friends: '友達グループ', family_kids: '子連れ家族', family_adults: '大人家族' };
const SIZE_LABELS   = { solo1: '1人', small: '2〜3人', medium: '4〜6人', large: '7人以上' };
const TRIP_LABELS   = { day: '日帰り', overnight: '1泊2日', multi: '2泊以上' };
const PURPOSE_LABELS = { attractions: 'アトラクション重視', gourmet: 'グルメ重視', shows: 'ショー・パレード', relaxed: 'ゆったり観光', balanced: 'バランス型' };
const PACE_LABELS   = { active: '歩き回れる', normal: '普通', slow: 'ゆっくりめ' };

async function handlePlan(req, res, genAI) {
  const { groupType, groupSize, parks, tripType, visitDate, purpose, pace } = req.body;

  const parkLabel    = (parks || []).map(p => PARK_NAMES[p] || p).join('・');
  const groupLabel   = GROUP_LABELS[groupType]   || groupType;
  const sizeLabel    = SIZE_LABELS[groupSize]     || groupSize;
  const tripLabel    = TRIP_LABELS[tripType]      || tripType;
  const purposeLabel = PURPOSE_LABELS[purpose]    || purpose;
  const paceLabel    = PACE_LABELS[pace]          || pace;

  const prompt = `ディズニーパーク旅行の事前準備プランをJSONで提案してください。

旅行情報:
- グループ: ${groupLabel}、${sizeLabel}
- パーク: ${parkLabel}
- 旅行タイプ: ${tripLabel}${visitDate ? `（${visitDate} 〜）` : ''}
- 目的: ${purposeLabel}、ペース: ${paceLabel}

必ずJSON形式のみで出力してください（余計なテキスト・コードブロック不要）:
{
  "todo": [
    { "title": "タスク名", "detail": "詳細説明", "category": "booking", "priority": "high" }
  ],
  "packing": [
    { "text": "持ち物名", "category": "clothing" }
  ],
  "souvenir": [
    { "name": "商品名", "reason": "おすすめ理由", "priceRange": "〜1000円" }
  ],
  "budget": { "ticket": 8500, "food": 5000, "goods": 3000, "photo": 1000, "transport": 5000 }
}

制約:
- todo: 5〜8件。旅行タイプ・グループに合わせた具体的なタスク。categoryはbooking/transport/goods/info/day_of/customのいずれか
- packing: 4〜6件。グループ・目的に合わせた追加持ち物。categoryはticket/clothing/health/tech/money/otherのいずれか
- souvenir: 3〜5件。そのパーク限定・人気商品
- budget: 1人あたりの金額（円）。${groupLabel}・${tripLabel}の旅行に適切な配分`;

  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const result = await model.generateContent(prompt);
  const text = result.response.text().trim()
    .replace(/^```(?:json)?\n?/, '')
    .replace(/\n?```$/, '');

  const data = JSON.parse(text);
  return res.status(200).json(data);
}

// ─── Main handler ─────────────────────────────────────────────────────────────

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY が設定されていません' });

  const genAI = new GoogleGenerativeAI(apiKey);

  // mode='plan' → prep-plan logic
  if (req.body?.mode === 'plan') {
    try {
      return await handlePlan(req, res, genAI);
    } catch (err) {
      console.error('prep-plan error:', err);
      return res.status(500).json({ error: err.message || 'プラン生成に失敗しました' });
    }
  }

  // default → chat logic
  const { messages, context } = req.body;
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages は必須です' });
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const contextInfo = context
      ? `現在のユーザー設定: パーク=${context.park || '未選択'}, 地域=${context.region || '未選択'}, 旅行タイプ=${context.tripType || '未選択'}, 訪問日=${context.visitDate || '未設定'}`
      : '';

    const systemInstruction = `あなたはディズニーパーク旅行の専門アシスタント「ジミニー」です。
ユーザーのディズニー旅行の事前準備（ToDo・持ち物・お土産）をサポートします。
回答は簡潔でフレンドリーに、絵文字を適度に使って日本語で答えてください。
${contextInfo}`;

    const history = [
      { role: 'user',  parts: [{ text: systemInstruction }] },
      { role: 'model', parts: [{ text: 'はじめまして！ジミニーです🦗 ディズニー旅行の準備について何でも聞いてください！' }] },
    ];

    for (const msg of messages.slice(0, -1)) {
      history.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    }

    const chat = model.startChat({ history });
    const lastMsg = messages[messages.length - 1];
    const result = await chat.sendMessage(lastMsg.content);

    return res.status(200).json({ reply: result.response.text() });
  } catch (err) {
    console.error('prep-chat error:', err);
    return res.status(500).json({ error: err.message || 'AI応答の生成に失敗しました' });
  }
}
