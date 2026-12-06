'use client';
import { useState } from 'react';
import { storageKey } from './TodoWidgets';
import { DEFAULT_PACKING } from './PackingList';

export function applyTodoProposal(cfg, items) {
  const key = storageKey(cfg.region, cfg.parks, cfg.tripType, cfg.visitDate);
  const customKey = `${key}_custom`;
  const existing = (() => { try { return JSON.parse(localStorage.getItem(customKey) || '[]'); } catch { return []; } })();
  const newItems = items.map((item, i) => ({
    ...item,
    id: `ai_todo_${Date.now()}_${i}`,
  }));
  localStorage.setItem(customKey, JSON.stringify([...existing, ...newItems]));
}

export function applyPackingProposal(items) {
  const existing = (() => { try { return JSON.parse(localStorage.getItem('packing_list_v2') || 'null') || DEFAULT_PACKING; } catch { return DEFAULT_PACKING; } })();
  const newItems = items.map((item, i) => ({ ...item, id: `ai_pk_${Date.now()}_${i}`, checked: false }));
  localStorage.setItem('packing_list_v2', JSON.stringify([...existing, ...newItems]));
}

export function applySouvenirProposal(items) {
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

export function applyBudgetProposal(park, budgetData) {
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

export const PROPOSAL_SECTIONS = [
  { id: 'todo',     icon: '✅', label: 'ToDo追加提案' },
  { id: 'packing',  icon: '🎒', label: '持ち物追加提案' },
  { id: 'souvenir', icon: '🎁', label: 'お土産候補' },
  { id: 'budget',   icon: '💰', label: '予算目安' },
];

export const BUDGET_CAT_LABELS = {
  ticket: '入園チケット 🎫', food: '食費 🍔', goods: 'グッズ 🧸',
  photo: 'フォト・体験 📸', transport: 'ホテル・交通 🚂',
};

export function ProposalScreen({ proposals, config, onFinish }) {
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
