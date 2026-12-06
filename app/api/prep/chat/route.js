import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getModel, generateText, extractJson } from '@/lib/ai/gemini';
import { parseBody, errorResponse } from '@/lib/validation';

const PARK_NAMES = {
  land: '東京ディズニーランド', sea: '東京ディズニーシー', hkdl: '香港ディズニーランド', shdl: '上海ディズニーランド',
  dlp: 'ディズニーランド・パリ', wdw_mk: 'マジック・キングダム', wdw_epcot: 'エプコット', wdw_hs: 'ハリウッド・スタジオ',
  wdw_ak: 'アニマル・キングダム',
};
const GROUP_LABELS = { solo: '1人旅', couple: 'カップル', friends: '友達グループ', family_kids: '子連れ家族', family_adults: '大人家族' };
const SIZE_LABELS = { solo1: '1人', small: '2〜3人', medium: '4〜6人', large: '7人以上' };
const TRIP_LABELS = { day: '日帰り', overnight: '1泊2日', multi: '2泊以上' };
const PURPOSE_LABELS = { attractions: 'アトラクション重視', gourmet: 'グルメ重視', shows: 'ショー・パレード', relaxed: 'ゆったり観光', balanced: 'バランス型' };
const PACE_LABELS = { active: '歩き回れる', normal: '普通', slow: 'ゆっくりめ' };

const short = z.string().max(40).nullish();
const planSchema = z.object({
  mode: z.literal('plan'),
  groupType: short, groupSize: short, tripType: short, visitDate: short, purpose: short, pace: short,
  parks: z.array(z.string().max(40)).max(20).optional(),
});
const chatSchema = z.object({
  messages: z.array(z.object({ role: z.string().max(20), content: z.string().max(4000) })).min(1).max(50),
  context: z.record(z.string(), z.any()).nullish(),
});

function buildPlanPrompt(d) {
  const label = (map, v) => map[v] || v;
  const parkLabel = (d.parks || []).map((p) => PARK_NAMES[p] || p).join('・');
  const groupLabel = label(GROUP_LABELS, d.groupType);
  const tripLabel = label(TRIP_LABELS, d.tripType);
  return `ディズニーパーク旅行の事前準備プランをJSONで提案してください。

旅行情報:
- グループ: ${groupLabel}、${label(SIZE_LABELS, d.groupSize)}
- パーク: ${parkLabel}
- 旅行タイプ: ${tripLabel}${d.visitDate ? `（${d.visitDate} 〜）` : ''}
- 目的: ${label(PURPOSE_LABELS, d.purpose)}、ペース: ${label(PACE_LABELS, d.pace)}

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
}

async function handlePlan(request) {
  const { data, response } = await parseBody(request, planSchema);
  if (response) return response;
  try {
    const result = extractJson(await generateText(buildPlanPrompt(data)));
    if (!result) return NextResponse.json({ error: 'AIの応答からJSONを取得できませんでした' }, { status: 500 });
    return NextResponse.json(result);
  } catch (err) {
    return errorResponse(err, 'プラン生成に失敗しました', 'prep-plan');
  }
}

async function handleChat(request) {
  const { data, response } = await parseBody(request, chatSchema);
  if (response) return response;
  const { messages, context } = data;
  const contextInfo = context
    ? `現在のユーザー設定: パーク=${context.park || '未選択'}, 地域=${context.region || '未選択'}, 旅行タイプ=${context.tripType || '未選択'}, 訪問日=${context.visitDate || '未設定'}`
    : '';
  const systemInstruction = `あなたはディズニーパーク旅行の専門アシスタント「ジミニー」です。
ユーザーのディズニー旅行の事前準備（ToDo・持ち物・お土産）をサポートします。
回答は簡潔でフレンドリーに、絵文字を適度に使って日本語で答えてください。
${contextInfo}`;
  const history = [
    { role: 'user', parts: [{ text: systemInstruction }] },
    { role: 'model', parts: [{ text: 'はじめまして！ジミニーです🦗 ディズニー旅行の準備について何でも聞いてください！' }] },
    ...messages.slice(0, -1).map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
  ];
  try {
    const chat = getModel().startChat({ history });
    const result = await chat.sendMessage(messages[messages.length - 1].content);
    return NextResponse.json({ reply: result.response.text() });
  } catch (err) {
    return errorResponse(err, 'AI応答の生成に失敗しました', 'prep-chat');
  }
}

export async function POST(request) {
  const peek = await request.clone().json().catch(() => ({}));
  return peek?.mode === 'plan' ? handlePlan(request) : handleChat(request);
}
