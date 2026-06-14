'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { useT } from '@/lib/i18n';

export default function LeaderboardPage() {
  const { t } = useT();
  const { data: rankings, isLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => api.getLeaderboard(),
    refetchInterval: 60_000,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">🏆 {t('leaderboard.title')}</h1>
      <p className="text-text-muted mb-6">{t('leaderboard.desc')}</p>

      {/* Scoring rules */}
      <div className="bg-surface rounded-lg border border-gray-200 p-4 mb-6 text-sm">
        <p className="font-medium mb-2">{t('leaderboard.rules')}:</p>
        <ul className="space-y-1 text-text-muted">
          <li>• {t('leaderboard.ruleResult')}</li>
          <li>• {t('leaderboard.ruleExact')}</li>
          <li>• {t('leaderboard.ruleDiff')}</li>
        </ul>
      </div>

      {isLoading ? (
        <p className="text-text-muted">{t('leaderboard.loading')}</p>
      ) : !rankings || rankings.length === 0 ? (
        <p className="text-text-muted text-center py-8">{t('leaderboard.empty')}</p>
      ) : (
        <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-text-muted text-xs">
                <th className="py-3 px-3 text-left w-10">#</th>
                <th className="py-3 px-3 text-left">{t('leaderboard.player')}</th>
                <th className="py-3 px-2 text-center">{t('leaderboard.points')}</th>
                <th className="py-3 px-2 text-center">{t('leaderboard.hits')}</th>
                <th className="py-3 px-2 text-center">{t('leaderboard.exact')}</th>
                <th className="py-3 px-2 text-center">{t('leaderboard.streak')}</th>
              </tr>
            </thead>
            <tbody>
              {rankings.map((r: any) => (
                <tr key={r.userId} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-3 font-bold text-text-muted">
                    {r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : r.rank}
                  </td>
                  <td className="py-3 px-3 font-medium">{r.displayName}</td>
                  <td className="py-3 px-2 text-center font-bold text-primary">{r.points}</td>
                  <td className="py-3 px-2 text-center">{r.resultHits}/{r.totalPredictions}</td>
                  <td className="py-3 px-2 text-center">{r.exactScores}</td>
                  <td className="py-3 px-2 text-center">
                    {r.currentStreak > 0 ? `🔥${r.currentStreak}` : r.maxStreak > 0 ? `(${r.maxStreak})` : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
