import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generateText, extractJson } from '@/lib/ai/gemini';
import { parseBody, errorResponse } from '@/lib/validation';

const PARK_NAMES = {
  land: '東京ディズニーランド', sea: '東京ディズニーシー', hkdl: '香港ディズニーランド',
  shdl: '上海ディズニーランド', dlp: 'ディズニーランド・パリ', dlca: 'ディズニーランド（アナハイム）',
  dca: 'カリフォルニア・アドベンチャー', mk: 'ウォルト・ディズニー・ワールド マジック・キングダム',
  ep: 'ウォルト・ディズニー・ワールド エプコット', hs: 'ウォルト・ディズニー・ワールド ハリウッド・スタジオ',
  ak: 'ウォルト・ディズニー・ワールド アニマル・キングダム',
};

const schema = z.object({
  budget: z.string().max(50).nullish(),
  forWhom: z.string().max(100).nullish(),
  park: z.string().max(40).nullish(),
});

export async function POST(request) {
  const { data, response } = await parseBody(request, schema);
  if (response) return response;
  const parkName = PARK_NAMES[data.park] || 'ディズニーパーク';
  const prompt = `${parkName}で買えるお土産を3〜5つ提案してください。
${data.budget ? `予算: ${data.budget}以内` : '予算: 特に指定なし'}
${data.forWhom ? `贈る相手: ${data.forWhom}` : '贈る相手: 特に指定なし'}

以下のJSON形式のみ返してください（説明文や\`\`\`は不要）：
[
  { "name": "商品名", "reason": "おすすめ理由（30文字以内）", "priceRange": "価格帯（例：800〜1200円）" }
]`;
  try {
    const suggestions = extractJson(await generateText(prompt), 'array');
    if (!suggestions) return NextResponse.json({ error: 'AI応答の解析に失敗しました' }, { status: 500 });
    return NextResponse.json({ suggestions });
  } catch (err) {
    return errorResponse(err, '提案の生成に失敗しました', 'souvenir-suggest');
  }
}
