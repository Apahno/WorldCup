'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useT } from '@/lib/i18n';

export function Header() {
  const pathname = usePathname();
  const { t, lang, setLang } = useT();

  const navLinks = [
    { href: '/', label: t('nav.home') },
    { href: '/matches', label: t('nav.matches') },
    { href: '/predictions', label: t('nav.predictions') },
    { href: '/standings', label: t('nav.standings') },
    { href: '/leaderboard', label: '🏆' },
    { href: '/simulator', label: '🎮' },
    { href: '/teams', label: t('nav.teams') },
  ];

  return (
    <header className="bg-primary text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight flex items-center gap-2">
          ⚽ WC 2026
        </Link>
        <nav className="flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
                pathname === link.href
                  ? 'bg-white/20 text-white'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <button
            onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
            className="ml-2 px-2 py-1 rounded text-xs font-bold bg-white/10 hover:bg-white/20 transition-colors"
            title={lang === 'zh' ? 'Switch to English' : '切换到中文'}
          >
            {lang === 'zh' ? '🌐 中文' : '🌐 EN'}
          </button>
        </nav>
      </div>
    </header>
  );
}
