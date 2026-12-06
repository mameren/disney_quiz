'use client';
import { useState } from 'react';
import { categories } from '../questions';
import { ShareRoomButtons } from './ShareRoomButtons';

export const OnlineMenu = ({ peerId, onConnect, isConnected, onStartOnlineGame, isHost, connectionCount, isConnecting, connectionError, onBack }) => {
  const [remoteId, setRemoteId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [selectedCount, setSelectedCount] = useState(10);
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState(3);

  const nameInput = (
    <div style={{marginBottom: '12px'}}>
      <label className="label">表示名</label>
      <input
        type="text"
        value={playerName}
        onChange={e => setPlayerName(e.target.value)}
        placeholder="あなたの名前"
        maxLength={12}
        className="quiz-input"
        style={{width: '100%', boxSizing: 'border-box'}}
      />
    </div>
  );

  return (
    <div className="glass-card" style={{animation: 'popIn 0.3s ease'}}>
      <div style={{textAlign: 'left', marginBottom: '10px'}}>
        <button onClick={onBack} style={{background: 'transparent', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer'}}>← Back</button>
      </div>
      <h2 className="title">オンライン対戦ルーム</h2>

      {!isConnected && connectionCount === 0 ? (
        <div style={{display: 'flex', flexDirection: 'column', gap: '30px'}}>
           {/* CREATE ROOM */}
           <div className="room-section" style={{background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '15px'}}>
              <h3 style={{marginTop: 0, color: '#4ade80'}}>🚪 部屋を作る (ホスト)</h3>
              {nameInput}
              <p style={{fontSize: '0.9rem', opacity: 0.8}}>この番号を友達に教えてください</p>
              <div style={{fontSize: '2rem', fontWeight: 'bold', userSelect: 'all', letterSpacing: '4px', margin: '10px 0', color: '#fff'}}>
                  {peerId || '...'}
              </div>
              {peerId && <ShareRoomButtons roomId={peerId} />}
              <p style={{fontSize: '0.8rem', marginTop: '10px'}}>参加者を待っています... (現在: 0人)</p>
           </div>

           {/* JOIN ROOM */}
           <div className="room-section" style={{background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '15px'}}>
              <h3 style={{marginTop: 0, color: '#60a5fa'}}>🏃 部屋に入る (ゲスト)</h3>
              <p style={{fontSize: '0.9rem', opacity: 0.8}}>教えてもらった番号を入力してください</p>

              {connectionError && (
                  <div style={{color: '#ff4b2b', background: 'rgba(255,0,0,0.1)', padding: '10px', borderRadius: '5px', marginBottom: '10px', fontSize: '0.9rem'}}>
                      ⚠️ {connectionError}
                  </div>
              )}

              <div style={{display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '10px'}}>
                 <input
                   type="text"
                   value={remoteId}
                   onChange={(e) => setRemoteId(e.target.value)}
                   placeholder="123456"
                   maxLength={6}
                   className="quiz-input"
                 />
                 <button
                   className="start-btn"
                   onClick={() => onConnect(remoteId, playerName)}
                   disabled={!remoteId || remoteId.length < 6 || isConnecting}
                   style={{margin: 0, padding: '0 20px', fontSize: '1rem', height: 'auto', opacity: isConnecting ? 0.7 : 1}}
                 >
                   {isConnecting ? '接続中...' : '入室'}
                 </button>
              </div>
           </div>
        </div>
      ) : (
        <div style={{textAlign: 'center'}}>
           <p style={{fontSize: '1.5rem', color: '#4ade80', fontWeight: 'bold', marginBottom: '10px'}}>
             ✅ {isHost ? `参加者: ${connectionCount}人` : 'ルームに接続完了！'}
           </p>
           {isHost ? (
             <div className="selection-group">
                {/* 接続後もルーム番号を表示 */}
                <div style={{background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)', padding: '10px 20px', borderRadius: '10px', marginBottom: '15px'}}>
                  <p style={{margin: '0 0 4px', fontSize: '0.8rem', opacity: 0.8}}>ルーム番号（追加参加者に共有）</p>
                  <div style={{fontSize: '1.8rem', fontWeight: 'bold', letterSpacing: '4px', color: '#fff', userSelect: 'all'}}>{peerId}</div>
                  {peerId && <ShareRoomButtons roomId={peerId} />}
                </div>
                <p>全員集まったら設定して開始してください。</p>

                {nameInput}

                <div style={{margin: '10px 0', textAlign: 'left'}}>
                    <label className="label">ジャンルを選択</label>
                    <div className="grid-buttons">
                        {categories.map(cat => (
                            <button key={cat.id} className={`option-btn ${selectedGenre === cat.id ? 'selected' : ''}`} onClick={() => setSelectedGenre(cat.id)}>
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                <div style={{margin: '10px 0', textAlign: 'left'}}>
                    <label className="label">難易度を選択: <strong style={{color: '#4ade80'}}>LEVEL {selectedDifficulty}</strong></label>
                    <input
                        type="range"
                        min="1"
                        max="5"
                        value={selectedDifficulty}
                        onChange={e => setSelectedDifficulty(Number(e.target.value))}
                        style={{width: '100%', accentColor: '#4ade80', marginTop: '8px'}}
                    />
                    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', opacity: 0.6}}>
                        <span>1</span><span>3</span><span>5</span>
                    </div>
                </div>

                <div style={{margin: '10px 0', textAlign: 'left'}}>
                    <label className="label">問題数を選択: <strong style={{color: '#4ade80'}}>{selectedCount}問</strong></label>
                    <input
                        type="range"
                        min="1"
                        max="100"
                        value={selectedCount}
                        onChange={e => setSelectedCount(Number(e.target.value))}
                        style={{width: '100%', accentColor: '#4ade80', marginTop: '8px'}}
                    />
                    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', opacity: 0.6}}>
                        <span>1</span><span>50</span><span>100</span>
                    </div>
                </div>

                <button className="start-btn" onClick={() => onStartOnlineGame(selectedCount, selectedGenre, selectedDifficulty, playerName)}>
                  全員でゲームを開始する
                </button>
             </div>
           ) : (
             <div>
               {nameInput}
               <p>ホストが開始するのを待っています...</p>
             </div>
           )}
        </div>
      )}
    </div>
  );
};
