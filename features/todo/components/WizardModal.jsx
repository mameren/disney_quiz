'use client';
import React, { useState } from 'react';
import { REGIONS, TRIP_TYPES } from '@/features/todo/todoItems';
import { GROUP_TYPES, GROUP_SIZES, PURPOSES, PACES, PARK_GROUPS, calcTripType, TRIP_TYPE_LABELS } from '../todoConstants';

export function WizardListSelect({ options, value, onChange }) {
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

export function WizardMultiSelect({ options, values, onChange }) {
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

export function WizardModal({ onComplete, onClose, existingConfig }) {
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
