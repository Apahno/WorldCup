'use client';

import { useState } from 'react';
import { useMatches } from '@/hooks';
import { MatchCard } from '@/components/match/MatchCard';

const STAGES = [
  { value: '', label: '全部' },
  { value: 'group', label: '小组赛' },
  { value: 'round_of_16', label: '十六强' },
  { value: 'quarter_final', label: '四分之一决赛' },
  { value: 'semi_final', label: '半决赛' },
  { value: 'third_place', label: '三四名决赛' },
  { value: 'final', label: '决赛' },
];

const GROUPS = ['', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

export default function MatchesPage() {
  const [stage, setStage] = useState('');
  const [group, setGroup] = useState('');
  const params: Record<string, string> = {};
  if (stage) params.stage = stage;
  if (group) params.group = group;
  params.limit = '48';

  const { data: matches, isLoading } = useMatches(params);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">比赛列表</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {STAGES.map((s) => (
          <button
            key={s.value}
            onClick={() => setStage(s.value)}
            className={`px-3 py-1 rounded text-sm ${
              stage === s.value
                ? 'bg-primary text-white'
                : 'bg-surface border border-gray-200 text-text hover:bg-gray-50'
            }`}
          >
            {s.label}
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
                group === g
                  ? 'bg-primary text-white'
                  : 'bg-surface border border-gray-200 text-text hover:bg-gray-50'
              }`}
            >
              Group {g}
            </button>
          ))}
        </div>
      )}

      {/* Match grid */}
      {isLoading ? (
        <p className="text-text-muted">加载中...</p>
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
