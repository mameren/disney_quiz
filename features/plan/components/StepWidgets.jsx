'use client';
import React from 'react';

export const StepProgress = ({ current, total }) => (
  <div className="plan-steps">
    {Array.from({ length: total }, (_, i) => (
      <React.Fragment key={i}>
        <div className={`plan-step-dot ${i < current ? 'done' : i === current ? 'active' : ''}`}>
          {i < current ? '✓' : i + 1}
        </div>
        {i < total - 1 && <div className={`plan-step-line ${i < current ? 'done' : ''}`} />}
      </React.Fragment>
    ))}
  </div>
);

export const OptionCard = ({ item, selected, onClick, wide }) => (
  <div
    className={`plan-option-card ${selected ? 'selected' : ''} ${wide ? 'wide' : ''}`}
    onClick={() => onClick(item.id)}
    role="button" tabIndex={0}
    onKeyDown={(e) => e.key === 'Enter' && onClick(item.id)}
  >
    <span className="plan-option-icon">{item.icon}</span>
    <div className="plan-option-text">
      <span className="plan-option-label">{item.label}</span>
      {item.desc && <span className="plan-option-desc">{item.desc}</span>}
    </div>
  </div>
);

export const StepScreen = ({ title, subtitle, items, selected, onSelect, cols }) => (
  <>
    <h2 className="title plan-step-title">{title}</h2>
    {subtitle && <p className="subtitle" style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>{subtitle}</p>}
    <div className={`plan-option-grid ${cols === 2 ? 'cols-2' : ''}`}>
      {items.map(item => (
        <OptionCard key={item.id} item={item} selected={selected === item.id} onClick={onSelect} />
      ))}
    </div>
  </>
);

// ─── AI Plan Result ───────────────────────────────────────────────────────────
