'use client';
import { useState, useEffect, useRef } from 'react';

export const QUICK_QUESTIONS = [
  'チケットはいつ買えばいい？',
  '雨の日の持ち物は？',
  'お土産の予算目安は？',
  '子連れで注意することは？',
];

export function AIChatPopup({ config }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'こんにちは！ジミニーです🦗 ディズニー旅行の準備について何でも聞いてください！' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    const newMessages = [...messages, { role: 'user', content }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/prep/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, context: config }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.reply || 'エラーが発生しました。もう一度お試しください。',
      }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '通信エラーが発生しました。' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        className={`ai-chat-fab${open ? ' open' : ''}`}
        onClick={() => setOpen(o => !o)}
        title="AIアシスタントに相談"
      >
        {open ? '✕' : '🦗'}
      </button>

      {open && (
        <div className="ai-chat-popup">
          <div className="ai-chat-header">
            <span>🦗 ジミニーAIアシスタント</span>
            <button className="ai-chat-close" onClick={() => setOpen(false)}>✕</button>
          </div>

          <div className="ai-chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`ai-chat-msg ${msg.role}`}>
                {msg.role === 'assistant' && <span className="ai-chat-avatar">🦗</span>}
                <div className="ai-chat-bubble">{msg.content}</div>
              </div>
            ))}
            {loading && (
              <div className="ai-chat-msg assistant">
                <span className="ai-chat-avatar">🦗</span>
                <div className="ai-chat-bubble ai-chat-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {messages.length <= 1 && (
            <div className="ai-chat-quick">
              {QUICK_QUESTIONS.map(q => (
                <button key={q} className="ai-chat-quick-btn" onClick={() => send(q)}>
                  {q}
                </button>
              ))}
            </div>
          )}

          <div className="ai-chat-input-row">
            <input
              className="ai-chat-input"
              placeholder="メッセージを入力..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              disabled={loading}
            />
            <button
              className="ai-chat-send"
              onClick={() => send()}
              disabled={!input.trim() || loading}
            >
              送信
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ─── No-config empty state ────────────────────────────────────────────────────

// ─── Apply helpers (write AI proposals to localStorage) ──────────────────────
