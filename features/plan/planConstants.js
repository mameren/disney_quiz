
export const GROUP_TYPES = [
  { id: 'solo',          label: '1人旅',       icon: '🧑',     desc: 'マイペースで自由に！' },
  { id: 'couple',        label: 'カップル',     icon: '💑',     desc: 'ロマンチックに♥' },
  { id: 'friends',       label: '友達グループ', icon: '🎉',     desc: 'みんなで盛り上がろう！' },
  { id: 'family_kids',   label: '子連れ家族',   icon: '👨‍👩‍👧',  desc: 'お子様も一緒に！' },
  { id: 'family_adults', label: '大人家族',     icon: '👨‍👩‍👦‍👦', desc: 'のんびり家族旅行' },
];

export const GROUP_SIZES = [
  { id: 'small',  label: '1〜2人', icon: '👤' },
  { id: 'medium', label: '3〜5人', icon: '👥' },
  { id: 'large',  label: '6人以上', icon: '👨‍👩‍👧‍👦' },
];

export const DESTINATIONS = [
  { id: 'tokyo',   label: '東京ディズニーリゾート',         icon: '🗼', desc: 'ランド・シー' },
  { id: 'florida', label: 'ウォルト・ディズニー・ワールド', icon: '🌴', desc: 'フロリダ 4パーク' },
];

export const PARKS_BY_DEST = {
  tokyo: [
    { id: 'land', label: 'ディズニーランド', icon: '🏰' },
    { id: 'sea',  label: 'ディズニーシー',   icon: '🌋' },
  ],
  florida: [
    { id: 'wdw_mk',    label: 'マジック・キングダム',  icon: '🏰' },
    { id: 'wdw_epcot', label: 'エプコット',            icon: '🌍' },
    { id: 'wdw_hs',    label: 'ハリウッド・スタジオ',  icon: '🎬' },
    { id: 'wdw_ak',    label: 'アニマル・キングダム',  icon: '🦁' },
  ],
};

export const ALL_PARKS = [...PARKS_BY_DEST.tokyo, ...PARKS_BY_DEST.florida];

export const PURPOSES = [
  { id: 'attractions', label: 'アトラクション重視', icon: '🎢', desc: 'とにかく乗り物！' },
  { id: 'gourmet',     label: 'グルメ重視',         icon: '🍽️', desc: '食べ歩き・レストラン' },
  { id: 'shows',       label: 'ショー・パレード',    icon: '🎭', desc: '見て楽しむ！' },
  { id: 'relaxed',     label: 'ゆったり観光',        icon: '🌸', desc: '写真・散策中心' },
  { id: 'balanced',    label: 'バランス型',          icon: '⚖️', desc: '何でも楽しみたい！' },
];

export const PACES = [
  { id: 'active', label: '歩き回れる', icon: '👟', desc: 'どこでもOK！フル稼働' },
  { id: 'normal', label: '普通',       icon: '🚶', desc: '適度に休みつつ' },
  { id: 'slow',   label: 'ゆっくりめ', icon: '👠', desc: '疲れにくいプランで' },
];

export const DURATIONS = [
  { id: 'half', label: '半日', icon: '⏱️', desc: '約5時間（朝〜昼）' },
  { id: 'full', label: '1日', icon: '🌞', desc: '開園〜閉園まで！' },
];

export const SHOWS = {
  land: [
    { id: 'tdl_s1', name: 'エレクトリカルパレード・ドリームライツ', icon: '✨', type: 'parade', venue: 'パレードルート', duration: 45, prepTime: 30, defaultTime: '18:40' },
    { id: 'tdl_s2', name: 'リーチ・フォー・ザ・スターズ',           icon: '🏰', type: 'show',   venue: 'シンデレラ城前', duration: 20, prepTime: 20, defaultTime: '20:30' },
    { id: 'tdl_s3', name: 'スカイ・フル・オブ・カラーズ',           icon: '🎆', type: 'show',   venue: 'パーク全域',     duration: 5,  prepTime: 5,  defaultTime: '20:45' },
  ],
  sea: [
    { id: 'tds_s1', name: 'ダンス・ザ・グローブ！',              icon: '🌍', type: 'show', venue: 'アメリカンウォーターフロント', duration: 25, prepTime: 15, defaultTime: '18:40' },
    { id: 'tds_s2', name: 'ドリームズ・テイク・フライト',        icon: '✈️', type: 'show', venue: 'ロストリバーデルタ',          duration: 25, prepTime: 15, defaultTime: '14:30' },
    { id: 'tds_s3', name: 'ビリーヴ！〜シー・オブ・ドリームス〜', icon: '🌊', type: 'show', venue: 'メディテレーニアンハーバー',   duration: 30, prepTime: 30, defaultTime: '19:30' },
  ],
  wdw_mk: [
    { id: 'wdw_mk_s1', name: 'ハピリー・エバー・アフター (花火)',           icon: '🎆', type: 'show',   venue: 'シンデレラ城前',          duration: 18, prepTime: 30, defaultTime: '21:00' },
    { id: 'wdw_mk_s2', name: 'フェスティバル・オブ・ファンタジー・パレード', icon: '🎠', type: 'parade', venue: 'メイン・ストリートU.S.A.', duration: 12, prepTime: 30, defaultTime: '15:00' },
  ],
  wdw_epcot: [
    { id: 'wdw_epcot_s1', name: 'ルミナス：ザ・シンフォニー・オブ・アス (花火)', icon: '🌟', type: 'show', venue: 'ワールド・ショーケース', duration: 20, prepTime: 30, defaultTime: '21:00' },
  ],
  wdw_hs: [
    { id: 'wdw_hs_s1', name: 'ファンタズミック！',                                       icon: '🎭', type: 'show', venue: 'ハリウッド・ヒルズ・アンフィシアター', duration: 30, prepTime: 45, defaultTime: '21:00' },
    { id: 'wdw_hs_s2', name: 'スター・ウォーズ：ア・ギャラクティック・スペクタキュラー', icon: '⭐', type: 'show', venue: 'グランド・アベニュー',                 duration: 14, prepTime: 20, defaultTime: '22:00' },
  ],
  wdw_ak: [
    { id: 'wdw_ak_s1', name: 'フェスティバル・オブ・ザ・ライオン・キング',               icon: '🦁', type: 'show', venue: 'アフリカ',                  duration: 30, prepTime: 20, defaultTime: '14:00' },
    { id: 'wdw_ak_s2', name: 'ファインディング・ニモ：ザ・ビッグ・ブルー...アンド・ビヨンド！', icon: '🐠', type: 'show', venue: 'ディスカバリー・アイランド', duration: 25, prepTime: 15, defaultTime: '12:00' },
  ],
};

export const TIME_OPTIONS = (() => {
  const opts = [];
  for (let h = 9; h <= 22; h++) {
    opts.push(`${String(h).padStart(2, '0')}:00`);
    if (h < 22) opts.push(`${String(h).padStart(2, '0')}:30`);
  }
  return opts;
})();

export const STEP_LABELS = ['グループ', '人数&行き先', '旅行詳細', '目的', 'ペース', '時間', 'ショー'];

// ─── Plan Generation ──────────────────────────────────────────────────────────

export const THRILL_IDS = new Set([
  // Tokyo
  'tdl_1', 'tdl_2', 'tdl_3',
  'tds_2', 'tds_4', 'tds_5', 'tds_6',
  // WDW Magic Kingdom
  'wdw_mk_1', 'wdw_mk_2', 'wdw_mk_3', 'wdw_mk_4', 'wdw_mk_19',
  // WDW EPCOT
  'wdw_epcot_1', 'wdw_epcot_2', 'wdw_epcot_6',
  // WDW Hollywood Studios
  'wdw_hs_1', 'wdw_hs_2', 'wdw_hs_3', 'wdw_hs_4', 'wdw_hs_5', 'wdw_hs_6',
  // WDW Animal Kingdom
  'wdw_ak_1', 'wdw_ak_3', 'wdw_ak_5', 'wdw_ak_6',
]);

export const KID_FRIENDLY_AREAS = {
  land:      ['ファンタジーランド', 'トゥーンタウン', 'アドベンチャーランド'],
  sea:       ['マーメイドラグーン', 'アラビアンコースト', 'ファンタジースプリングス'],
  wdw_mk:    ['ファンタジーランド', 'ストーリーブック・サーカス', 'メイン・ストリートU.S.A.'],
  wdw_epcot: ['ワールド・ネイチャー', 'ワールド・セレブレーション'],
  wdw_hs:    ['トイ・ストーリー・ランド'],
  wdw_ak:    ['パンドラ', 'アフリカ', 'アジア'],
};

export const ROMANTIC_AREAS = {
  land:      ['ファンタジーランド'],
  sea:       ['ファンタジースプリングス', 'アラビアンコースト', 'メディテレーニアンハーバー'],
  wdw_mk:    ['ファンタジーランド', 'リバティ・スクエア'],
  wdw_epcot: ['ワールド・ショーケース', 'ワールド・ショーケース (フランス)', 'ワールド・ショーケース (イタリア)'],
  wdw_hs:    ['ハリウッド・ブールバード', 'サンセット・ブールバード'],
  wdw_ak:    ['パンドラ', 'ディスカバリー・アイランド'],
};

export const SHOW_IDS = new Set([
  // Tokyo
  'tdl_24', 'tdl_25', 'tdl_28', 'tdl_29', 'tds_9', 'tds_11', 'tds_12',
  // WDW
  'wdw_mk_15', 'wdw_mk_16',
  'wdw_epcot_9', 'wdw_epcot_10',
  'wdw_hs_9',
]);

export const VENUE_NEARBY_AREAS = {
  land: {
    'パレードルート': ['ウエスタンランド', 'ファンタジーランド', 'アドベンチャーランド', 'トゥモローランド', 'クリッターカントリー', 'ワールドバザール', 'トゥーンタウン'],
    'シンデレラ城前': ['ファンタジーランド', 'トゥーンタウン', 'トゥモローランド', 'ウエスタンランド', 'アドベンチャーランド'],
    'パーク全域':     ['ワールドバザール', 'ファンタジーランド', 'トゥモローランド', 'ウエスタンランド', 'アドベンチャーランド'],
  },
  sea: {
    'メディテレーニアンハーバー':   ['メディテレーニアンハーバー', 'アメリカンウォーターフロント', 'ポートディスカバリー', 'ミステリアスアイランド', 'ロストリバーデルタ'],
    'アメリカンウォーターフロント': ['アメリカンウォーターフロント', 'メディテレーニアンハーバー', 'ポートディスカバリー', 'ロストリバーデルタ', 'ミステリアスアイランド'],
    'ロストリバーデルタ':           ['ロストリバーデルタ', 'アラビアンコースト', 'ミステリアスアイランド', 'アメリカンウォーターフロント', 'ポートディスカバリー'],
  },
  wdw_mk: {
    'シンデレラ城前':          ['ファンタジーランド', 'リバティ・スクエア', 'アドベンチャーランド', 'トゥモローランド', 'フロンティアランド'],
    'メイン・ストリートU.S.A.': ['ファンタジーランド', 'リバティ・スクエア', 'アドベンチャーランド', 'フロンティアランド', 'トゥモローランド'],
  },
  wdw_epcot: {
    'ワールド・ショーケース': ['ワールド・ショーケース (ノルウェー)', 'ワールド・ショーケース (カナダ)', 'ワールド・セレブレーション', 'ワールド・ネイチャー'],
  },
  wdw_hs: {
    'ハリウッド・ヒルズ・アンフィシアター': ['サンセット・ブールバード', 'ハリウッド・ブールバード', 'グランド・アベニュー'],
    'グランド・アベニュー':                 ['グランド・アベニュー', 'ハリウッド・ブールバード', 'エコー・レイク', 'サンセット・ブールバード'],
  },
  wdw_ak: {
    'アフリカ':                  ['アフリカ', 'ディスカバリー・アイランド', 'アジア'],
    'ディスカバリー・アイランド': ['ディスカバリー・アイランド', 'アフリカ', 'アジア', 'パンドラ'],
  },
};

export const ATTR_DURATION = { long: 70, medium: 50, short: 30 };
export const PACE_OFFSET   = { active: -10, normal: 0, slow: 15 };

export const toMin  = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const toTime = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
