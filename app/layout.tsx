import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NameMint — namemint.com | 17 Free Domains',
  description:
    'Search, claim, and manage up to 17 free domains across 17 extensions at namemint.com with instant DNS and SSL.',
  openGraph: {
    title: 'NameMint — namemint.com | 17 Free Domains',
    description:
      'Claim up to 17 free domains at namemint.com with instant DNS configuration and SSL.',
    type: 'website',
    siteName: 'NameMint',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NameMint — namemint.com | 17 Free Domains',
    description:
      'Claim up to 17 free domains at namemint.com with instant DNS configuration and SSL.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className="min-h-screen bg-registry-grid font-sans text-[#0F172A] antialiased selection:bg-[#1D4ED8]/15 selection:text-[#1D4ED8]"
      >
        {children}
      </body>
    </html>
  );
}
