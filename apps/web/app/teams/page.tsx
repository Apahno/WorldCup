'use client';

import { useState } from 'react';
import { useTeams } from '@/hooks';
import { useT, teamName, FlagImg } from '@/lib/i18n';
import Link from 'next/link';

const GROUPS = ['', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

export default function TeamsPage() {
  const [group, setGroup] = useState('');
  const { data: teams, isLoading } = useTeams(group || undefined);
  const { t, lang } = useT();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{t('teams.title')}</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setGroup('')}
          className={`px-3 py-1 rounded text-sm ${!group ? 'bg-primary text-white' : 'bg-surface border border-gray-200 hover:bg-gray-50'}`}>
          {t('teams.all')}
        </button>
        {GROUPS.filter(Boolean).map((g) => (
          <button key={g} onClick={() => setGroup(g)}
            className={`px-3 py-1 rounded text-sm ${group === g ? 'bg-primary text-white' : 'bg-surface border border-gray-200 hover:bg-gray-50'}`}>
            {t('standings.group', { g })}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-text-muted">{t('matches.loading')}</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {(teams ?? []).map((team: any) => (
            <Link key={team.id} href={`/teams/${team.id}`}
              className="bg-surface rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
              <p className="font-bold text-lg"><FlagImg fifaCode={team.fifaCode} /> {teamName(team.fifaCode, lang)}</p>
              <p className="text-text-muted text-sm">{team.fifaCode}</p>
              <p className="text-xs text-text-muted mt-1">
                {t('standings.group', { g: team.group })} · ELO {team.eloRating.toFixed(0)}
              </p>
              {team.teamStats && (
                <div className="text-xs text-text-muted mt-2">
                  {team.teamStats.wins}W {team.teamStats.draws}D {team.teamStats.losses}L
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
