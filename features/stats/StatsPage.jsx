'use client';
import React, { useEffect, useState } from 'react';
import { useNavigate } from '@/lib/navigation';
import { useSession } from '@/lib/auth-client';
import { getQuizHistory } from '@/features/quiz/quizService';
import { getPlanHistory, deletePlanHistory } from '@/features/plan/planService';

const GENRE_LABELS = {
  tokyo_resort:    '東京ディズニーリゾート',
  disney_movies:   'ディズニー映画',
  world_parks:     '世界のディズニーランド',
  walt_disney:     'ウォルト・ディズニー',
  all:             'オールジャンル',
  tokyo_disneyland:'東京ディズニーランド',
  tokyo_disneySea: '東京ディズニーシー',
};

const PARK_LABEL  = { land: '🏰 ランド', sea: '🌋 シー' };
const GROUP_LABEL = {
  solo: '1人旅', couple: 'カップル', friends: '友達グループ',
  family_kids: '子連れ家族', family_adults: '大人家族',
};
const PURPOSE_LABEL = {
  attractions: 'アトラクション重視', gourmet: 'グルメ重視',
  shows: 'ショー重視', relaxed: 'ゆったり', balanced: 'バランス',
};
const DURATION_LABEL = { half: '半日', full: '1日' };

function rateColor(rate) {
  if (rate >= 80) return '#4ade80';
  if (rate >= 60) return '#fbbf24';
  return '#f87171';
}

function formatDate(str) {
  if (!str) return '';
  const d = new Date(str);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// ─── Quiz Stats Tab ────────────────────────────────────────────────────────────

function QuizTab({ userId }) {
  const navigate = useNavigate();
  const [stats, setStats]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getQuizHistory(userId).then(setStats).catch(console.error).finally(() => setLoading(false));
  }, [userId]);

  const totalPlays     = stats.reduce((s, r) => s + Number(r.plays), 0);
  const totalCorrect   = stats.reduce((s, r) => s + Number(r.total_correct), 0);
  const totalQuestions = stats.reduce((s, r) => s + Number(r.total_questions), 0);
  const overallRate    = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : null;

  if (loading) return <p style={s.empty}>読み込み中...</p>;

  if (stats.length === 0) return (
    <div style={{ textAlign: 'center' }}>
      <p style={s.empty}>まだプレイ履歴がありません。</p>
      <button onClick={() => navigate('/quiz')} style={s.actionBtn}>クイズをプレイする</button>
    </div>
  );

  return (
    <>
      <div style={s.overallCard}>
        <div style={s.overallLabel}>総合正答率</div>
        <div style={s.overallRate}>{overallRate !== null ? `${overallRate}%` : '-'}</div>
        <div style={s.overallSub}>{totalCorrect} / {totalQuestions}問正解 · {totalPlays}回プレイ</div>
      </div>

      <h3 style={s.sectionTitle}>ジャンル別正答率</h3>
      <div style={s.genreList}>
        {stats.map((row) => {
          const rate = Number(row.total_questions) > 0
            ? Math.round((Number(row.total_correct) / Number(row.total_questions)) * 100) : 0;
          return (
            <div key={row.genre} style={s.genreRow}>
              <div style={s.genreInfo}>
                <span style={s.genreName}>{GENRE_LABELS[row.genre] || row.genre}</span>
                <span style={s.genreDetail}>{row.total_correct}/{row.total_questions}問 · {row.plays}回</span>
              </div>
              <div style={s.barWrapper}>
                <div style={{ ...s.bar, width: `${rate}%`, background: rateColor(rate) }} />
              </div>
              <span style={{ ...s.rateText, color: rateColor(rate) }}>{rate}%</span>
            </div>
          );
        })}
      </div>
      <button onClick={() => navigate('/quiz')} style={s.actionBtn}>クイズをプレイする</button>
    </>
  );
}

// ─── Plan History Tab ─────────────────────────────────────────────────────────

function PlanTab({ userId }) {
  const navigate  = useNavigate();
  const [plans, setPlans]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [expanded, setExpanded] = useState(null); // plan id

  useEffect(() => {
    getPlanHistory(userId).then(setPlans).catch(console.error).finally(() => setLoading(false));
  }, [userId]);

  const handleDelete = async (id) => {
    if (!window.confirm('このプランを削除しますか？')) return;
    await deletePlanHistory(id, userId).catch(console.error);
    setPlans(prev => prev.filter(p => p.id !== id));
    if (expanded === id) setExpanded(null);
  };

  if (loading) return <p style={s.empty}>読み込み中...</p>;

  if (plans.length === 0) return (
    <div style={{ textAlign: 'center' }}>
      <p style={s.empty}>まだプラン作成履歴がありません。</p>
      <button onClick={() => navigate('/plan')} style={s.actionBtn}>プランを作る</button>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {plans.map((plan) => {
        const slots = (() => { try { return JSON.parse(plan.slots_json); } catch { return []; } })();
        const isOpen = expanded === plan.id;
        const attractions = slots.filter(sl => sl.type === 'attraction').length;
        const restaurants = slots.filter(sl => sl.type === 'restaurant').length;
        const shows       = slots.filter(sl => sl.type === 'show').length;

        return (
          <div key={plan.id} style={s.planCard}>
            {/* Header row */}
            <div style={s.planCardTop} onClick={() => setExpanded(isOpen ? null : plan.id)}>
              <div>
                <div style={s.planPark}>{PARK_LABEL[plan.park] || plan.park}</div>
                <div style={s.planMeta}>
                  {GROUP_LABEL[plan.group_type] || plan.group_type}
                  {plan.purpose ? ` · ${PURPOSE_LABEL[plan.purpose] || plan.purpose}` : ''}
                  {plan.duration ? ` · ${DURATION_LABEL[plan.duration] || plan.duration}` : ''}
                </div>
                <div style={s.planCounts}>
                  🎢 {attractions}  🍽️ {restaurants}  🎭 {shows}
                  <span style={s.planDate}>{formatDate(plan.created_at)}</span>
                </div>
              </div>
              <span style={s.chevron}>{isOpen ? '▲' : '▼'}</span>
            </div>

            {/* Expanded timeline */}
            {isOpen && (
              <div style={s.planTimeline}>
                {slots.map((sl, i) => {
                  if (sl.type === 'section') {
                    return <div key={i} style={s.tlSection}>{sl.label}</div>;
                  }
                  const icon = sl.type === 'attraction' ? '🎢' : sl.type === 'restaurant' ? '🍽️' : sl.item?.icon || '🎭';
                  return (
                    <div key={i} style={s.tlRow}>
                      <span style={s.tlTime}>{sl.time}</span>
                      <span style={s.tlName}>{icon} {sl.item?.name || ''}</span>
                    </div>
                  );
                })}
                <button onClick={() => handleDelete(plan.id)} style={s.deleteBtn}>🗑 削除</button>
              </div>
            )}
          </div>
        );
      })}
      <button onClick={() => navigate('/plan')} style={{ ...s.actionBtn, marginTop: '8px' }}>新しいプランを作る</button>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function StatsPage() {
  const navigate = useNavigate();
  const { data: session, isPending } = useSession();
  const [tab, setTab] = useState('quiz'); // 'quiz' | 'plan'

  useEffect(() => {
    if (!isPending && !session?.user) navigate('/auth');
  }, [session, isPending, navigate]);

  if (isPending || !session?.user) {
    return <div style={s.container}><p style={s.empty}>読み込み中...</p></div>;
  }

  return (
    <div style={s.container}>
      <div style={s.card}>
        <button onClick={() => navigate('/')} style={s.back}>← ホームに戻る</button>
        <h1 style={s.title}>📊 マイページ</h1>
        <p style={s.user}>👤 {session.user.name || session.user.email}</p>

        {/* Tab switcher */}
        <div style={s.tabs}>
          <button style={{ ...s.tab, ...(tab === 'quiz' ? s.tabActive : {}) }} onClick={() => setTab('quiz')}>
            🏆 クイズ成績
          </button>
          <button style={{ ...s.tab, ...(tab === 'plan' ? s.tabActive : {}) }} onClick={() => setTab('plan')}>
            📅 プラン履歴
          </button>
        </div>

        {tab === 'quiz' && <QuizTab userId={session.user.id} />}
        {tab === 'plan' && <PlanTab userId={session.user.id} />}
      </div>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    padding: '20px',
    paddingTop: '40px',
  },
  card: {
    background: 'rgba(255,255,255,0.05)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '20px',
    padding: '32px',
    width: '100%',
    maxWidth: '500px',
  },
  back:  { background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '14px', padding: 0, marginBottom: '16px', display: 'block' },
  title: { color: '#FFD700', fontSize: '24px', margin: '0 0 4px' },
  user:  { color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 20px' },

  tabs: { display: 'flex', marginBottom: '24px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.15)' },
  tab:  { flex: 1, padding: '11px', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
  tabActive: { background: '#FFD700', color: '#1a1a2e' },

  empty:   { color: 'rgba(255,255,255,0.5)', textAlign: 'center' },
  actionBtn: {
    display: 'block', width: '100%', padding: '14px', borderRadius: '12px',
    border: 'none', background: '#FFD700', color: '#1a1a2e',
    fontWeight: 'bold', fontSize: '15px', cursor: 'pointer', marginTop: '8px',
  },

  // Quiz tab
  overallCard:  { background: 'rgba(255,215,0,0.08)', border: '1px solid rgba(255,215,0,0.2)', borderRadius: '16px', padding: '20px', textAlign: 'center', marginBottom: '24px' },
  overallLabel: { color: 'rgba(255,255,255,0.6)', fontSize: '13px', marginBottom: '8px' },
  overallRate:  { color: '#FFD700', fontSize: '48px', fontWeight: 'bold', lineHeight: 1 },
  overallSub:   { color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginTop: '8px' },
  sectionTitle: { color: 'rgba(255,255,255,0.8)', fontSize: '15px', margin: '0 0 12px' },
  genreList:    { display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' },
  genreRow:     { display: 'flex', alignItems: 'center', gap: '10px' },
  genreInfo:    { width: '140px', flexShrink: 0 },
  genreName:    { display: 'block', color: '#fff', fontSize: '13px', fontWeight: 'bold' },
  genreDetail:  { display: 'block', color: 'rgba(255,255,255,0.4)', fontSize: '11px' },
  barWrapper:   { flex: 1, height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' },
  bar:          { height: '100%', borderRadius: '4px', transition: 'width 0.5s ease' },
  rateText:     { width: '36px', textAlign: 'right', fontSize: '13px', fontWeight: 'bold', flexShrink: 0 },

  // Plan tab
  planCard: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '14px',
    overflow: 'hidden',
  },
  planCardTop: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '14px 16px', cursor: 'pointer',
  },
  planPark:   { color: '#FFD700', fontWeight: 'bold', fontSize: '15px', marginBottom: '4px' },
  planMeta:   { color: 'rgba(255,255,255,0.7)', fontSize: '13px', marginBottom: '4px' },
  planCounts: { color: 'rgba(255,255,255,0.45)', fontSize: '12px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' },
  planDate:   { color: 'rgba(255,255,255,0.3)', fontSize: '11px' },
  chevron:    { color: 'rgba(255,255,255,0.4)', fontSize: '12px', flexShrink: 0 },

  planTimeline: {
    borderTop: '1px solid rgba(255,255,255,0.08)',
    padding: '12px 16px 14px',
    display: 'flex', flexDirection: 'column', gap: '5px',
  },
  tlSection: { color: '#fbbf24', fontSize: '12px', fontWeight: 'bold', marginTop: '6px', marginBottom: '2px' },
  tlRow:     { display: 'flex', gap: '10px', alignItems: 'baseline' },
  tlTime:    { color: 'rgba(255,255,255,0.4)', fontSize: '11px', width: '38px', flexShrink: 0 },
  tlName:    { color: 'rgba(255,255,255,0.85)', fontSize: '13px' },
  deleteBtn: {
    marginTop: '10px', padding: '7px 14px',
    background: 'rgba(239,83,80,0.15)', border: '1px solid rgba(239,83,80,0.3)',
    color: '#fc8181', borderRadius: '8px', fontSize: '13px', cursor: 'pointer',
    alignSelf: 'flex-start',
  },
};
