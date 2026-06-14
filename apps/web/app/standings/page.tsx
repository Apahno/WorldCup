'use client';

import { useStandings } from '@/hooks';
import { GroupTable } from '@/components/standing/GroupTable';
import { useT } from '@/lib/i18n';

export default function StandingsPage() {
  const { data: standings, isLoading } = useStandings();
  const { t } = useT();

  if (isLoading) return <p className="text-text-muted">{t('matches.loading')}</p>;

  const groups = new Map<string, any[]>();
  for (const s of standings ?? []) {
    const arr = groups.get(s.group) ?? [];
    arr.push(s);
    groups.set(s.group, arr);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{t('standings.title')}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from(groups.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([group, data]) => (
            <GroupTable key={group} group={group} standings={data} />
          ))}
      </div>
    </div>
  );
}
