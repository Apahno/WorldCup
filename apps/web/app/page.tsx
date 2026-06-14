'use client';

import { useUpcoming } from '@/hooks';
import { MatchCard } from '@/components/match/MatchCard';
import { useT } from '@/lib/i18n';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import Link from 'next/link';

const methods = [
  { icon: '🤖', tKey: 'home.ai' },
  { icon: '📊', tKey: 'home.stat' },
  { icon: '👥', tKey: 'home.comm' },
] as const;

export default function HomePage() {
  const { data: matches, isLoading } = useUpcoming();
  const { t } = useT();

  const { data: leaderboard } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => api.getLeaderboard(5),
  });

  const daysUntil = Math.ceil(
    (new Date('2026-06-11T15:00:00Z').getTime() - Date.now()) / 86400000,
  );

  return (
    <div>
      <section className="text-center py-12">
        <h1 className="text-4xl font-extrabold mb-2">🏆 {t('app.title')}</h1>
        <p className="text-xl text-text-muted mb-4">{t('app.desc')}</p>
        <div className="inline-block bg-primary text-white px-6 py-3 rounded-lg text-lg font-bold">
          {t('app.countdown', { n: daysUntil > 0 ? daysUntil : 0 })}
        </div>
      </section>

      {/* Method cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {methods.map((m) => (
          <div key={m.tKey} className="bg-surface rounded-lg border border-gray-200 p-6 text-center">
            <div className="text-3xl mb-2">{m.icon}</div>
            <h3 className="font-bold mb-1">{t(`${m.tKey}.title`)}</h3>
            <p className="text-sm text-text-muted">{t(`${m.tKey}.desc`)}</p>
          </div>
        ))}
      </section>

      {/* Quick links */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        <Link href="/leaderboard" className="bg-surface rounded-lg border border-gray-200 p-4 text-center hover:shadow-md transition-shadow">
          <div className="text-2xl mb-1">🏆</div>
          <p className="text-sm font-medium">{t('leaderboard.title')}</p>
        </Link>
        <Link href="/simulator" className="bg-surface rounded-lg border border-gray-200 p-4 text-center hover:shadow-md transition-shadow">
          <div className="text-2xl mb-1">🎮</div>
          <p className="text-sm font-medium">{t('simulator.title')}</p>
        </Link>
        <Link href="/predictions" className="bg-surface rounded-lg border border-gray-200 p-4 text-center hover:shadow-md transition-shadow">
          <div className="text-2xl mb-1">📈</div>
          <p className="text-sm font-medium">{t('nav.predictions')}</p>
        </Link>
        <Link href="/standings" className="bg-surface rounded-lg border border-gray-200 p-4 text-center hover:shadow-md transition-shadow">
          <div className="text-2xl mb-1">📋</div>
          <p className="text-sm font-medium">{t('nav.standings')}</p>
        </Link>
      </section>

      {/* Upcoming matches */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{t('home.upcoming')}</h2>
          <Link href="/matches" className="text-primary text-sm hover:underline">
            {t('home.viewAll')} →
          </Link>
        </div>
        {isLoading ? (
          <p className="text-text-muted">{t('matches.loading')}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(matches ?? []).slice(0, 6).map((m: any) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        )}
      </section>

      {/* Top predictors */}
      {leaderboard && leaderboard.length > 0 && (
        <section className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">🏆 {t('leaderboard.title')}</h2>
            <Link href="/leaderboard" className="text-primary text-sm hover:underline">
              {t('home.viewAll')} →
            </Link>
          </div>
          <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <tbody>
                {leaderboard.map((r: any) => (
                  <tr key={r.userId} className="border-b border-gray-100">
                    <td className="py-2 px-3 font-bold w-10">
                      {r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : r.rank}
                    </td>
                    <td className="py-2 px-3 font-medium">{r.displayName}</td>
                    <td className="py-2 px-3 text-right font-bold text-primary">{r.points} pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Disclaimer */}
      <section className="mt-10 text-center">
        <p className="text-xs text-text-muted">{t('app.footer')}</p>
      </section>
    </div>
  );
}
