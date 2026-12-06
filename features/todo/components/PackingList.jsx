'use client';
import { useState, useMemo, useEffect } from 'react';
import { ConfigSummary } from './TodoWidgets';

export const PACKING_CATS = [
  { id: 'ticket',   label: 'チケット・予約', icon: '🎫' },
  { id: 'clothing', label: '服装・小物',     icon: '👕' },
  { id: 'health',   label: '健康・衛生',     icon: '💊' },
  { id: 'tech',     label: '電子機器',       icon: '📱' },
  { id: 'money',    label: 'お金・支払い',   icon: '💳' },
  { id: 'other',    label: 'その他',         icon: '🎒' },
];

export const DEFAULT_PACKING = [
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

export function PackingList({ config, onEdit }) {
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
