'use client';

export function NoConfigState({ onStart }) {
  return (
    <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗺️</div>
      <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>
        プランがまだ設定されていません
      </div>
      <div style={{ color: 'var(--text-sub)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
        ウィザードで旅行情報を入力すると、ToDo・持ち物・お土産・予算が連動して管理できます
      </div>
      <button className="header-btn-primary" style={{ padding: '0.8rem 2rem' }} onClick={onStart}>
        ✨ プランを作成する
      </button>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
