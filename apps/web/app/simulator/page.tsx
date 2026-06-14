'use client';

import { useState, useMemo } from 'react';
import { useT } from '@/lib/i18n';
import { teamName, FlagImg } from '@/lib/i18n';
import { useMatches } from '@/hooks';

interface SimMatch {
  id: string;
  homeFifa: string;
  awayFifa: string;
  homeScore: number | null;
  awayScore: number | null;
}

interface TeamStanding {
  fifaCode: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
}

function calcStandings(matches: SimMatch[]): TeamStanding[] {
  const map = new Map<string, TeamStanding>();

  const get = (code: string) => {
    if (!map.has(code)) {
      map.set(code, { fifaCode: code, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0, points: 0 });
    }
    return map.get(code)!;
  };

  for (const m of matches) {
    if (m.homeScore == null || m.awayScore == null) continue;
    const home = get(m.homeFifa);
    const away = get(m.awayFifa);
    home.played++;
    away.played++;
    home.gf += m.homeScore;
    home.ga += m.awayScore;
    away.gf += m.awayScore;
    away.ga += m.homeScore;

    if (m.homeScore > m.awayScore) {
      home.won++; home.points += 3; away.lost++;
    } else if (m.homeScore < m.awayScore) {
      away.won++; away.points += 3; home.lost++;
    } else {
      home.drawn++; away.drawn++; home.points++; away.points++;
    }
  }

  return [...map.values()]
    .map(t => ({ ...t, gd: t.gf - t.ga }))
    .sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf);
}

const GROUPS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

export default function SimulatorPage() {
  const { t, lang } = useT();
  const [selectedGroup, setSelectedGroup] = useState('A');
  const { data: allMatches } = useMatches({ stage: 'group', limit: '104' });

  // Build matches for the selected group
  const groupMatches = useMemo(() => {
    if (!allMatches) return [];
    return allMatches
      .filter((m: any) => m.group === selectedGroup)
      .map((m: any) => ({
        id: m.id,
        homeFifa: m.homeTeam.fifaCode,
        awayFifa: m.awayTeam.fifaCode,
        homeScore: m.homeScore as number | null,
        awayScore: m.awayScore as number | null,
      }));
  }, [allMatches, selectedGroup]);

  // Local state for simulated scores
  const [simScores, setSimScores] = useState<Record<string, { h: number | null; a: number | null }>>({});

  const setScore = (matchId: string, side: 'h' | 'a', value: string) => {
    const num = value === '' ? null : Math.max(0, Math.min(99, parseInt(value) || 0));
    setSimScores(prev => ({
      ...prev,
      [matchId]: { ...prev[matchId], [side]: num },
    }));
  };

  // Merge real + simulated scores
  const effectiveMatches: SimMatch[] = useMemo(() => {
    return groupMatches.map(m => ({
      ...m,
      homeScore: simScores[m.id]?.h ?? m.homeScore,
      awayScore: simScores[m.id]?.a ?? m.awayScore,
    }));
  }, [groupMatches, simScores]);

  const standings = useMemo(() => calcStandings(effectiveMatches), [effectiveMatches]);

  const resetAll = () => setSimScores({});

  const hasChanges = Object.keys(simScores).length > 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">🎮 {t('simulator.title')}</h1>
          <p className="text-text-muted">{t('simulator.desc')}</p>
        </div>
        {hasChanges && (
          <button onClick={resetAll} className="px-4 py-2 text-sm bg-gray-200 rounded-lg hover:bg-gray-300">
            {t('simulator.reset')}
          </button>
        )}
      </div>

      {/* Group selector */}
      <div className="flex flex-wrap gap-2 mb-6">
        {GROUPS.map(g => (
          <button key={g} onClick={() => setSelectedGroup(g)}
            className={`px-3 py-1 rounded text-sm ${selectedGroup === g ? 'bg-primary text-white' : 'bg-surface border border-gray-200 hover:bg-gray-50'}`}>
            {t('standings.group', { g })}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Match inputs */}
        <div className="space-y-3">
          <h2 className="font-bold text-lg mb-3">{t('simulator.matches')}</h2>
          {effectiveMatches.map((m, i) => (
            <div key={m.id} className="bg-surface rounded-lg border border-gray-200 p-3 flex items-center gap-3">
              <span className="text-xs text-text-muted w-6">{i + 1}</span>
              <span className="flex-1 text-right text-sm font-medium">
                <FlagImg fifaCode={m.homeFifa} /> {teamName(m.homeFifa, lang)}
              </span>
              <div className="flex items-center gap-1">
                <input type="number" min="0" max="99"
                  className="w-12 h-8 text-center border border-gray-300 rounded text-sm"
                  value={simScores[m.id]?.h ?? m.homeScore ?? ''}
                  onChange={e => setScore(m.id, 'h', e.target.value)}
                  placeholder="-" />
                <span className="text-text-muted">-</span>
                <input type="number" min="0" max="99"
                  className="w-12 h-8 text-center border border-gray-300 rounded text-sm"
                  value={simScores[m.id]?.a ?? m.awayScore ?? ''}
                  onChange={e => setScore(m.id, 'a', e.target.value)}
                  placeholder="-" />
              </div>
              <span className="flex-1 text-sm font-medium">
                <FlagImg fifaCode={m.awayFifa} /> {teamName(m.awayFifa, lang)}
              </span>
            </div>
          ))}
        </div>

        {/* Standings table */}
        <div>
          <h2 className="font-bold text-lg mb-3">{t('simulator.standings')}</h2>
          <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-text-muted text-xs">
                  <th className="py-2 px-2 text-left">#</th>
                  <th className="py-2 px-2 text-left">{t('standings.head.team')}</th>
                  <th className="py-2 px-1 text-center">{t('standings.head.p')}</th>
                  <th className="py-2 px-1 text-center">{t('standings.head.w')}</th>
                  <th className="py-2 px-1 text-center">{t('standings.head.d')}</th>
                  <th className="py-2 px-1 text-center">{t('standings.head.l')}</th>
                  <th className="py-2 px-1 text-center">{t('standings.head.gd')}</th>
                  <th className="py-2 px-2 text-center font-bold">{t('standings.head.pts')}</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((s, i) => (
                  <tr key={s.fifaCode} className={`border-b border-gray-100 ${i < 2 ? 'bg-green-50' : ''}`}>
                    <td className="py-2 px-2 text-text-muted">{i + 1}</td>
                    <td className="py-2 px-2 font-medium">
                      <FlagImg fifaCode={s.fifaCode} /> {teamName(s.fifaCode, lang)}
                    </td>
                    <td className="py-2 px-1 text-center">{s.played}</td>
                    <td className="py-2 px-1 text-center">{s.won}</td>
                    <td className="py-2 px-1 text-center">{s.drawn}</td>
                    <td className="py-2 px-1 text-center">{s.lost}</td>
                    <td className="py-2 px-1 text-center">{s.gd > 0 ? '+' : ''}{s.gd}</td>
                    <td className="py-2 px-2 text-center font-bold">{s.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-text-muted mt-2">{t('simulator.hint')}</p>
        </div>
      </div>
    </div>
  );
}
