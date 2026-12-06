'use client';
import { useState, useEffect, useCallback } from 'react';
import { useSession } from '@/lib/auth-client';

export const BUDGET_CATEGORIES = [
  { id: 'ticket',    label: '入園チケット', icon: '🎫', color: '#6366f1' },
  { id: 'food',      label: '食費',         icon: '🍔', color: '#f59e0b' },
  { id: 'goods',     label: 'グッズ',       icon: '🧸', color: '#10b981' },
  { id: 'photo',     label: 'フォト・体験', icon: '📸', color: '#ec4899' },
  { id: 'transport', label: 'ホテル・交通', icon: '🚂', color: '#3b82f6' },
];

export const REMAINING_COLOR_BS = '#e2e8f0';
export const DEFAULT_GROUP_COUNT = { small: 2, medium: 4, large: 6 };
export const BUDGET_KEY = (park) => `budget_${park}`;

export const initCats = () => {
  const c = {};
  BUDGET_CATEGORIES.forEach(cat => { c[cat.id] = { planned: '', actual: '' }; });
  return c;
};

export const BudgetPieChart = ({ categories, cats, totalBudget }) => {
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

export const BudgetSection = ({ inputs }) => {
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
