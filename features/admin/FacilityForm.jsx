'use client';
import { useState } from 'react';

const PARKS = ['land', 'sea', 'wdw_mk', 'wdw_epcot', 'wdw_hs', 'wdw_ak'];
const CATEGORIES = ['attraction', 'restaurant', 'show', 'greeting'];
const STATUSES = ['open', 'paused', 'closed'];
const WAIT_LEVELS = ['', 'short', 'medium', 'long'];
const PRICE_RANGES = ['', '1', '2', '3'];

const EMPTY = {
  id: '', name: '', park: 'land', area: '', category: 'attraction', wait_level: '', status: 'open',
  tags: [], note: '', official_copy: '', source_url: '', duration: '', capacity: '', dpa: false,
  pause_from: '', pause_to: '', price_range: '', priority_seating: false,
  verified_at: new Date().toISOString().slice(0, 10),
};

function toFormState(f) {
  const merged = { ...EMPTY, ...f };
  return Object.fromEntries(Object.entries(merged).map(([k, v]) => [k, v === null ? '' : v]));
}

function toPayload(form, isNew) {
  const { updated_at: _u, updated_by: _b, id, ...rest } = form;
  const payload = {
    ...rest,
    tags: typeof rest.tags === 'string' ? rest.tags.split(',').map((t) => t.trim()).filter(Boolean) : rest.tags,
    capacity: rest.capacity === '' ? null : Number(rest.capacity),
    price_range: rest.price_range === '' ? null : Number(rest.price_range),
  };
  return isNew ? { id, ...payload } : payload;
}

const row = { display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 10 };

export default function FacilityForm({ facility, onCancel, onSaved }) {
  const isNew = !facility.id;
  const [form, setForm] = useState(() => toFormState({ ...facility, tags: (facility.tags || []).join(', ') }));
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(isNew ? '/api/facilities' : `/api/facilities/${encodeURIComponent(form.id)}`, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toPayload(form, isNew)),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error([data.error, ...(data.issues || [])].filter(Boolean).join(' / ') || `HTTP ${res.status}`);
      onSaved(data, isNew);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const text = (key, label, props = {}) => (
    <label style={row}>{label}<input value={form[key]} onChange={set(key)} {...props} /></label>
  );
  const select = (key, label, options) => (
    <label style={row}>{label}
      <select value={form[key]} onChange={set(key)}>{options.map((o) => <option key={o} value={o}>{o || '（なし）'}</option>)}</select>
    </label>
  );
  const check = (key, label) => (
    <label style={{ display: 'flex', gap: 6, marginBottom: 10 }}><input type="checkbox" checked={!!form[key]} onChange={set(key)} />{label}</label>
  );

  return (
    <form onSubmit={handleSubmit} style={{ background: '#fff', color: '#222', padding: 16, borderRadius: 8, maxWidth: 640 }}>
      <h2>{isNew ? '施設を追加' : `編集: ${facility.name}`}</h2>
      {text('id', 'ID（英小文字・数字・_）', { required: true, disabled: !isNew, pattern: '[a-z0-9_]{1,64}' })}
      {text('name', '名前', { required: true })}
      {select('park', 'パーク', PARKS)}
      {text('area', 'エリア', { required: true })}
      {select('category', '種別', CATEGORIES)}
      {select('wait_level', '待ち時間', WAIT_LEVELS)}
      {select('status', '状態', STATUSES)}
      {text('tags', 'タグ（カンマ区切り）')}
      <label style={row}>メモ<textarea rows={2} value={form.note} onChange={set('note')} /></label>
      <label style={row}>公式紹介文（改変しない）<textarea rows={4} value={form.official_copy} onChange={set('official_copy')} /></label>
      {text('source_url', '出典URL', { type: 'url' })}
      {text('duration', '所要時間（例: 約6分30秒）')}
      {text('capacity', '定員', { type: 'number', min: 0 })}
      {check('dpa', 'DPA対象')}
      {text('pause_from', '休止開始日', { type: 'date' })}
      {text('pause_to', '休止終了日', { type: 'date' })}
      {select('price_range', '価格帯（レストラン）', PRICE_RANGES)}
      {check('priority_seating', 'プライオリティ・シーティング対象')}
      {text('verified_at', '情報確認日', { type: 'date', required: true })}
      {error && <p style={{ color: '#c00' }}>{error}</p>}
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="submit" disabled={saving}>{saving ? '保存中…' : '保存'}</button>
        <button type="button" onClick={onCancel}>キャンセル</button>
      </div>
    </form>
  );
}
