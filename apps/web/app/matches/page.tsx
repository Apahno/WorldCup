'use client';

import { useState } from 'react';
import { useMatches } from '@/hooks';
import { MatchCard } from '@/components/match/MatchCard';
import { useT } from '@/lib/i18n';

const STAGES = [
  { value: '', labelKey: 'matches.all' },
  { value: 'group', labelKey: 'stage.group' },
  { value: 'round_of_32', labelKey: 'stage.round_of_32' },
  { value: 'round_of_16', labelKey: 'stage.round_of_16' },
  { value: 'quarter_final', labelKey: 'stage.quarter_final' },
  { value: 'semi_final', labelKey: 'stage.semi_final' },
  { value: 'third_place', labelKey: 'stage.third_place' },
  { value: 'final', labelKey: 'stage.final' },
];

const GROUPS = ['', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

export default function MatchesPage() {
  const [stage, setStage] = useState('');
  const [group, setGroup] = useState('');
  const { t } = useT();

  const params: Record<string, string> = {};
  if (stage) params.stage = stage;
  if (group) params.group = group;
  params.limit = '48';

  const { data: matches, isLoading } = useMatches(params);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{t('matches.title')}</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        {STAGES.map((s) => (
          <button
            key={s.value}
            onClick={() => setStage(s.value)}
            className={`px-3 py-1 rounded text-sm ${
              stage === s.value ? 'bg-primary text-white' : 'bg-surface border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {t(s.labelKey)}
          </button>
        ))}
      </div>

      {stage === 'group' && (
        <div className="flex flex-wrap gap-2 mb-6">
          {GROUPS.filter(Boolean).map((g) => (
            <button
              key={g}
              onClick={() => setGroup(g === group ? '' : g)}
              className={`px-3 py-1 rounded text-sm ${
                group === g ? 'bg-primary text-white' : 'bg-surface border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {t('standings.group', { g })}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <p className="text-text-muted">{t('matches.loading')}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(matches ?? []).map((m: any) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>
      )}
    </div>
  );
}
