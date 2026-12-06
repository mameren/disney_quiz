import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generateText, extractJson } from '@/lib/ai/gemini';
import { parseBody, errorResponse } from '@/lib/validation';

const schema = z.object({
  plan: z.object({ schedule: z.array(z.record(z.string(), z.any())).max(200) }).passthrough(),
  request: z.string().min(1).max(2000),
  context: z.record(z.string(), z.any()).nullish(),
});

const ICONS = { attraction: '🎢', restaurant: '🍽️', show: '🎭' };

function scheduleToText(schedule) {
  return schedule.map((s) => {
    if (s.type === 'section') return `【${s.label}】${s.sublabel || ''}`;
    if (ICONS[s.type]) return `  ${s.time} ${ICONS[s.type]} ${s.name}（${s.location}）`;
    return '';
  }).filter(Boolean).join('\n');
}

export async function POST(request) {
  const { data, response } = await parseBody(request, schema);
  if (response) return response;
  const contextLine = data.context?.park ? `パーク: ${data.context.park}` : '';
  const prompt = `あなたはディズニーパーク旅行の専門プランナーです。
${contextLine ? contextLine + '\n' : ''}
【現在のプラン】
${scheduleToText(data.plan.schedule)}

【修正依頼】
${data.request}

上記のプランを修正依頼に従って更新してください。Google検索で最新情報も参照してください。

以下のJSON形式のみで返答してください（マークダウンのコードブロックは不要）：
{
  "schedule": [
    { "time": "HH:MM", "type": "section", "label": "セクションラベル", "sublabel": "サブラベル（省略可）" },
    { "time": "09:00", "type": "attraction", "name": "アトラクション名", "location": "エリア名", "wait": "待ち時間目安（省略可）", "tip": "アドバイス（省略可）" }
  ],
  "tips": [ {"icon": "💡", "text": "アドバイス"} ],
  "info": "修正内容のサマリー"
}

JSONのみ返答してください。`;
  try {
    const plan = extractJson(await generateText(prompt, { googleSearch: true }));
    if (!plan) return NextResponse.json({ error: 'AIの応答からJSONを取得できませんでした' }, { status: 500 });
    return NextResponse.json({ plan });
  } catch (err) {
    return errorResponse(err, 'プラン修正に失敗しました', 'modify-plan');
  }
}
