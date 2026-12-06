import { PARKS } from '@/features/todo/todoItems';

export const GROUP_TYPES = [
  { id: 'solo',          label: '1人旅',       icon: '🧑',    desc: 'マイペースで自由に！' },
  { id: 'couple',        label: 'カップル',     icon: '💑',    desc: 'ロマンチックに♥' },
  { id: 'friends',       label: '友達グループ', icon: '🎉',    desc: 'みんなで盛り上がろう！' },
  { id: 'family_kids',   label: '子連れ家族',   icon: '👨‍👩‍👧',  desc: 'お子様も一緒に！' },
  { id: 'family_adults', label: '大人家族',     icon: '👨‍👩‍👦‍👦', desc: 'のんびり家族旅行' },
];

export const GROUP_SIZES = [
  { id: 'solo1', label: '1人',    icon: '🧍' },
  { id: 'small', label: '2〜3人', icon: '👥' },
  { id: 'medium', label: '4〜6人', icon: '👨‍👩‍👧‍👦' },
  { id: 'large', label: '7人以上', icon: '🏟️' },
];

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

export const PARK_GROUPS = PARKS.reduce((acc, park) => {
  if (!acc[park.group]) acc[park.group] = [];
  acc[park.group].push(park);
  return acc;
}, {});

export const CONFIG_KEY = 'jiminy_prep_config';

export function calcTripType(startStr, endStr) {
  if (!startStr || !endStr) return null;
  const start = new Date(startStr);
  const end   = new Date(endStr);
  const days  = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  if (days <= 1) return 'day';
  if (days === 2) return 'overnight';
  return 'multi';
}

export const TRIP_TYPE_LABELS = { day: '日帰り', overnight: '1泊2日', multi: '2泊以上' };

// ─── Wizard list select (list-format) ────────────────────────────────────────
