import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/layout/Providers';
import { Header } from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'World Cup 2026 Predictor',
  description: 'AI + 统计 + 社区，全方位世界杯预测',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <Providers>
          <Header />
          <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
          <footer className="text-center text-text-muted text-sm py-6 border-t border-gray-200">
            World Cup 2026 Predictor — 数据仅供参考，不作投注依据
          </footer>
        </Providers>
      </body>
    </html>
  );
}
