import type { Metadata, Viewport } from 'next';
import 'maplibre-gl/dist/maplibre-gl.css';
import './globals.css';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://erafly.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'ERAFLY — Drop a pin. Fly through time.', template: '%s · ERAFLY' },
  description: 'Drop a pin anywhere on Earth and travel through its history: a sourced timeline, photos, nearby historic places, and the culture and traditions of the people who live there.',
  applicationName: 'ERAFLY',
  openGraph: { title: 'ERAFLY — Drop a pin. Fly through time.', description: 'Anywhere on Earth. Anytime in history.', type: 'website', siteName: 'ERAFLY', url: SITE },
  twitter: { card: 'summary_large_image', title: 'ERAFLY', description: 'Drop a pin. Fly through time.' },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#F3F0E8' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Sans+Condensed:wght@600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
