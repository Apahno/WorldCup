interface StandingData {
  id: string;
  group: string;
  position: number;
  team: { id: string; name: string; fifaCode: string };
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
}

export function GroupTable({
  group,
  standings,
}: {
  group: string;
  standings: StandingData[];
}) {
  return (
    <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-4 py-2 bg-primary text-white font-bold text-sm">Group {group}</div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-text-muted text-xs">
            <th className="py-2 px-2 text-left w-6">#</th>
            <th className="py-2 px-2 text-left">球队</th>
            <th className="py-2 px-1 text-center">P</th>
            <th className="py-2 px-1 text-center">W</th>
            <th className="py-2 px-1 text-center">D</th>
            <th className="py-2 px-1 text-center">L</th>
            <th className="py-2 px-1 text-center">GD</th>
            <th className="py-2 px-2 text-center font-bold">Pts</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((s) => (
            <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-2 px-2 text-text-muted">{s.position}</td>
              <td className="py-2 px-2 font-medium">
                {s.team.name}
                <span className="text-text-muted ml-1 text-xs">{s.team.fifaCode}</span>
              </td>
              <td className="py-2 px-1 text-center">{s.played}</td>
              <td className="py-2 px-1 text-center">{s.won}</td>
              <td className="py-2 px-1 text-center">{s.drawn}</td>
              <td className="py-2 px-1 text-center">{s.lost}</td>
              <td className="py-2 px-1 text-center">{s.goalDiff > 0 ? '+' : ''}{s.goalDiff}</td>
              <td className="py-2 px-2 text-center font-bold">{s.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
