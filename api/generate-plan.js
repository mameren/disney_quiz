import { GoogleGenerativeAI } from '@google/generative-ai';

const PARK_NAMES = {
  land:      '東京ディズニーランド（TDL）',
  sea:       '東京ディズニーシー（TDS）',
  wdw_mk:    'ウォルト・ディズニー・ワールド マジック・キングダム',
  wdw_epcot: 'ウォルト・ディズニー・ワールド エプコット',
  wdw_hs:    'ウォルト・ディズニー・ワールド ハリウッド・スタジオ',
  wdw_ak:    'ウォルト・ディズニー・ワールド アニマル・キングダム',
};

const GROUP_LABELS = {
  solo:          '1人旅',
  couple:        'カップル',
  friends:       '友達グループ',
  family_kids:   '子連れ家族',
  family_adults: '大人家族',
};

const PURPOSE_LABELS = {
  attractions: 'アトラクション重視',
  gourmet:     'グルメ重視',
  shows:       'ショー・パレード重視',
  relaxed:     'ゆったり観光',
  balanced:    'バランス型',
};

const PACE_LABELS = {
  active: 'アクティブ（フル稼働）',
  normal: '普通',
  slow:   'ゆっくりめ',
};

const DURATION_LABELS = {
  half: '半日（〜昼ごろ）',
  full: '1日（開園〜閉園）',
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY が設定されていません' });

  const { groupType, groupSize, park, purpose, pace, duration, selectedShows } = req.body;
  if (!park) return res.status(400).json({ error: 'park は必須です' });

  const parkName = PARK_NAMES[park] || park;
  const showNames = (selectedShows || []).map(s => s.show?.name || s.name).filter(Boolean);

  const userProfile = [
    `パーク: ${parkName}`,
    `グループ: ${GROUP_LABELS[groupType] || groupType}`,
    `人数規模: ${groupSize === 'small' ? '1〜2人' : groupSize === 'medium' ? '3〜5人' : '6人以上'}`,
    `目的: ${PURPOSE_LABELS[purpose] || purpose}`,
    `ペース: ${PACE_LABELS[pace] || pace}`,
    `滞在時間: ${DURATION_LABELS[duration] || duration}`,
    ...(showNames.length ? [`希望ショー/パレード: ${showNames.join('、')}`] : []),
  ].join('\n');

  const prompt = `あなたはディズニーパーク旅行の専門プランナーです。
Google検索で${parkName}の最新情報（現在開催中のイベント・ショースケジュール・話題のアトラクション・混雑傾向）を調べ、以下のユーザープロフィールに合わせた1日プランを作成してください。

【ユーザープロフィール】
${userProfile}

【出力形式】
以下のJSON形式のみで返答してください（マークダウンのコードブロックは不要）：
{
  "schedule": [
    {
      "time": "HH:MM",
      "type": "section",
      "label": "🌅 開園〜11:00",
      "sublabel": "朝イチ勝負！人が少ないうちに！"
    },
    {
      "time": "09:00",
      "type": "attraction",
      "name": "アトラクション名",
      "location": "エリア名",
      "wait": "待ち時間の目安（例: 60〜90分）",
      "tip": "豆知識やアドバイス（省略可）"
    },
    {
      "time": "12:00",
      "type": "restaurant",
      "name": "レストラン名",
      "location": "エリア名",
      "priceRange": "予算目安（例: 1,500円〜）",
      "tip": "おすすめメニューや予約情報（省略可）"
    },
    {
      "time": "15:00",
      "type": "show",
      "name": "ショー名",
      "location": "会場名",
      "duration": "上演時間（例: 30分）",
      "tip": "場所取りや注意点"
    }
  ],
  "tips": [
    {"icon": "📱", "text": "アドバイス1"},
    {"icon": "💡", "text": "アドバイス2"}
  ],
  "info": "今回のプラン作成に使用した最新情報のサマリー（現在のイベントや特別情報）"
}

注意：
- type は "section"（時間帯区切り）、"attraction"、"restaurant"、"show" のいずれか
- scheduleは時系列順に並べる
- 実在するアトラクション・レストラン・ショー名のみ使用
- ペースが「ゆっくり」の場合は詰め込みすぎない
- sectionは時間帯ごとに必ず入れる（午前・昼・午後・夜）
- 最後に必ず tips（3〜5個）を含める
- JSONのみ返答（前後の説明文なし）`;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      tools: [{ googleSearch: {} }],
    });

    const result = await model.generateContent(prompt);
    let text = result.response.text().trim();

    // Strip markdown code fences if present
    text = text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '').trim();

    // Extract JSON object if there's surrounding text
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(500).json({ error: 'AIの応答からJSONを取得できませんでした', raw: text.slice(0, 200) });
    }

    const plan = JSON.parse(jsonMatch[0]);
    return res.status(200).json({ plan });
  } catch (err) {
    console.error('generate-plan error:', err);
    return res.status(500).json({ error: err.message || 'プラン生成に失敗しました' });
  }
}
