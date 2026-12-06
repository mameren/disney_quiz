'use client';
import { useMemo, useState } from 'react';
import FacilityForm from './FacilityForm';

const cell = { padding: '6px 8px', borderBottom: '1px solid #ddd', textAlign: 'left', fontSize: 14 };

export default function AdminFacilities({ initialFacilities }) {
  const [facilities, setFacilities] = useState(initialFacilities);
  const [editing, setEditing] = useState(null); // facility object, or {} for new
  const [filter, setFilter] = useState('');
  const [message, setMessage] = useState(null);

  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return facilities;
    return facilities.filter((f) => [f.id, f.name, f.area, f.park, f.category].some((v) => String(v).toLowerCase().includes(q)));
  }, [facilities, filter]);

  const handleSaved = (saved, isNew) => {
    setFacilities((prev) => (isNew ? [...prev, saved] : prev.map((f) => (f.id === saved.id ? saved : f))));
    setEditing(null);
    setMessage(`保存しました: ${saved.name}`);
  };

  const handleDelete = async (f) => {
    if (!window.confirm(`「${f.name}」を削除しますか？`)) return;
    const res = await fetch(`/api/facilities/${encodeURIComponent(f.id)}`, { method: 'DELETE' });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setMessage(`削除に失敗しました: ${err.error || res.status}`);
      return;
    }
    setFacilities((prev) => prev.filter((x) => x.id !== f.id));
    setMessage(`削除しました: ${f.name}`);
  };

  if (editing) {
    return <FacilityForm facility={editing} onCancel={() => setEditing(null)} onSaved={handleSaved} />;
  }

  return (
    <section>
      {message && <p role="status">{message}</p>}
      <div style={{ display: 'flex', gap: 8, margin: '12px 0' }}>
        <input placeholder="検索（ID・名前・エリア）" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ flex: 1, padding: 6 }} />
        <button type="button" onClick={() => setEditing({})}>＋ 新規追加</button>
      </div>
      <p>{visible.length} / {facilities.length} 件</p>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', color: '#222' }}>
          <thead>
            <tr>{['ID', '名前', 'パーク', 'エリア', '種別', '待ち', '状態', '確認日', ''].map((h) => <th key={h} style={cell}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map((f) => (
              <tr key={f.id}>
                <td style={cell}>{f.id}</td>
                <td style={cell}>{f.name}</td>
                <td style={cell}>{f.park}</td>
                <td style={cell}>{f.area}</td>
                <td style={cell}>{f.category}</td>
                <td style={cell}>{f.wait_level || '-'}</td>
                <td style={cell}>{f.status}</td>
                <td style={cell}>{f.verified_at}</td>
                <td style={{ ...cell, whiteSpace: 'nowrap' }}>
                  <button type="button" onClick={() => setEditing(f)}>編集</button>{' '}
                  <button type="button" onClick={() => handleDelete(f)}>削除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
