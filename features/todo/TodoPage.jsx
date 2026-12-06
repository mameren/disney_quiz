import React, { useState, useMemo, useEffect, useRef } from 'react';
import { REGIONS, PARKS, TRIP_TYPES, TODO_ITEMS, CATEGORIES } from '../data/todoItems';
import BudgetSection from '../components/BudgetSection';
import PlanPage from './PlanPage';

// ─── Wizard constants ─────────────────────────────────────────────────────────

const GROUP_TYPES = [
  { id: 'solo',          label: '1人旅',       icon: '🧑',    desc: 'マイペースで自由に！' },
  { id: 'couple',        label: 'カップル',     icon: '💑',    desc: 'ロマンチックに♥' },
  { id: 'friends',       label: '友達グループ', icon: '🎉',    desc: 'みんなで盛り上がろう！' },
  { id: 'family_kids',   label: '子連れ家族',   icon: '👨‍👩‍👧',  desc: 'お子様も一緒に！' },
  { id: 'family_adults', label: '大人家族',     icon: '👨‍👩‍👦‍👦', desc: 'のんびり家族旅行' },
];

const GROUP_SIZES = [
  { id: 'solo1', label: '1人',    icon: '🧍' },
  { id: 'small', label: '2〜3人', icon: '👥' },
  { id: 'medium', label: '4〜6人', icon: '👨‍👩‍👧‍👦' },
  { id: 'large', label: '7人以上', icon: '🏟️' },
];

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

const PARK_GROUPS = PARKS.reduce((acc, park) => {
  if (!acc[park.group]) acc[park.group] = [];
  acc[park.group].push(park);
  return acc;
}, {});

const CONFIG_KEY = 'jiminy_prep_config';

function calcTripType(startStr, endStr) {
  if (!startStr || !endStr) return null;
  const start = new Date(startStr);
  const end   = new Date(endStr);
  const days  = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  if (days <= 1) return 'day';
  if (days === 2) return 'overnight';
  return 'multi';
}

const TRIP_TYPE_LABELS = { day: '日帰り', overnight: '1泊2日', multi: '2泊以上' };

// ─── Wizard list select (list-format) ────────────────────────────────────────

function WizardListSelect({ options, value, onChange }) {
  return (
    <div className="wizard-list">
      {options.map(opt => (
        <button
          key={opt.id}
          className={`wizard-list-item${value === opt.id ? ' selected' : ''}`}
          onClick={() => onChange(opt.id)}
        >
          <span className="wizard-list-icon">{opt.icon}</span>
          <div className="wizard-list-text">
            <span className="wizard-list-label">{opt.label}</span>
            {opt.desc && <span className="wizard-list-desc">{opt.desc}</span>}
          </div>
          {value === opt.id && <span className="wizard-list-check">✓</span>}
        </button>
      ))}
    </div>
  );
}

function WizardMultiSelect({ options, values, onChange }) {
  const toggle = (id) =>
    onChange(values.includes(id) ? values.filter(v => v !== id) : [...values, id]);
  return (
    <div className="wizard-list">
      {options.map(opt => (
        <button
          key={opt.id}
          className={`wizard-list-item${values.includes(opt.id) ? ' selected' : ''}`}
          onClick={() => toggle(opt.id)}
        >
          <span className="wizard-list-icon">{opt.icon}</span>
          <div className="wizard-list-text">
            <span className="wizard-list-label">{opt.label}</span>
            {opt.desc && <span className="wizard-list-desc">{opt.desc}</span>}
          </div>
          {values.includes(opt.id) && <span className="wizard-list-check">✓</span>}
        </button>
      ))}
    </div>
  );
}

// ─── WizardModal ──────────────────────────────────────────────────────────────

function WizardModal({ onComplete, onClose, existingConfig }) {
  const totalSteps = 5;
  const [step, setStep] = useState(1);
  const [inputs, setInputs] = useState({
    groupType:  existingConfig?.groupType  || null,
    groupSize:  existingConfig?.groupSize  || null,
    parks:      existingConfig?.parks      || [],
    visitStart: existingConfig?.visitStart || '',
    visitEnd:   existingConfig?.visitEnd   || '',
    region:     existingConfig?.region     || null,
    purpose:    existingConfig?.purpose    || null,
    pace:       existingConfig?.pace       || null,
  });

  const set = (field, val) => setInputs(prev => ({ ...prev, [field]: val }));

  const tripType = calcTripType(inputs.visitStart, inputs.visitEnd);
  const todayStr = new Date().toISOString().split('T')[0];

  const canNext = () => {
    if (step === 1) return !!inputs.groupType;
    if (step === 2) return !!inputs.groupSize && inputs.parks.length > 0;
    if (step === 3) return !!inputs.visitStart;
    if (step === 4) return !!inputs.region;
    if (step === 5) return !!inputs.purpose && !!inputs.pace;
    return false;
  };

  const handleNext = () => {
    if (step < totalSteps) { setStep(s => s + 1); return; }
    // step 5 complete
    const resolvedTripType = tripType
      || TRIP_TYPES.find(t => t.id === existingConfig?.tripType)?.id
      || 'day';
    onComplete({
      ...inputs,
      tripType: resolvedTripType,
      visitDate: inputs.visitStart,
    });
  };

  const stepTitles = [
    'グループタイプ',
    '人数とパーク',
    '訪問日程',
    '出発地域',
    '目的とペース',
  ];

  return (
    <div className="wizard-overlay">
      <div className="wizard-modal">
        {/* Header */}
        <div className="wizard-header">
          <div className="wizard-header-top">
            <span className="wizard-title">🗺️ 事前準備プランを作成</span>
            {existingConfig && (
              <button className="wizard-close-btn" onClick={onClose}>✕</button>
            )}
          </div>
          {/* Step indicator */}
          <div className="wizard-steps-bar">
            {Array.from({ length: totalSteps }, (_, i) => (
              <React.Fragment key={i}>
                <div className={`wizard-step-dot${i + 1 < step ? ' done' : i + 1 === step ? ' active' : ''}`}>
                  {i + 1 < step ? '✓' : i + 1}
                </div>
                {i < totalSteps - 1 && (
                  <div className={`wizard-step-line${i + 1 < step ? ' done' : ''}`} />
                )}
              </React.Fragment>
            ))}
          </div>
          <div className="wizard-step-label">{stepTitles[step - 1]}</div>
        </div>

        {/* Body */}
        <div className="wizard-body">
          {step === 1 && (
            <WizardListSelect
              options={GROUP_TYPES}
              value={inputs.groupType}
              onChange={v => set('groupType', v)}
            />
          )}

          {step === 2 && (
            <>
              <div className="wizard-section-title">人数</div>
              <WizardListSelect
                options={GROUP_SIZES}
                value={inputs.groupSize}
                onChange={v => set('groupSize', v)}
              />
              <div className="wizard-section-title" style={{ marginTop: '1.5rem' }}>行くパーク（複数選択可）</div>
              {Object.entries(PARK_GROUPS).map(([groupName, parks]) => (
                <div key={groupName} style={{ marginBottom: '0.5rem' }}>
                  <div className="wizard-group-label">{groupName}</div>
                  <WizardMultiSelect
                    options={parks}
                    values={inputs.parks}
                    onChange={v => set('parks', v)}
                  />
                </div>
              ))}
            </>
          )}

          {step === 3 && (
            <>
              <div className="wizard-section-title">訪問開始日</div>
              <input
                type="date"
                className="todo-date-input"
                value={inputs.visitStart}
                min={todayStr}
                onChange={e => {
                  set('visitStart', e.target.value);
                  if (inputs.visitEnd && e.target.value > inputs.visitEnd) {
                    set('visitEnd', e.target.value);
                  }
                }}
              />
              <div className="wizard-section-title" style={{ marginTop: '1.25rem' }}>
                訪問終了日
                <span style={{ fontWeight: 400, fontSize: '0.78rem', color: 'var(--text-sub)', marginLeft: '0.5rem' }}>
                  （日帰りの場合は開始日と同じ）
                </span>
              </div>
              <input
                type="date"
                className="todo-date-input"
                value={inputs.visitEnd}
                min={inputs.visitStart || todayStr}
                onChange={e => set('visitEnd', e.target.value)}
              />
              {inputs.visitStart && (
                <div className="wizard-trip-type-badge">
                  {tripType ? `旅行タイプ：${TRIP_TYPE_LABELS[tripType]}` : '終了日を入力してください'}
                </div>
              )}
            </>
          )}

          {step === 4 && (
            <>
              <div className="wizard-section-title">自宅・出発地域</div>
              <WizardListSelect
                options={REGIONS}
                value={inputs.region}
                onChange={v => set('region', v)}
              />
            </>
          )}

          {step === 5 && (
            <>
              <div className="wizard-section-title">旅の目的</div>
              <WizardListSelect
                options={PURPOSES}
                value={inputs.purpose}
                onChange={v => set('purpose', v)}
              />
              <div className="wizard-section-title" style={{ marginTop: '1.5rem' }}>ペース</div>
              <WizardListSelect
                options={PACES}
                value={inputs.pace}
                onChange={v => set('pace', v)}
              />
            </>
          )}
        </div>

        {/* Footer */}
        <div className="wizard-footer">
          {step > 1 && (
            <button className="header-btn-ghost wizard-back-btn" onClick={() => setStep(s => s - 1)}>
              ← 戻る
            </button>
          )}
          <button
            className="header-btn-primary wizard-next-btn"
            disabled={!canNext()}
            onClick={handleNext}
          >
            {step === totalSteps ? '✅ プランを作成する' : '次へ →'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getDeadlineInfo(daysBeforeVisit, visitDate) {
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

function storageKey(region, parks, tripType, visitDate) {
  const parkStr = Array.isArray(parks) ? [...parks].sort().join('-') : parks;
  return `todo_${region}_${parkStr}_${tripType}_${visitDate || 'nodate'}`;
}

// ─── Tab Bar ─────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'todo',     label: 'ToDoリスト',  icon: '✅' },
  { id: 'packing',  label: '持ち物リスト', icon: '🎒' },
  { id: 'souvenir', label: 'お土産リスト', icon: '🎁' },
  { id: 'budget',   label: '予算管理',    icon: '💰' },
  { id: 'plan',     label: '当日プラン',   icon: '🗺️' },
];

function TabBar({ active, onChange }) {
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

function ConfigSummary({ config, onEdit }) {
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

function TodoList({ config, onEdit }) {
  const { region, parks, tripType, visitDate } = config;
  const key = storageKey(region, parks, tripType, visitDate);
  const customKey = `${key}_custom`;
  const hiddenKey = `${key}_hidden`;

  const [checked, setChecked] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key) || '{}'); }
    catch { return {}; }
  });
  const [customItems, setCustomItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(customKey) || '[]'); }
    catch { return []; }
  });
  const [hiddenIds, setHiddenIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem(hiddenKey) || '[]'); }
    catch { return []; }
  });

  const [newTitle, setNewTitle] = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => { localStorage.setItem(key, JSON.stringify(checked)); }, [checked, key]);
  useEffect(() => { localStorage.setItem(customKey, JSON.stringify(customItems)); }, [customItems, customKey]);
  useEffect(() => { localStorage.setItem(hiddenKey, JSON.stringify(hiddenIds)); }, [hiddenIds, hiddenKey]);

  const baseItems = useMemo(() => {
    const seen = new Set();
    return TODO_ITEMS.filter(item => {
      if (item.regions  && !item.regions.includes(region))      return false;
      if (item.tripTypes && !item.tripTypes.includes(tripType))  return false;
      if (item.parks && !item.parks.some(p => parks.includes(p))) return false;
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, [region, parks, tripType]);

  const allItems = useMemo(() => {
    return [
      ...baseItems.filter(item => !hiddenIds.includes(item.id)),
      ...customItems,
    ];
  }, [baseItems, customItems, hiddenIds]);

  const grouped = useMemo(() => {
    const groups = {};
    allItems.forEach(item => {
      const cat = item.category || 'custom';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });
    Object.values(groups).forEach(g =>
      g.sort((a, b) => (b.daysBeforeVisit ?? 0) - (a.daysBeforeVisit ?? 0))
    );
    return Object.entries(groups).sort(
      ([a], [b]) => (CATEGORIES[a]?.order ?? 99) - (CATEGORIES[b]?.order ?? 99)
    );
  }, [allItems]);

  const total = allItems.length;
  const done  = allItems.filter(item => checked[item.id]).length;
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0;

  const toggle = id => setChecked(prev => ({ ...prev, [id]: !prev[id] }));
  const hideItem = id => setHiddenIds(prev => [...prev, id]);
  const deleteCustom = id => setCustomItems(prev => prev.filter(i => i.id !== id));

  const addCustomItem = () => {
    if (!newTitle.trim()) return;
    const id = `custom_${Date.now()}`;
    setCustomItems(prev => [...prev, {
      id,
      title: newTitle.trim(),
      detail: newDetail.trim(),
      category: newCategory || 'custom',
      priority: 'normal',
    }]);
    setNewTitle('');
    setNewDetail('');
    setNewCategory('');
    setShowAddForm(false);
  };

  const deadlineColor = { overdue: '#dc2626', urgent: '#d97706', soon: '#ca8a04', ok: '#059669', info: 'var(--text-sub)' };
  const categoryOptions = Object.entries(CATEGORIES).map(([id, cat]) => ({ id, ...cat }));

  return (
    <div>
      <ConfigSummary config={config} onEdit={onEdit} />

      {/* Progress */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', padding: '1.1rem 1.4rem', marginBottom: '1rem',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.88rem' }}>
          <span style={{ fontWeight: 700 }}>進捗</span>
          <span style={{ color: pct === 100 ? 'var(--success)' : 'var(--primary)', fontWeight: 700 }}>
            {done} / {total} 完了（{pct}%）
          </span>
        </div>
        <div style={{ background: 'var(--border)', borderRadius: 8, height: 8, overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${pct}%`,
            background: pct === 100 ? 'var(--success)' : 'var(--primary)',
            borderRadius: 8, transition: 'width 0.4s ease',
          }} />
        </div>
        {pct === 100 && (
          <p style={{ textAlign: 'center', marginTop: '0.6rem', color: 'var(--success)', fontWeight: 700, fontSize: '0.9rem' }}>
            🎉 全て完了！素敵なディズニー旅行を！
          </p>
        )}
      </div>

      {/* Add custom item */}
      {showAddForm ? (
        <div className="prep-add-form glass-card" style={{ marginBottom: '1rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '0.8rem', fontSize: '0.9rem' }}>＋ カスタムアイテムを追加</div>
          <input
            className="prep-input"
            placeholder="タスク名（必須）"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
          />
          <input
            className="prep-input"
            placeholder="詳細メモ（任意）"
            value={newDetail}
            onChange={e => setNewDetail(e.target.value)}
          />
          <select
            className="prep-input"
            value={newCategory}
            onChange={e => setNewCategory(e.target.value)}
          >
            <option value="">カテゴリを選択（任意）</option>
            {categoryOptions.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.icon} {cat.label}</option>
            ))}
          </select>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button className="header-btn-primary" style={{ flex: 1, padding: '0.6rem' }} onClick={addCustomItem} disabled={!newTitle.trim()}>
              追加
            </button>
            <button className="header-btn-ghost" style={{ flex: 1, padding: '0.6rem' }} onClick={() => setShowAddForm(false)}>
              キャンセル
            </button>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'right', marginBottom: '0.75rem' }}>
          <button className="header-btn-ghost" style={{ fontSize: '0.82rem' }} onClick={() => setShowAddForm(true)}>
            ＋ アイテムを追加
          </button>
        </div>
      )}

      {/* Category groups */}
      {grouped.map(([catId, catItems]) => {
        const cat = CATEGORIES[catId] ?? { label: catId === 'custom' ? 'カスタム' : catId, icon: '📌' };
        const catDone = catItems.filter(item => checked[item.id]).length;
        return (
          <div key={catId} className="glass-card todo-category" style={{ marginBottom: '0.75rem' }}>
            <div className="todo-cat-header">
              <span className="todo-cat-icon">{cat.icon}</span>
              <span className="todo-cat-label">{cat.label}</span>
              <span className="todo-cat-count">{catDone}/{catItems.length}</span>
            </div>
            <ul className="todo-items-list">
              {catItems.map(item => {
                const dl = getDeadlineInfo(item.daysBeforeVisit, visitDate);
                const isDone = !!checked[item.id];
                const isCustom = customItems.some(c => c.id === item.id);
                return (
                  <li
                    key={item.id}
                    className={`todo-item${isDone ? ' done' : ''}${item.priority === 'high' ? ' priority-high' : ''}`}
                  >
                    <div className="todo-item-check" onClick={() => toggle(item.id)} style={{ cursor: 'pointer' }}>
                      {isDone ? '✅' : <span className="todo-checkbox" />}
                    </div>
                    <div className="todo-item-body" onClick={() => toggle(item.id)} style={{ cursor: 'pointer' }}>
                      <div className="todo-item-title">{item.title}</div>
                      {item.detail && <div className="todo-item-detail">{item.detail}</div>}
                      <div className="todo-item-deadline" style={{ color: deadlineColor[dl.status] }}>
                        ⏰ {dl.label}
                      </div>
                    </div>
                    {item.priority === 'high' && !isDone && (
                      <div className="todo-priority-badge">重要</div>
                    )}
                    <button
                      className="prep-delete-btn"
                      title="削除"
                      onClick={() => isCustom ? deleteCustom(item.id) : hideItem(item.id)}
                    >
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
        {hiddenIds.length > 0 && (
          <button
            className="header-btn-ghost"
            style={{ fontSize: '0.8rem' }}
            onClick={() => { if (window.confirm('非表示にしたアイテムを元に戻しますか？')) setHiddenIds([]); }}
          >
            🔁 非表示アイテムを復元（{hiddenIds.length}件）
          </button>
        )}
        <button
          className="header-btn-ghost"
          style={{ fontSize: '0.8rem', color: 'var(--error)', borderColor: 'rgba(220,38,38,0.3)' }}
          onClick={() => { if (window.confirm('チェックをリセットしますか？')) setChecked({}); }}
        >
          🔄 チェックをリセット
        </button>
      </div>

    </div>
  );
}

// ─── 持ち物リスト ─────────────────────────────────────────────────────────────

const PACKING_CATS = [
  { id: 'ticket',   label: 'チケット・予約', icon: '🎫' },
  { id: 'clothing', label: '服装・小物',     icon: '👕' },
  { id: 'health',   label: '健康・衛生',     icon: '💊' },
  { id: 'tech',     label: '電子機器',       icon: '📱' },
  { id: 'money',    label: 'お金・支払い',   icon: '💳' },
  { id: 'other',    label: 'その他',         icon: '🎒' },
];

const DEFAULT_PACKING = [
  { id: 'pk1',  text: 'パークチケット（印刷 or スマホ）',       category: 'ticket',   checked: false },
  { id: 'pk2',  text: 'ホテル予約確認書',                       category: 'ticket',   checked: false },
  { id: 'pk3',  text: 'レストラン予約確認書',                   category: 'ticket',   checked: false },
  { id: 'pk4',  text: '動きやすい服装',                         category: 'clothing', checked: false },
  { id: 'pk5',  text: '歩きやすい靴',                           category: 'clothing', checked: false },
  { id: 'pk6',  text: '雨具（折りたたみ傘 or レインコート）',   category: 'clothing', checked: false },
  { id: 'pk7',  text: 'ポケットやカバン付きの服 or バッグ',     category: 'clothing', checked: false },
  { id: 'pk8',  text: '日焼け止め',                             category: 'health',   checked: false },
  { id: 'pk9',  text: '常備薬・痛み止め',                       category: 'health',   checked: false },
  { id: 'pk10', text: 'ハンカチ・ポケットティッシュ',           category: 'health',   checked: false },
  { id: 'pk11', text: '絆創膏',                                 category: 'health',   checked: false },
  { id: 'pk12', text: 'スマートフォン',                         category: 'tech',     checked: false },
  { id: 'pk13', text: 'モバイルバッテリー＆充電ケーブル',       category: 'tech',     checked: false },
  { id: 'pk14', text: 'イヤフォン',                             category: 'tech',     checked: false },
  { id: 'pk15', text: '現金・財布',                             category: 'money',    checked: false },
  { id: 'pk16', text: 'クレジットカード',                       category: 'money',    checked: false },
  { id: 'pk17', text: '交通系ICカード（Suicaなど）',             category: 'money',    checked: false },
  { id: 'pk18', text: 'エコバッグ（お土産用）',                 category: 'other',    checked: false },
  { id: 'pk19', text: '飲み物（パーク持込用）',                 category: 'other',    checked: false },
  { id: 'pk20', text: '日焼け対策グッズ（帽子・サングラス）',   category: 'other',    checked: false },
];

function PackingList({ config, onEdit }) {
  const STORAGE_KEY = 'packing_list_v2';
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_PACKING;
    } catch { return DEFAULT_PACKING; }
  });
  const [newText, setNewText] = useState('');
  const [newCat, setNewCat] = useState('other');

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }, [items]);

  const toggle = id => setItems(prev => prev.map(i => i.id === id ? { ...i, checked: !i.checked } : i));
  const remove = id => setItems(prev => prev.filter(i => i.id !== id));
  const addItem = () => {
    if (!newText.trim()) return;
    setItems(prev => [...prev, { id: `pk_c_${Date.now()}`, text: newText.trim(), category: newCat, checked: false }]);
    setNewText('');
  };

  const done  = items.filter(i => i.checked).length;
  const total = items.length;
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0;

  const grouped = useMemo(() => {
    const groups = {};
    items.forEach(item => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
    return PACKING_CATS.filter(cat => groups[cat.id]).map(cat => ({ ...cat, items: groups[cat.id] }));
  }, [items]);

  return (
    <div>
      {config && <ConfigSummary config={config} onEdit={onEdit} />}

      {/* Progress */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', padding: '1.1rem 1.4rem', marginBottom: '1rem',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.88rem' }}>
          <span style={{ fontWeight: 700 }}>準備状況</span>
          <span style={{ color: pct === 100 ? 'var(--success)' : 'var(--primary)', fontWeight: 700 }}>
            {done} / {total} 準備済み（{pct}%）
          </span>
        </div>
        <div style={{ background: 'var(--border)', borderRadius: 8, height: 8, overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${pct}%`,
            background: pct === 100 ? 'var(--success)' : 'var(--primary)',
            borderRadius: 8, transition: 'width 0.4s ease',
          }} />
        </div>
        {pct === 100 && (
          <p style={{ textAlign: 'center', marginTop: '0.6rem', color: 'var(--success)', fontWeight: 700, fontSize: '0.9rem' }}>
            🎒 荷物の準備完了！いってらっしゃい！
          </p>
        )}
      </div>

      {/* Add item */}
      <div className="prep-add-form glass-card" style={{ marginBottom: '1rem', padding: '1rem 1.2rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <input
            className="prep-input"
            style={{ flex: 2, minWidth: 160 }}
            placeholder="アイテムを追加..."
            value={newText}
            onChange={e => setNewText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addItem()}
          />
          <select
            className="prep-input"
            style={{ flex: 1, minWidth: 120 }}
            value={newCat}
            onChange={e => setNewCat(e.target.value)}
          >
            {PACKING_CATS.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.icon} {cat.label}</option>
            ))}
          </select>
          <button
            className="header-btn-primary"
            style={{ padding: '0.55rem 1.2rem', whiteSpace: 'nowrap' }}
            onClick={addItem}
            disabled={!newText.trim()}
          >
            ＋ 追加
          </button>
        </div>
      </div>

      {/* Grouped items */}
      {grouped.map(cat => {
        const catDone = cat.items.filter(i => i.checked).length;
        return (
          <div key={cat.id} className="glass-card todo-category" style={{ marginBottom: '0.75rem' }}>
            <div className="todo-cat-header">
              <span className="todo-cat-icon">{cat.icon}</span>
              <span className="todo-cat-label">{cat.label}</span>
              <span className="todo-cat-count">{catDone}/{cat.items.length}</span>
            </div>
            <ul className="todo-items-list">
              {cat.items.map(item => (
                <li key={item.id} className={`todo-item${item.checked ? ' done' : ''}`}>
                  <div className="todo-item-check" onClick={() => toggle(item.id)} style={{ cursor: 'pointer' }}>
                    {item.checked ? '✅' : <span className="todo-checkbox" />}
                  </div>
                  <div className="todo-item-body" onClick={() => toggle(item.id)} style={{ cursor: 'pointer' }}>
                    <div className="todo-item-title">{item.text}</div>
                  </div>
                  <button className="prep-delete-btn" onClick={() => remove(item.id)}>×</button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
        <button
          className="header-btn-ghost"
          style={{ fontSize: '0.8rem', color: 'var(--error)', borderColor: 'rgba(220,38,38,0.3)' }}
          onClick={() => { if (window.confirm('リストをデフォルトに戻しますか？')) setItems(DEFAULT_PACKING); }}
        >
          🔄 デフォルトに戻す
        </button>
      </div>
    </div>
  );
}

// ─── お土産リスト ─────────────────────────────────────────────────────────────

function SouvenirList({ config, onEdit }) {
  const STORAGE_KEY = 'souvenir_list_v1';
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [newText, setNewText] = useState('');
  const [newFor, setNewFor] = useState('');
  const [newBudget, setNewBudget] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [suggestFor, setSuggestFor] = useState('');
  const [suggestBudget, setSuggestBudget] = useState('');
  const [suggesting, setSuggesting] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [suggestError, setSuggestError] = useState('');

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }, [items]);

  const toggle = id => setItems(prev => prev.map(i => i.id === id ? { ...i, bought: !i.bought } : i));
  const remove = id => setItems(prev => prev.filter(i => i.id !== id));
  const addItem = () => {
    if (!newText.trim()) return;
    setItems(prev => [...prev, {
      id: `sv_${Date.now()}`,
      text: newText.trim(),
      forWhom: newFor.trim(),
      budget: newBudget.trim(),
      bought: false,
    }]);
    setNewText('');
    setNewFor('');
    setNewBudget('');
    setShowForm(false);
  };

  const fetchSuggestions = async () => {
    if (!suggestFor.trim() && !suggestBudget.trim()) return;
    setSuggesting(true);
    setSuggestions([]);
    setSuggestError('');
    try {
      const res = await fetch('/api/souvenir-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          budget: suggestBudget.trim(),
          forWhom: suggestFor.trim(),
          park: Array.isArray(config?.parks) ? config.parks[0] : config?.parks,
        }),
      });
      const data = await res.json();
      if (data.suggestions) {
        setSuggestions(data.suggestions);
      } else {
        setSuggestError(data.error || '提案の取得に失敗しました');
      }
    } catch {
      setSuggestError('通信エラーが発生しました');
    } finally {
      setSuggesting(false);
    }
  };

  const addSuggestion = (s) => {
    setItems(prev => [...prev, {
      id: `sv_ai_${Date.now()}_${Math.random()}`,
      text: s.name,
      forWhom: suggestFor.trim(),
      budget: s.priceRange,
      bought: false,
    }]);
  };

  const done  = items.filter(i => i.bought).length;
  const total = items.length;
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div>
      {config && <ConfigSummary config={config} onEdit={onEdit} />}

      {/* AI 提案パネル */}
      <div className="glass-card souvenir-ai-panel" style={{ marginBottom: '1rem', padding: '1.2rem 1.4rem' }}>
        <div style={{ fontWeight: 700, fontSize: '0.93rem', marginBottom: '0.8rem' }}>
          🤖 AIおすすめお土産
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          <input
            className="prep-input"
            style={{ flex: 1, minWidth: 120, marginBottom: 0 }}
            placeholder="誰へ（例：職場、友達、家族）"
            value={suggestFor}
            onChange={e => setSuggestFor(e.target.value)}
          />
          <input
            className="prep-input"
            style={{ flex: 1, minWidth: 110, marginBottom: 0 }}
            placeholder="予算（例：1000円）"
            value={suggestBudget}
            onChange={e => setSuggestBudget(e.target.value)}
          />
          <button
            className="header-btn-primary"
            style={{ padding: '0.55rem 1rem', whiteSpace: 'nowrap' }}
            onClick={fetchSuggestions}
            disabled={suggesting || (!suggestFor.trim() && !suggestBudget.trim())}
          >
            {suggesting ? '考え中...' : '✨ 提案してもらう'}
          </button>
        </div>
        {suggestError && (
          <div style={{ color: 'var(--error)', fontSize: '0.82rem' }}>{suggestError}</div>
        )}
        {suggestions.length > 0 && (
          <div className="souvenir-suggestions">
            {suggestions.map((s, i) => (
              <div key={i} className="souvenir-suggestion-item">
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{s.name}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-sub)', marginTop: 2 }}>
                    {s.reason}　<span style={{ color: 'var(--primary)', fontWeight: 600 }}>{s.priceRange}</span>
                  </div>
                </div>
                <button
                  className="header-btn-ghost"
                  style={{ fontSize: '0.78rem', padding: '0.3rem 0.7rem', whiteSpace: 'nowrap' }}
                  onClick={() => addSuggestion(s)}
                >
                  ＋ 追加
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Progress */}
      {total > 0 && (
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', padding: '1.1rem 1.4rem', marginBottom: '1rem',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.88rem' }}>
            <span style={{ fontWeight: 700 }}>購入状況</span>
            <span style={{ color: pct === 100 ? 'var(--success)' : 'var(--primary)', fontWeight: 700 }}>
              {done} / {total} 購入済み（{pct}%）
            </span>
          </div>
          <div style={{ background: 'var(--border)', borderRadius: 8, height: 8, overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${pct}%`,
              background: pct === 100 ? 'var(--success)' : 'var(--primary)',
              borderRadius: 8, transition: 'width 0.4s ease',
            }} />
          </div>
          {pct === 100 && (
            <p style={{ textAlign: 'center', marginTop: '0.6rem', color: 'var(--success)', fontWeight: 700, fontSize: '0.9rem' }}>
              🎁 全員分のお土産ゲット！
            </p>
          )}
        </div>
      )}

      {showForm ? (
        <div className="prep-add-form glass-card" style={{ marginBottom: '1rem', padding: '1rem 1.2rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '0.8rem', fontSize: '0.9rem' }}>🎁 お土産を追加</div>
          <input className="prep-input" placeholder="お土産のアイテム名（必須）" value={newText} onChange={e => setNewText(e.target.value)} />
          <input className="prep-input" placeholder="誰へ（例：ママ、職場、友達）" value={newFor} onChange={e => setNewFor(e.target.value)} />
          <input className="prep-input" placeholder="予算（例：1000円）" value={newBudget} onChange={e => setNewBudget(e.target.value)} />
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button className="header-btn-primary" style={{ flex: 1, padding: '0.6rem' }} onClick={addItem} disabled={!newText.trim()}>追加</button>
            <button className="header-btn-ghost" style={{ flex: 1, padding: '0.6rem' }} onClick={() => setShowForm(false)}>キャンセル</button>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'right', marginBottom: '0.75rem' }}>
          <button className="header-btn-ghost" style={{ fontSize: '0.82rem' }} onClick={() => setShowForm(true)}>
            ＋ お土産を追加
          </button>
        </div>
      )}

      {items.length === 0 && (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-sub)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.8rem' }}>🎁</div>
          <div style={{ fontWeight: 700, marginBottom: '0.4rem' }}>お土産リストはまだ空です</div>
          <div style={{ fontSize: '0.85rem' }}>「＋ お土産を追加」から追加してみましょう</div>
        </div>
      )}

      {items.length > 0 && (
        <div className="glass-card todo-category">
          <ul className="todo-items-list">
            {items.map(item => (
              <li key={item.id} className={`todo-item${item.bought ? ' done' : ''}`}>
                <div className="todo-item-check" onClick={() => toggle(item.id)} style={{ cursor: 'pointer' }}>
                  {item.bought ? '✅' : <span className="todo-checkbox" />}
                </div>
                <div className="todo-item-body" onClick={() => toggle(item.id)} style={{ cursor: 'pointer' }}>
                  <div className="todo-item-title">{item.text}</div>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    {item.forWhom && <span style={{ fontSize: '0.76rem', color: 'var(--text-sub)' }}>👤 {item.forWhom}</span>}
                    {item.budget  && <span style={{ fontSize: '0.76rem', color: 'var(--text-sub)' }}>💴 {item.budget}</span>}
                  </div>
                </div>
                <button className="prep-delete-btn" onClick={() => remove(item.id)}>×</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {items.length > 0 && (
        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <button
            className="header-btn-ghost"
            style={{ fontSize: '0.8rem', color: 'var(--error)', borderColor: 'rgba(220,38,38,0.3)' }}
            onClick={() => { if (window.confirm('リストを全て削除しますか？')) setItems([]); }}
          >
            🗑️ リストを全削除
          </button>
        </div>
      )}
    </div>
  );
}

// ─── AI Chat Popup ───────────────────────────────────────────────────────────

const QUICK_QUESTIONS = [
  'チケットはいつ買えばいい？',
  '雨の日の持ち物は？',
  'お土産の予算目安は？',
  '子連れで注意することは？',
];

function AIChatPopup({ config }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'こんにちは！ジミニーです🦗 ディズニー旅行の準備について何でも聞いてください！' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    const newMessages = [...messages, { role: 'user', content }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/prep-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, context: config }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.reply || 'エラーが発生しました。もう一度お試しください。',
      }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '通信エラーが発生しました。' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        className={`ai-chat-fab${open ? ' open' : ''}`}
        onClick={() => setOpen(o => !o)}
        title="AIアシスタントに相談"
      >
        {open ? '✕' : '🦗'}
      </button>

      {open && (
        <div className="ai-chat-popup">
          <div className="ai-chat-header">
            <span>🦗 ジミニーAIアシスタント</span>
            <button className="ai-chat-close" onClick={() => setOpen(false)}>✕</button>
          </div>

          <div className="ai-chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`ai-chat-msg ${msg.role}`}>
                {msg.role === 'assistant' && <span className="ai-chat-avatar">🦗</span>}
                <div className="ai-chat-bubble">{msg.content}</div>
              </div>
            ))}
            {loading && (
              <div className="ai-chat-msg assistant">
                <span className="ai-chat-avatar">🦗</span>
                <div className="ai-chat-bubble ai-chat-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {messages.length <= 1 && (
            <div className="ai-chat-quick">
              {QUICK_QUESTIONS.map(q => (
                <button key={q} className="ai-chat-quick-btn" onClick={() => send(q)}>
                  {q}
                </button>
              ))}
            </div>
          )}

          <div className="ai-chat-input-row">
            <input
              className="ai-chat-input"
              placeholder="メッセージを入力..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              disabled={loading}
            />
            <button
              className="ai-chat-send"
              onClick={() => send()}
              disabled={!input.trim() || loading}
            >
              送信
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ─── No-config empty state ────────────────────────────────────────────────────

// ─── Apply helpers (write AI proposals to localStorage) ──────────────────────

function applyTodoProposal(cfg, items) {
  const key = storageKey(cfg.region, cfg.parks, cfg.tripType, cfg.visitDate);
  const customKey = `${key}_custom`;
  const existing = (() => { try { return JSON.parse(localStorage.getItem(customKey) || '[]'); } catch { return []; } })();
  const newItems = items.map((item, i) => ({
    ...item,
    id: `ai_todo_${Date.now()}_${i}`,
  }));
  localStorage.setItem(customKey, JSON.stringify([...existing, ...newItems]));
}

function applyPackingProposal(items) {
  const existing = (() => { try { return JSON.parse(localStorage.getItem('packing_list_v2') || 'null') || DEFAULT_PACKING; } catch { return DEFAULT_PACKING; } })();
  const newItems = items.map((item, i) => ({ ...item, id: `ai_pk_${Date.now()}_${i}`, checked: false }));
  localStorage.setItem('packing_list_v2', JSON.stringify([...existing, ...newItems]));
}

function applySouvenirProposal(items) {
  const existing = (() => { try { return JSON.parse(localStorage.getItem('souvenir_list_v1') || '[]'); } catch { return []; } })();
  const newItems = items.map((item, i) => ({
    id: `sv_ai_prop_${Date.now()}_${i}`,
    text: item.name,
    forWhom: '',
    budget: item.priceRange,
    bought: false,
  }));
  localStorage.setItem('souvenir_list_v1', JSON.stringify([...existing, ...newItems]));
}

function applyBudgetProposal(park, budgetData) {
  if (!park) return;
  const key = `budget_${park}`;
  const stored = (() => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } })();
  const cats = stored.cats || {};
  ['ticket', 'food', 'goods', 'photo', 'transport'].forEach(id => {
    if (!cats[id]) cats[id] = { limit: '', planned: '', actual: '' };
    if (budgetData[id] != null) cats[id].planned = String(budgetData[id]);
  });
  localStorage.setItem(key, JSON.stringify({ ...stored, cats }));
}

// ─── Proposal Screen ──────────────────────────────────────────────────────────

const PROPOSAL_SECTIONS = [
  { id: 'todo',     icon: '✅', label: 'ToDo追加提案' },
  { id: 'packing',  icon: '🎒', label: '持ち物追加提案' },
  { id: 'souvenir', icon: '🎁', label: 'お土産候補' },
  { id: 'budget',   icon: '💰', label: '予算目安' },
];

const BUDGET_CAT_LABELS = {
  ticket: '入園チケット 🎫', food: '食費 🍔', goods: 'グッズ 🧸',
  photo: 'フォト・体験 📸', transport: 'ホテル・交通 🚂',
};

function ProposalScreen({ proposals, config, onFinish }) {
  const [applied, setApplied] = useState(new Set());
  const primaryPark = config?.parks?.[0] || null;

  const handleApply = (sectionId) => {
    if (applied.has(sectionId)) return;
    if (sectionId === 'todo'     && proposals.todo)     applyTodoProposal(config, proposals.todo);
    if (sectionId === 'packing'  && proposals.packing)  applyPackingProposal(proposals.packing);
    if (sectionId === 'souvenir' && proposals.souvenir) applySouvenirProposal(proposals.souvenir);
    if (sectionId === 'budget'   && proposals.budget)   applyBudgetProposal(primaryPark, proposals.budget);
    setApplied(prev => new Set([...prev, sectionId]));
  };

  const handleApplyAll = () => {
    PROPOSAL_SECTIONS.forEach(s => handleApply(s.id));
  };

  return (
    <div className="glass-card" style={{ padding: '1.5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
        <div style={{ fontSize: '1.6rem', marginBottom: '0.3rem' }}>🤖</div>
        <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>AIがプランを提案しました</div>
        <div style={{ fontSize: '0.83rem', color: 'var(--text-sub)', marginTop: '0.3rem' }}>
          各セクションを確認して「適用する」を押すと、対応するリストに追加されます
        </div>
      </div>

      {PROPOSAL_SECTIONS.map(section => {
        const items = proposals[section.id];
        const isApplied = applied.has(section.id);
        const isEmpty = !items || (Array.isArray(items) ? items.length === 0 : Object.keys(items).length === 0);
        if (isEmpty) return null;

        return (
          <div key={section.id} className="proposal-section">
            <div className="proposal-section-header">
              <span className="proposal-section-title">{section.icon} {section.label}</span>
              <button
                className={`proposal-apply-btn${isApplied ? ' applied' : ''}`}
                onClick={() => handleApply(section.id)}
                disabled={isApplied}
              >
                {isApplied ? '✅ 適用済み' : '適用する'}
              </button>
            </div>

            {/* todo */}
            {section.id === 'todo' && Array.isArray(items) && (
              <ul className="proposal-list">
                {items.map((item, i) => (
                  <li key={i} className="proposal-list-item">
                    <span className="proposal-priority">{item.priority === 'high' ? '🔴' : '🔵'}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.title}</div>
                      {item.detail && <div style={{ fontSize: '0.76rem', color: 'var(--text-sub)' }}>{item.detail}</div>}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {/* packing */}
            {section.id === 'packing' && Array.isArray(items) && (
              <ul className="proposal-list">
                {items.map((item, i) => (
                  <li key={i} className="proposal-list-item">
                    <span>🎒</span>
                    <span style={{ fontSize: '0.88rem' }}>{item.text}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* souvenir */}
            {section.id === 'souvenir' && Array.isArray(items) && (
              <ul className="proposal-list">
                {items.map((item, i) => (
                  <li key={i} className="proposal-list-item">
                    <span>🎁</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.name}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-sub)' }}>
                        {item.reason}　<span style={{ color: 'var(--primary)', fontWeight: 600 }}>{item.priceRange}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {/* budget */}
            {section.id === 'budget' && !Array.isArray(items) && (
              <ul className="proposal-list">
                {Object.entries(items).map(([id, val]) => (
                  <li key={id} className="proposal-list-item proposal-budget-row">
                    <span style={{ fontSize: '0.85rem', flex: 1 }}>{BUDGET_CAT_LABELS[id] || id}</span>
                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>
                      ¥{Number(val).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}

      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
        <button
          className="header-btn-primary"
          style={{ flex: 1 }}
          onClick={() => { handleApplyAll(); setTimeout(onFinish, 200); }}
        >
          ✨ 全て適用する
        </button>
        <button className="header-btn-ghost" onClick={onFinish}>
          スキップ
        </button>
      </div>
    </div>
  );
}

function NoConfigState({ onStart }) {
  return (
    <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗺️</div>
      <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>
        プランがまだ設定されていません
      </div>
      <div style={{ color: 'var(--text-sub)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
        ウィザードで旅行情報を入力すると、ToDo・持ち物・お土産・予算が連動して管理できます
      </div>
      <button className="header-btn-primary" style={{ padding: '0.8rem 2rem' }} onClick={onStart}>
        ✨ プランを作成する
      </button>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function TodoPage() {
  const [activeTab, setActiveTab] = useState('todo');
  const [config, setConfig] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CONFIG_KEY) || 'null'); }
    catch { return null; }
  });
  const [showWizard, setShowWizard] = useState(true);
  const [proposalLoading, setProposalLoading] = useState(false);
  const [proposals, setProposals] = useState(null);

  const handleWizardComplete = async (wizInputs) => {
    const cfg = {
      groupType:  wizInputs.groupType,
      groupSize:  wizInputs.groupSize,
      parks:      wizInputs.parks,
      region:     wizInputs.region,
      tripType:   wizInputs.tripType,
      visitDate:  wizInputs.visitDate,
      visitStart: wizInputs.visitStart,
      visitEnd:   wizInputs.visitEnd,
      purpose:    wizInputs.purpose,
      pace:       wizInputs.pace,
    };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    setConfig(cfg);
    setShowWizard(false);
    setProposals(null);
    setProposalLoading(true);
    try {
      const res = await fetch('/api/prep-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'plan', ...cfg }),
      });
      const data = await res.json();
      if (!data.error) setProposals(data);
    } catch {}
    finally { setProposalLoading(false); }
  };

  const handleEdit = () => { setShowWizard(true); setProposals(null); };

  const primaryPark = config?.parks?.[0] || null;

  return (
    <div style={{ width: '100%' }}>
      {showWizard && (
        <WizardModal
          onComplete={handleWizardComplete}
          onClose={() => setShowWizard(false)}
          existingConfig={config}
        />
      )}

      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: '0.4rem', color: 'var(--text)' }}>
          🗂️ 事前準備
        </h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.93rem', margin: 0 }}>
          ToDo・持ち物・お土産・予算をまとめて管理
        </p>
      </div>

      {!config ? (
        <NoConfigState onStart={() => setShowWizard(true)} />
      ) : proposalLoading ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.8rem' }}>🤖</div>
          <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>AIがプランを生成中...</div>
          <div style={{ color: 'var(--text-sub)', fontSize: '0.85rem' }}>旅行情報を基に各タブの提案を作成しています</div>
        </div>
      ) : proposals ? (
        <ProposalScreen
          proposals={proposals}
          config={config}
          onFinish={() => setProposals(null)}
        />
      ) : (
        <>
          <TabBar active={activeTab} onChange={setActiveTab} />

          <div style={{ marginTop: '1.25rem' }}>
            {activeTab === 'todo' && (
              <TodoList config={config} onEdit={handleEdit} />
            )}
            {activeTab === 'packing' && (
              <PackingList config={config} onEdit={handleEdit} />
            )}
            {activeTab === 'souvenir' && (
              <SouvenirList config={config} onEdit={handleEdit} />
            )}
            {activeTab === 'budget' && (
              <>
                <ConfigSummary config={config} onEdit={handleEdit} />
                <BudgetSection park={primaryPark} groupSize={config.groupSize} />
              </>
            )}
            {activeTab === 'plan' && (
              <div style={{ margin: '0 -4px' }}>
                <PlanPage prepConfig={config} />
              </div>
            )}
          </div>
        </>
      )}

      <AIChatPopup config={config} />
    </div>
  );
}
