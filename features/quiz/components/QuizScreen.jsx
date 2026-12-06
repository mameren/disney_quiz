'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import confetti from 'canvas-confetti';
import { useNavigate } from '@/lib/navigation';
import TypewriterQuestion from '@/components/TypewriterQuestion';
import { MinnayaInput } from './MinnayaInput';

export const QuizScreen = ({ questions, onFinish, mode, peerData }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scores, setScores] = useState({}); 
  const [selectedOption, setSelectedOption] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [buzzerWinner, setBuzzerWinner] = useState(null); 
  const [feedbackText, setFeedbackText] = useState('');
  
  const [timeLeft, setTimeLeft] = useState(15);
  const MAX_TIME = 15;

  const [isQuestionFullyDisplayed, setIsQuestionFullyDisplayed] = useState(false);
  const [hasBuzzed, setHasBuzzed] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const showExitConfirmRef = useRef(false);
  useEffect(() => { showExitConfirmRef.current = showExitConfirm; }, [showExitConfirm]);

  const navigate = useNavigate();
  const { connections, isHost, sendData, myId, myName: myNameProp } = peerData || {};
  const isOnline = mode === 'online';

  const myPlayerId = isHost ? 'p1' : (myId || 'guest');
  const myName = myNameProp || (isHost ? 'Host' : 'Guest');

  const [playerNames, setPlayerNames] = useState({});

  useEffect(() => {
      if (isOnline) {
          setScores({ [myPlayerId]: 0 });
          setPlayerNames({ [myPlayerId]: myName });
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentQuestion = questions[currentIndex];
  if (!currentQuestion) return <div>Loading...</div>;

  const isLast = currentIndex === questions.length - 1;

  useEffect(() => {
    setTimeLeft(MAX_TIME);
    setIsQuestionFullyDisplayed(false);
    setHasBuzzed(false);
  }, [currentIndex]);

  useEffect(() => {
    if (showFeedback || (isOnline && buzzerWinner) || !isQuestionFullyDisplayed || showExitConfirm) return;

    if (timeLeft <= 0) {
        if (!isOnline || isHost) {
            handleTimeout();
        }
        return;
    }

    const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, showFeedback, buzzerWinner, isOnline, isHost, isQuestionFullyDisplayed, showExitConfirm]);

  const handleTimeout = () => {
     setShowFeedback(true);
     setFeedbackText('⏰ 時間切れ！');
     setBuzzerWinner(null); 
     setTimeLeft(0);
     
     if (isOnline && isHost) {
         sendData({ type: 'sync_state', payload: { action: 'timeout' } });
     }
  };

  useEffect(() => {
    if (!isOnline || !connections) return;

    const handleData = (data) => {
        if (data.type === 'buzz') {
            setBuzzerWinner(data.playerId);
            setIsQuestionFullyDisplayed(true);
            if (data.playerName) setPlayerNames(prev => ({ ...prev, [data.playerId]: data.playerName }));
        }

        if (data.type === 'sync_state') {
            const { action, newScores, winnerId, correct, playerName: winnerName } = data.payload;

            if (action === 'timeout') {
                setShowFeedback(true);
                setFeedbackText('⏰ 時間切れ！');
                setTimeLeft(0);
                setBuzzerWinner(null);
                setIsQuestionFullyDisplayed(true);
            }
            if (action === 'answer_result') {
                setShowFeedback(true);
                if (newScores) setScores(prev => ({ ...prev, ...newScores }));
                if (winnerName) setPlayerNames(prev => ({ ...prev, [winnerId]: winnerName }));

                const isWinnerMe = winnerId === myPlayerId;
                const winnerDisplay = winnerName || (winnerId === 'p1' ? 'Host' : 'Guest');
                setFeedbackText(correct
                    ? (isWinnerMe ? '正解！' : `${winnerDisplay}が正解しました！`)
                    : (isWinnerMe ? '残念...' : `${winnerDisplay}が不正解でした！`)
                );
                setIsQuestionFullyDisplayed(true);
            }
            if (action === 'next_question') {
                handleNext(true);
            }
        }
    };

    connections.forEach(conn => {
        // Simple attachment
    });
    
    if (peerData.registerDataHandler) {
        return peerData.registerDataHandler(handleData);
    }

  }, [connections, isOnline, isHost, myPlayerId, peerData]);

  useEffect(() => {
      if (showFeedback && !showExitConfirm) {
          if (isOnline && !isHost) return;

          const timer = setTimeout(() => {
              handleNext();
          }, 3000);
          return () => clearTimeout(timer);
      }
  }, [showFeedback, showExitConfirm, isOnline, isHost]);

  const handleAnswer = (index) => {
    if (selectedOption !== null || showFeedback) return;
    
    // Ensure text is fully displayed before answering (optional preference, but good for fairness)
    if (!isQuestionFullyDisplayed) {
        setIsQuestionFullyDisplayed(true);
        // Depending on UX, you might want to return here to prevent accidental clicks while typing, 
        // OR allow the click to register immediately. 
        // For now, let's allow it to register immediately *after* completing the text.
    }
    
    if (isOnline) {
        if (buzzerWinner && buzzerWinner !== myPlayerId) return; 
        if (!buzzerWinner) {
             setBuzzerWinner(myPlayerId);
             sendData({ type: 'buzz', playerId: myPlayerId }); 
        }
    }

    setSelectedOption(index);
    setShowFeedback(true);
    
    const isCorrect = index === currentQuestion.correct;
    
    const currentScore = scores[myPlayerId] || 0;
    const newScores = { ...scores, [myPlayerId]: currentScore + (isCorrect ? 1 : 0) };
    
    if (isCorrect) {
       setScores(newScores);
       confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
    }
    
    setFeedbackText(isCorrect ? '正解！' : '残念...');
    
    if (isOnline) {
        sendData({ 
            type: 'sync_state', 
            payload: { 
                action: 'answer_result',
                newScores: newScores, 
                winnerId: myPlayerId,
                correct: isCorrect
            } 
        });
    }
  };

  const handleNext = (remoteTriggered = false) => {
    if (showExitConfirmRef.current) return; // 退出ダイアログ中は進行しない
    if (isOnline && !remoteTriggered) {
        if (!isHost) return;
        sendData({ type: 'sync_state', payload: { action: 'next_question' } });
    }

    if (isLast) {
      onFinish(scores);
    } else {
      setCurrentIndex(i => i + 1);
      setSelectedOption(null);
      setShowFeedback(false);
      setBuzzerWinner(null);
      setTimeLeft(MAX_TIME);
      setIsQuestionFullyDisplayed(false);
    }
  };

  // みんはや形式の回答ハンドラ
  const submitMinnaya = (isCorrect) => {
    if (selectedOption !== null || showFeedback) return;
    setIsQuestionFullyDisplayed(true);
    setSelectedOption(isCorrect ? currentQuestion.correct : -1);
    setShowFeedback(true);
    const newScores = { ...scores, [myPlayerId]: (scores[myPlayerId] || 0) + (isCorrect ? 1 : 0) };
    if (isCorrect) {
      setScores(newScores);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.7 } });
    }
    setFeedbackText(isCorrect ? '正解！🎉' : '残念...');
    if (isOnline) {
      sendData({ type: 'sync_state', payload: { action: 'answer_result', newScores, winnerId: myPlayerId, correct: isCorrect, playerName: myName } });
    }
  };

  // 早押しボタン
  const handleBuzzIn = () => {
    if (hasBuzzed || showFeedback) return;
    setHasBuzzed(true);
    setIsQuestionFullyDisplayed(true);
    if (isOnline && !buzzerWinner) {
      setBuzzerWinner(myPlayerId);
      sendData({ type: 'buzz', playerId: myPlayerId, playerName: myName });
    }
  };

  const isDisabled = selectedOption !== null || (isOnline && buzzerWinner && buzzerWinner !== myPlayerId) || showFeedback;

  const sortedScores = useMemo(() => {
      if (!isOnline) return [];
      return Object.entries(scores)
        .sort(([,a], [,b]) => b - a);
  }, [scores, isOnline]);

  return (
    <div className="glass-card" style={{position: 'relative'}}>

      {/* ── 中断確認オーバーレイ ── */}
      {showExitConfirm && (
        <div className="exit-overlay">
          <div className="exit-dialog">
            <p className="exit-dialog-msg">ゲームを中断して<br/>ホームに戻りますか？</p>
            <div className="exit-dialog-btns">
              <button className="exit-dialog-yes" onClick={() => navigate('/')}>
                ホームに戻る
              </button>
              <button className="exit-dialog-no" onClick={() => setShowExitConfirm(false)}>
                続ける
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="quiz-header" style={{flexDirection: 'column', alignItems: 'flex-start'}}>
         {isOnline ? (
             <div style={{width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <div>
                    <span style={{fontSize: '0.8rem', opacity: 0.8}}>LEADERBOARD</span>
                    <div style={{display: 'flex', gap: '15px'}}>
                        {sortedScores.map(([pid, s], i) => (
                            <div key={pid} style={{
                                color: pid === myPlayerId ? '#4ade80' : '#fff',
                                fontWeight: pid === myPlayerId ? 'bold' : 'normal'
                            }}>
                                {i+1}. {playerNames[pid] || (pid === 'p1' ? 'Host' : 'Guest')} : {s}
                            </div>
                        ))}
                        {sortedScores.length === 0 && <div>Waiting for scores...</div>}
                    </div>
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                     <span>Q {currentIndex + 1} / {questions.length}</span>
                     <button className="quiz-home-btn" onClick={() => setShowExitConfirm(true)}>🏠</button>
                </div>
             </div>
         ) : (
            <div style={{display:'flex', justifyContent:'space-between', width:'100%', alignItems: 'center'}}>
                <span>Q {currentIndex + 1} / {questions.length}</span>
                <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                    <span>Score: {scores.p1 || scores.me || 0}</span>
                    <button className="quiz-home-btn" onClick={() => setShowExitConfirm(true)}>🏠</button>
                </div>
            </div>
         )}
      </div>

      <div className="timer-bar-container" style={{marginTop: '10px'}}>
          <div className="timer-bar" style={{ width: `${(timeLeft / MAX_TIME) * 100}%` }} />
      </div>
      
      {/* Online buzz status */}
      {isOnline && buzzerWinner && !showFeedback && (
          <div style={{textAlign: 'center', marginBottom: '10px', fontSize: '1.1rem', fontWeight: 'bold',
              color: buzzerWinner === myPlayerId ? '#4ade80' : '#ff4b2b'}}>
              {buzzerWinner === myPlayerId ? '⚡ あなたが回答中！' : '他のプレイヤーが回答中...'}
          </div>
      )}

      {/* Question Text — freezes when someone buzzes in */}
      <TypewriterQuestion
         text={currentQuestion.text}
         onComplete={() => setIsQuestionFullyDisplayed(true)}
         freeze={hasBuzzed || (isOnline && !!buzzerWinner)}
      />

      {/* Buzz-in button — hidden once someone buzzes */}
      {!hasBuzzed && !showFeedback && !(isOnline && buzzerWinner) && (
        <div style={{textAlign: 'center', margin: '18px 0 8px'}}>
          <button className="buzz-btn" onClick={handleBuzzIn}>
            ⚡ 早押し！
          </button>
        </div>
      )}

      {/* Character input — only appears after buzzing in */}
      {hasBuzzed && !showFeedback && (
        <MinnayaInput
          question={currentQuestion}
          disabled={isDisabled}
          onSubmit={submitMinnaya}
          onCharPick={() => setTimeLeft(MAX_TIME)}
        />
      )}

      {showFeedback && (
        <div className="feedback-area">
          <div style={{
            background: 'rgba(0,0,0,0.6)',
            padding: '15px',
            borderRadius: '10px',
            textAlign: 'left',
            borderLeft: `4px solid ${selectedOption === currentQuestion.correct ? '#4ade80' : '#ef5350'}`
          }}>
            <h3 style={{margin: '0 0 8px', color: selectedOption === currentQuestion.correct ? '#4ade80' : '#ef5350'}}>
              {feedbackText}
            </h3>
            <div style={{background:'rgba(255,215,0,0.1)', border:'1px solid rgba(255,215,0,0.3)', borderRadius:'8px', padding:'8px 12px', marginBottom:'10px'}}>
              <span style={{color:'#ffd700', fontSize:'0.85rem', marginRight:'6px'}}>正解：</span>
              <span style={{fontWeight:'bold', fontSize:'1.1rem'}}>{currentQuestion.options[currentQuestion.correct]}</span>
            </div>
            <p style={{margin: 0, fontSize: '0.9rem', opacity: 0.85}}>{currentQuestion.explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
};
