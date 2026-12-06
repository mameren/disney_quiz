'use client';
import { REGIONS, PARKS, TRIP_TYPES } from '@/features/todo/todoItems';

export function getDeadlineInfo(daysBeforeVisit, visitDate) {
  if (!daysBeforeVisit) return { label: 'できるだけ早めに', status: 'info' };
  if (!visitDate) return { label: `目安：${daysBeforeVisit}日前まで`, status: 'info' };

  const visit = new Date(visitDate);
  const deadline = new Date(visit);
  deadline.setDate(deadline.getDate() - daysBeforeVisit);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  deadline.setHours(0, 0, 0, 0);

  const diffDays = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
  const dateStr = `${deadline.getMonth() + 1}/${deadline.getDate()}`;

  if (diffDays < 0) return { label: `期限切れ（${dateStr} まで）`, status: 'overdue' };
  if (diffDays === 0) return { label: `本日まで（${dateStr}）`, status: 'urgent' };
  if (diffDays <= 7)  return { label: `あと${diffDays}日（${dateStr} まで）`, status: 'urgent' };
  if (diffDays <= 30) return { label: `あと${diffDays}日（${dateStr} まで）`, status: 'soon' };
  return { label: `${dateStr} まで`, status: 'ok' };
}

export function storageKey(region, parks, tripType, visitDate) {
  const parkStr = Array.isArray(parks) ? [...parks].sort().join('-') : parks;
  return `todo_${region}_${parkStr}_${tripType}_${visitDate || 'nodate'}`;
}

// ─── Tab Bar ─────────────────────────────────────────────────────────────────

export const TABS = [
  { id: 'todo',     label: 'ToDoリスト',  icon: '✅' },
  { id: 'packing',  label: '持ち物リスト', icon: '🎒' },
  { id: 'souvenir', label: 'お土産リスト', icon: '🎁' },
  { id: 'budget',   label: '予算管理',    icon: '💰' },
  { id: 'plan',     label: '当日プラン',   icon: '🗺️' },
];

export function TabBar({ active, onChange }) {
  return (
    <div className="prep-tabs">
      {TABS.map(tab => (
        <button
          key={tab.id}
          className={`prep-tab${active === tab.id ? ' active' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          <span>{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

// ─── Config Summary Bar ──────────────────────────────────────────────────────

export function ConfigSummary({ config, onEdit }) {
  const regionLabel = REGIONS.find(r => r.id === config.region)?.label ?? config.region;
  const tripLabel   = TRIP_TYPES.find(t => t.id === config.tripType)?.label ?? config.tripType;
  const parkInfoList = PARKS.filter(p => config.parks.includes(p.id));

  return (
    <div style={{
      display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center',
      justifyContent: 'space-between', marginBottom: '1rem',
      padding: '0.9rem 1.2rem',
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', fontSize: '0.88rem',
    }}>
      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <span>🏠 {regionLabel}</span>
        {parkInfoList.map(p => (
          <span key={p.id}>{p.icon} {p.label}</span>
        ))}
        <span>🗓️ {tripLabel}</span>
        {config.visitDate && (
          <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
            📅 {config.visitDate.replace(/-/g, '/')}
          </span>
        )}
      </div>
      <button className="header-btn-ghost" style={{ fontSize: '0.78rem' }} onClick={onEdit}>
        ✏️ 変更
      </button>
    </div>
  );
}

// ─── ToDoリスト ───────────────────────────────────────────────────────────────
