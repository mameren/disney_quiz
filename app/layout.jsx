import Header from '@/components/Header';
import '@/styles/globals.css';

export const metadata = {
  title: 'Pocket Jiminy',
  icons: { icon: '/logo.svg' },
  other: { 'google-adsense-account': 'ca-pub-7692621769258956' },
};

export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700;900&family=Nunito:wght@300;400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div id="root">
          <Header />
          {children}
        </div>
      </body>
    </html>
  );
}
