'use client';
import { useState, useMemo, useEffect } from 'react';
import { TODO_ITEMS, CATEGORIES } from '@/features/todo/todoItems';
import { getDeadlineInfo, storageKey, ConfigSummary } from './TodoWidgets';

export function TodoList({ config, onEdit }) {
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
