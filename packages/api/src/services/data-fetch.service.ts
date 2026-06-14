import { teamRepository, matchRepository, standingRepository } from '@worldcup/db';
import { updateElo, getKFactor } from '@worldcup/prediction-engine';

const API_KEY = process.env.FOOTBALL_DATA_API_KEY;
const BASE_URL = process.env.FOOTBALL_DATA_BASE_URL ?? 'https://api.football-data.org/v4';

interface ApiMatch {
  id: number;
  utcDate: string;
  status: string; // TIMED | IN_PLAY | FINISHED | PAUSED
  stage: string;  // GROUP_STAGE | ROUND_OF_16 | ...
  group: string | null;
  homeTeam: { id: number; name: string; shortName: string; tla: string };
  awayTeam: { id: number; name: string; shortName: string; tla: string };
  score: {
    winner: 'HOME_TEAM' | 'AWAY_TEAM' | 'DRAW' | null;
    fullTime: { home: number | null; away: number | null };
  };
}

const STAGE_MAP: Record<string, string> = {
  GROUP_STAGE: 'group',
  ROUND_OF_32: 'round_of_32',
  ROUND_OF_16: 'round_of_16',
  QUARTER_FINALS: 'quarter_final',
  SEMI_FINALS: 'semi_final',
  THIRD_PLACE: 'third_place',
  FINAL: 'final',
};

function mapStatus(status: string): string {
  switch (status) {
    case 'TIMED':
    case 'SCHEDULED':
      return 'SCHEDULED';
    case 'IN_PLAY':
    case 'PAUSED':
      return 'LIVE';
    case 'FINISHED':
      return 'FINISHED';
    default:
      return 'SCHEDULED';
  }
}

function mapWinner(scored: ApiMatch['score']): string | null {
  if (!scored || !scored.winner) return null;
  switch (scored.winner) {
    case 'HOME_TEAM': return 'HOME';
    case 'AWAY_TEAM': return 'AWAY';
    case 'DRAW': return 'DRAW';
    default: return null;
  }
}

/**
 * Fetch all matches from Football-Data.org for the World Cup.
 */
export async function fetchMatches(): Promise<ApiMatch[]> {
  if (!API_KEY) {
    console.log('[sync] No API key — using seed data');
    return [];
  }

  const today = new Date();
  const from = new Date(today);
  from.setDate(from.getDate() - 3);
  const to = new Date(today);
  to.setDate(to.getDate() + 14);

  const dateFrom = from.toISOString().slice(0, 10);
  const dateTo = to.toISOString().slice(0, 10);

  const url = `${BASE_URL}/competitions/WC/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`;
  console.log(`[sync] Fetching: ${url}`);

  const res = await fetch(url, { headers: { 'X-Auth-Token': API_KEY } });
  if (!res.ok) {
    console.error(`[sync] API error: ${res.status} ${res.statusText}`);
    return [];
  }

  const data = await res.json();
  console.log(`[sync] Got ${data.resultSet?.count ?? 0} matches`);
  return data.matches ?? [];
}

/**
 * Sync API data into our database.
 */
export async function syncMatchesToDB() {
  const apiMatches = await fetchMatches();
  if (apiMatches.length === 0) return { synced: 0, message: 'No matches from API' };

  let synced = 0;
  let updated = 0;

  for (const api of apiMatches) {
    try {
      // 1. Ensure teams exist (some may not be in our seed data)
      const homeTeam = await teamRepository.upsert({
        fifaCode: api.homeTeam.tla,
        name: api.homeTeam.shortName || api.homeTeam.name,
        group: api.group?.replace('GROUP_', '') ?? null,
      });

      const awayTeam = await teamRepository.upsert({
        fifaCode: api.awayTeam.tla,
        name: api.awayTeam.shortName || api.awayTeam.name,
        group: api.group?.replace('GROUP_', '') ?? null,
      });

      // 2. Upsert match
      const stage = STAGE_MAP[api.stage] ?? 'group';
      const status = mapStatus(api.status);
      const score = api.score?.fullTime;
      const winner = mapWinner(api.score);

      const existing = await matchRepository.getByExternalId(api.id);
      if (existing) {
        // Update if score changed or status changed
        if (existing.status !== status || existing.homeScore !== score?.home || existing.awayScore !== score?.away) {
          await matchRepository.upsert({
            externalId: api.id,
            homeTeamId: homeTeam.id,
            awayTeamId: awayTeam.id,
            stage,
            group: api.group?.replace('GROUP_', '') ?? null,
            matchDate: new Date(api.utcDate),
            status,
            homeScore: score?.home ?? null,
            awayScore: score?.away ?? null,
            winner,
          });
          updated++;

          // 3. Update ELO if match finished
          if (status === 'FINISHED' && score?.home != null && score?.away != null) {
            await updateTeamElos(
              homeTeam.id, awayTeam.id,
              homeTeam.eloRating, awayTeam.eloRating,
              winner,
              score.home - score.away,
              stage,
            );
          }
        }
      } else {
        await matchRepository.upsert({
          externalId: api.id,
          homeTeamId: homeTeam.id,
          awayTeamId: awayTeam.id,
          stage,
          group: api.group?.replace('GROUP_', '') ?? null,
          matchDate: new Date(api.utcDate),
          status,
          homeScore: score?.home ?? null,
          awayScore: score?.away ?? null,
          winner,
        });
        synced++;
      }
    } catch (err) {
      console.error(`[sync] Error syncing match ${api.id}:`, err);
    }
  }

  console.log(`[sync] Done: ${synced} new, ${updated} updated`);
  return { synced, updated, message: `New: ${synced}, Updated: ${updated}` };
}

async function updateTeamElos(
  homeId: string, awayId: string,
  oldHomeElo: number, oldAwayElo: number,
  winner: string | null,
  goalDiff: number,
  stage: string,
) {
  const k = getKFactor(stage);
  const absDiff = Math.abs(goalDiff);

  let homeActual = 0.5;
  let awayActual = 0.5;
  if (winner === 'HOME') { homeActual = 1; awayActual = 0; }
  else if (winner === 'AWAY') { homeActual = 0; awayActual = 1; }

  const newHomeElo = updateElo(oldHomeElo, oldAwayElo, homeActual, k, goalDiff > 0 ? absDiff : 0);
  const newAwayElo = updateElo(oldAwayElo, oldHomeElo, awayActual, k, goalDiff < 0 ? absDiff : 0);

  await teamRepository.updateElo(homeId, newHomeElo);
  await teamRepository.updateElo(awayId, newAwayElo);
  console.log(`[sync] ELO: ${homeId} ${oldHomeElo.toFixed(0)}→${newHomeElo.toFixed(0)}, ${awayId} ${oldAwayElo.toFixed(0)}→${newAwayElo.toFixed(0)}`);
}

/**
 * Rebuild standings from match results.
 */
export async function rebuildStandings() {
  const { matches } = await matchRepository.list({ stage: 'group', limit: 200, offset: 0 });
  const groups = new Map<string, Map<string, { played: number; won: number; drawn: number; lost: number; gf: number; ga: number }>>();

  for (const m of matches) {
    if (m.status !== 'FINISHED' || !m.group) continue;
    if (m.homeScore == null || m.awayScore == null) continue;

    const g = m.group;
    if (!groups.has(g)) groups.set(g, new Map());

    const map = groups.get(g)!;

    // Home team
    const home = map.get(m.homeTeamId) ?? { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0 };
    home.played++;
    home.gf += m.homeScore;
    home.ga += m.awayScore;
    if (m.winner === 'HOME') home.won++;
    else if (m.winner === 'DRAW') home.drawn++;
    else home.lost++;
    map.set(m.homeTeamId, home);

    // Away team
    const away = map.get(m.awayTeamId) ?? { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0 };
    away.played++;
    away.gf += m.awayScore;
    away.ga += m.homeScore;
    if (m.winner === 'AWAY') away.won++;
    else if (m.winner === 'DRAW') away.drawn++;
    else away.lost++;
    map.set(m.awayTeamId, away);
  }

  for (const [group, teamMap] of groups) {
    const standings = Array.from(teamMap.entries())
      .map(([teamId, s]) => ({
        teamId,
        played: s.played,
        won: s.won,
        drawn: s.drawn,
        lost: s.lost,
        goalsFor: s.gf,
        goalsAgainst: s.ga,
        goalDiff: s.gf - s.ga,
        points: s.won * 3 + s.drawn,
      }))
      .sort((a, b) => b.points - a.points || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst) || b.goalsFor - a.goalsFor);

    await standingRepository.updateAllForGroup(group, standings);
  }
  console.log('[sync] Standings rebuilt');
}
