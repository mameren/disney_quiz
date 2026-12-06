
export const priceLabel = (n) => n === 1 ? '💰' : n === 2 ? '💰💰' : '💎';
export const waitLabel  = (w) => w === 'long' ? '待ち多め' : w === 'medium' ? '待ち普通' : '待ち少';
export const waitColor  = (w) => w === 'long' ? '#ff8a80' : w === 'medium' ? '#ffd54f' : '#69f0ae';
export const findLabel  = (arr, id) => arr.find(x => x.id === id);

// ─── Budget auto-estimation from plan ────────────────────────────────────────

export const FOOD_PRICE_PER_PERSON = { 1: 1500, 2: 3000, 3: 5000 };
export const PLAN_GROUP_COUNT_MAP  = { small: 2, medium: 4, large: 6 };

export function parsePriceString(str) {
  if (!str) return null;
  const m = String(str).replace(/,/g, '').match(/(\d+)/);
  return m ? Number(m[1]) : null;
}

// プランに連動して ticket・food の予定金額を更新する
// actual / goods・photo・transport の planned はユーザー入力を保持
export function estimateAndSaveBudget(slots, inputs, isAI = false) {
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
