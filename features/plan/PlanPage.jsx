'use client';
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from '@/lib/navigation';
import { REGIONS, TRIP_TYPES } from '@/features/todo/todoItems';
import { GROUP_TYPES, GROUP_SIZES, DESTINATIONS, PARKS_BY_DEST, PURPOSES, PACES, DURATIONS, SHOWS, TIME_OPTIONS, STEP_LABELS } from './planConstants';
import { generatePlan } from './generatePlan';
import { estimateAndSaveBudget } from './planUtils';
import { StepProgress, OptionCard, StepScreen } from './components/StepWidgets';
import { AIPlanResult } from './components/AIPlanResult';
import { PlanResultScreen } from './components/PlanResultScreen';
import { derivePlanInputs, PLAN_CACHE_KEY, getPlanCacheKey } from './planCache';

function PlanPage({ prepConfig }) {
  const navigate = useNavigate();
  const [step, setStep]           = useState(1);
  const [inputs, setInputs]       = useState({
    groupType: null, groupSize: null, destination: null, park: null,
    region: null, tripType: null, visitDate: '',
    purpose: null, pace: null, duration: null,
    selectedShows: [],
  });
  const [plan, setPlan]           = useState(null);
  const [planType, setPlanType]   = useState(null); // 'ai' | 'local'
  const [generating, setGenerating] = useState(false);

  const update = (key, val) => setInputs(prev => ({ ...prev, [key]: val }));

  const toggleShow = (show) => {
    const exists = inputs.selectedShows.find(s => s.id === show.id);
    update('selectedShows', exists
      ? inputs.selectedShows.filter(s => s.id !== show.id)
      : [...inputs.selectedShows, { id: show.id, show, time: show.defaultTime }]
    );
  };

  const updateShowTime = (id, time) =>
    update('selectedShows', inputs.selectedShows.map(s => s.id === id ? { ...s, time } : s));

  // ── Auto-generate from prepConfig (事前準備ウィザード連動) ──────────────────
  const runGeneration = useCallback(async (planInputs) => {
    setGenerating(true);
    setPlan(null);
    try {
      const res = await fetch('/api/plan/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(planInputs),
      });
      const data = await res.json();
      if (data.plan) {
        setPlan(data.plan);
        setPlanType('ai');
        localStorage.setItem(PLAN_CACHE_KEY, JSON.stringify({
          key: getPlanCacheKey(planInputs), plan: data.plan, planType: 'ai',
        }));
        // BudgetSection マウント前に予算を自動入力
        estimateAndSaveBudget(data.plan.schedule, planInputs, true);
      } else throw new Error(data.error || 'AI生成失敗');
    } catch {
      const localPlan = generatePlan(planInputs);
      setPlan(localPlan);
      setPlanType('local');
      localStorage.setItem(PLAN_CACHE_KEY, JSON.stringify({
        key: getPlanCacheKey(planInputs), plan: localPlan, planType: 'local',
      }));
      // BudgetSection マウント前に予算を自動入力
      estimateAndSaveBudget(localPlan.slots, planInputs, false);
    } finally {
      localStorage.setItem('jiminy_plan_inputs', JSON.stringify(planInputs));
      setGenerating(false);
      setStep(8);
    }
  }, []);

  useEffect(() => {
    if (!prepConfig) return;
    const derived = derivePlanInputs(prepConfig);
    if (!derived) return;

    setInputs(derived);

    // キャッシュヒット → 即表示（予算も再連動）
    try {
      const cached = JSON.parse(localStorage.getItem(PLAN_CACHE_KEY) || 'null');
      if (cached?.key === getPlanCacheKey(derived) && cached.plan) {
        setPlan(cached.plan);
        setPlanType(cached.planType || 'local');
        const isAI = cached.planType === 'ai';
        const cachedSlots = isAI ? cached.plan.schedule : cached.plan.slots;
        estimateAndSaveBudget(cachedSlots, derived, isAI);
        setStep(8);
        return;
      }
    } catch {}

    runGeneration(derived);
  // prepConfig の実質的な変更（パーク・目的・ペース）のみ再実行
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prepConfig?.parks?.[0], prepConfig?.groupType, prepConfig?.purpose, prepConfig?.pace]);

  const canNext = () => {
    if (step === 1) return !!inputs.groupType;
    if (step === 2) return !!inputs.groupSize && !!inputs.destination && !!inputs.park;
    if (step === 3) return !!inputs.region && !!inputs.tripType;
    if (step === 4) return !!inputs.purpose;
    if (step === 5) return !!inputs.pace;
    if (step === 6) return !!inputs.duration;
    if (step === 7) return true;
    return false;
  };

  const handleNext = async () => {
    if (step < 7) { setStep(s => s + 1); return; }
    await runGeneration(inputs);
  };

  const handleBack = () => {
    if (step > 1) setStep(s => s - 1);
    else navigate('/');
  };

  const handleReset = () => {
    if (prepConfig) {
      // 事前準備タブから呼ばれた場合はキャッシュを消して再生成
      localStorage.removeItem(PLAN_CACHE_KEY);
      const derived = derivePlanInputs(prepConfig);
      if (derived) { setInputs(derived); runGeneration(derived); return; }
    }
    setStep(1);
    setInputs({ groupType: null, groupSize: null, destination: null, park: null, region: null, tripType: null, visitDate: '', purpose: null, pace: null, duration: null, selectedShows: [] });
    setPlan(null);
    setPlanType(null);
  };

  if (generating) {
    return (
      <div className="app-container" style={{ paddingTop: 'clamp(12px, 3vh, 40px)' }}>
        <div className="glass-card plan-card">
          <div className="plan-generating">
            <div className="plan-generating-icon">✨</div>
            <h2 className="plan-generating-title">プランを生成中…</h2>
            <p className="plan-generating-sub">最新情報を検索しています</p>
            <div className="plan-generating-dots"><span /><span /><span /></div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 8 && plan) {
    if (planType === 'ai') {
      return <AIPlanResult plan={plan} inputs={inputs} onReset={handleReset} onHome={() => navigate('/')} />;
    }
    return <PlanResultScreen plan={plan} inputs={inputs} onReset={handleReset} onHome={() => navigate('/')} />;
  }

  return (
    <div className="app-container" style={{ paddingTop: 'clamp(12px, 3vh, 40px)' }}>
      <div className="glass-card plan-card">

        {/* Header */}
        <div className="plan-header-row">
          <button onClick={handleBack} className="plan-back-btn">← 戻る</button>
          <div className="plan-header-title">プラン作成</div>
          <span className="plan-header-count">{step} / 7</span>
        </div>

        <StepProgress current={step - 1} total={7} />
        <p className="plan-step-label-text">{STEP_LABELS[step - 1]}</p>

        <div className="plan-step-content">
          {step === 1 && (
            <StepScreen title="誰と行きますか？" subtitle="グループの雰囲気に合わせたプランを作ります"
              items={GROUP_TYPES} selected={inputs.groupType} onSelect={(id) => update('groupType', id)} />
          )}

          {step === 2 && (
            <>
              <h2 className="title plan-step-title">人数と行き先を選択</h2>
              <div className="selection-group">
                <label className="label">何人で行く？</label>
                <div className="plan-option-grid">
                  {GROUP_SIZES.map(s => <OptionCard key={s.id} item={s} selected={inputs.groupSize === s.id} onClick={(id) => update('groupSize', id)} />)}
                </div>
              </div>
              <div className="selection-group">
                <label className="label">どのリゾート？</label>
                <div className="plan-option-grid cols-2">
                  {DESTINATIONS.map(d => (
                    <OptionCard key={d.id} item={d} selected={inputs.destination === d.id}
                      onClick={(id) => { update('destination', id); update('park', null); }} wide />
                  ))}
                </div>
              </div>
              {inputs.destination && (
                <div className="selection-group">
                  <label className="label">どのパーク？</label>
                  <div className="plan-option-grid cols-2">
                    {PARKS_BY_DEST[inputs.destination].map(p => (
                      <OptionCard key={p.id} item={p} selected={inputs.park === p.id} onClick={(id) => update('park', id)} wide />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="title plan-step-title">旅行の詳細を教えてください</h2>
              <p className="subtitle" style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>
                事前準備・持ち物・予算の自動設定に使います
              </p>
              <div className="selection-group">
                <label className="label">🏠 自宅の地域</label>
                <div className="plan-option-grid">
                  {REGIONS.map(r => (
                    <OptionCard key={r.id} item={r} selected={inputs.region === r.id} onClick={id => update('region', id)} />
                  ))}
                </div>
              </div>
              <div className="selection-group" style={{ marginTop: '1.5rem' }}>
                <label className="label">📅 旅行タイプ</label>
                <div className="plan-option-grid cols-2">
                  {TRIP_TYPES.map(t => (
                    <OptionCard key={t.id} item={t} selected={inputs.tripType === t.id} onClick={id => update('tripType', id)} wide />
                  ))}
                </div>
              </div>
              <div className="selection-group" style={{ marginTop: '1.5rem' }}>
                <label className="label">
                  🗓️ 訪問予定日
                  <span style={{ fontWeight: 400, fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', marginLeft: '0.5rem' }}>
                    （任意・入力するとToDoの締め切りを自動計算）
                  </span>
                </label>
                <input
                  type="date"
                  className="todo-date-input"
                  value={inputs.visitDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => update('visitDate', e.target.value)}
                  style={{ marginTop: '0.5rem' }}
                />
              </div>
            </>
          )}

          {step === 4 && (
            <StepScreen title="何を目的にしてる？" subtitle="スタイルに合わせてプランを最適化します"
              items={PURPOSES} selected={inputs.purpose} onSelect={(id) => update('purpose', id)} />
          )}

          {step === 5 && (
            <StepScreen title="ペースはどのくらい？" subtitle="「何を履いてきた？」が目安です"
              items={PACES} selected={inputs.pace} onSelect={(id) => update('pace', id)} />
          )}

          {step === 6 && (
            <StepScreen title="何時間楽しむ？" subtitle="滞在時間に合わせたボリュームで作ります"
              items={DURATIONS} selected={inputs.duration} onSelect={(id) => update('duration', id)} cols={2} />
          )}

          {step === 7 && (
            <div>
              <h2 className="title plan-step-title">ショー・パレード</h2>
              <p className="subtitle" style={{ marginBottom: '1rem', fontSize: '0.88rem' }}>
                見たいショーをONにして、公式サイトで確認した公演開始時間を選択してください
              </p>
              <div className="plan-show-list">
                {(SHOWS[inputs.park] || []).map(show => {
                  const sel = inputs.selectedShows.find(s => s.id === show.id);
                  return (
                    <div key={show.id} className={`plan-show-card${sel ? ' selected' : ''}`}>
                      <div className="plan-show-toggle" onClick={() => toggleShow(show)}>
                        <span className="plan-show-icon">{show.icon}</span>
                        <div className="plan-show-info">
                          <span className="plan-show-name">{show.name}</span>
                          <span className="plan-show-meta">
                            {show.type === 'parade' ? 'パレード' : 'ショー'} · 約{show.duration}分 · {show.prepTime}分前から場所取り
                          </span>
                        </div>
                        <div className={`plan-show-check${sel ? ' on' : ''}`}>{sel ? '✓' : ''}</div>
                      </div>
                      {sel && (
                        <div className="plan-show-time-row">
                          <label className="plan-show-time-label">公演開始時間</label>
                          <select value={sel.time} onChange={e => updateShowTime(show.id, e.target.value)}
                            className="plan-show-time-select">
                            {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="plan-show-skip-note">ショーを選ばなくてもプランは作成されます</p>
            </div>
          )}
        </div>

        <button className="start-btn" disabled={!canNext()}
          style={{ opacity: canNext() ? 1 : 0.35, marginTop: '24px' }} onClick={handleNext}>
          {step === 7 ? '✨ プランを生成する！' : '次へ →'}
        </button>
      </div>
    </div>
  );
}

export default PlanPage;
