'use client';
import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { saveScore, getLeaderboard } from '../quizService';
import { useNavigate } from '@/lib/navigation';

export const ResultScreen = ({ scores, totalPerPlayer, onRetry, unlockCount, isVersus, historySaved }) => {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [rankSaveStatus, setRankSaveStatus] = useState('unsaved'); // unsaved, saving, saved, error

  useEffect(() => {
    // Only fetch leaderboard on mount
    const fetchLB = async () => {
        const lb = await getLeaderboard();
        setLeaderboard(lb);
    };
    fetchLB();

    confetti({
      particleCount: 200,
      spread: 100,
      origin: { y: 0.6 }
    });
  }, []);

  const handleSaveScore = async () => {
      setRankSaveStatus('saving');
      try {
          // Assume p1 or me is the player
          const myScore = scores.p1 || Object.values(scores)[0] || 0;
          const name = prompt("ランキングに登録する名前を入力してください") || "Anonymous";
          await saveScore(name, myScore);
          setRankSaveStatus('saved');
          
          // Refresh leaderboard
          const lb = await getLeaderboard();
          setLeaderboard(lb);
      } catch (e) {
          console.error(e);
          setRankSaveStatus('error');
      }
  };

  const sortedScores = isVersus 
      ? Object.entries(scores).sort(([,a], [,b]) => b - a)
      : [];

  return (
    <div className="glass-card" style={{ textAlign: 'center' }}>
      <h2 className="title">Result</h2>
      
      {isVersus ? (
          <div style={{display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px', alignItems: 'center'}}>
              {sortedScores.map(([pid, s], i) => (
                  <div key={pid} style={{
                      display: 'flex', justifyContent: 'space-between', width: '200px',
                      fontSize: '1.2rem', padding: '10px',
                      background: i===0 ? 'rgba(255,215,0,0.2)' : 'rgba(255,255,255,0.1)',
                      border: i===0 ? '1px solid gold' : 'none',
                      borderRadius: '8px'
                  }}>
                      <span>{i+1}. {pid === 'p1' ? 'Host' : pid}</span>
                      <span style={{fontWeight: 'bold'}}>{s}</span>
                  </div>
              ))}
          </div>
      ) : (
          <>
            <p className="subtitle">あなたのスコア</p>
            <div className="result-score">
                 {scores.p1 || Object.values(scores)[0] || 0} / {totalPerPlayer}
            </div>
          </>
      )}

      {/* Leaderboard Section */}
      <div style={{marginTop: '30px', marginBottom: '30px', background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '15px'}}>
          <h3 style={{color: '#ffd700', marginTop: 0}}>🏆 Leaderboard</h3>
          <div style={{display: 'flex', flexDirection: 'column', gap: '5px', maxHeight: '200px', overflowY: 'auto'}}>
              {leaderboard.map((entry, i) => (
                  <div key={entry.id || i} style={{display: 'flex', justifyContent: 'space-between', padding: '5px 10px', borderBottom: '1px solid rgba(255,255,255,0.1)'}}>
                      <span>{i+1}. {entry.name}</span>
                      <span>{entry.score}点</span>
                  </div>
              ))}
          </div>
          
          {rankSaveStatus === 'unsaved' && !isVersus && (
              <button 
                onClick={handleSaveScore} 
                style={{marginTop: '15px', background: '#4ade80', border: 'none', padding: '10px 20px', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold'}}
              >
                  ランキングに登録
              </button>
          )}
          {rankSaveStatus === 'saved' && <p style={{color: '#4ade80'}}>登録しました！</p>}
      </div>
      
      {historySaved && (
          <p style={{color: '#4ade80', fontSize: '13px', margin: '8px 0'}}>📊 クイズ履歴を保存しました</p>
      )}

      <div style={{display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap'}}>
        <button className="start-btn" onClick={onRetry} style={{margin: 0}}>
          メインメニューに戻る
        </button>
        <button
          onClick={() => navigate('/stats')}
          style={{padding: '12px 20px', borderRadius: '12px', border: '1px solid rgba(255,215,0,0.5)', background: 'transparent', color: '#ffd700', cursor: 'pointer', fontSize: '14px'}}
        >
          📊 成績を見る
        </button>
      </div>

      {unlockCount > 0 && (
         <div className="auto-add-badge">
           新しい問題が{unlockCount}問追加されました！
         </div>
      )}
    </div>
  );
};
