'use client';
import { useState } from 'react';
import { useNavigate } from '@/lib/navigation';

export const MenuScreen = ({ onStart, allQuestionsCount, onGenerate, isGenerating, onEnterOnline, onEnterLibrary, onUpload }) => {
  const navigate = useNavigate();
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);
  const [selectedCount, setSelectedCount] = useState(10); 
  const canStart = selectedGenre && selectedDifficulty && selectedCount;

  return (
    <div className="glass-card">
      <div style={{textAlign: 'center', marginBottom: '10px'}}>
        <img src="/logo.svg" alt="Disney Quiz Logo" style={{width: '80px', height: '80px', filter: 'drop-shadow(0 0 10px rgba(255, 215, 0, 0.5))'}} />
      </div>
      <h1 className="title">Disney Quiz</h1>
      <p className="subtitle">ディズニーの魔法の世界へようこそ</p>
      
      <div style={{marginBottom: '10px'}}>
        <button 
            className="ai-btn" 
            onClick={onGenerate} 
            disabled={isGenerating}
            style={{
                width: '100%',
                padding: '12px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                borderRadius: '12px',
                color: 'white',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: isGenerating ? 'wait' : 'pointer',
                opacity: isGenerating ? 0.7 : 1,
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
            }}
        >
            {isGenerating ? (
                <>
                   <span className="spinner">✨</span> 生成中...
                </>
            ) : (
                <>
                   <span>🤖</span> 最新ニュースからクイズ生成
                </>
            )}
        </button>
      </div>

      <div style={{marginBottom: '20px'}}>
         <button onClick={onEnterLibrary} style={{
             background: 'transparent', border:'1px solid rgba(255,255,255,0.3)', color:'white', 
             width: '100%', padding: '10px', borderRadius:'10px', cursor:'pointer'
         }}>
             📚 問題一覧 / 作成
         </button>
         <button onClick={onUpload} style={{
             background: 'transparent', border:'none', color:'rgba(255,255,255,0.5)', 
             width: '100%', padding: '5px', fontSize: '0.8rem', cursor:'pointer', marginTop: '5px'
         }}>
             ☁️ DBへアップロード (管理者用)
         </button>
      </div>

      <div className="selection-group">
        <label className="label">プレイモード</label>
        <div className="grid-buttons">
            <button className="option-btn" onClick={() => onStart(null, null, 10, false, 'solo_setup')}>
               👤 1人で遊ぶ (Solo)
            </button>
             <button className="option-btn" onClick={onEnterOnline} style={{background: 'linear-gradient(45deg, #ff416c, #ff4b2b)', fontWeight: 'bold'}}>
               ⚔️ オンライン対戦 (Online)
            </button>
        </div>
      </div>

      <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <button 
              className="option-btn"
              onClick={() => navigate('/')}
              style={{ padding: '10px 30px', background: 'transparent', border: '1px solid rgba(255,255,255,0.5)', borderRadius: '25px', fontSize: '0.9rem' }}
          >
              ↩️ Home
          </button>
      </div>

      <p style={{textAlign: 'center', opacity: 0.8, fontSize: '0.9rem', marginTop: '20px'}}>現在 {allQuestionsCount} 問の問題が収録されています</p>
    </div>
  );
};
