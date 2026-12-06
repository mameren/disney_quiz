'use client';
import React from 'react';

export const MINNAYA_FILLERS = [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロ東西南北山川海空火'];

export const MinnayaInput = ({ question, onSubmit, onCharPick, disabled }) => {
  const answer = question.options[question.correct];
  const answerChars = React.useMemo(() => [...answer], [answer]);
  const [currentCharIndex, setCurrentCharIndex] = React.useState(0);
  const [picked, setPicked] = React.useState([]);

  // 4 options for current position: 1 correct + 3 random fillers, re-shuffled each time
  const currentOptions = React.useMemo(() => {
    if (currentCharIndex >= answerChars.length) return [];
    const correct = answerChars[currentCharIndex];
    const fillers = MINNAYA_FILLERS
      .filter(c => c !== correct)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [correct, ...fillers].sort(() => Math.random() - 0.5);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCharIndex, question.id]);

  React.useEffect(() => {
    setCurrentCharIndex(0);
    setPicked([]);
  }, [question.id]);

  const pickOption = (char) => {
    if (disabled) return;
    onCharPick?.();
    if (char === answerChars[currentCharIndex]) {
      const newPicked = [...picked, char];
      setPicked(newPicked);
      if (newPicked.length === answerChars.length) {
        onSubmit(true);
      } else {
        setCurrentCharIndex(i => i + 1);
      }
    } else {
      onSubmit(false);
    }
  };

  return (
    <div className="minnaya-container">
      <div className="minnaya-slots">
        {answerChars.map((_, i) => (
          <span key={i} className={
            `minnaya-slot${i < picked.length ? ' filled' : i === currentCharIndex ? ' active' : ''}`
          }>
            {i < picked.length ? picked[i] : i === currentCharIndex ? '？' : ''}
          </span>
        ))}
      </div>
      <p className="minnaya-hint">{currentCharIndex + 1}文字目を選んでください</p>
      <div className="minnaya-options">
        {currentOptions.map((char, i) => (
          <button
            key={i}
            className="minnaya-option-btn"
            onClick={() => pickOption(char)}
            disabled={disabled}
          >
            {char}
          </button>
        ))}
      </div>
    </div>
  );
};

// --- Components ---
