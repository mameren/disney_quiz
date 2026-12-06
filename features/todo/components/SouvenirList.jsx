'use client';
import { useState, useEffect } from 'react';
import { ConfigSummary } from './TodoWidgets';

export function SouvenirList({ config, onEdit }) {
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
      const res = await fetch('/api/prep/souvenir', {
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
