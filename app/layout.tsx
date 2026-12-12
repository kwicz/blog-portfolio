import '../global.css';
import localFont from 'next/font/local';
import { Metadata } from 'next';
import { Suspense } from 'react';
import GoogleAnalytics from './components/analytics';
import { StoreShell } from './components/store-shell';
import { AmplitudeProvider } from './components/amplitude-provider';

export const metadata: Metadata = {
  metadataBase: new URL('https://k.solovewi.cz'),
  title: {
    default: 'Katy Solovewicz',
    template: '%s | k.solovewi.cz',
  },
  description: 'Full-stack ecommerce developer specializing in CRO, A/B testing, and business automations. Based in Portland, OR.',
  openGraph: {
    title: 'Katy Solovewicz',
    description: 'Full-stack ecommerce developer specializing in CRO, A/B testing, and business automations. Based in Portland, OR.',
    url: 'https://k.solovewi.cz',
    siteName: 'k.solovewi.cz',
    images: [{ url: '/favicon.png', width: 500, height: 500 }],
    locale: 'en-US',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.png',
  },
};

const inter = localFont({
  src: [
    { path: '../public/fonts/Inter-Regular.woff2', weight: '400' },
    { path: '../public/fonts/Inter-Bold.woff2', weight: '700' },
  ],
  variable: '--font-body',
  display: 'swap',
});

// Variable fonts self-hosted (latin subset, incl. SOFT/WONK/opsz axes for
// Fraunces) — next/font/google fetches at build time and takes deploys down
// with it when fonts.gstatic.com is unreachable.
const fraunces = localFont({
  src: '../public/fonts/Fraunces-Variable.woff2',
  weight: '100 900',
  variable: '--font-display',
  display: 'swap',
});

const caveat = localFont({
  src: '../public/fonts/Caveat-Variable.woff2',
  weight: '400 700',
  variable: '--font-script',
  display: 'swap',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={[inter.variable, fraunces.variable, caveat.variable].join(' ')}
    >
      <head>
        <GoogleAnalytics />
      </head>
      <body>
        <Suspense>
          <AmplitudeProvider />
        </Suspense>
        <StoreShell>{children}</StoreShell>
      </body>
    </html>
  );
}
