'use client';
import React from 'react';
import { useNavigate } from '@/lib/navigation';
import { useSession } from '@/lib/auth-client';

const features = [
  {
    icon: '🗂️',
    title: '事前準備',
    desc: 'ToDo・持ち物・お土産リストをまとめて管理。AIプランで当日の動き方まで設計できる。',
    cta: '準備をはじめる →',
    path: '/todo',
    accent: 'rgba(109, 40, 217, 0.45)',
  },
  {
    icon: '🗺️',
    title: '1日プラン作成',
    desc: 'グループ・目的・ペースを選ぶだけで、当日のまわり方をAIがスケジュールにしてくれる。',
    cta: 'プランを作る →',
    path: '/plan',
    accent: 'rgba(255, 193, 7, 0.45)',
  },
  {
    icon: '🎡',
    title: '当日サポート\nルーレット',
    desc: '「次はどこ行く？」と迷ったらスピン！パーク・エリア・待ち時間で絞り込んで即決定。',
    cta: 'ルーレットを回す →',
    path: '/roulette',
    accent: 'rgba(255, 64, 129, 0.45)',
  },
  {
    icon: '🏆',
    title: 'ディズニークイズ',
    desc: '移動中・待ち時間にさくっと遊べる。友達とのリアルタイム対戦で盛り上がろう！',
    cta: 'クイズを始める →',
    path: '/quiz',
    accent: 'rgba(0, 188, 212, 0.45)',
  },
];

const steps = [
  { icon: '✅', title: '事前準備', desc: 'チケット・持ち物・プランを整える' },
  { icon: '🎢', title: '当日を満喫', desc: 'ルーレットで迷わずフル活用' },
  { icon: '🏆', title: '知識を深める', desc: 'クイズで楽しく復習・予習' },
];

const stats = [
  { value: '11', label: '対応パーク数' },
  { value: 'AI', label: 'プラン自動生成' },
  { value: '300+', label: 'クイズ問題数' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { data: session } = useSession();

  return (
    <div className="home-page">
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">🏰 ディズニーパーク旅行の相棒アプリ</div>
          <h1 className="hero-title">
            当日のディズニーを<br />
            <span className="hero-title-accent">最高の1日にしよう。</span>
          </h1>
          <p className="hero-subtitle">
            ToDo・持ち物・プランを事前に整えて、<br />
            当日は楽しむことだけに集中しよう。
          </p>
          <div className="hero-ctas">
            <button className="cta-primary" onClick={() => navigate('/todo')}>
              準備をはじめる →
            </button>
            <button className="cta-secondary" onClick={() => navigate('/roulette')}>
              当日ルーレット
            </button>
          </div>
        </div>

        <div className="hero-scroll-hint">
          <span className="scroll-arrow">↓</span>
        </div>
      </section>

      {/* ── Stats bar ────────────────────────────────────── */}
      <section className="stats-bar">
        <div className="stats-inner">
          {stats.map(({ value, label }) => (
            <div key={label} className="stat-item">
              <span className="stat-value">{value}</span>
              <span className="stat-label">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────── */}
      <section className="features-section">
        <div className="features-inner">
          <p className="section-eyebrow">FEATURES</p>
          <h2 className="section-title">準備から当日まで<br />ぜんぶおまかせ</h2>
          <div className="features-grid">
            {features.map(({ icon, title, desc, cta, path, accent }) => (
              <div
                key={path}
                className="feature-card"
                style={{ '--card-accent': accent }}
                onClick={() => navigate(path)}
              >
                <div className="feature-icon">{icon}</div>
                <h3 className="feature-title" style={{ whiteSpace: 'pre-line' }}>{title}</h3>
                <p className="feature-desc">{desc}</p>
                <span className="feature-cta">{cta}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Steps ────────────────────────────────────────── */}
      <section className="features-section" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)' }}>
        <div className="features-inner">
          <p className="section-eyebrow">HOW TO USE</p>
          <h2 className="section-title">使い方は3ステップ</h2>
          <div className="features-grid">
            {steps.map(({ icon, title, desc }, i) => (
              <div key={title} className="feature-card" style={{ cursor: 'default', '--card-accent': 'rgba(109,40,217,0.15)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.4rem', letterSpacing: 1 }}>STEP {i + 1}</div>
                <div className="feature-icon">{icon}</div>
                <h3 className="feature-title">{title}</h3>
                <p className="feature-desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────── */}
      <section className="cta-banner">
        <div className="cta-banner-inner">
          <h2 className="cta-banner-title">
            {session?.user
              ? `${session.user.name || 'ゲスト'} さん、準備はできてる？`
              : '次のディズニーの準備、はじめよう'}
          </h2>
          <p className="cta-banner-sub">
            {session?.user
              ? 'ToDoリスト・持ち物・プランをチェックしよう。'
              : 'ログインするとプラン履歴・クイズ成績を記録できます。'}
          </p>
          <div className="hero-ctas">
            <button className="cta-primary" onClick={() => navigate('/todo')}>
              事前準備をはじめる →
            </button>
            {!session?.user && (
              <button className="cta-secondary" onClick={() => navigate('/auth')}>
                無料ログイン
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer className="site-footer">
        <p>Designed for Disney Fans &nbsp;·&nbsp; © 2026 Pocket Jiminy</p>
      </footer>
    </div>
  );
}
