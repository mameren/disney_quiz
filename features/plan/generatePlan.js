import { facilities } from '@/features/shared/facilities';
import { THRILL_IDS, KID_FRIENDLY_AREAS, ROMANTIC_AREAS, SHOW_IDS, VENUE_NEARBY_AREAS, ATTR_DURATION, PACE_OFFSET, toMin, toTime } from './planConstants';

export function generatePlan({ groupType, park, purpose, pace, duration, selectedShows }) {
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
