import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Crypto Wallet | Manage Your Digital Assets',
  description: 'A production-ready crypto wallet interface for managing digital assets, tracking portfolio performance, and executing transactions on Ethereum.',
  keywords: ['crypto', 'wallet', 'ethereum', 'portfolio', 'blockchain', 'defi'],
  authors: [{ name: 'Crypto Wallet Team' }],
  openGraph: {
    title: 'Crypto Wallet',
    description: 'Manage your digital assets with ease',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#FF5100',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Preconnect to external APIs */}
        <link rel="preconnect" href="https://api.etherscan.io" />
        <link rel="preconnect" href="https://api.coingecko.com" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
