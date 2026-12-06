// ─── 地域 ────────────────────────────────────────────────────────────────────
export const REGIONS = [
  { id: 'kanto_close',     label: '千葉・東京・神奈川・埼玉', icon: '🗼' },
  { id: 'kanto_far',       label: '茨城・栃木・群馬',         icon: '🌾' },
  { id: 'tohoku',          label: '東北',                     icon: '⛰️' },
  { id: 'hokkaido',        label: '北海道',                   icon: '🦊' },
  { id: 'chubu',           label: '中部（静岡・愛知など）',   icon: '🗻' },
  { id: 'kansai',          label: '関西（大阪・京都など）',   icon: '⛩️' },
  { id: 'chugoku_shikoku', label: '中国・四国',               icon: '🌊' },
  { id: 'kyushu',          label: '九州',                     icon: '🌋' },
  { id: 'okinawa',         label: '沖縄',                     icon: '🐚' },
  { id: 'international',   label: '海外（国外居住者）',       icon: '✈️' },
];

// ─── パーク ──────────────────────────────────────────────────────────────────
// group: used for visual grouping in the UI
export const PARKS = [
  // 東京
  { id: 'land', label: 'ディズニーランド',         icon: '🏰', group: '東京ディズニーリゾート', country: 'jp' },
  { id: 'sea',  label: 'ディズニーシー',           icon: '🌋', group: '東京ディズニーリゾート', country: 'jp' },
  // 香港
  { id: 'hkdl', label: '香港ディズニーランド',     icon: '🏯', group: '香港',               country: 'hk' },
  // 上海
  { id: 'shdl', label: '上海ディズニーランド',     icon: '🔮', group: '上海',               country: 'cn' },
  // パリ
  { id: 'dlp',  label: 'ディズニーランド・パリ',   icon: '🗼', group: 'パリ',               country: 'fr' },
  // カリフォルニア（アナハイム）
  { id: 'dlca', label: 'ディズニーランド（DL）',        icon: '🎡', group: 'カリフォルニア / アナハイム', country: 'us' },
  { id: 'dca',  label: 'カリフォルニア・アドベンチャー', icon: '🏔️', group: 'カリフォルニア / アナハイム', country: 'us' },
  // フロリダ（ウォルト・ディズニー・ワールド）
  { id: 'mk',   label: 'マジック・キングダム',           icon: '🏰', group: 'フロリダ / WDW', country: 'us' },
  { id: 'ep',   label: 'エプコット',                     icon: '🌐', group: 'フロリダ / WDW', country: 'us' },
  { id: 'hs',   label: 'ハリウッド・スタジオ',           icon: '🎬', group: 'フロリダ / WDW', country: 'us' },
  { id: 'ak',   label: 'アニマル・キングダム',           icon: '🦁', group: 'フロリダ / WDW', country: 'us' },
];

// 国コードのグループ（海外判定用）
const OVERSEAS_COUNTRIES = ['hk', 'cn', 'fr', 'us'];
export const isOverseas = (parkId) => {
  const p = PARKS.find(p => p.id === parkId);
  return p ? OVERSEAS_COUNTRIES.includes(p.country) : false;
};

// 国内日本人ユーザー全リージョン（ESTA等の条件に使用）
const ALL_DOMESTIC = ['kanto_close','kanto_far','tohoku','hokkaido','chubu','kansai','chugoku_shikoku','kyushu','okinawa'];

// ─── 旅行タイプ ───────────────────────────────────────────────────────────────
export const TRIP_TYPES = [
  { id: 'day',       label: '日帰り',   icon: '☀️' },
  { id: 'overnight', label: '1泊2日',  icon: '🌙' },
  { id: 'multi',     label: '2泊以上', icon: '🌟' },
];

// ─── カテゴリ ────────────────────────────────────────────────────────────────
export const CATEGORIES = {
  ticket:        { label: 'チケット',   icon: '🎟️', order: 1 },
  reservation:   { label: '予約',       icon: '📅',  order: 2 },
  transport:     { label: '交通手段',   icon: '🚄',  order: 3 },
  accommodation: { label: '宿泊',       icon: '🏨',  order: 4 },
  travel:        { label: '渡航準備',   icon: '🛂',  order: 5 },
  app:           { label: 'アプリ設定', icon: '📱',  order: 6 },
  payment:       { label: '支払い',     icon: '💳',  order: 7 },
  dayof:         { label: '当日準備',   icon: '📋',  order: 8 },
  packing:       { label: '持ち物',     icon: '🎒',  order: 9 },
};

// ─── ToDoアイテム ────────────────────────────────────────────────────────────
// parks: null = 全パーク, regions: null = 全地域, tripTypes: null = 全タイプ
// daysBeforeVisit: 訪問の何日前までに完了すべきか
export const TODO_ITEMS = [

  // ══════════════════════════════════════════════════════════
  //  東京ディズニーリゾート（TDR）
  // ══════════════════════════════════════════════════════════

  // ─── チケット ───
  {
    id: 'tdr_ticket',
    category: 'ticket',
    title: '東京ディズニーリゾートのチケットを購入する',
    detail: '日付指定チケットは公式サイト/アプリで購入。人気日は売り切れ注意！早めに購入がおすすめ。',
    daysBeforeVisit: 60,
    parks: ['land', 'sea'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'tdr_special_event',
    category: 'ticket',
    title: '特別イベントチケットの有無を確認する',
    detail: 'ハロウィン・クリスマス等の有料スペシャルイベントは別チケットが必要な場合あり。',
    daysBeforeVisit: 60,
    parks: ['land', 'sea'],
    tripTypes: null, regions: null, priority: 'medium',
  },

  // ─── 予約 ───
  {
    id: 'tdr_restaurant',
    category: 'reservation',
    title: 'レストランのプライオリティ席を予約する（TDR）',
    detail: '入園日の60日前 9:00から予約開始。クインシーズ・マーケット等の人気店は即埋まる！',
    daysBeforeVisit: 65,
    parks: ['land', 'sea'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'tdr_dpa_check',
    category: 'reservation',
    title: 'ディズニー・プレミアアクセス（DPA）の対象を確認する',
    detail: 'アプリから当日購入できる有料スキップチケット。人気アトラクションは当日朝すぐ購入！',
    daysBeforeVisit: 14,
    parks: ['land', 'sea'],
    tripTypes: null, regions: null, priority: 'medium',
  },

  // ─── アプリ ───
  {
    id: 'tdr_app_install',
    category: 'app',
    title: '東京ディズニーリゾート公式アプリをインストールする',
    detail: '待ち時間確認・DPA購入・レストラン予約・地図など全てこのアプリで管理できる必須アプリ！',
    daysBeforeVisit: 30,
    parks: ['land', 'sea'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'tdr_app_ticket_link',
    category: 'app',
    title: 'TDRアプリにチケットを紐付ける',
    detail: '購入したチケットをアプリに登録しておくとスムーズに入園できる。家族分もまとめて登録を！',
    daysBeforeVisit: 7,
    parks: ['land', 'sea'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'tdr_app_payment',
    category: 'app',
    title: 'TDRアプリにクレジットカードを登録する',
    detail: 'アプリ内でDPAや飲食をキャッシュレス決済できる。事前登録で当日スムーズ！',
    daysBeforeVisit: 7,
    parks: ['land', 'sea'],
    tripTypes: null, regions: null, priority: 'medium',
  },

  // ─── 交通（TDR・地域別）───
  {
    id: 'transport_kanto_close',
    category: 'transport',
    title: 'JR京葉線「舞浜駅」へのルートを確認する',
    detail: '東京駅・新木場駅から京葉線で舞浜駅直通。ICカードが便利！車の場合は公式駐車場を事前予約。',
    daysBeforeVisit: 7,
    parks: ['land', 'sea'],
    tripTypes: null, regions: ['kanto_close'], priority: 'medium',
  },
  {
    id: 'transport_kanto_far',
    category: 'transport',
    title: 'TDRへの高速バス・電車を予約する',
    detail: '首都圏行きバスや東武・JRで東京駅へ。TDR直行高速バスがある場合はそちらが便利！',
    daysBeforeVisit: 14,
    parks: ['land', 'sea'],
    tripTypes: null, regions: ['kanto_far'], priority: 'high',
  },
  {
    id: 'transport_tohoku',
    category: 'transport',
    title: '東北新幹線のチケットを予約する',
    detail: '東京駅から京葉線に乗換で舞浜駅へ。「えきねっとトクだ値」等の早割で節約！',
    daysBeforeVisit: 30,
    parks: ['land', 'sea'],
    tripTypes: null, regions: ['tohoku'], priority: 'high',
  },
  {
    id: 'transport_hokkaido',
    category: 'transport',
    title: '北海道から羽田/東京への航空券を予約する',
    detail: '羽田 → 浜松町 → JR → 舞浜駅。早割（ANA/JAL/LCC）で大幅節約！',
    daysBeforeVisit: 45,
    parks: ['land', 'sea'],
    tripTypes: null, regions: ['hokkaido'], priority: 'high',
  },
  {
    id: 'transport_chubu',
    category: 'transport',
    title: '東海道新幹線のチケットを予約する',
    detail: '名古屋・静岡から品川/東京駅乗換。スマートEXの早割「EX早特」で節約！',
    daysBeforeVisit: 30,
    parks: ['land', 'sea'],
    tripTypes: null, regions: ['chubu'], priority: 'high',
  },
  {
    id: 'transport_kansai',
    category: 'transport',
    title: '東海道新幹線のチケットを予約する（新大阪/京都発）',
    detail: 'スマートEXの「EX早特21」で最大割引。品川or東京駅で京葉線に乗換。',
    daysBeforeVisit: 30,
    parks: ['land', 'sea'],
    tripTypes: null, regions: ['kansai'], priority: 'high',
  },
  {
    id: 'transport_chugoku_shikoku',
    category: 'transport',
    title: '山陽/東海道新幹線または飛行機を予約する',
    detail: '広島・岡山etc → 東京/品川乗換、または羽田行き飛行機。距離によって比較検討を！',
    daysBeforeVisit: 45,
    parks: ['land', 'sea'],
    tripTypes: null, regions: ['chugoku_shikoku'], priority: 'high',
  },
  {
    id: 'transport_kyushu',
    category: 'transport',
    title: '九州から羽田/東京への移動手段を予約する',
    detail: '飛行機（福岡→羽田が最多便・安い）、または九州+東海道新幹線。スカイマーク等LCCも検討！',
    daysBeforeVisit: 45,
    parks: ['land', 'sea'],
    tripTypes: null, regions: ['kyushu'], priority: 'high',
  },
  {
    id: 'transport_okinawa',
    category: 'transport',
    title: '沖縄から羽田空港への航空券を予約する',
    detail: '那覇→羽田。PeachやJetstar等LCCも豊富。羽田から浜松町経由JRで舞浜駅へ。',
    daysBeforeVisit: 45,
    parks: ['land', 'sea'],
    tripTypes: null, regions: ['okinawa'], priority: 'high',
  },

  // ─── 宿泊（TDR）───
  {
    id: 'tdr_hotel_official',
    category: 'accommodation',
    title: 'TDRオフィシャルホテルを予約する',
    detail: 'ミラコスタ・アンバサダー等はハッピー15（15分早入園）特典あり。早期完売多数！',
    daysBeforeVisit: 180,
    parks: ['land', 'sea'],
    tripTypes: ['overnight', 'multi'], regions: null, priority: 'high',
  },
  {
    id: 'tdr_hotel_partner',
    category: 'accommodation',
    title: '舞浜周辺のパートナーホテルを予約する',
    detail: 'シェラトン・グランデ・トーキョーベイ等。無料シャトルバスでパーク間移動可能！',
    daysBeforeVisit: 90,
    parks: ['land', 'sea'],
    tripTypes: ['overnight', 'multi'], regions: null, priority: 'medium',
  },

  // ─── 支払い（TDR）───
  {
    id: 'suica_charge',
    category: 'payment',
    title: 'SuicaまたはPASMOにチャージする',
    detail: '舞浜駅の改札はICカード対応。モバイルSuicaなら事前チャージも簡単！',
    daysBeforeVisit: 3,
    parks: ['land', 'sea'],
    tripTypes: null, regions: null, priority: 'medium',
  },

  // ─── 当日（TDR）───
  {
    id: 'tdr_early_entry',
    category: 'dayof',
    title: 'ハッピー15（早入園特典）を活用する計画を立てる',
    detail: 'TDRオフィシャルホテル宿泊者は開園15分前に入園可能。人気アトラクションに直行！',
    daysBeforeVisit: 3,
    parks: ['land', 'sea'],
    tripTypes: ['overnight', 'multi'], regions: null, priority: 'medium',
  },
  {
    id: 'tdr_show_check',
    category: 'dayof',
    title: 'ショー・パレードの時間を確認する',
    detail: '公式アプリでスケジュールを事前確認。人気スポットは早めに場所取り！',
    daysBeforeVisit: 3,
    parks: ['land', 'sea'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'tdr_costume',
    category: 'packing',
    title: 'ディズニーコスチューム・コーデを準備する（任意）',
    detail: 'TDRでは一部イベント期間中に仮装OK。規定（丈・露出度など）を公式サイトで必ず確認！',
    daysBeforeVisit: 14,
    parks: ['land', 'sea'],
    tripTypes: null, regions: null, priority: 'low',
  },

  // ══════════════════════════════════════════════════════════
  //  香港ディズニーランド（HKDL）
  // ══════════════════════════════════════════════════════════

  {
    id: 'hkdl_ticket',
    category: 'ticket',
    title: '香港ディズニーランドのチケットを購入する',
    detail: '公式サイトでオンライン購入が割引になる場合あり。日付指定チケットを事前に確保。',
    daysBeforeVisit: 30,
    parks: ['hkdl'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'hkdl_restaurant',
    category: 'reservation',
    title: '香港ディズニーランドのレストランを予約する',
    detail: '公式アプリまたはサイトで予約可能。スタークウォーズ・ダイニングや圓桌廳は人気！',
    daysBeforeVisit: 30,
    parks: ['hkdl'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'hkdl_app',
    category: 'app',
    title: '香港ディズニーランド公式アプリをインストールする',
    detail: '待ち時間・地図・ショースケジュールを確認できる。事前にDLしておくとスムーズ！',
    daysBeforeVisit: 14,
    parks: ['hkdl'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'hkdl_passport',
    category: 'travel',
    title: 'パスポートの有効期限を確認する（香港）',
    detail: '香港入境には残存期間1ヶ月以上が推奨。日本人は90日以内ビザ不要（観光目的）。',
    daysBeforeVisit: 90,
    parks: ['hkdl'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'hkdl_flight',
    category: 'transport',
    title: '日本から香港国際空港（HKG）への航空券を予約する',
    detail: '羽田/成田/関西/福岡等から直行便あり。香港到着後はMTRまたはバスでランタオ島（パークエリア）へ。',
    daysBeforeVisit: 60,
    parks: ['hkdl'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'hkdl_hotel',
    category: 'accommodation',
    title: 'ホテルを予約する（香港）',
    detail: '香港ディズニーランド・ホテルが最寄り。香港市内のホテルも選択肢（MTR+バスで移動）。',
    daysBeforeVisit: 90,
    parks: ['hkdl'],
    tripTypes: ['overnight', 'multi'], regions: null, priority: 'high',
  },
  {
    id: 'hkdl_payment',
    category: 'payment',
    title: '香港ドル（HKD）を準備する',
    detail: 'クレジットカードは広く使えるが、少額の現金も用意を。レートは空港より市内両替所が有利。',
    daysBeforeVisit: 7,
    parks: ['hkdl'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'hkdl_octopus',
    category: 'transport',
    title: 'オクトパスカード（八達通）を準備する',
    detail: '香港のICカード。MTR・バス・コンビニ・レストランで使用可能。空港でも購入できる！',
    daysBeforeVisit: 3,
    parks: ['hkdl'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'hkdl_insurance',
    category: 'travel',
    title: '海外旅行保険に加入する（香港）',
    detail: 'クレジットカード付帯保険の補償内容を確認。不足の場合は別途加入を！',
    daysBeforeVisit: 30,
    parks: ['hkdl'],
    tripTypes: null, regions: null, priority: 'medium',
  },

  // ══════════════════════════════════════════════════════════
  //  上海ディズニーランド（SHDL）
  // ══════════════════════════════════════════════════════════

  {
    id: 'shdl_ticket',
    category: 'ticket',
    title: '上海ディズニーランドのチケットを購入する',
    detail: '公式サイト（上海迪士尼度假区）で日付指定チケットを購入。日本のカードでは購入できない場合あり。事前確認を。',
    daysBeforeVisit: 60,
    parks: ['shdl'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'shdl_restaurant',
    category: 'reservation',
    title: '上海ディズニーランドのレストランを予約する',
    detail: '公式アプリで予約可能。人気レストランは事前予約推奨。',
    daysBeforeVisit: 60,
    parks: ['shdl'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'shdl_app',
    category: 'app',
    title: '上海迪士尼度假区（公式アプリ）をインストールする',
    detail: '中国版アプリは中国の「App Store」から入手。日本AppIDでも対応版あり。ショー・待ち時間・地図を確認。',
    daysBeforeVisit: 14,
    parks: ['shdl'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'shdl_passport',
    category: 'travel',
    title: 'パスポートの有効期限を確認する（中国）',
    detail: '中国入境には残存期間6ヶ月以上を推奨。2024年より日本人は15日以内ビザ免除（短期滞在）。',
    daysBeforeVisit: 180,
    parks: ['shdl'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'shdl_visa_check',
    category: 'travel',
    title: '中国ビザ免除条件を確認する',
    detail: '2024年から日本人は15日以内の短期滞在でビザ免除。ただし制度変更の可能性があるため、渡航前に最新情報を必ず確認！',
    daysBeforeVisit: 60,
    parks: ['shdl'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'shdl_flight',
    category: 'transport',
    title: '日本から上海浦東国際空港（PVG）への航空券を予約する',
    detail: '羽田/成田/関西等から直行便あり。空港からは地下鉄16号線で上海ディズニー駅まで直通！',
    daysBeforeVisit: 60,
    parks: ['shdl'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'shdl_hotel',
    category: 'accommodation',
    title: 'ホテルを予約する（上海）',
    detail: '上海ディズニーランド・ホテルが最寄り。浦東エリアのホテルも選択肢（地下鉄で移動）。',
    daysBeforeVisit: 90,
    parks: ['shdl'],
    tripTypes: ['overnight', 'multi'], regions: null, priority: 'high',
  },
  {
    id: 'shdl_wechat_alipay',
    category: 'payment',
    title: 'WeChatPayまたはAlipayを準備する（重要）',
    detail: '中国は現金よりモバイル決済が主流。日本のクレカをAlipay/WeChatに登録しておくと便利。パーク内でも使用可能。',
    daysBeforeVisit: 14,
    parks: ['shdl'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'shdl_cny',
    category: 'payment',
    title: '人民元（RMB/CNY）を用意する',
    detail: '少額の現金も持っておくと安心。日本の銀行や空港で両替可能。',
    daysBeforeVisit: 7,
    parks: ['shdl'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'shdl_vpn',
    category: 'travel',
    title: 'VPNアプリを事前に準備する（任意）',
    detail: '中国ではGoogle・LINE・Instagram等が利用不可。日本にいる間にVPNアプリをインストールしておくと便利。',
    daysBeforeVisit: 7,
    parks: ['shdl'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'shdl_insurance',
    category: 'travel',
    title: '海外旅行保険に加入する（中国）',
    detail: '中国の医療費は高額になる場合あり。クレカ付帯保険の補償内容も確認を！',
    daysBeforeVisit: 30,
    parks: ['shdl'],
    tripTypes: null, regions: null, priority: 'high',
  },

  // ══════════════════════════════════════════════════════════
  //  ディズニーランド・パリ（DLP）
  // ══════════════════════════════════════════════════════════

  {
    id: 'dlp_ticket',
    category: 'ticket',
    title: 'ディズニーランド・パリのチケットを購入する',
    detail: '公式サイトで日付指定チケットを購入。早期購入で割引あり（Magic Flex等）。',
    daysBeforeVisit: 60,
    parks: ['dlp'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'dlp_restaurant',
    category: 'reservation',
    title: 'ディズニーランド・パリのレストランを予約する',
    detail: '公式サイトで最大6ヶ月前から予約可能。ウォルツ・クリエイターズ・イン等の人気店は早めに！',
    daysBeforeVisit: 60,
    parks: ['dlp'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'dlp_app',
    category: 'app',
    title: 'ディズニーランド・パリ公式アプリをインストールする',
    detail: '待ち時間・ショースケジュール・レストラン予約をアプリで一括管理。Premier Accessもここから！',
    daysBeforeVisit: 14,
    parks: ['dlp'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'dlp_premier_access',
    category: 'reservation',
    title: 'Premier Access（プレミア・アクセス）を確認する',
    detail: 'アプリから購入できる有料スキップチケット。スター・ウォーズ：ハイパースペース等の人気ライドに有効。',
    daysBeforeVisit: 14,
    parks: ['dlp'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'dlp_passport',
    category: 'travel',
    title: 'パスポートの有効期限を確認する（フランス/EU）',
    detail: 'EU入国は残存期間3ヶ月以上（帰国日から）が必要。日本人は90日以内ビザ不要（シェンゲン協定）。',
    daysBeforeVisit: 180,
    parks: ['dlp'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'dlp_flight',
    category: 'transport',
    title: '日本からパリ（CDG）への航空券を予約する',
    detail: '羽田/成田からパリ・シャルル・ド・ゴール空港（CDG）へ直行便あり。到着後はRER A線で直接パーク駅へ！',
    daysBeforeVisit: 90,
    parks: ['dlp'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'dlp_rer',
    category: 'transport',
    title: 'RER A線のルートを確認する（パリ市内 ↔ パーク）',
    detail: 'パリ市内からMarne-la-Vallée/Chessy駅まで直通（約45分）。Navigo等の定期券も利用可能。',
    daysBeforeVisit: 7,
    parks: ['dlp'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'dlp_hotel',
    category: 'accommodation',
    title: 'ディズニーランド・パリ内ホテルを予約する',
    detail: 'ディズニーランド・ホテル（城に隣接）等のオフィシャルホテルは早期完売。パーク直結で便利！',
    daysBeforeVisit: 120,
    parks: ['dlp'],
    tripTypes: ['overnight', 'multi'], regions: null, priority: 'high',
  },
  {
    id: 'dlp_eur',
    category: 'payment',
    title: 'ユーロ（EUR）とクレジットカードを準備する',
    detail: 'クレカは広く使えるが少額の現金も用意を。チップは不要（フランスはサービス料込み）。',
    daysBeforeVisit: 7,
    parks: ['dlp'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'dlp_insurance',
    category: 'travel',
    title: '海外旅行保険に加入する（フランス）',
    detail: '欧州の医療費は高額。EHIC（欧州健康保険証）は非EU国民には適用外なので必ず加入を！',
    daysBeforeVisit: 30,
    parks: ['dlp'],
    tripTypes: null, regions: null, priority: 'high',
  },

  // ══════════════════════════════════════════════════════════
  //  ディズニーランド・カリフォルニア（DLCA）
  //  カリフォルニア・アドベンチャー（DCA）
  //  ※ 両パークは同じアナハイム・Disneyland Resort内
  // ══════════════════════════════════════════════════════════

  {
    id: 'dlr_ticket',
    category: 'ticket',
    title: 'Disneyland Resort のチケットを購入する',
    detail: '公式サイトでMulti-Day Parkhopper Ticketを購入するとDL・DCA両方入れてお得。日付指定推奨。',
    daysBeforeVisit: 60,
    parks: ['dlca', 'dca'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'dlr_restaurant',
    category: 'reservation',
    title: 'レストランを予約する（Disneyland Resort）',
    detail: 'Blue Bayou・Carthay Circle等の人気レストランは60日前から予約可能。公式アプリから！',
    daysBeforeVisit: 65,
    parks: ['dlca', 'dca'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'dlr_app',
    category: 'app',
    title: 'Disneyland（公式アプリ）をインストールする',
    detail: '待ち時間・Lightning Lane・ダイニング予約・地図をアプリで一括管理。入園前にセットアップを！',
    daysBeforeVisit: 14,
    parks: ['dlca', 'dca'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'dlr_lightning_lane',
    category: 'reservation',
    title: 'Lightning Lane（ライトニング・レーン）の計画を立てる',
    detail: 'Lightning Lane Multi Passは当日朝7時から購入可能。Indiana Jones・Star Warsは即争奪戦！',
    daysBeforeVisit: 7,
    parks: ['dlca', 'dca'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'dlr_passport',
    category: 'travel',
    title: 'パスポートの有効期限を確認する（アメリカ）',
    detail: '米国入国は残存期間6ヶ月以上を推奨。期限切れ近い場合は今すぐ更新！',
    daysBeforeVisit: 180,
    parks: ['dlca', 'dca'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'dlr_esta',
    category: 'travel',
    title: 'ESTAを申請する（米国電子渡航認証）',
    detail: '渡航72時間前までに申請必須。1人21ドル。有効期間2年。ビザ免除プログラム（VWP）対象の日本人向け。',
    daysBeforeVisit: 14,
    parks: ['dlca', 'dca'],
    tripTypes: null, regions: ALL_DOMESTIC, priority: 'high',
  },
  {
    id: 'dlr_flight',
    category: 'transport',
    title: '日本からロサンゼルス（LAX）への航空券を予約する',
    detail: '羽田/成田/関西から直行便あり。LAX到着後はUber/Lyft or アナハイム行きシャトルバス（約1時間）。',
    daysBeforeVisit: 90,
    parks: ['dlca', 'dca'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'dlr_hotel',
    category: 'accommodation',
    title: 'ホテルを予約する（アナハイム）',
    detail: 'Disneyland Hotel・Grand Californian等のオフィシャルホテルがパーク直結で便利。早期予約推奨！',
    daysBeforeVisit: 90,
    parks: ['dlca', 'dca'],
    tripTypes: ['overnight', 'multi'], regions: null, priority: 'high',
  },
  {
    id: 'dlr_usd',
    category: 'payment',
    title: '米ドル（USD）とクレジットカードを準備する',
    detail: 'チップ文化あり（レストランは15〜20%）。クレカは必須。少額の現金（$50程度）も用意を。',
    daysBeforeVisit: 7,
    parks: ['dlca', 'dca'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'dlr_insurance',
    category: 'travel',
    title: '海外旅行保険に加入する（アメリカ）',
    detail: '米国の医療費は非常に高額。クレカ付帯保険の補償額も必ず確認。不足分は別途加入を！',
    daysBeforeVisit: 30,
    parks: ['dlca', 'dca'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'dlr_int_license',
    category: 'travel',
    title: 'レンタカーを使う場合は国際運転免許証を取得する',
    detail: '最寄りの警察署・運転免許試験場で即日発行可。有効期間1年。カリフォルニアはレンタカーが便利。',
    daysBeforeVisit: 30,
    parks: ['dlca', 'dca'],
    tripTypes: null, regions: ALL_DOMESTIC, priority: 'low',
  },

  // ══════════════════════════════════════════════════════════
  //  フロリダ / ウォルト・ディズニー・ワールド（WDW）
  // ══════════════════════════════════════════════════════════

  // ─── チケット ───
  {
    id: 'wdw_ticket',
    category: 'ticket',
    title: 'WDWのパークチケットを購入する',
    detail: 'My Disney Experienceアプリまたは公式サイトで購入。日付指定・パークホッパー等プランを選択。早期購入が安い！',
    daysBeforeVisit: 90,
    parks: ['mk', 'ep', 'hs', 'ak'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'wdw_park_pass',
    category: 'reservation',
    title: 'パーク入園予約（Park Pass）を確保する',
    detail: 'チケット購入後にMy Disney Experienceで日付ごとのパーク入園予約が必要。人気日は枠が埋まるので早めに！',
    daysBeforeVisit: 90,
    parks: ['mk', 'ep', 'hs', 'ak'],
    tripTypes: null, regions: null, priority: 'high',
  },

  // ─── 予約 ───
  {
    id: 'wdw_restaurant',
    category: 'reservation',
    title: 'レストランのADR（事前ダイニング予約）を入れる（WDW）',
    detail: 'チェックイン日の60日前 朝6時（米東部時間）から予約解禁。Be Our Guest・シンデレラ城内レストラン・Space 220（EPCOT）等の人気店は即日完売！My Disney ExperienceアプリまたはWEBから予約。',
    daysBeforeVisit: 65,
    parks: ['mk', 'ep', 'hs', 'ak'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'wdw_lightning_lane',
    category: 'reservation',
    title: 'Lightning Lane（LL）の対象アトラクションを確認する',
    detail: 'Lightning Lane Multi Pass（日付指定・複数対応）とLightning Lane Single Pass（人気アトラクション単体・当日購入）の2種類あり。My Disney Experienceアプリから入園当日朝7時に購入開始！',
    daysBeforeVisit: 14,
    parks: ['mk', 'ep', 'hs', 'ak'],
    tripTypes: null, regions: null, priority: 'medium',
  },

  // ─── アプリ ───
  {
    id: 'wdw_app',
    category: 'app',
    title: 'My Disney Experienceアプリをインストールする',
    detail: 'チケット管理・レストラン予約・LL購入・待ち時間確認・地図など全機能が集約。ホテル宿泊者はMagic Bandリンクも忘れずに！',
    daysBeforeVisit: 30,
    parks: ['mk', 'ep', 'hs', 'ak'],
    tripTypes: null, regions: null, priority: 'high',
  },

  // ─── 交通・渡航 ───
  {
    id: 'wdw_flight',
    category: 'transport',
    title: '日本からオーランド国際空港（MCO）への航空券を予約する',
    detail: '直行便は少ないためダラス（DFW）・ニューヨーク（JFK）等経由が一般的。成田/羽田/関西発のルートを比較検討！',
    daysBeforeVisit: 120,
    parks: ['mk', 'ep', 'hs', 'ak'],
    tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'wdw_hotel',
    category: 'accommodation',
    title: 'ホテルを予約する（オーランド）',
    detail: 'Disney Resort内ホテルはパーク直通バス無料＋ADR早期予約特典あり。Value/Moderate/Deluxeでサービスが異なる。',
    daysBeforeVisit: 120,
    parks: ['mk', 'ep', 'hs', 'ak'],
    tripTypes: ['overnight', 'multi'], regions: null, priority: 'high',
  },
  {
    id: 'wdw_esta',
    category: 'travel',
    title: 'ESTAを申請する（米国電子渡航認証）',
    detail: '渡航72時間前までに申請必須。1人21ドル。有効期間2年。ビザ免除プログラム（VWP）対象の日本人向け。',
    daysBeforeVisit: 14,
    parks: ['mk', 'ep', 'hs', 'ak'],
    tripTypes: null, regions: ALL_DOMESTIC, priority: 'high',
  },
  {
    id: 'wdw_usd',
    category: 'payment',
    title: '米ドル（USD）とクレジットカードを準備する',
    detail: 'チップ文化あり（レストランは18〜20%）。Disney Resort内はMagic BandまたはMy Disney Experienceアプリのタップ決済が便利。',
    daysBeforeVisit: 7,
    parks: ['mk', 'ep', 'hs', 'ak'],
    tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'wdw_insurance',
    category: 'travel',
    title: '海外旅行保険に加入する（アメリカ）',
    detail: '米国の医療費は非常に高額。クレカ付帯保険の補償額も必ず確認。不足分は別途加入を！',
    daysBeforeVisit: 30,
    parks: ['mk', 'ep', 'hs', 'ak'],
    tripTypes: null, regions: null, priority: 'high',
  },

  // ══════════════════════════════════════════════════════════
  //  共通（全パーク）
  // ══════════════════════════════════════════════════════════

  {
    id: 'weather_check',
    category: 'dayof',
    title: '当日の天気予報を確認する',
    detail: '雨具（折り畳み傘またはカッパ）・日焼け止め・帽子を準備。夏は熱中症対策も必須！',
    daysBeforeVisit: 3,
    parks: null, tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'operating_hours',
    category: 'dayof',
    title: 'パーク営業時間・ショースケジュールを確認する',
    detail: '営業時間は季節やイベントで変動。ショー・パレード時刻はアプリで最終確認を！',
    daysBeforeVisit: 3,
    parks: null, tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'attraction_priority',
    category: 'dayof',
    title: '行きたいアトラクションの優先順位を決める',
    detail: '人気アトラクションは開園直後が狙い目。有料スキップチケットの使いどころも計画して！',
    daysBeforeVisit: 7,
    parks: null, tripTypes: null, regions: null, priority: 'medium',
  },
  {
    id: 'food_research',
    category: 'dayof',
    title: '食べたいグルメ・限定フードをリサーチする',
    detail: '季節限定メニューやパーク限定スナックを事前チェック。混雑を避けて効率よく食べ歩き！',
    daysBeforeVisit: 7,
    parks: null, tripTypes: null, regions: null, priority: 'low',
  },
  {
    id: 'comfortable_shoes',
    category: 'packing',
    title: '歩きやすい靴を準備する',
    detail: '1日10km以上歩くことも。クッション性の高いスニーカーが必須。新品は事前に足慣らしを！',
    daysBeforeVisit: 7,
    parks: null, tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'portable_battery',
    category: 'packing',
    title: 'モバイルバッテリーを準備する',
    detail: 'アプリをフル活用するとスマホの電池消耗が激しい。10,000mAh以上を推奨！',
    daysBeforeVisit: 7,
    parks: null, tripTypes: null, regions: null, priority: 'high',
  },
  {
    id: 'camera_check',
    category: 'packing',
    title: 'カメラ・充電器・SDカードを確認する',
    detail: 'SDカードの空き容量と充電を事前確認。ミラーレスや一眼も活躍する！',
    daysBeforeVisit: 3,
    parks: null, tripTypes: null, regions: null, priority: 'low',
  },
  {
    id: 'sunscreen',
    category: 'packing',
    title: '日焼け止め・帽子・水筒を準備する',
    detail: '屋外待機列では直射日光を浴びる。夏は熱中症対策グッズも必須！',
    daysBeforeVisit: 3,
    parks: null, tripTypes: null, regions: null, priority: 'medium',
  },
];
