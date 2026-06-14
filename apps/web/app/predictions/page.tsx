'use client';

import { useState, useMemo } from 'react';
import { useMatches } from '@/hooks';
import { useT, teamName, teamFlag, FlagImg } from '@/lib/i18n';
import Link from 'next/link';

const STAGES = ['', 'group', 'round_of_32', 'round_of_16', 'quarter_final', 'semi_final', 'final'];
const GROUPS = ['', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

export default function PredictionsPage() {
  const { data: matches, isLoading } = useMatches({ limit: '104' });
  const { t, lang } = useT();

  const [stageFilter, setStageFilter] = useState('');
  const [groupFilter, setGroupFilter] = useState('');
  const [teamFilter, setTeamFilter] = useState('');

  const filtered = useMemo(() => {
    if (!matches) return [];
    return (matches as any[])
      .filter(m => m.status !== 'FINISHED')
      .filter(m => !stageFilter || m.stage === stageFilter)
      .filter(m => !groupFilter || m.group === groupFilter)
      .filter(m => !teamFilter || m.homeTeam.fifaCode === teamFilter || m.awayTeam.fifaCode === teamFilter);
  }, [matches, stageFilter, groupFilter, teamFilter]);

  // Extract unique team codes from matches
  const teamCodes = useMemo(() => {
    if (!matches) return [];
    const codes = new Set<string>();
    (matches as any[]).forEach(m => {
      codes.add(m.homeTeam.fifaCode);
      codes.add(m.awayTeam.fifaCode);
    });
    return [...codes].sort();
  }, [matches]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{t('predictions.title')}</h1>
      <p className="text-text-muted mb-6">{t('predictions.desc')}</p>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select className="px-3 py-1.5 border border-gray-300 rounded text-sm"
          value={stageFilter} onChange={e => setStageFilter(e.target.value)}>
          <option value="">{t('matches.all')}</option>
          {STAGES.filter(Boolean).map(s => (
            <option key={s} value={s}>{t(`stage.${s}`)}</option>
          ))}
        </select>

        <select className="px-3 py-1.5 border border-gray-300 rounded text-sm"
          value={groupFilter} onChange={e => setGroupFilter(e.target.value)}>
          <option value="">{t('standings.group', { g: '*' })}</option>
          {GROUPS.filter(Boolean).map(g => (
            <option key={g} value={g}>{t('standings.group', { g })}</option>
          ))}
        </select>

        <select className="px-3 py-1.5 border border-gray-300 rounded text-sm"
          value={teamFilter} onChange={e => setTeamFilter(e.target.value)}>
          <option value="">-- {t('teams.all')} --</option>
          {teamCodes.map(code => (
            <option key={code} value={code}>{teamFlag(code)} {teamName(code, lang)}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p className="text-text-muted">{t('predictions.loading')}</p>
      ) : filtered.length === 0 ? (
        <p className="text-text-muted text-center py-8">{t('predictions.loading')}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((m: any) => {
            const pred = m.predictions?.find((p: any) => p.modelType === 'ENSEMBLE');
            const stageKey = `stage.${m.stage}`;
            const totalVotes = m.votes?.length ?? 0;
            return (
              <Link key={m.id} href={`/matches/${m.id}`}
                className="bg-surface rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-text-muted">
                    {m.group ? t('standings.group', { g: m.group }) : t(stageKey)}
                  </span>
                  <span className="text-xs text-text-muted">
                    {new Date(m.matchDate).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold"><FlagImg fifaCode={m.homeTeam.fifaCode} /> {teamName(m.homeTeam.fifaCode, lang)}</span>
                  <span className="text-text-muted mx-2">{t('status.vs')}</span>
                  <span className="font-bold"><FlagImg fifaCode={m.awayTeam.fifaCode} /> {teamName(m.awayTeam.fifaCode, lang)}</span>
                </div>
                {pred && (
                  <div className="mt-3">
                    <div className="flex h-2 rounded-full overflow-hidden bg-gray-200 mb-2">
                      <div className="bg-success" style={{ width: `${(pred.homeWinProb ?? 0.33) * 100}%` }} />
                      <div className="bg-accent" style={{ width: `${(pred.drawProb ?? 0.33) * 100}%` }} />
                      <div className="bg-danger" style={{ width: `${(pred.awayWinProb ?? 0.33) * 100}%` }} />
                    </div>
                    <div className="flex justify-between text-xs text-text-muted">
                      <span className="text-success">{t('vote.h')} {((pred.homeWinProb ?? 0) * 100).toFixed(0)}%</span>
                      <span className="text-accent">{t('vote.d')} {((pred.drawProb ?? 0) * 100).toFixed(0)}%</span>
                      <span className="text-danger">{t('vote.a')} {((pred.awayWinProb ?? 0) * 100).toFixed(0)}%</span>
                    </div>
                    {pred.confidence != null && (
                      <div className="text-xs text-text-muted text-center mt-1">
                        {t('conf.confidence')}: {(pred.confidence * 100).toFixed(0)}%
                      </div>
                    )}
                  </div>
                )}
                {totalVotes > 0 && (
                  <div className="text-xs text-text-muted text-right mt-2">
                    {t('vote.count', { n: totalVotes })}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
