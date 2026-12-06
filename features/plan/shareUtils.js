
export const PARK_NAMES = {
  land:      '東京ディズニーランド',
  sea:       '東京ディズニーシー',
  wdw_mk:    'マジック・キングダム',
  wdw_epcot: 'エプコット',
  wdw_hs:    'ハリウッド・スタジオ',
  wdw_ak:    'アニマル・キングダム',
};

export const generateShareText = (editSlots, inputs) => {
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

export const getSectionAddType = (label) =>
  (label.includes('🍽️') || label.includes('🍴')) ? 'restaurant' : 'attraction';
