'use client';

import Link from 'next/link';

interface MatchCardProps {
  match: {
    id: string;
    homeTeam: { name: string; fifaCode: string; eloRating: number };
    awayTeam: { name: string; fifaCode: string; eloRating: number };
    stage: string;
    group?: string | null;
    matchDate: string;
    status: string;
    homeScore?: number | null;
    awayScore?: number | null;
    predictions?: Array<{
      modelType: string;
      homeWinProb?: number | null;
      drawProb?: number | null;
      awayWinProb?: number | null;
    }>;
  };
}

export function MatchCard({ match }: MatchCardProps) {
  const date = new Date(match.matchDate);
  const isFinished = match.status === 'FINISHED';
  const isLive = match.status === 'LIVE';
  const ensemblePred = match.predictions?.find((p) => p.modelType === 'ENSEMBLE');

  return (
    <Link
      href={`/matches/${match.id}`}
      className="block bg-surface rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-text-muted">
          {match.group ? `Group ${match.group}` : match.stage}
        </span>
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded ${
            isLive
              ? 'bg-danger text-white animate-pulse'
              : isFinished
                ? 'bg-gray-200 text-text-muted'
                : 'bg-primary/10 text-primary'
          }`}
        >
          {isLive ? 'LIVE' : isFinished ? 'FT' : date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex-1 text-right">
          <p className="font-semibold">{match.homeTeam.name}</p>
          <p className="text-xs text-text-muted">{match.homeTeam.fifaCode} · ELO {match.homeTeam.eloRating.toFixed(0)}</p>
        </div>

        <div className="mx-4 text-center">
          {isFinished ? (
            <span className="text-2xl font-bold">{match.homeScore} - {match.awayScore}</span>
          ) : (
            <span className="text-lg text-text-muted">vs</span>
          )}
        </div>

        <div className="flex-1">
          <p className="font-semibold">{match.awayTeam.name}</p>
          <p className="text-xs text-text-muted">{match.awayTeam.fifaCode} · ELO {match.awayTeam.eloRating.toFixed(0)}</p>
        </div>
      </div>

      {ensemblePred && !isFinished && (
        <div className="mt-3 flex h-2 rounded-full overflow-hidden bg-gray-200">
          <div
            className="bg-success transition-all"
            style={{ width: `${(ensemblePred.homeWinProb ?? 0.33) * 100}%` }}
          />
          <div
            className="bg-accent transition-all"
            style={{ width: `${(ensemblePred.drawProb ?? 0.33) * 100}%` }}
          />
          <div
            className="bg-danger transition-all"
            style={{ width: `${(ensemblePred.awayWinProb ?? 0.33) * 100}%` }}
          />
        </div>
      )}
    </Link>
  );
}
