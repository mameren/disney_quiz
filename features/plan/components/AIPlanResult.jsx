'use client';
import { useState, useEffect } from 'react';
import { useSession } from '@/lib/auth-client';
import { savePlanHistory } from '@/features/plan/planService';
import { GROUP_TYPES, ALL_PARKS, PURPOSES, DURATIONS } from '../planConstants';
import { findLabel } from '../planUtils';
import { BudgetSection } from './PlanBudgetSection';

export const AIPlanResult = ({ plan: initialPlan, inputs, onReset, onHome }) => {
  const [currentPlan, setCurrentPlan] = useState(initialPlan);
  const [modPrompt, setModPrompt]     = useState('');
  const [modifying, setModifying]     = useState(false);
  const [saved, setSaved]             = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    if (!session?.user) return;
    savePlanHistory(session.user.id, inputs, currentPlan.schedule)
      .then(() => setSaved(true))
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleModify = async () => {
    if (!modPrompt.trim() || modifying) return;
    setModifying(true);
    try {
      const res = await fetch('/api/plan/modify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: currentPlan, request: modPrompt, context: { park: inputs.park } }),
      });
      const data = await res.json();
      if (data.plan) { setCurrentPlan(data.plan); setModPrompt(''); }
    } catch {}
    finally { setModifying(false); }
  };

  const renderSlot = (slot, i) => {
    if (slot.type === 'section') {
      return (
        <div key={i} className="plan-section-header">
          <span className="plan-section-label">{slot.label}</span>
          {slot.sublabel && <span className="plan-section-sub">{slot.sublabel}</span>}
        </div>
      );
    }
    const icon = slot.type === 'restaurant' ? '🍽️' : slot.type === 'show' ? '🎭' : '🎢';
    const cls  = `plan-item${slot.type === 'restaurant' ? ' plan-item-rest' : slot.type === 'show' ? ' plan-item-show' : ''}`;
    return (
      <div key={i} className={cls}>
        <div className="plan-item-main-row">
          <div className="plan-item-time">{slot.time}</div>
          <div className="plan-item-body">
            <div className="plan-item-name">{icon} {slot.name}</div>
            <div className="plan-item-meta">
              {slot.location  && <span className="plan-meta-tag">📍 {slot.location}</span>}
              {slot.wait      && <span className="plan-meta-tag">⏱️ {slot.wait}</span>}
              {slot.duration  && <span className="plan-meta-tag">🕐 {slot.duration}</span>}
              {slot.priceRange && <span className="plan-meta-tag">💰 {slot.priceRange}</span>}
            </div>
            {slot.tip && <div className="plan-item-tip">💡 {slot.tip}</div>}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="app-container" style={{ paddingTop: 'clamp(12px, 3vh, 40px)', paddingBottom: '30px' }}>
      <div className="glass-card plan-card">
        <div className="plan-result-header">
          <div>
            <h2 className="title" style={{ fontSize: '2rem', marginBottom: 0 }}>📅 AIプラン</h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--primary)', opacity: 0.9 }}>✨ インターネット情報でAI生成</span>
            {saved && <span style={{ fontSize: '0.75rem', color: '#4ade80', opacity: 0.8, marginLeft: '8px' }}>💾 保存済み</span>}
          </div>
        </div>

        {currentPlan.info && (
          <div className="plan-ai-info">
            <span className="plan-ai-info-icon">🌐</span>
            <span>{currentPlan.info}</span>
          </div>
        )}

        <div className="plan-badges">
          <span className="plan-badge">{findLabel(GROUP_TYPES, inputs.groupType)?.icon} {findLabel(GROUP_TYPES, inputs.groupType)?.label}</span>
          <span className="plan-badge">{findLabel(ALL_PARKS, inputs.park)?.icon} {findLabel(ALL_PARKS, inputs.park)?.label}</span>
          <span className="plan-badge">{findLabel(PURPOSES, inputs.purpose)?.icon} {findLabel(PURPOSES, inputs.purpose)?.label}</span>
          <span className="plan-badge">{findLabel(DURATIONS, inputs.duration)?.label}</span>
        </div>

        <div className="plan-timeline">
          {(currentPlan.schedule || []).map((slot, i) => renderSlot(slot, i))}
        </div>

        {(currentPlan.tips || []).length > 0 && (
          <div className="plan-tips-container">
            <h3 className="plan-tips-title">💡 AIからのアドバイス</h3>
            <div className="plan-tips">
              {currentPlan.tips.map((tip, i) => (
                <div key={i} className="plan-tip-item">
                  <span className="plan-tip-icon">{tip.icon}</span>
                  <span className="plan-tip-text">{tip.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="plan-ai-modify">
          <h3 className="plan-ai-modify-title">🤖 AIにプランを修正してもらう</h3>
          <p className="plan-ai-modify-hint">例：「もっとショーを増やして」「食事の時間を午後にして」「子供向けに変更して」</p>
          <div className="plan-ai-modify-row">
            <input
              className="plan-ai-modify-input"
              type="text"
              value={modPrompt}
              onChange={e => setModPrompt(e.target.value)}
              placeholder="修正内容を日本語で入力..."
              disabled={modifying}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleModify()}
            />
            <button
              className="plan-ai-modify-btn"
              onClick={handleModify}
              disabled={!modPrompt.trim() || modifying}
            >
              {modifying ? '...' : '送信'}
            </button>
          </div>
          {modifying && <p className="plan-ai-modifying">🔄 AIがプランを修正中...</p>}
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '28px', flexWrap: 'wrap' }}>
          <button className="start-btn" onClick={onReset} style={{ flex: 1, fontSize: '1rem', padding: '15px', minWidth: '140px' }}>
            🔄 もう一度作る
          </button>
          <button onClick={onHome} className="option-btn" style={{ flex: 1, padding: '15px', fontSize: '1rem', minWidth: '140px' }}>
            🏠 ホームへ
          </button>
        </div>
      </div>
      <BudgetSection inputs={inputs} />
    </div>
  );
};

// ─── SNS Share ────────────────────────────────────────────────────────────────
