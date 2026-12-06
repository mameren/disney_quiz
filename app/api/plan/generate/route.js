import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generateText, extractJson } from '@/lib/ai/gemini';
import { parseBody, errorResponse } from '@/lib/validation';

const PARK_NAMES = {
  land: '東京ディズニーランド（TDL）', sea: '東京ディズニーシー（TDS）',
  wdw_mk: 'ウォルト・ディズニー・ワールド マジック・キングダム', wdw_epcot: 'ウォルト・ディズニー・ワールド エプコット',
  wdw_hs: 'ウォルト・ディズニー・ワールド ハリウッド・スタジオ', wdw_ak: 'ウォルト・ディズニー・ワールド アニマル・キングダム',
};
const GROUP_LABELS = { solo: '1人旅', couple: 'カップル', friends: '友達グループ', family_kids: '子連れ家族', family_adults: '大人家族' };
const PURPOSE_LABELS = { attractions: 'アトラクション重視', gourmet: 'グルメ重視', shows: 'ショー・パレード重視', relaxed: 'ゆったり観光', balanced: 'バランス型' };
const PACE_LABELS = { active: 'アクティブ（フル稼働）', normal: '普通', slow: 'ゆっくりめ' };
const DURATION_LABELS = { half: '半日（〜昼ごろ）', full: '1日（開園〜閉園）' };
const SIZE_LABELS = { small: '1〜2人', medium: '3〜5人' };

const short = z.string().max(40).nullish();
const schema = z.object({
  park: z.string().min(1).max(40),
  groupType: short, groupSize: short, purpose: short, pace: short, duration: short,
  selectedShows: z.array(z.any()).max(30).nullish(),
});

function buildProfile(d, parkName) {
  const showNames = (d.selectedShows || []).map((s) => s?.show?.name || s?.name).filter(Boolean);
  return [
    `パーク: ${parkName}`,
    `グループ: ${GROUP_LABELS[d.groupType] || d.groupType}`,
    `人数規模: ${SIZE_LABELS[d.groupSize] || '6人以上'}`,
    `目的: ${PURPOSE_LABELS[d.purpose] || d.purpose}`,
    `ペース: ${PACE_LABELS[d.pace] || d.pace}`,
    `滞在時間: ${DURATION_LABELS[d.duration] || d.duration}`,
    ...(showNames.length ? [`希望ショー/パレード: ${showNames.join('、')}`] : []),
  ].join('\n');
}

const OUTPUT_FORMAT = `{
  "schedule": [
    { "time": "HH:MM", "type": "section", "label": "🌅 開園〜11:00", "sublabel": "朝イチ勝負！人が少ないうちに！" },
    { "time": "09:00", "type": "attraction", "name": "アトラクション名", "location": "エリア名", "wait": "待ち時間の目安（例: 60〜90分）", "tip": "豆知識やアドバイス（省略可）" },
    { "time": "12:00", "type": "restaurant", "name": "レストラン名", "location": "エリア名", "priceRange": "予算目安（例: 1,500円〜）", "tip": "おすすめメニューや予約情報（省略可）" },
    { "time": "15:00", "type": "show", "name": "ショー名", "location": "会場名", "duration": "上演時間（例: 30分）", "tip": "場所取りや注意点" }
  ],
  "tips": [ {"icon": "📱", "text": "アドバイス1"}, {"icon": "💡", "text": "アドバイス2"} ],
  "info": "今回のプラン作成に使用した最新情報のサマリー（現在のイベントや特別情報）"
}`;

export async function POST(request) {
  const { data, response } = await parseBody(request, schema);
  if (response) return response;
  const parkName = PARK_NAMES[data.park] || data.park;
  const prompt = `あなたはディズニーパーク旅行の専門プランナーです。
Google検索で${parkName}の最新情報（現在開催中のイベント・ショースケジュール・話題のアトラクション・混雑傾向）を調べ、以下のユーザープロフィールに合わせた1日プランを作成してください。

【ユーザープロフィール】
${buildProfile(data, parkName)}

【出力形式】
以下のJSON形式のみで返答してください（マークダウンのコードブロックは不要）：
${OUTPUT_FORMAT}

注意：
- type は "section"（時間帯区切り）、"attraction"、"restaurant"、"show" のいずれか
- scheduleは時系列順に並べる
- 実在するアトラクション・レストラン・ショー名のみ使用
- ペースが「ゆっくり」の場合は詰め込みすぎない
- sectionは時間帯ごとに必ず入れる（午前・昼・午後・夜）
- 最後に必ず tips（3〜5個）を含める
- JSONのみ返答（前後の説明文なし）`;
  try {
    const plan = extractJson(await generateText(prompt, { googleSearch: true }));
    if (!plan) return NextResponse.json({ error: 'AIの応答からJSONを取得できませんでした' }, { status: 500 });
    return NextResponse.json({ plan });
  } catch (err) {
    return errorResponse(err, 'プラン生成に失敗しました', 'generate-plan');
  }
}
