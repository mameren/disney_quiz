import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { facilities } from '../data/facilities';
import { REGIONS, TRIP_TYPES } from '../data/todoItems';
import { useSession } from '../lib/auth-client';
import { savePlanHistory } from '../services/planService';

// ─── Constants ────────────────────────────────────────────────────────────────

const GROUP_TYPES = [
  { id: 'solo',          label: '1人旅',       icon: '🧑',     desc: 'マイペースで自由に！' },
  { id: 'couple',        label: 'カップル',     icon: '💑',     desc: 'ロマンチックに♥' },
  { id: 'friends',       label: '友達グループ', icon: '🎉',     desc: 'みんなで盛り上がろう！' },
  { id: 'family_kids',   label: '子連れ家族',   icon: '👨‍👩‍👧',  desc: 'お子様も一緒に！' },
  { id: 'family_adults', label: '大人家族',     icon: '👨‍👩‍👦‍👦', desc: 'のんびり家族旅行' },
];

const GROUP_SIZES = [
  { id: 'small',  label: '1〜2人', icon: '👤' },
  { id: 'medium', label: '3〜5人', icon: '👥' },
  { id: 'large',  label: '6人以上', icon: '👨‍👩‍👧‍👦' },
];

const DESTINATIONS = [
  { id: 'tokyo',   label: '東京ディズニーリゾート',         icon: '🗼', desc: 'ランド・シー' },
  { id: 'florida', label: 'ウォルト・ディズニー・ワールド', icon: '🌴', desc: 'フロリダ 4パーク' },
];

const PARKS_BY_DEST = {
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

const ALL_PARKS = [...PARKS_BY_DEST.tokyo, ...PARKS_BY_DEST.florida];

const PURPOSES = [
  { id: 'attractions', label: 'アトラクション重視', icon: '🎢', desc: 'とにかく乗り物！' },
  { id: 'gourmet',     label: 'グルメ重視',         icon: '🍽️', desc: '食べ歩き・レストラン' },
  { id: 'shows',       label: 'ショー・パレード',    icon: '🎭', desc: '見て楽しむ！' },
  { id: 'relaxed',     label: 'ゆったり観光',        icon: '🌸', desc: '写真・散策中心' },
  { id: 'balanced',    label: 'バランス型',          icon: '⚖️', desc: '何でも楽しみたい！' },
];

const PACES = [
  { id: 'active', label: '歩き回れる', icon: '👟', desc: 'どこでもOK！フル稼働' },
  { id: 'normal', label: '普通',       icon: '🚶', desc: '適度に休みつつ' },
  { id: 'slow',   label: 'ゆっくりめ', icon: '👠', desc: '疲れにくいプランで' },
];

const DURATIONS = [
  { id: 'half', label: '半日', icon: '⏱️', desc: '約5時間（朝〜昼）' },
  { id: 'full', label: '1日', icon: '🌞', desc: '開園〜閉園まで！' },
];

const SHOWS = {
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

const TIME_OPTIONS = (() => {
  const opts = [];
  for (let h = 9; h <= 22; h++) {
    opts.push(`${String(h).padStart(2, '0')}:00`);
    if (h < 22) opts.push(`${String(h).padStart(2, '0')}:30`);
  }
  return opts;
})();

const STEP_LABELS = ['グループ', '人数&行き先', '旅行詳細', '目的', 'ペース', '時間', 'ショー'];

// ─── Plan Generation ──────────────────────────────────────────────────────────

const THRILL_IDS = new Set([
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

const KID_FRIENDLY_AREAS = {
  land:      ['ファンタジーランド', 'トゥーンタウン', 'アドベンチャーランド'],
  sea:       ['マーメイドラグーン', 'アラビアンコースト', 'ファンタジースプリングス'],
  wdw_mk:    ['ファンタジーランド', 'ストーリーブック・サーカス', 'メイン・ストリートU.S.A.'],
  wdw_epcot: ['ワールド・ネイチャー', 'ワールド・セレブレーション'],
  wdw_hs:    ['トイ・ストーリー・ランド'],
  wdw_ak:    ['パンドラ', 'アフリカ', 'アジア'],
};

const ROMANTIC_AREAS = {
  land:      ['ファンタジーランド'],
  sea:       ['ファンタジースプリングス', 'アラビアンコースト', 'メディテレーニアンハーバー'],
  wdw_mk:    ['ファンタジーランド', 'リバティ・スクエア'],
  wdw_epcot: ['ワールド・ショーケース', 'ワールド・ショーケース (フランス)', 'ワールド・ショーケース (イタリア)'],
  wdw_hs:    ['ハリウッド・ブールバード', 'サンセット・ブールバード'],
  wdw_ak:    ['パンドラ', 'ディスカバリー・アイランド'],
};

const SHOW_IDS = new Set([
  // Tokyo
  'tdl_24', 'tdl_25', 'tdl_28', 'tdl_29', 'tds_9', 'tds_11', 'tds_12',
  // WDW
  'wdw_mk_15', 'wdw_mk_16',
  'wdw_epcot_9', 'wdw_epcot_10',
  'wdw_hs_9',
]);

const VENUE_NEARBY_AREAS = {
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

const ATTR_DURATION = { long: 70, medium: 50, short: 30 };
const PACE_OFFSET   = { active: -10, normal: 0, slow: 15 };

const toMin  = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const toTime = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

function generatePlan({ groupType, park, purpose, pace, duration, selectedShows }) {
  const openMin  = 9 * 60;
  const closeMin = duration === 'half' ? 14 * 60 : 22 * 60;
  const paceOff  = PACE_OFFSET[pace] || 0;
  const attrDur  = (wt) => Math.max(25, (ATTR_DURATION[wt] || 50) + paceOff);

  // Filter + score attractions
  let attrs = facilities.filter(f => f.type === 'attraction' && f.park === park);
  if (pace === 'slow')             attrs = attrs.filter(a => a.waitTime !== 'long');
  if (groupType === 'family_kids') attrs = attrs.filter(a => !THRILL_IDS.has(a.id));

  const scored = attrs.map(a => {
    let s = a.waitTime === 'long' ? 10 : a.waitTime === 'medium' ? 5 : 2;
    if (groupType === 'family_kids' && (KID_FRIENDLY_AREAS[park] || []).includes(a.area)) s += 5;
    if (groupType === 'couple'      && (ROMANTIC_AREAS[park]      || []).includes(a.area)) s += 3;
    if (purpose === 'shows'   && SHOW_IDS.has(a.id))   s += 8;
    if (purpose === 'relaxed' && a.waitTime === 'short') s += 5;
    if (purpose === 'relaxed' && a.waitTime === 'long')  s -= 4;
    if (purpose === 'gourmet')                           s -= 2;
    return { ...a, score: s };
  }).sort((a, b) => b.score - a.score);

  const rests = facilities.filter(f => f.type === 'restaurant' && f.park === park);
  const usedA = new Set();
  const usedR = new Set();

  const pickAttr = (nearVenue) => {
    const near = nearVenue ? (VENUE_NEARBY_AREAS[park] || {})[nearVenue] || [] : [];
    const pools = [
      scored.filter(a => a.waitTime === 'long'),
      scored.filter(a => a.waitTime === 'medium'),
      scored.filter(a => a.waitTime === 'short'),
    ];
    if (near.length) {
      for (const pool of pools) {
        const hit = pool.find(a => near.includes(a.area) && !usedA.has(a.id));
        if (hit) { usedA.add(hit.id); return hit; }
      }
    }
    for (const pool of pools) {
      const hit = pool.find(a => !usedA.has(a.id));
      if (hit) { usedA.add(hit.id); return hit; }
    }
    return null;
  };

  const pickRest = () => {
    const pool = purpose === 'gourmet'
      ? [...rests.filter(r => r.prioritySeating), ...rests].sort(() => Math.random() - 0.5)
      : [...rests].sort(() => Math.random() - 0.5);
    for (const r of pool) { if (!usedR.has(r.id)) { usedR.add(r.id); return r; } }
    return null;
  };

  const lunchRest  = pickRest();
  const dinnerRest = duration === 'full' ? pickRest() : null;
  let hadLunch  = false;
  let hadDinner = false;

  // Sort + validate shows
  const shows = [...(selectedShows || [])]
    .map(s => ({ ...s, startMin: toMin(s.time) }))
    .filter(s => s.startMin >= openMin && s.startMin <= closeMin)
    .sort((a, b) => a.startMin - b.startMin);

  // Build segments (free windows interleaved with shows)
  const segments = [];
  let cursor = openMin;
  for (const show of shows) {
    const prepStart = show.startMin - show.show.prepTime;
    if (prepStart > cursor + 25) {
      segments.push({ kind: 'free', start: cursor, end: prepStart, nextShow: show });
    }
    segments.push({ kind: 'show', show });
    cursor = show.startMin + show.show.duration + 5;
  }
  if (cursor < closeMin) segments.push({ kind: 'free', start: cursor, end: closeMin, nextShow: null });

  const slots = [];
  const addSec = (label, sub = '') => slots.push({ type: 'section', label, sublabel: sub });

  for (const seg of segments) {
    if (seg.kind === 'show') {
      const sh = seg.show.show;
      const prepStart = seg.show.startMin - sh.prepTime;
      addSec(`${sh.icon} ${sh.name}`, `${toTime(prepStart)} から場所取り開始！(${sh.prepTime}分前)`);
      slots.push({ type: 'show', item: sh, time: seg.show.time, prepStartTime: toTime(prepStart) });
      continue;
    }

    // Free segment – fill with meals + attractions
    const { start, end, nextShow } = seg;
    const nearV     = nextShow?.show?.venue || null;
    const isFirst   = start === openMin;
    const isEvening = start >= 18 * 60;
    const isAfternoon = start >= 13 * 60 && start < 18 * 60;

    if      (isFirst)     addSec(`🌅 開園〜${toTime(end)}`, '朝イチ勝負！人が少ないうちに！');
    else if (isEvening)   addSec(`🌙 夜 (${toTime(start)}〜)`, '夜のパークも最高！');
    else if (isAfternoon) addSec(`🎡 午後 (${toTime(start)}〜)`);
    else                  addSec(`🎢 ${toTime(start)}〜${toTime(end)}`);

    let t = start;
    while (t < end - 25) {
      if (!hadLunch && t >= 11 * 60 + 30 && t < 13 * 60 + 30 && lunchRest && t + 65 <= end) {
        slots.push({ type: 'restaurant', item: lunchRest, time: toTime(t) });
        t += 65; hadLunch = true; continue;
      }
      if (!hadDinner && duration === 'full' && t >= 17 * 60 && t < 19 * 60 && dinnerRest && t + 65 <= end) {
        slots.push({ type: 'restaurant', item: dinnerRest, time: toTime(t) });
        t += 65; hadDinner = true; continue;
      }
      const tip = isFirst && t === openMin
        ? '開園と同時にダッシュ！'
        : nearV && t > end - 60
        ? `もうすぐ${nextShow?.show?.name}！近くのエリアで`
        : '';
      const attr = pickAttr(nearV);
      if (!attr) break;
      const dur = attrDur(attr.waitTime);
      if (t + dur > end) break;
      slots.push({ type: 'attraction', item: attr, time: toTime(t), tip });
      t += dur;
    }
    // Late meal fallback
    if (!hadLunch  && t < 14 * 60            && lunchRest)  { slots.push({ type: 'restaurant', item: lunchRest,  time: toTime(t) }); hadLunch  = true; }
    if (!hadDinner && duration === 'full' && t < 20 * 60 && dinnerRest) { slots.push({ type: 'restaurant', item: dinnerRest, time: toTime(t) }); hadDinner = true; }
  }

  // Tips
  const tips = [];
  const isWDW = park.startsWith('wdw_');

  if (groupType === 'family_kids') {
    tips.push({ icon: '👶', text: '身長制限があるアトラクションは事前に確認しよう！' });
    if (isWDW) tips.push({ icon: '🤩', text: 'キャラクターダイニングでミッキーたちと朝食！事前予約（60日前〜）がおすすめ' });
    else       tips.push({ icon: '🎪', text: 'キャラクターグリーティングは子供に大人気！ミッキーに会いに行こう' });
  } else if (groupType === 'couple') {
    if      (park === 'sea')       tips.push({ icon: '🌹', text: 'ファンタジースプリングスは夕暮れ時がロマンチック！' });
    else if (park === 'land')      tips.push({ icon: '🏰', text: 'シンデレラ城の前は最高のフォトスポット！夜のライトアップも素敵' });
    else if (park === 'wdw_epcot') tips.push({ icon: '🍷', text: 'ワールド・ショーケースで各国料理＆ワインを堪能！夜は花火も最高' });
    else if (park === 'wdw_mk')    tips.push({ icon: '🏰', text: 'シンデレラ城前は花火ショー「ハピリー・エバー・アフター」の特等席！' });
    else if (park === 'wdw_ak')    tips.push({ icon: '🦒', text: 'ティフィンズはAKで最もロマンチックなレストラン。特別な夜に♥' });
    else                           tips.push({ icon: '🎬', text: 'ハリウッド・ブラウン・ダービーはカップルに人気の特別な一軒' });
    tips.push({ icon: '💕', text: isWDW ? 'レストランはDisney公式サイトで60日前から予約可能！人気店は即埋まります' : 'Priority Seatのレストランは事前予約で特別な体験に♥' });
  } else if (groupType === 'solo') {
    if (isWDW) tips.push({ icon: '⚡', text: 'Lightning Lane（有料）で人気アトラクションの待ち時間を大幅短縮できるよ！' });
    else       tips.push({ icon: '🎯', text: '1人旅は身軽！一列シートで待ち時間短縮できるアトラクションも多いよ' });
    tips.push({ icon: '📸', text: 'キャストさんと話すのも旅の醍醐味。ゆっくり楽しもう！' });
  } else if (groupType === 'friends') {
    tips.push({ icon: '🎉', text: '人数によっては乗れないアトラクションも。乗車制限を事前チェック！' });
    if (park === 'wdw_epcot') tips.push({ icon: '🍻', text: 'ワールド・ショーケースは各国のお酒も楽しめる！大人の食べ歩き天国' });
    else                      tips.push({ icon: '🍡', text: '食べ歩きスナックをみんなでシェアするのが楽しい！' });
  } else if (groupType === 'family_adults') {
    if (park === 'wdw_epcot') tips.push({ icon: '🌍', text: 'ワールド・ショーケースの各国パビリオンをのんびり巡ろう！' });
    else                      tips.push({ icon: '🌸', text: 'のんびり散策しながら写真撮影も旅の醍醐味' });
    tips.push({ icon: '🎭', text: 'ショーやパレードは座って楽しめて疲れにくくておすすめ' });
  }

  if (shows.length > 0) tips.push({ icon: '⏰', text: `ショー・パレードは${shows[0].show.prepTime}分前に場所取りを！立ち見でも早めが◎` });
  if (purpose === 'gourmet')      tips.push({ icon: '🍴', text: isWDW ? 'テーブルサービスは公式アプリ(My Disney Experience)で60日前から予約！' : 'Priority Seatは開園直後にアプリから予約！人気店はすぐ埋まります' });
  else if (purpose === 'relaxed') tips.push({ icon: '☕', text: 'カフェで一息つく時間も旅の醍醐味。焦らずのんびり！' });
  tips.push({ icon: '📱', text: isWDW ? 'My Disney Experienceアプリで待ち時間・Lightning Lane・レストラン予約を一括管理！' : '公式アプリでショースケジュール・待ち時間をリアルタイムチェック！' });

  return { slots, tips: tips.slice(0, 4) };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const priceLabel = (n) => n === 1 ? '💰' : n === 2 ? '💰💰' : '💎';
const waitLabel  = (w) => w === 'long' ? '待ち多め' : w === 'medium' ? '待ち普通' : '待ち少';
const waitColor  = (w) => w === 'long' ? '#ff8a80' : w === 'medium' ? '#ffd54f' : '#69f0ae';
const findLabel  = (arr, id) => arr.find(x => x.id === id);

// ─── Budget auto-estimation from plan ────────────────────────────────────────

const FOOD_PRICE_PER_PERSON = { 1: 1500, 2: 3000, 3: 5000 };
const PLAN_GROUP_COUNT_MAP  = { small: 2, medium: 4, large: 6 };

function parsePriceString(str) {
  if (!str) return null;
  const m = String(str).replace(/,/g, '').match(/(\d+)/);
  return m ? Number(m[1]) : null;
}

// プランに連動して ticket・food の予定金額を更新する
// actual / goods・photo・transport の planned はユーザー入力を保持
function estimateAndSaveBudget(slots, inputs, isAI = false) {
  const { park, groupSize } = inputs;
  if (!park || !slots) return;

  const gc = PLAN_GROUP_COUNT_MAP[groupSize] || 2;
  const isWDW = park.startsWith('wdw_');

  // チケット（パーク別概算単価 × 人数）
  const ticket = (isWDW ? 12000 : 9900) * gc;

  // 食費（レストランスロットの価格帯から算出）
  const restSlots = slots.filter(s => s.type === 'restaurant');
  const food = restSlots.length > 0
    ? restSlots.reduce((sum, s) => {
        const price = isAI
          ? (parsePriceString(s.priceRange) ?? 2000)
          : (FOOD_PRICE_PER_PERSON[s.item?.priceRange ?? 1] ?? 1500);
        return sum + price * gc;
      }, 0)
    : 2500 * gc;

  // 既存データを読み込み（actual・goods/photo/transport の planned は保持）
  let existing = {};
  try { existing = JSON.parse(localStorage.getItem(`budget_${park}`) || '{}'); } catch {}
  const prev = existing.cats || {};

  const cats = {
    ticket:    { planned: String(ticket),               actual: prev.ticket?.actual    ?? '' },
    food:      { planned: String(food),                 actual: prev.food?.actual      ?? '' },
    goods:     { planned: prev.goods?.planned     ?? '', actual: prev.goods?.actual     ?? '' },
    photo:     { planned: prev.photo?.planned     ?? '', actual: prev.photo?.actual     ?? '' },
    transport: { planned: prev.transport?.planned ?? '', actual: prev.transport?.actual ?? '' },
  };

  localStorage.setItem(`budget_${park}`, JSON.stringify({
    totalBudget: existing.totalBudget || String(ticket + food),
    groupCount:  existing.groupCount  || gc,
    cats,
  }));
}

// ─── Budget Section ───────────────────────────────────────────────────────────

const BUDGET_CATEGORIES = [
  { id: 'ticket',    label: '入園チケット', icon: '🎫', color: '#6366f1' },
  { id: 'food',      label: '食費',         icon: '🍔', color: '#f59e0b' },
  { id: 'goods',     label: 'グッズ',       icon: '🧸', color: '#10b981' },
  { id: 'photo',     label: 'フォト・体験', icon: '📸', color: '#ec4899' },
  { id: 'transport', label: 'ホテル・交通', icon: '🚂', color: '#3b82f6' },
];

const REMAINING_COLOR_BS = '#e2e8f0';
const DEFAULT_GROUP_COUNT = { small: 2, medium: 4, large: 6 };
const BUDGET_KEY = (park) => `budget_${park}`;

const initCats = () => {
  const c = {};
  BUDGET_CATEGORIES.forEach(cat => { c[cat.id] = { planned: '', actual: '' }; });
  return c;
};

const BudgetPieChart = ({ categories, cats, totalBudget }) => {
  const SIZE = 160, R = 62, CX = 80, CY = 80, IR = 34;
  const hasActual = categories.some(c => Number(cats[c.id].actual) > 0);
  const field = hasActual ? 'actual' : 'planned';
  const slices = categories.map(c => ({ ...c, value: Number(cats[c.id][field]) || 0 })).filter(s => s.value > 0);
  const totalUsed = slices.reduce((s, c) => s + c.value, 0);
  const total = totalBudget > 0 ? totalBudget : totalUsed;
  if (total === 0) return null;
  const remaining = totalBudget > totalUsed ? totalBudget - totalUsed : 0;
  const allSlices = [...slices, ...(remaining > 0 ? [{ id: '__rest', label: '残り', color: REMAINING_COLOR_BS, value: remaining }] : [])];
  let angle = -Math.PI / 2;
  const paths = allSlices.map(s => {
    const sweep = (s.value / total) * 2 * Math.PI;
    const x1 = CX + R * Math.cos(angle), y1 = CY + R * Math.sin(angle);
    angle += sweep;
    const x2 = CX + R * Math.cos(angle), y2 = CY + R * Math.sin(angle);
    const xi1 = CX + IR * Math.cos(angle - sweep), yi1 = CY + IR * Math.sin(angle - sweep);
    const xi2 = CX + IR * Math.cos(angle), yi2 = CY + IR * Math.sin(angle);
    const lg = sweep > Math.PI ? 1 : 0;
    return { ...s, d: `M${xi1} ${yi1}L${x1} ${y1}A${R} ${R} 0 ${lg} 1 ${x2} ${y2}L${xi2} ${yi2}A${IR} ${IR} 0 ${lg} 0 ${xi1} ${yi1}Z` };
  });
  return (
    <div className="budget-pie-wrap">
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="budget-pie-svg">
        {paths.map(p => <path key={p.id} d={p.d} fill={p.color} stroke="#fff" strokeWidth="2" />)}
        <text x={CX} y={CY - 6} textAnchor="middle" className="budget-pie-center-label">{hasActual ? '実績' : '予定'}</text>
        <text x={CX} y={CY + 13} textAnchor="middle" className="budget-pie-center-value">{Math.round((totalUsed / total) * 100)}%</text>
      </svg>
      <div className="budget-pie-legend">
        {allSlices.map(s => (
          <div key={s.id} className="budget-pie-legend-item">
            <span className="budget-pie-legend-dot" style={{ background: s.color }} />
            <span className="budget-pie-legend-name">{s.label}</span>
            <span className="budget-pie-legend-val">¥{s.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const BudgetSection = ({ inputs }) => {
  const { data: session } = useSession();
  const [open, setOpen]               = useState(false);
  const [totalBudget, setTotalBudget] = useState('');
  const [groupCount, setGroupCount]   = useState(() => DEFAULT_GROUP_COUNT[inputs.groupSize] || 2);
  const [cats, setCats]               = useState(initCats);
  const [adviceLoading, setAdviceLoading] = useState(false);
  const [advice, setAdvice]           = useState(null);
  const [dbSaved, setDbSaved]         = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(BUDGET_KEY(inputs.park));
    if (!stored) return;
    try {
      const d = JSON.parse(stored);
      if (d.totalBudget !== undefined) setTotalBudget(String(d.totalBudget));
      if (d.groupCount)  setGroupCount(d.groupCount);
      if (d.cats) {
        const migrated = {};
        Object.entries(d.cats).forEach(([id, v]) => {
          migrated[id] = { planned: v.planned ?? v.limit ?? '', actual: v.actual ?? '' };
        });
        setCats(prev => ({ ...prev, ...migrated }));
      }
    } catch {}
  }, [inputs.park]);

  const persist = useCallback((patch) => {
    localStorage.setItem(BUDGET_KEY(inputs.park), JSON.stringify({
      totalBudget, groupCount, cats, ...patch,
    }));
    setDbSaved(false);
  }, [inputs.park, totalBudget, groupCount, cats]);

  const updateCat = (id, field, val) => {
    const next = { ...cats, [id]: { ...cats[id], [field]: val } };
    setCats(next);
    localStorage.setItem(BUDGET_KEY(inputs.park), JSON.stringify({ totalBudget, groupCount, cats: next }));
    setDbSaved(false);
  };

  const budget       = Number(totalBudget) || 0;
  const totalPlanned = BUDGET_CATEGORIES.reduce((s, c) => s + (Number(cats[c.id].planned) || 0), 0);
  const totalActual  = BUDGET_CATEGORIES.reduce((s, c) => s + (Number(cats[c.id].actual)  || 0), 0);
  const remaining    = budget > 0 ? budget - totalActual : totalPlanned - totalActual;
  const pct          = budget > 0 ? Math.min(100, (totalActual / budget) * 100)
                     : totalPlanned > 0 ? Math.min(100, (totalActual / totalPlanned) * 100) : 0;
  const overBudget   = BUDGET_CATEGORIES.filter(c => {
    const p = Number(cats[c.id].planned), a = Number(cats[c.id].actual);
    return p > 0 && a > p;
  });

  const handleAdvice = async () => {
    setAdviceLoading(true); setAdvice(null);
    try {
      const res = await fetch('/api/budget', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'summary', park: inputs.park,
          foodBudget:    Number(cats.food.planned) || 0,
          foodRemaining: (Number(cats.food.planned) || 0) - (Number(cats.food.actual) || 0),
          totalBudget:   budget, totalSpent: totalActual, categories: cats,
        }),
      });
      const d = await res.json();
      setAdvice(d.advice || null);
    } catch {}
    finally { setAdviceLoading(false); }
  };

  const handleSave = async () => {
    if (!session?.user) return;
    try {
      await fetch('/api/budget', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: session.user.id, park: inputs.park, groupCount, totalBudget: budget, categories: cats }),
      });
      setDbSaved(true);
    } catch {}
  };

  return (
    <div className="budget-section">
      <button className="budget-toggle" onClick={() => setOpen(o => !o)}>
        <span>💰 予算管理</span>
        <span className={`budget-toggle-arrow${open ? ' open' : ''}`}>▼</span>
      </button>

      {open && (
        <div className="budget-body">
          {/* 総予算・人数 */}
          <div className="budget-totals-row">
            <div className="budget-field">
              <label className="budget-label">総予算（円）</label>
              <input className="budget-input" type="number" value={totalBudget}
                onChange={e => { setTotalBudget(e.target.value); persist({ totalBudget: e.target.value }); }}
                placeholder="30000" />
            </div>
            <div className="budget-field">
              <label className="budget-label">人数</label>
              <input className="budget-input budget-input-sm" type="number" value={groupCount} min={1}
                onChange={e => { const v = Math.max(1, Number(e.target.value) || 1); setGroupCount(v); persist({ groupCount: v }); }} />
            </div>
          </div>

          {/* 合計サマリー */}
          {(budget > 0 || totalPlanned > 0) && (
            <div className="budget-summary">
              <div className="budget-summary-labels">
                <span>予定 ¥{totalPlanned.toLocaleString()}</span>
                <span>実績 ¥{totalActual.toLocaleString()}</span>
                <span style={{ color: remaining < 0 ? '#ef4444' : '#10b981', fontWeight: 700 }}>
                  {remaining >= 0 ? `残 ¥${remaining.toLocaleString()}` : `超過 ¥${Math.abs(remaining).toLocaleString()}`}
                </span>
                {groupCount > 1 && budget > 0 && <span>1人 ¥{Math.ceil(budget / groupCount).toLocaleString()}</span>}
              </div>
              <div className="budget-bar">
                <div className="budget-bar-fill" style={{ width: `${pct}%`, background: remaining < 0 ? '#ef4444' : 'var(--primary)' }} />
              </div>
            </div>
          )}

          {/* 円グラフ */}
          {(totalPlanned > 0 || totalActual > 0) && (
            <BudgetPieChart categories={BUDGET_CATEGORIES} cats={cats} totalBudget={budget} />
          )}

          {/* 超過アラート */}
          {overBudget.length > 0 && (
            <div className="budget-warnings">
              {overBudget.map(c => {
                const diff = Number(cats[c.id].actual) - Number(cats[c.id].planned);
                return (
                  <div key={c.id} className="budget-warning">
                    ⚠️ {c.label}が予定を超えています
                    （実績 ¥{Number(cats[c.id].actual).toLocaleString()} / 予定 ¥{Number(cats[c.id].planned).toLocaleString()} · +¥{diff.toLocaleString()}）
                  </div>
                );
              })}
            </div>
          )}

          {/* カテゴリ別 */}
          <div className="budget-categories">
            {BUDGET_CATEGORIES.map(c => {
              const planned = Number(cats[c.id].planned) || 0;
              const actual  = Number(cats[c.id].actual)  || 0;
              const diff    = planned - actual;
              const over    = planned > 0 && actual > planned;
              const catPct  = planned > 0 && actual > 0 ? Math.min(100, (actual / planned) * 100) : 0;
              return (
                <div key={c.id} className="budget-cat-row">
                  <div className="budget-cat-header">
                    <span className="budget-cat-name">
                      <span className="budget-cat-dot" style={{ background: c.color }} />
                      {c.icon} {c.label}
                    </span>
                    {catPct > 0 && (
                      <div className="budget-cat-bar">
                        <div className="budget-cat-bar-fill" style={{ width: `${catPct}%`, background: over ? '#ef4444' : c.color }} />
                      </div>
                    )}
                  </div>
                  <div className="budget-cat-inputs">
                    <div className="budget-cat-field">
                      <label className="budget-cat-label">予定金額</label>
                      <input className="budget-cat-input" type="number"
                        value={cats[c.id].planned}
                        onChange={e => updateCat(c.id, 'planned', e.target.value)}
                        placeholder="5000" />
                    </div>
                    <div className="budget-cat-field">
                      <label className="budget-cat-label">実績金額</label>
                      <input className="budget-cat-input" type="number"
                        value={cats[c.id].actual}
                        onChange={e => updateCat(c.id, 'actual', e.target.value)}
                        placeholder="4500" />
                    </div>
                    <div className="budget-cat-field budget-cat-diff-field">
                      <label className="budget-cat-label">差分</label>
                      <div className={`budget-cat-diff${over ? ' over' : diff > 0 && actual > 0 ? ' under' : ''}`}>
                        {planned > 0 || actual > 0
                          ? (diff === 0 ? '±¥0' : diff > 0 ? `▼¥${diff.toLocaleString()}` : `▲¥${Math.abs(diff).toLocaleString()}`)
                          : '—'}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="budget-actions">
            <button className="budget-ai-btn" onClick={handleAdvice} disabled={adviceLoading}>
              {adviceLoading ? '生成中...' : '✨ 支出サマリーを生成'}
            </button>
            {session?.user && (
              <button className="budget-save-btn" onClick={handleSave} disabled={dbSaved}>
                {dbSaved ? '✅ 保存済' : '💾 保存'}
              </button>
            )}
          </div>

          {advice && (
            <div className="budget-advice">
              <p className="budget-advice-text">{advice}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const StepProgress = ({ current, total }) => (
  <div className="plan-steps">
    {Array.from({ length: total }, (_, i) => (
      <React.Fragment key={i}>
        <div className={`plan-step-dot ${i < current ? 'done' : i === current ? 'active' : ''}`}>
          {i < current ? '✓' : i + 1}
        </div>
        {i < total - 1 && <div className={`plan-step-line ${i < current ? 'done' : ''}`} />}
      </React.Fragment>
    ))}
  </div>
);

const OptionCard = ({ item, selected, onClick, wide }) => (
  <div
    className={`plan-option-card ${selected ? 'selected' : ''} ${wide ? 'wide' : ''}`}
    onClick={() => onClick(item.id)}
    role="button" tabIndex={0}
    onKeyDown={(e) => e.key === 'Enter' && onClick(item.id)}
  >
    <span className="plan-option-icon">{item.icon}</span>
    <div className="plan-option-text">
      <span className="plan-option-label">{item.label}</span>
      {item.desc && <span className="plan-option-desc">{item.desc}</span>}
    </div>
  </div>
);

const StepScreen = ({ title, subtitle, items, selected, onSelect, cols }) => (
  <>
    <h2 className="title plan-step-title">{title}</h2>
    {subtitle && <p className="subtitle" style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>{subtitle}</p>}
    <div className={`plan-option-grid ${cols === 2 ? 'cols-2' : ''}`}>
      {items.map(item => (
        <OptionCard key={item.id} item={item} selected={selected === item.id} onClick={onSelect} />
      ))}
    </div>
  </>
);

// ─── AI Plan Result ───────────────────────────────────────────────────────────

const AIPlanResult = ({ plan: initialPlan, inputs, onReset, onHome }) => {
  const [currentPlan, setCurrentPlan] = useState(initialPlan);
  const [modPrompt, setModPrompt]     = useState('');
  const [modifying, setModifying]     = useState(false);
  const [saved, setSaved]             = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    if (!session?.user) return;
    savePlanHistory(session.user.id, inputs, currentPlan.schedule)
      .then(() => setSaved(true))
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleModify = async () => {
    if (!modPrompt.trim() || modifying) return;
    setModifying(true);
    try {
      const res = await fetch('/api/modify-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: currentPlan, request: modPrompt, context: { park: inputs.park } }),
      });
      const data = await res.json();
      if (data.plan) { setCurrentPlan(data.plan); setModPrompt(''); }
    } catch {}
    finally { setModifying(false); }
  };

  const renderSlot = (slot, i) => {
    if (slot.type === 'section') {
      return (
        <div key={i} className="plan-section-header">
          <span className="plan-section-label">{slot.label}</span>
          {slot.sublabel && <span className="plan-section-sub">{slot.sublabel}</span>}
        </div>
      );
    }
    const icon = slot.type === 'restaurant' ? '🍽️' : slot.type === 'show' ? '🎭' : '🎢';
    const cls  = `plan-item${slot.type === 'restaurant' ? ' plan-item-rest' : slot.type === 'show' ? ' plan-item-show' : ''}`;
    return (
      <div key={i} className={cls}>
        <div className="plan-item-main-row">
          <div className="plan-item-time">{slot.time}</div>
          <div className="plan-item-body">
            <div className="plan-item-name">{icon} {slot.name}</div>
            <div className="plan-item-meta">
              {slot.location  && <span className="plan-meta-tag">📍 {slot.location}</span>}
              {slot.wait      && <span className="plan-meta-tag">⏱️ {slot.wait}</span>}
              {slot.duration  && <span className="plan-meta-tag">🕐 {slot.duration}</span>}
              {slot.priceRange && <span className="plan-meta-tag">💰 {slot.priceRange}</span>}
            </div>
            {slot.tip && <div className="plan-item-tip">💡 {slot.tip}</div>}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="app-container" style={{ paddingTop: 'clamp(12px, 3vh, 40px)', paddingBottom: '30px' }}>
      <div className="glass-card plan-card">
        <div className="plan-result-header">
          <div>
            <h2 className="title" style={{ fontSize: '2rem', marginBottom: 0 }}>📅 AIプラン</h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--primary)', opacity: 0.9 }}>✨ インターネット情報でAI生成</span>
            {saved && <span style={{ fontSize: '0.75rem', color: '#4ade80', opacity: 0.8, marginLeft: '8px' }}>💾 保存済み</span>}
          </div>
        </div>

        {currentPlan.info && (
          <div className="plan-ai-info">
            <span className="plan-ai-info-icon">🌐</span>
            <span>{currentPlan.info}</span>
          </div>
        )}

        <div className="plan-badges">
          <span className="plan-badge">{findLabel(GROUP_TYPES, inputs.groupType)?.icon} {findLabel(GROUP_TYPES, inputs.groupType)?.label}</span>
          <span className="plan-badge">{findLabel(ALL_PARKS, inputs.park)?.icon} {findLabel(ALL_PARKS, inputs.park)?.label}</span>
          <span className="plan-badge">{findLabel(PURPOSES, inputs.purpose)?.icon} {findLabel(PURPOSES, inputs.purpose)?.label}</span>
          <span className="plan-badge">{findLabel(DURATIONS, inputs.duration)?.label}</span>
        </div>

        <div className="plan-timeline">
          {(currentPlan.schedule || []).map((slot, i) => renderSlot(slot, i))}
        </div>

        {(currentPlan.tips || []).length > 0 && (
          <div className="plan-tips-container">
            <h3 className="plan-tips-title">💡 AIからのアドバイス</h3>
            <div className="plan-tips">
              {currentPlan.tips.map((tip, i) => (
                <div key={i} className="plan-tip-item">
                  <span className="plan-tip-icon">{tip.icon}</span>
                  <span className="plan-tip-text">{tip.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="plan-ai-modify">
          <h3 className="plan-ai-modify-title">🤖 AIにプランを修正してもらう</h3>
          <p className="plan-ai-modify-hint">例：「もっとショーを増やして」「食事の時間を午後にして」「子供向けに変更して」</p>
          <div className="plan-ai-modify-row">
            <input
              className="plan-ai-modify-input"
              type="text"
              value={modPrompt}
              onChange={e => setModPrompt(e.target.value)}
              placeholder="修正内容を日本語で入力..."
              disabled={modifying}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleModify()}
            />
            <button
              className="plan-ai-modify-btn"
              onClick={handleModify}
              disabled={!modPrompt.trim() || modifying}
            >
              {modifying ? '...' : '送信'}
            </button>
          </div>
          {modifying && <p className="plan-ai-modifying">🔄 AIがプランを修正中...</p>}
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '28px', flexWrap: 'wrap' }}>
          <button className="start-btn" onClick={onReset} style={{ flex: 1, fontSize: '1rem', padding: '15px', minWidth: '140px' }}>
            🔄 もう一度作る
          </button>
          <button onClick={onHome} className="option-btn" style={{ flex: 1, padding: '15px', fontSize: '1rem', minWidth: '140px' }}>
            🏠 ホームへ
          </button>
        </div>
      </div>
      <BudgetSection inputs={inputs} />
    </div>
  );
};

// ─── SNS Share ────────────────────────────────────────────────────────────────

const PARK_NAMES = {
  land:      '東京ディズニーランド',
  sea:       '東京ディズニーシー',
  wdw_mk:    'マジック・キングダム',
  wdw_epcot: 'エプコット',
  wdw_hs:    'ハリウッド・スタジオ',
  wdw_ak:    'アニマル・キングダム',
};

const generateShareText = (editSlots, inputs) => {
  const parkName = PARK_NAMES[inputs.park] || inputs.park;
  const isWDW = inputs.park?.startsWith('wdw_');
  const lines = [`📅 ${parkName} 来園プラン`, ''];
  editSlots.forEach(slot => {
    if      (slot.type === 'section')    lines.push(slot.label);
    else if (slot.type === 'attraction') lines.push(`  ${slot.time} 🎢 ${slot.item.name}`);
    else if (slot.type === 'restaurant') lines.push(`  ${slot.time} 🍽️ ${slot.item.name}`);
    else if (slot.type === 'show')       lines.push(`  ${slot.time} ${slot.item.icon} ${slot.item.name}`);
  });
  lines.push('', isWDW ? '#WaltDisneyWorld #フロリダディズニー #ディズニー' : '#東京ディズニーランド #東京ディズニーシー #ディズニー');
  return lines.join('\n');
};

// ─── Result Screen ────────────────────────────────────────────────────────────

const getSectionAddType = (label) =>
  (label.includes('🍽️') || label.includes('🍴')) ? 'restaurant' : 'attraction';

const PlanResultScreen = ({ plan, inputs, onReset, onHome }) => {
  const [editMode, setEditMode]             = useState(false);
  const [editSlots, setEditSlots]           = useState(() => plan.slots.map((s, i) => ({ ...s, uid: i })));
  const [picker, setPicker]                 = useState({ open: false, type: 'attraction', sectionUid: null, mode: 'add', swapUid: null });
  const [pickerSearch, setPickerSearch]     = useState('');
  const [shareOpen, setShareOpen]           = useState(false);
  const [copied, setCopied]                 = useState(false);
  const [editingTimeUid, setEditingTimeUid] = useState(null);
  const [saved, setSaved]                   = useState(false);
  const { data: session } = useSession();
  const { tips } = plan;

  // ログイン済みならプラン生成直後に自動保存
  useEffect(() => {
    if (!session?.user) return;
    savePlanHistory(session.user.id, inputs, plan.slots)
      .then(() => setSaved(true))
      .catch(() => {}); // サイレントに失敗
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const usedItemIds = new Set(editSlots.filter(s => s.item).map(s => s.item.id));

  const deleteSlot = (uid) => setEditSlots(prev => prev.filter(s => s.uid !== uid));

  const moveSlot = (uid, dir) => {
    setEditSlots(prev => {
      const idx = prev.findIndex(s => s.uid === uid);
      if (idx === -1) return prev;
      const next = [...prev];
      if (dir === 'up') {
        if (idx === 0 || next[idx - 1].type === 'section') return prev;
        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      } else {
        if (idx >= next.length - 1 || next[idx + 1].type === 'section') return prev;
        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      }
      return next;
    });
  };

  const updateSlotTime = (uid, newTime) =>
    setEditSlots(prev => prev.map(s => s.uid === uid ? { ...s, time: newTime } : s));

  const openPicker = (sectionUid, type) => {
    setPickerSearch('');
    setPicker({ open: true, type, sectionUid, mode: 'add', swapUid: null });
  };

  const openSwapPicker = (uid, type) => {
    setPickerSearch('');
    const pickerType = type === 'show' ? 'attraction' : type;
    setPicker({ open: true, type: pickerType, sectionUid: null, mode: 'swap', swapUid: uid });
  };

  const addItem = (facilityItem) => {
    if (picker.mode === 'swap') {
      setEditSlots(prev => prev.map(s =>
        s.uid === picker.swapUid ? { ...s, type: facilityItem.type, item: facilityItem } : s
      ));
    } else {
      const newSlot = { uid: Date.now() + Math.random(), type: facilityItem.type, item: facilityItem, time: '+' };
      setEditSlots(prev => {
        const sIdx = prev.findIndex(s => s.uid === picker.sectionUid);
        let ins = prev.length;
        for (let i = sIdx + 1; i < prev.length; i++) { if (prev[i].type === 'section') { ins = i; break; } }
        const next = [...prev]; next.splice(ins, 0, newSlot); return next;
      });
    }
    setPicker(p => ({ ...p, open: false }));
  };

  const handleShare = async () => {
    const text = generateShareText(editSlots, inputs);
    if (navigator.share) {
      try { await navigator.share({ title: 'ディズニー来園プラン', text }); return; } catch {}
    }
    setShareOpen(true);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generateShareText(editSlots, inputs));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const shareToTwitter = () => {
    const text = generateShareText(editSlots, inputs);
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareToLine = () => {
    const text = generateShareText(editSlots, inputs);
    window.open(`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(text)}`, '_blank');
  };

  const pickerItems = facilities
    .filter(f => f.type === picker.type && f.park === inputs.park)
    .filter(f => {
      if (picker.mode === 'swap') {
        const swapSlot = editSlots.find(s => s.uid === picker.swapUid);
        return !usedItemIds.has(f.id) || f.id === swapSlot?.item?.id;
      }
      return !usedItemIds.has(f.id);
    })
    .filter(f => !pickerSearch || f.name.includes(pickerSearch) || f.area.includes(pickerSearch));

  const renderTimeline = () => {
    const elements = [];
    let currentSectionUid = null;
    let currentSectionType = 'attraction';

    const renderTimeCell = (slot) => {
      if (!editMode) return <div className="plan-item-time">{slot.time}</div>;
      if (editingTimeUid === slot.uid) {
        return (
          <select
            className="plan-time-inline-select"
            value={slot.time === '+' ? TIME_OPTIONS[0] : slot.time}
            autoFocus
            onChange={e => { updateSlotTime(slot.uid, e.target.value); setEditingTimeUid(null); }}
            onBlur={() => setEditingTimeUid(null)}
          >
            {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        );
      }
      return (
        <button className="plan-edit-time-badge" onClick={() => setEditingTimeUid(slot.uid)}>
          {slot.time}<span className="plan-edit-time-pencil">✎</span>
        </button>
      );
    };

    const renderEditToolbar = (slot, canMoveUp, canMoveDown, showSwap = true) => (
      <div className="plan-edit-toolbar">
        {showSwap && (
          <button className="plan-edit-btn plan-edit-btn-swap" onClick={() => openSwapPicker(slot.uid, slot.type)}>
            🔄 変更
          </button>
        )}
        <div className="plan-edit-btn-row">
          <button className="plan-edit-btn plan-edit-btn-move" onClick={() => moveSlot(slot.uid, 'up')} disabled={!canMoveUp}>↑</button>
          <button className="plan-edit-btn plan-edit-btn-move" onClick={() => moveSlot(slot.uid, 'down')} disabled={!canMoveDown}>↓</button>
          <button className="plan-edit-btn plan-edit-btn-del" onClick={() => deleteSlot(slot.uid)}>🗑 削除</button>
        </div>
      </div>
    );

    editSlots.forEach((slot, i) => {
      if (slot.type === 'section') {
        if (editMode && currentSectionUid !== null) {
          elements.push(
            <button key={`add-${currentSectionUid}`} className="plan-add-btn"
              onClick={() => openPicker(currentSectionUid, currentSectionType)}>
              ＋ {currentSectionType === 'attraction' ? 'アトラクション' : 'レストラン'}を追加
            </button>
          );
        }
        currentSectionUid  = slot.uid;
        currentSectionType = getSectionAddType(slot.label);
        elements.push(
          <div key={`sec-${slot.uid}`} className="plan-section-header">
            <span className="plan-section-label">{slot.label}</span>
            {slot.sublabel && <span className="plan-section-sub">{slot.sublabel}</span>}
          </div>
        );
        return;
      }

      const canMoveUp   = i > 0 && editSlots[i - 1].type !== 'section';
      const canMoveDown = i < editSlots.length - 1 && editSlots[i + 1].type !== 'section';

      if (slot.type === 'show') {
        elements.push(
          <div key={`slot-${slot.uid}`} className={`plan-item plan-item-show${editMode ? ' plan-item-editable' : ''}`}>
            <div className="plan-item-main-row">
              {renderTimeCell(slot)}
              <div className="plan-item-body">
                <div className="plan-item-name">{slot.item.icon} {slot.item.name}</div>
                <div className="plan-item-meta">
                  <span className="plan-meta-tag">📍 {slot.item.venue}</span>
                  <span className="plan-meta-tag">⏱️ 約{slot.item.duration}分</span>
                </div>
                <div className="plan-item-tip show-prep-tip">⚠️ {slot.prepStartTime} から場所取りスタート</div>
              </div>
            </div>
            {editMode && renderEditToolbar(slot, canMoveUp, canMoveDown, false)}
          </div>
        );
      } else if (slot.type === 'attraction') {
        elements.push(
          <div key={`slot-${slot.uid}`} className={`plan-item${editMode ? ' plan-item-editable' : ''}`}>
            <div className="plan-item-main-row">
              {renderTimeCell(slot)}
              <div className="plan-item-body">
                <div className="plan-item-name">🎢 {slot.item.name}</div>
                <div className="plan-item-meta">
                  <span className="plan-meta-tag">📍 {slot.item.area}</span>
                  <span className="plan-meta-tag plan-wait-tag" style={{ color: waitColor(slot.item.waitTime) }}>
                    ⏱️ {waitLabel(slot.item.waitTime)}
                  </span>
                </div>
                {slot.tip && <div className="plan-item-tip">💡 {slot.tip}</div>}
              </div>
            </div>
            {editMode && renderEditToolbar(slot, canMoveUp, canMoveDown, true)}
          </div>
        );
      } else if (slot.type === 'restaurant') {
        elements.push(
          <div key={`slot-${slot.uid}`} className={`plan-item plan-item-rest${editMode ? ' plan-item-editable' : ''}`}>
            <div className="plan-item-main-row">
              {renderTimeCell(slot)}
              <div className="plan-item-body">
                <div className="plan-item-name">🍽️ {slot.item.name}</div>
                <div className="plan-item-meta">
                  <span className="plan-meta-tag">📍 {slot.item.area}</span>
                  <span className="plan-meta-tag">{priceLabel(slot.item.priceRange)}</span>
                  {slot.item.prioritySeating && <span className="plan-meta-tag plan-ps-tag">📅 Priority Seat対象</span>}
                </div>
              </div>
            </div>
            {editMode && renderEditToolbar(slot, canMoveUp, canMoveDown, true)}
          </div>
        );
      }
    });

    if (editMode && currentSectionUid !== null) {
      elements.push(
        <button key={`add-last-${currentSectionUid}`} className="plan-add-btn"
          onClick={() => openPicker(currentSectionUid, currentSectionType)}>
          ＋ {currentSectionType === 'attraction' ? 'アトラクション' : 'レストラン'}を追加
        </button>
      );
    }
    return elements;
  };

  return (
    <div className="app-container" style={{ paddingTop: 'clamp(12px, 3vh, 40px)', paddingBottom: '30px' }}>
      <div className="glass-card plan-card">

        {/* Title + buttons */}
        <div className="plan-result-header">
          <div>
            <h2 className="title" style={{ fontSize: '2rem', marginBottom: 0 }}>📅 あなたのプラン</h2>
            {saved && <span style={{ fontSize: '0.75rem', color: '#4ade80', opacity: 0.8 }}>💾 履歴に保存済み</span>}
          </div>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <button className="plan-share-btn" onClick={handleShare}>🔗 共有</button>
            <button className={`plan-edit-toggle${editMode ? ' active' : ''}`} onClick={() => setEditMode(e => !e)}>
              {editMode ? '✅ 完了' : '✏️ カスタマイズ'}
            </button>
          </div>
        </div>

        {/* Summary badges */}
        <div className="plan-badges">
          <span className="plan-badge">{findLabel(GROUP_TYPES, inputs.groupType)?.icon} {findLabel(GROUP_TYPES, inputs.groupType)?.label}</span>
          <span className="plan-badge">{findLabel(GROUP_SIZES, inputs.groupSize)?.label}</span>
          <span className="plan-badge">{findLabel(ALL_PARKS, inputs.park)?.icon} {findLabel(ALL_PARKS, inputs.park)?.label}</span>
          <span className="plan-badge">{findLabel(PURPOSES, inputs.purpose)?.icon} {findLabel(PURPOSES, inputs.purpose)?.label}</span>
          <span className="plan-badge">{findLabel(PACES, inputs.pace)?.icon}</span>
          <span className="plan-badge">{findLabel(DURATIONS, inputs.duration)?.label}</span>
        </div>

        {editMode && (
          <div className="plan-edit-hint">
            🕐 時間タップで変更 · 🔄 変更でアイテム交換 · ↑↓ で並び替え · 🗑 で削除
          </div>
        )}

        <div className="plan-timeline">{renderTimeline()}</div>

        <div className="plan-tips-container">
          <h3 className="plan-tips-title">💡 あなたへのアドバイス</h3>
          <div className="plan-tips">
            {tips.map((tip, i) => (
              <div key={i} className="plan-tip-item">
                <span className="plan-tip-icon">{tip.icon}</span>
                <span className="plan-tip-text">{tip.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '28px', flexWrap: 'wrap' }}>
          <button className="start-btn" onClick={onReset} style={{ flex: 1, fontSize: '1rem', padding: '15px', minWidth: '140px' }}>
            🔄 もう一度作る
          </button>
          <button onClick={onHome} className="option-btn" style={{ flex: 1, padding: '15px', fontSize: '1rem', minWidth: '140px' }}>
            🏠 ホームへ
          </button>
        </div>
      </div>
      <BudgetSection inputs={inputs} />

      {/* Attraction / Restaurant Picker */}
      {picker.open && (
        <div className="plan-picker-overlay" onClick={() => setPicker(p => ({ ...p, open: false }))}>
          <div className="plan-picker-modal" onClick={e => e.stopPropagation()}>
            <div className="plan-picker-handle" />
            <div className="plan-picker-header">
              <h3 className="plan-picker-title">
                {picker.mode === 'swap'
                  ? (picker.type === 'attraction' ? '🔄 アトラクションを変更' : '🔄 レストランを変更')
                  : (picker.type === 'attraction' ? '🎢 アトラクションを追加' : '🍽️ レストランを追加')}
              </h3>
              <button className="plan-picker-close" onClick={() => setPicker(p => ({ ...p, open: false }))}>✕</button>
            </div>
            <input
              className="plan-picker-search" type="text" placeholder="名前・エリアで検索..."
              value={pickerSearch} onChange={e => setPickerSearch(e.target.value)} autoFocus
            />
            <div className="plan-picker-list">
              {pickerItems.length === 0
                ? <p className="plan-picker-empty">追加できるアイテムがありません</p>
                : pickerItems.map(item => (
                  <div key={item.id} className="plan-picker-item" onClick={() => addItem(item)}>
                    <div className="plan-picker-item-name">{item.name}</div>
                    <div className="plan-picker-item-meta">
                      <span>📍 {item.area}</span>
                      <span style={{ color: waitColor(item.waitTime) }}>⏱️ {waitLabel(item.waitTime)}</span>
                      {item.priceRange !== undefined && <span>{priceLabel(item.priceRange)}</span>}
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      )}

      {/* Share modal */}
      {shareOpen && (
        <div className="plan-picker-overlay" onClick={() => setShareOpen(false)}>
          <div className="plan-picker-modal" onClick={e => e.stopPropagation()} style={{ maxHeight: '55vh' }}>
            <div className="plan-picker-handle" />
            <div className="plan-picker-header">
              <h3 className="plan-picker-title">🔗 プランを共有</h3>
              <button className="plan-picker-close" onClick={() => setShareOpen(false)}>✕</button>
            </div>
            <div className="plan-share-options">
              <button className="plan-share-option" onClick={shareToTwitter}>
                <span className="plan-share-opt-icon">𝕏</span>
                <span>X (Twitter) でシェア</span>
              </button>
              <button className="plan-share-option plan-share-line" onClick={shareToLine}>
                <span className="plan-share-opt-icon">💬</span>
                <span>LINE でシェア</span>
              </button>
              <button className="plan-share-option" onClick={copyToClipboard}>
                <span className="plan-share-opt-icon">{copied ? '✅' : '📋'}</span>
                <span>{copied ? 'コピーしました！' : 'テキストをコピー'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Helper: derive PlanPage inputs from TodoPage wizard config ───────────────

const TODO_GROUP_SIZE_MAP = { solo1: 'small', small: 'small', medium: 'medium', large: 'large' };

function derivePlanInputs(prepConfig) {
  const park = prepConfig.parks?.[0] || null;
  if (!park) return null;
  return {
    groupType:     prepConfig.groupType  || null,
    groupSize:     TODO_GROUP_SIZE_MAP[prepConfig.groupSize] || 'small',
    destination:   park.startsWith('wdw_') ? 'florida' : 'tokyo',
    park,
    region:        prepConfig.region    || null,
    tripType:      prepConfig.tripType  || 'day',
    visitDate:     prepConfig.visitDate || '',
    purpose:       prepConfig.purpose   || 'balanced',
    pace:          prepConfig.pace      || 'normal',
    duration:      'full',
    selectedShows: [],
  };
}

const PLAN_CACHE_KEY = 'jiminy_plan_cache';

function getPlanCacheKey(planInputs) {
  return `${planInputs.park}_${planInputs.groupType}_${planInputs.purpose}_${planInputs.pace}`;
}

// ─── Main Component ───────────────────────────────────────────────────────────

function PlanPage({ prepConfig }) {
  const navigate = useNavigate();
  const [step, setStep]           = useState(1);
  const [inputs, setInputs]       = useState({
    groupType: null, groupSize: null, destination: null, park: null,
    region: null, tripType: null, visitDate: '',
    purpose: null, pace: null, duration: null,
    selectedShows: [],
  });
  const [plan, setPlan]           = useState(null);
  const [planType, setPlanType]   = useState(null); // 'ai' | 'local'
  const [generating, setGenerating] = useState(false);

  const update = (key, val) => setInputs(prev => ({ ...prev, [key]: val }));

  const toggleShow = (show) => {
    const exists = inputs.selectedShows.find(s => s.id === show.id);
    update('selectedShows', exists
      ? inputs.selectedShows.filter(s => s.id !== show.id)
      : [...inputs.selectedShows, { id: show.id, show, time: show.defaultTime }]
    );
  };

  const updateShowTime = (id, time) =>
    update('selectedShows', inputs.selectedShows.map(s => s.id === id ? { ...s, time } : s));

  // ── Auto-generate from prepConfig (事前準備ウィザード連動) ──────────────────
  const runGeneration = useCallback(async (planInputs) => {
    setGenerating(true);
    setPlan(null);
    try {
      const res = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(planInputs),
      });
      const data = await res.json();
      if (data.plan) {
        setPlan(data.plan);
        setPlanType('ai');
        localStorage.setItem(PLAN_CACHE_KEY, JSON.stringify({
          key: getPlanCacheKey(planInputs), plan: data.plan, planType: 'ai',
        }));
        // BudgetSection マウント前に予算を自動入力
        estimateAndSaveBudget(data.plan.schedule, planInputs, true);
      } else throw new Error(data.error || 'AI生成失敗');
    } catch {
      const localPlan = generatePlan(planInputs);
      setPlan(localPlan);
      setPlanType('local');
      localStorage.setItem(PLAN_CACHE_KEY, JSON.stringify({
        key: getPlanCacheKey(planInputs), plan: localPlan, planType: 'local',
      }));
      // BudgetSection マウント前に予算を自動入力
      estimateAndSaveBudget(localPlan.slots, planInputs, false);
    } finally {
      localStorage.setItem('jiminy_plan_inputs', JSON.stringify(planInputs));
      setGenerating(false);
      setStep(8);
    }
  }, []);

  useEffect(() => {
    if (!prepConfig) return;
    const derived = derivePlanInputs(prepConfig);
    if (!derived) return;

    setInputs(derived);

    // キャッシュヒット → 即表示（予算も再連動）
    try {
      const cached = JSON.parse(localStorage.getItem(PLAN_CACHE_KEY) || 'null');
      if (cached?.key === getPlanCacheKey(derived) && cached.plan) {
        setPlan(cached.plan);
        setPlanType(cached.planType || 'local');
        const isAI = cached.planType === 'ai';
        const cachedSlots = isAI ? cached.plan.schedule : cached.plan.slots;
        estimateAndSaveBudget(cachedSlots, derived, isAI);
        setStep(8);
        return;
      }
    } catch {}

    runGeneration(derived);
  // prepConfig の実質的な変更（パーク・目的・ペース）のみ再実行
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prepConfig?.parks?.[0], prepConfig?.groupType, prepConfig?.purpose, prepConfig?.pace]);

  const canNext = () => {
    if (step === 1) return !!inputs.groupType;
    if (step === 2) return !!inputs.groupSize && !!inputs.destination && !!inputs.park;
    if (step === 3) return !!inputs.region && !!inputs.tripType;
    if (step === 4) return !!inputs.purpose;
    if (step === 5) return !!inputs.pace;
    if (step === 6) return !!inputs.duration;
    if (step === 7) return true;
    return false;
  };

  const handleNext = async () => {
    if (step < 7) { setStep(s => s + 1); return; }
    await runGeneration(inputs);
  };

  const handleBack = () => {
    if (step > 1) setStep(s => s - 1);
    else navigate('/');
  };

  const handleReset = () => {
    if (prepConfig) {
      // 事前準備タブから呼ばれた場合はキャッシュを消して再生成
      localStorage.removeItem(PLAN_CACHE_KEY);
      const derived = derivePlanInputs(prepConfig);
      if (derived) { setInputs(derived); runGeneration(derived); return; }
    }
    setStep(1);
    setInputs({ groupType: null, groupSize: null, destination: null, park: null, region: null, tripType: null, visitDate: '', purpose: null, pace: null, duration: null, selectedShows: [] });
    setPlan(null);
    setPlanType(null);
  };

  if (generating) {
    return (
      <div className="app-container" style={{ paddingTop: 'clamp(12px, 3vh, 40px)' }}>
        <div className="glass-card plan-card">
          <div className="plan-generating">
            <div className="plan-generating-icon">✨</div>
            <h2 className="plan-generating-title">プランを生成中…</h2>
            <p className="plan-generating-sub">最新情報を検索しています</p>
            <div className="plan-generating-dots"><span /><span /><span /></div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 8 && plan) {
    if (planType === 'ai') {
      return <AIPlanResult plan={plan} inputs={inputs} onReset={handleReset} onHome={() => navigate('/')} />;
    }
    return <PlanResultScreen plan={plan} inputs={inputs} onReset={handleReset} onHome={() => navigate('/')} />;
  }

  return (
    <div className="app-container" style={{ paddingTop: 'clamp(12px, 3vh, 40px)' }}>
      <div className="glass-card plan-card">

        {/* Header */}
        <div className="plan-header-row">
          <button onClick={handleBack} className="plan-back-btn">← 戻る</button>
          <div className="plan-header-title">プラン作成</div>
          <span className="plan-header-count">{step} / 7</span>
        </div>

        <StepProgress current={step - 1} total={7} />
        <p className="plan-step-label-text">{STEP_LABELS[step - 1]}</p>

        <div className="plan-step-content">
          {step === 1 && (
            <StepScreen title="誰と行きますか？" subtitle="グループの雰囲気に合わせたプランを作ります"
              items={GROUP_TYPES} selected={inputs.groupType} onSelect={(id) => update('groupType', id)} />
          )}

          {step === 2 && (
            <>
              <h2 className="title plan-step-title">人数と行き先を選択</h2>
              <div className="selection-group">
                <label className="label">何人で行く？</label>
                <div className="plan-option-grid">
                  {GROUP_SIZES.map(s => <OptionCard key={s.id} item={s} selected={inputs.groupSize === s.id} onClick={(id) => update('groupSize', id)} />)}
                </div>
              </div>
              <div className="selection-group">
                <label className="label">どのリゾート？</label>
                <div className="plan-option-grid cols-2">
                  {DESTINATIONS.map(d => (
                    <OptionCard key={d.id} item={d} selected={inputs.destination === d.id}
                      onClick={(id) => { update('destination', id); update('park', null); }} wide />
                  ))}
                </div>
              </div>
              {inputs.destination && (
                <div className="selection-group">
                  <label className="label">どのパーク？</label>
                  <div className="plan-option-grid cols-2">
                    {PARKS_BY_DEST[inputs.destination].map(p => (
                      <OptionCard key={p.id} item={p} selected={inputs.park === p.id} onClick={(id) => update('park', id)} wide />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="title plan-step-title">旅行の詳細を教えてください</h2>
              <p className="subtitle" style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>
                事前準備・持ち物・予算の自動設定に使います
              </p>
              <div className="selection-group">
                <label className="label">🏠 自宅の地域</label>
                <div className="plan-option-grid">
                  {REGIONS.map(r => (
                    <OptionCard key={r.id} item={r} selected={inputs.region === r.id} onClick={id => update('region', id)} />
                  ))}
                </div>
              </div>
              <div className="selection-group" style={{ marginTop: '1.5rem' }}>
                <label className="label">📅 旅行タイプ</label>
                <div className="plan-option-grid cols-2">
                  {TRIP_TYPES.map(t => (
                    <OptionCard key={t.id} item={t} selected={inputs.tripType === t.id} onClick={id => update('tripType', id)} wide />
                  ))}
                </div>
              </div>
              <div className="selection-group" style={{ marginTop: '1.5rem' }}>
                <label className="label">
                  🗓️ 訪問予定日
                  <span style={{ fontWeight: 400, fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', marginLeft: '0.5rem' }}>
                    （任意・入力するとToDoの締め切りを自動計算）
                  </span>
                </label>
                <input
                  type="date"
                  className="todo-date-input"
                  value={inputs.visitDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => update('visitDate', e.target.value)}
                  style={{ marginTop: '0.5rem' }}
                />
              </div>
            </>
          )}

          {step === 4 && (
            <StepScreen title="何を目的にしてる？" subtitle="スタイルに合わせてプランを最適化します"
              items={PURPOSES} selected={inputs.purpose} onSelect={(id) => update('purpose', id)} />
          )}

          {step === 5 && (
            <StepScreen title="ペースはどのくらい？" subtitle="「何を履いてきた？」が目安です"
              items={PACES} selected={inputs.pace} onSelect={(id) => update('pace', id)} />
          )}

          {step === 6 && (
            <StepScreen title="何時間楽しむ？" subtitle="滞在時間に合わせたボリュームで作ります"
              items={DURATIONS} selected={inputs.duration} onSelect={(id) => update('duration', id)} cols={2} />
          )}

          {step === 7 && (
            <div>
              <h2 className="title plan-step-title">ショー・パレード</h2>
              <p className="subtitle" style={{ marginBottom: '1rem', fontSize: '0.88rem' }}>
                見たいショーをONにして、公式サイトで確認した公演開始時間を選択してください
              </p>
              <div className="plan-show-list">
                {(SHOWS[inputs.park] || []).map(show => {
                  const sel = inputs.selectedShows.find(s => s.id === show.id);
                  return (
                    <div key={show.id} className={`plan-show-card${sel ? ' selected' : ''}`}>
                      <div className="plan-show-toggle" onClick={() => toggleShow(show)}>
                        <span className="plan-show-icon">{show.icon}</span>
                        <div className="plan-show-info">
                          <span className="plan-show-name">{show.name}</span>
                          <span className="plan-show-meta">
                            {show.type === 'parade' ? 'パレード' : 'ショー'} · 約{show.duration}分 · {show.prepTime}分前から場所取り
                          </span>
                        </div>
                        <div className={`plan-show-check${sel ? ' on' : ''}`}>{sel ? '✓' : ''}</div>
                      </div>
                      {sel && (
                        <div className="plan-show-time-row">
                          <label className="plan-show-time-label">公演開始時間</label>
                          <select value={sel.time} onChange={e => updateShowTime(show.id, e.target.value)}
                            className="plan-show-time-select">
                            {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="plan-show-skip-note">ショーを選ばなくてもプランは作成されます</p>
            </div>
          )}
        </div>

        <button className="start-btn" disabled={!canNext()}
          style={{ opacity: canNext() ? 1 : 0.35, marginTop: '24px' }} onClick={handleNext}>
          {step === 7 ? '✨ プランを生成する！' : '次へ →'}
        </button>
      </div>
    </div>
  );
}

export default PlanPage;
