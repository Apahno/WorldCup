import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/layout/Providers';
import { Header } from '@/components/layout/Header';
import { AppFooter } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'World Cup 2026 Predictor',
  description: 'AI + Stats + Community World Cup predictions',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <Providers>
          <Header />
          <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
          <AppFooter />
        </Providers>
      </body>
    </html>
  );
}
