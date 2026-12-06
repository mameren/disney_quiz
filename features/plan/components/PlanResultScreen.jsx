'use client';
import { useState, useEffect } from 'react';
import { facilities } from '@/features/shared/facilities';
import { useSession } from '@/lib/auth-client';
import { savePlanHistory } from '@/features/plan/planService';
import { GROUP_TYPES, GROUP_SIZES, ALL_PARKS, PURPOSES, PACES, DURATIONS, TIME_OPTIONS } from '../planConstants';
import { priceLabel, waitLabel, waitColor, findLabel } from '../planUtils';
import { BudgetSection } from './PlanBudgetSection';
import { generateShareText, getSectionAddType } from '../shareUtils';

export const PlanResultScreen = ({ plan, inputs, onReset, onHome }) => {
  const [editMode, setEditMode]             = useState(false);
  const [editSlots, setEditSlots]           = useState(() => plan.slots.map((s, i) => ({ ...s, uid: i })));
  const [picker, setPicker]                 = useState({ open: false, type: 'attraction', sectionUid: null, mode: 'add', swapUid: null });
  const [pickerSearch, setPickerSearch]     = useState('');
  const [shareOpen, setShareOpen]           = useState(false);
  const [copied, setCopied]                 = useState(false);
  const [editingTimeUid, setEditingTimeUid] = useState(null);
  const [saved, setSaved]                   = useState(false);
  const { data: session } = useSession();
  const { tips } = plan;

  // ログイン済みならプラン生成直後に自動保存
  useEffect(() => {
    if (!session?.user) return;
    savePlanHistory(session.user.id, inputs, plan.slots)
      .then(() => setSaved(true))
      .catch(() => {}); // サイレントに失敗
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const usedItemIds = new Set(editSlots.filter(s => s.item).map(s => s.item.id));

  const deleteSlot = (uid) => setEditSlots(prev => prev.filter(s => s.uid !== uid));

  const moveSlot = (uid, dir) => {
    setEditSlots(prev => {
      const idx = prev.findIndex(s => s.uid === uid);
      if (idx === -1) return prev;
      const next = [...prev];
      if (dir === 'up') {
        if (idx === 0 || next[idx - 1].type === 'section') return prev;
        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      } else {
        if (idx >= next.length - 1 || next[idx + 1].type === 'section') return prev;
        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      }
      return next;
    });
  };

  const updateSlotTime = (uid, newTime) =>
    setEditSlots(prev => prev.map(s => s.uid === uid ? { ...s, time: newTime } : s));

  const openPicker = (sectionUid, type) => {
    setPickerSearch('');
    setPicker({ open: true, type, sectionUid, mode: 'add', swapUid: null });
  };

  const openSwapPicker = (uid, type) => {
    setPickerSearch('');
    const pickerType = type === 'show' ? 'attraction' : type;
    setPicker({ open: true, type: pickerType, sectionUid: null, mode: 'swap', swapUid: uid });
  };

  const addItem = (facilityItem) => {
    if (picker.mode === 'swap') {
      setEditSlots(prev => prev.map(s =>
        s.uid === picker.swapUid ? { ...s, type: facilityItem.type, item: facilityItem } : s
      ));
    } else {
      const newSlot = { uid: Date.now() + Math.random(), type: facilityItem.type, item: facilityItem, time: '+' };
      setEditSlots(prev => {
        const sIdx = prev.findIndex(s => s.uid === picker.sectionUid);
        let ins = prev.length;
        for (let i = sIdx + 1; i < prev.length; i++) { if (prev[i].type === 'section') { ins = i; break; } }
        const next = [...prev]; next.splice(ins, 0, newSlot); return next;
      });
    }
    setPicker(p => ({ ...p, open: false }));
  };

  const handleShare = async () => {
    const text = generateShareText(editSlots, inputs);
    if (navigator.share) {
      try { await navigator.share({ title: 'ディズニー来園プラン', text }); return; } catch {}
    }
    setShareOpen(true);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generateShareText(editSlots, inputs));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const shareToTwitter = () => {
    const text = generateShareText(editSlots, inputs);
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareToLine = () => {
    const text = generateShareText(editSlots, inputs);
    window.open(`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(text)}`, '_blank');
  };

  const pickerItems = facilities
    .filter(f => f.type === picker.type && f.park === inputs.park)
    .filter(f => {
      if (picker.mode === 'swap') {
        const swapSlot = editSlots.find(s => s.uid === picker.swapUid);
        return !usedItemIds.has(f.id) || f.id === swapSlot?.item?.id;
      }
      return !usedItemIds.has(f.id);
    })
    .filter(f => !pickerSearch || f.name.includes(pickerSearch) || f.area.includes(pickerSearch));

  const renderTimeline = () => {
    const elements = [];
    let currentSectionUid = null;
    let currentSectionType = 'attraction';

    const renderTimeCell = (slot) => {
      if (!editMode) return <div className="plan-item-time">{slot.time}</div>;
      if (editingTimeUid === slot.uid) {
        return (
          <select
            className="plan-time-inline-select"
            value={slot.time === '+' ? TIME_OPTIONS[0] : slot.time}
            autoFocus
            onChange={e => { updateSlotTime(slot.uid, e.target.value); setEditingTimeUid(null); }}
            onBlur={() => setEditingTimeUid(null)}
          >
            {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        );
      }
      return (
        <button className="plan-edit-time-badge" onClick={() => setEditingTimeUid(slot.uid)}>
          {slot.time}<span className="plan-edit-time-pencil">✎</span>
        </button>
      );
    };

    const renderEditToolbar = (slot, canMoveUp, canMoveDown, showSwap = true) => (
      <div className="plan-edit-toolbar">
        {showSwap && (
          <button className="plan-edit-btn plan-edit-btn-swap" onClick={() => openSwapPicker(slot.uid, slot.type)}>
            🔄 変更
          </button>
        )}
        <div className="plan-edit-btn-row">
          <button className="plan-edit-btn plan-edit-btn-move" onClick={() => moveSlot(slot.uid, 'up')} disabled={!canMoveUp}>↑</button>
          <button className="plan-edit-btn plan-edit-btn-move" onClick={() => moveSlot(slot.uid, 'down')} disabled={!canMoveDown}>↓</button>
          <button className="plan-edit-btn plan-edit-btn-del" onClick={() => deleteSlot(slot.uid)}>🗑 削除</button>
        </div>
      </div>
    );

    editSlots.forEach((slot, i) => {
      if (slot.type === 'section') {
        if (editMode && currentSectionUid !== null) {
          elements.push(
            <button key={`add-${currentSectionUid}`} className="plan-add-btn"
              onClick={() => openPicker(currentSectionUid, currentSectionType)}>
              ＋ {currentSectionType === 'attraction' ? 'アトラクション' : 'レストラン'}を追加
            </button>
          );
        }
        currentSectionUid  = slot.uid;
        currentSectionType = getSectionAddType(slot.label);
        elements.push(
          <div key={`sec-${slot.uid}`} className="plan-section-header">
            <span className="plan-section-label">{slot.label}</span>
            {slot.sublabel && <span className="plan-section-sub">{slot.sublabel}</span>}
          </div>
        );
        return;
      }

      const canMoveUp   = i > 0 && editSlots[i - 1].type !== 'section';
      const canMoveDown = i < editSlots.length - 1 && editSlots[i + 1].type !== 'section';

      if (slot.type === 'show') {
        elements.push(
          <div key={`slot-${slot.uid}`} className={`plan-item plan-item-show${editMode ? ' plan-item-editable' : ''}`}>
            <div className="plan-item-main-row">
              {renderTimeCell(slot)}
              <div className="plan-item-body">
                <div className="plan-item-name">{slot.item.icon} {slot.item.name}</div>
                <div className="plan-item-meta">
                  <span className="plan-meta-tag">📍 {slot.item.venue}</span>
                  <span className="plan-meta-tag">⏱️ 約{slot.item.duration}分</span>
                </div>
                <div className="plan-item-tip show-prep-tip">⚠️ {slot.prepStartTime} から場所取りスタート</div>
              </div>
            </div>
            {editMode && renderEditToolbar(slot, canMoveUp, canMoveDown, false)}
          </div>
        );
      } else if (slot.type === 'attraction') {
        elements.push(
          <div key={`slot-${slot.uid}`} className={`plan-item${editMode ? ' plan-item-editable' : ''}`}>
            <div className="plan-item-main-row">
              {renderTimeCell(slot)}
              <div className="plan-item-body">
                <div className="plan-item-name">🎢 {slot.item.name}</div>
                <div className="plan-item-meta">
                  <span className="plan-meta-tag">📍 {slot.item.area}</span>
                  <span className="plan-meta-tag plan-wait-tag" style={{ color: waitColor(slot.item.waitTime) }}>
                    ⏱️ {waitLabel(slot.item.waitTime)}
                  </span>
                </div>
                {slot.tip && <div className="plan-item-tip">💡 {slot.tip}</div>}
              </div>
            </div>
            {editMode && renderEditToolbar(slot, canMoveUp, canMoveDown, true)}
          </div>
        );
      } else if (slot.type === 'restaurant') {
        elements.push(
          <div key={`slot-${slot.uid}`} className={`plan-item plan-item-rest${editMode ? ' plan-item-editable' : ''}`}>
            <div className="plan-item-main-row">
              {renderTimeCell(slot)}
              <div className="plan-item-body">
                <div className="plan-item-name">🍽️ {slot.item.name}</div>
                <div className="plan-item-meta">
                  <span className="plan-meta-tag">📍 {slot.item.area}</span>
                  <span className="plan-meta-tag">{priceLabel(slot.item.priceRange)}</span>
                  {slot.item.prioritySeating && <span className="plan-meta-tag plan-ps-tag">📅 Priority Seat対象</span>}
                </div>
              </div>
            </div>
            {editMode && renderEditToolbar(slot, canMoveUp, canMoveDown, true)}
          </div>
        );
      }
    });

    if (editMode && currentSectionUid !== null) {
      elements.push(
        <button key={`add-last-${currentSectionUid}`} className="plan-add-btn"
          onClick={() => openPicker(currentSectionUid, currentSectionType)}>
          ＋ {currentSectionType === 'attraction' ? 'アトラクション' : 'レストラン'}を追加
        </button>
      );
    }
    return elements;
  };

  return (
    <div className="app-container" style={{ paddingTop: 'clamp(12px, 3vh, 40px)', paddingBottom: '30px' }}>
      <div className="glass-card plan-card">

        {/* Title + buttons */}
        <div className="plan-result-header">
          <div>
            <h2 className="title" style={{ fontSize: '2rem', marginBottom: 0 }}>📅 あなたのプラン</h2>
            {saved && <span style={{ fontSize: '0.75rem', color: '#4ade80', opacity: 0.8 }}>💾 履歴に保存済み</span>}
          </div>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <button className="plan-share-btn" onClick={handleShare}>🔗 共有</button>
            <button className={`plan-edit-toggle${editMode ? ' active' : ''}`} onClick={() => setEditMode(e => !e)}>
              {editMode ? '✅ 完了' : '✏️ カスタマイズ'}
            </button>
          </div>
        </div>

        {/* Summary badges */}
        <div className="plan-badges">
          <span className="plan-badge">{findLabel(GROUP_TYPES, inputs.groupType)?.icon} {findLabel(GROUP_TYPES, inputs.groupType)?.label}</span>
          <span className="plan-badge">{findLabel(GROUP_SIZES, inputs.groupSize)?.label}</span>
          <span className="plan-badge">{findLabel(ALL_PARKS, inputs.park)?.icon} {findLabel(ALL_PARKS, inputs.park)?.label}</span>
          <span className="plan-badge">{findLabel(PURPOSES, inputs.purpose)?.icon} {findLabel(PURPOSES, inputs.purpose)?.label}</span>
          <span className="plan-badge">{findLabel(PACES, inputs.pace)?.icon}</span>
          <span className="plan-badge">{findLabel(DURATIONS, inputs.duration)?.label}</span>
        </div>

        {editMode && (
          <div className="plan-edit-hint">
            🕐 時間タップで変更 · 🔄 変更でアイテム交換 · ↑↓ で並び替え · 🗑 で削除
          </div>
        )}

        <div className="plan-timeline">{renderTimeline()}</div>

        <div className="plan-tips-container">
          <h3 className="plan-tips-title">💡 あなたへのアドバイス</h3>
          <div className="plan-tips">
            {tips.map((tip, i) => (
              <div key={i} className="plan-tip-item">
                <span className="plan-tip-icon">{tip.icon}</span>
                <span className="plan-tip-text">{tip.text}</span>
              </div>
            ))}
          </div>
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

      {/* Attraction / Restaurant Picker */}
      {picker.open && (
        <div className="plan-picker-overlay" onClick={() => setPicker(p => ({ ...p, open: false }))}>
          <div className="plan-picker-modal" onClick={e => e.stopPropagation()}>
            <div className="plan-picker-handle" />
            <div className="plan-picker-header">
              <h3 className="plan-picker-title">
                {picker.mode === 'swap'
                  ? (picker.type === 'attraction' ? '🔄 アトラクションを変更' : '🔄 レストランを変更')
                  : (picker.type === 'attraction' ? '🎢 アトラクションを追加' : '🍽️ レストランを追加')}
              </h3>
              <button className="plan-picker-close" onClick={() => setPicker(p => ({ ...p, open: false }))}>✕</button>
            </div>
            <input
              className="plan-picker-search" type="text" placeholder="名前・エリアで検索..."
              value={pickerSearch} onChange={e => setPickerSearch(e.target.value)} autoFocus
            />
            <div className="plan-picker-list">
              {pickerItems.length === 0
                ? <p className="plan-picker-empty">追加できるアイテムがありません</p>
                : pickerItems.map(item => (
                  <div key={item.id} className="plan-picker-item" onClick={() => addItem(item)}>
                    <div className="plan-picker-item-name">{item.name}</div>
                    <div className="plan-picker-item-meta">
                      <span>📍 {item.area}</span>
                      <span style={{ color: waitColor(item.waitTime) }}>⏱️ {waitLabel(item.waitTime)}</span>
                      {item.priceRange !== undefined && <span>{priceLabel(item.priceRange)}</span>}
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      )}

      {/* Share modal */}
      {shareOpen && (
        <div className="plan-picker-overlay" onClick={() => setShareOpen(false)}>
          <div className="plan-picker-modal" onClick={e => e.stopPropagation()} style={{ maxHeight: '55vh' }}>
            <div className="plan-picker-handle" />
            <div className="plan-picker-header">
              <h3 className="plan-picker-title">🔗 プランを共有</h3>
              <button className="plan-picker-close" onClick={() => setShareOpen(false)}>✕</button>
            </div>
            <div className="plan-share-options">
              <button className="plan-share-option" onClick={shareToTwitter}>
                <span className="plan-share-opt-icon">𝕏</span>
                <span>X (Twitter) でシェア</span>
              </button>
              <button className="plan-share-option plan-share-line" onClick={shareToLine}>
                <span className="plan-share-opt-icon">💬</span>
                <span>LINE でシェア</span>
              </button>
              <button className="plan-share-option" onClick={copyToClipboard}>
                <span className="plan-share-opt-icon">{copied ? '✅' : '📋'}</span>
                <span>{copied ? 'コピーしました！' : 'テキストをコピー'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Helper: derive PlanPage inputs from TodoPage wizard config ───────────────
