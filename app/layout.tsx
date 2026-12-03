import type { Metadata, Viewport } from 'next';
import { Newsreader, Plus_Jakarta_Sans } from 'next/font/google';
import { PwaRegister } from '../components/PwaRegister';
import { SITE_URL } from '../lib/dictionary';
import './globals.css';

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f5f0' },
    { media: '(prefers-color-scheme: dark)', color: '#161311' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Kamus Samawa — Indonesia',
  description:
    'Kamus Samawa–Indonesia: 3.105 kata yang bisa dicari bolak-balik, lengkap dengan contoh kalimat dan varian dialek.',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  keywords: [
    'Kamus Samawa',
    'Kamus Sumbawa',
    'Bahasa Samawa',
    'Bahasa Sumbawa',
    'Kamus Samawa Indonesia',
    'Kosa kata Sumbawa',
    'Dialek Sumbawa',
  ],
  authors: [{ name: 'Ardy', url: 'mailto:waliyulardy@gmail.com' }],
  creator: 'Ardy',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Kamus Samawa — Indonesia',
    title: 'Kamus Samawa — Indonesia',
    description:
      'Kamus Samawa–Indonesia: 3.105 kata yang bisa dicari bolak-balik, lengkap dengan contoh kalimat dan varian dialek.',
    url: `${SITE_URL}/`,
    images: [
      {
        url: '/kamus-samawa-share.jpg',
        width: 1600,
        height: 1600,
        alt: 'Kamus Samawa — 3.105 kata Samawa–Indonesia',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kamus Samawa — Indonesia',
    description:
      'Kamus Samawa–Indonesia: 3.105 kata yang bisa dicari bolak-balik, lengkap dengan contoh kalimat dan varian dialek.',
    images: ['/kamus-samawa-share.jpg'],
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('kamus-samawa-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}else{document.documentElement.removeAttribute('data-theme');}}catch(e){}})();(function(){window.__deferredPwaPrompt=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__deferredPwaPrompt=e;window.dispatchEvent(new Event('pwa-prompt-ready'));});})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${newsreader.variable} ${plusJakartaSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="application-name" content="Kamus Samawa" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Kamus Samawa" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
