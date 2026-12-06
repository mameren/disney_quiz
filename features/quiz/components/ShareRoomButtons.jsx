'use client';
import { useState } from 'react';

export const ShareRoomButtons = ({ roomId }) => {
  const [copied, setCopied] = useState(false);

  const message = `【Disney Quiz オンライン対戦】\n友達と一緒にディズニークイズで対戦しよう！\nルーム番号: ${roomId}\nhttps://disney-quiz.vercel.app/quiz`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(`ルーム番号: ${roomId}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: 'Disney Quiz 対戦ルーム', text: message });
    }
  };

  const lineUrl = `https://line.me/R/msg/text/?${encodeURIComponent(message)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}`;

  return (
    <div style={{ marginTop: '10px' }}>
      <p style={{ fontSize: '0.75rem', opacity: 0.6, margin: '0 0 8px' }}>友達にシェア</p>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {/* コピー */}
        <button
          onClick={handleCopy}
          style={shareBtn('#4ade80')}
        >
          {copied ? '✅ コピー済み' : '📋 番号をコピー'}
        </button>

        {/* LINE */}
        <a
          href={lineUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...shareBtn('#06C755'), textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <svg width="16" height="16" viewBox="0 0 48 48" fill="white" style={{ marginRight: '5px' }}>
            <path d="M24 4C12.95 4 4 11.86 4 21.5c0 5.32 2.8 10.06 7.17 13.23-.3 1.12-1.95 7.27-2.05 7.77 0 0-.03.26.14.36s.37.04.37.04c.49-.07 5.66-3.72 6.5-4.3A23.4 23.4 0 0024 39c11.05 0 20-7.86 20-17.5S35.05 4 24 4zm-6 21H13v-9h2v7h3v2zm3 0h-2v-9h2v9zm8 0h-2l-4-6v6h-2v-9h2l4 6v-6h2v9zm5-7h-3v2h3v2h-3v2h3v2h-5v-9h5v1z"/>
          </svg>
          LINE
        </a>

        {/* X (Twitter) */}
        <a
          href={twitterUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...shareBtn('#000'), textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white" style={{ marginRight: '5px' }}>
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.748l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.91-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
          X
        </a>

        {/* ネイティブシェア（モバイル対応） */}
        {typeof navigator !== 'undefined' && navigator.share && (
          <button onClick={handleNativeShare} style={shareBtn('#60a5fa')}>
            🔗 その他
          </button>
        )}
      </div>
    </div>
  );
};

export const shareBtn = (bg) => ({
  padding: '7px 14px',
  borderRadius: '20px',
  border: 'none',
  background: bg,
  color: 'white',
  fontSize: '0.8rem',
  fontWeight: 'bold',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
});

// ─── みんはや Character Input ─────────────────────────────────────────────────
