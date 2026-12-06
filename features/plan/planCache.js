
export const TODO_GROUP_SIZE_MAP = { solo1: 'small', small: 'small', medium: 'medium', large: 'large' };

export function derivePlanInputs(prepConfig) {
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

export const PLAN_CACHE_KEY = 'jiminy_plan_cache';

export function getPlanCacheKey(planInputs) {
  return `${planInputs.park}_${planInputs.groupType}_${planInputs.purpose}_${planInputs.pace}`;
}

// ─── Main Component ───────────────────────────────────────────────────────────
