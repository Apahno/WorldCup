import { prisma } from '@worldcup/db';

export interface TeamForm {
  teamId: string;
  teamName: string;
  last5: Array<{
    opponent: string;
    result: 'W' | 'D' | 'L';
    score: string;
    date: string;
    stage: string;
  }>;
  summary: {
    played: number;
    wins: number;
    draws: number;
    losses: number;
    goalsFor: number;
    goalsAgainst: number;
    formRating: number; // 0-1, higher = better recent form
  };
}

export interface HeadToHead {
  totalMatches: number;
  teamAWins: number;
  teamADraws: number;
  teamBWins: number;
  recentMeetings: Array<{
    date: string;
    homeTeam: string;
    awayTeam: string;
    score: string;
    stage: string;
  }>;
}

/**
 * Get recent form for a team (last 5 matches).
 */
export async function getTeamForm(teamId: string): Promise<TeamForm | null> {
  const team = await prisma.team.findUnique({ where: { id: teamId } });
  if (!team) return null;

  const recentMatches = await prisma.match.findMany({
    where: {
      status: 'FINISHED',
      OR: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
    },
    include: { homeTeam: true, awayTeam: true },
    orderBy: { matchDate: 'desc' },
    take: 5,
  });

  const last5: TeamForm['last5'] = [];
  let wins = 0, draws = 0, losses = 0, gf = 0, ga = 0;

  for (const m of recentMatches) {
    const isHome = m.homeTeamId === teamId;
    const myScore = isHome ? m.homeScore! : m.awayScore!;
    const oppScore = isHome ? m.awayScore! : m.homeScore!;
    const opponent = isHome ? m.awayTeam.name : m.homeTeam.name;
    const result = myScore > oppScore ? 'W' : myScore < oppScore ? 'L' : 'D';

    last5.push({
      opponent,
      result: result as 'W' | 'D' | 'L',
      score: `${myScore}-${oppScore}`,
      date: m.matchDate.toISOString().slice(0, 10),
      stage: m.stage,
    });

    if (result === 'W') wins++;
    else if (result === 'D') draws++;
    else losses++;
    gf += myScore;
    ga += oppScore;
  }

  const played = recentMatches.length;
  const formRating = played > 0 ? (wins * 3 + draws) / (played * 3) : 0.5;

  return {
    teamId,
    teamName: team.name,
    last5,
    summary: { played, wins, draws, losses, goalsFor: gf, goalsAgainst: ga, formRating },
  };
}

/**
 * Get head-to-head record between two teams.
 */
export async function getHeadToHead(teamAId: string, teamBId: string): Promise<HeadToHead> {
  const h2hMatches = await prisma.match.findMany({
    where: {
      status: 'FINISHED',
      OR: [
        { homeTeamId: teamAId, awayTeamId: teamBId },
        { homeTeamId: teamBId, awayTeamId: teamAId },
      ],
    },
    include: { homeTeam: true, awayTeam: true },
    orderBy: { matchDate: 'desc' },
  });

  let teamAWins = 0, draws = 0, teamBWins = 0;
  const recentMeetings: HeadToHead['recentMeetings'] = [];

  for (const m of h2hMatches) {
    const aIsHome = m.homeTeamId === teamAId;
    const aScore = aIsHome ? m.homeScore! : m.awayScore!;
    const bScore = aIsHome ? m.awayScore! : m.homeScore!;

    if (aScore > bScore) teamAWins++;
    else if (aScore < bScore) teamBWins++;
    else draws++;

    recentMeetings.push({
      date: m.matchDate.toISOString().slice(0, 10),
      homeTeam: m.homeTeam.name,
      awayTeam: m.awayTeam.name,
      score: `${m.homeScore}-${m.awayScore}`,
      stage: m.stage,
    });
  }

  return {
    totalMatches: h2hMatches.length,
    teamAWins,
    teamADraws: draws,
    teamBWins,
    recentMeetings: recentMeetings.slice(0, 5),
  };
}

// ── FIFA Ranking (updated quarterly, approximate current) ──
// Source: FIFA official rankings + ELO cross-reference
const FIFA_RANKINGS: Record<string, number> = {
  ARG: 1, FRA: 2, ESP: 3, ENG: 4, BRA: 5, POR: 6, NED: 7,
  BEL: 8, ITA: 9, GER: 10, URU: 11, CRO: 12, COL: 13,
  MEX: 14, JPN: 15, USA: 16, SEN: 17, IRN: 18, DEN: 19,
  AUT: 20, KOR: 21, MAR: 22, SUI: 23, SWE: 24, UKR: 25,
  NOR: 26, POL: 27, SRB: 28, TUR: 29, EGY: 30, NGA: 31,
  CMR: 32, ALG: 33, GHA: 34, CIV: 35, TUN: 36, PAR: 37,
  CHI: 38, GRE: 39, CAN: 40, AUS: 41, CRC: 42, PAN: 43,
  NZL: 44, QAT: 45, KSA: 46, IRQ: 47, CHN: 48, RSA: 49,
  CZE: 50,
};

export function getFifaRanking(fifaCode: string): number | null {
  return FIFA_RANKINGS[fifaCode] ?? null;
}
