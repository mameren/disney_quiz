'use client';
import { useState } from 'react';
import { categories } from '../questions';

export const SoloSetupScreen = ({ onStartBack, onStartGame }) => {
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState(3);
  const [selectedCount, setSelectedCount] = useState(10);
  
  const canStart = selectedGenre && selectedDifficulty && selectedCount;

  return (
      <div className="glass-card">
          <button onClick={onStartBack} style={{background:'transparent', border:'none', color:'white', fontSize:'1.2rem', cursor:'pointer', marginBottom:'10px'}}>← Back</button>
          <h2 className="title">Solo Play</h2>
          
           <div className="selection-group">
            <label className="label">ジャンルを選択</label>
            <div className="grid-buttons">
              {categories.map((cat) => (
                <button key={cat.id} className={`option-btn ${selectedGenre === cat.id ? 'selected' : ''}`} onClick={() => setSelectedGenre(cat.id)}>
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
          
           <div className="selection-group">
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
          
          <div className="selection-group">
            <label className="label">問題数: <strong style={{color: '#4ade80'}}>{selectedCount}問</strong></label>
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

          <button 
            className="start-btn"
            disabled={!canStart}
            style={{ opacity: canStart ? 1 : 0.5 }}
            onClick={() => onStartGame(selectedGenre, selectedDifficulty, selectedCount)}
          >
            START
          </button>
      </div>
  )
}
