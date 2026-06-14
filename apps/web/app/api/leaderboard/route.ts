import { NextRequest } from 'next/server';
import { prisma } from '@worldcup/db';

// Scoring rules
const POINTS_RESULT = 3;   // Correct win/draw/loss
const POINTS_EXACT = 5;    // Exact score
const POINTS_GOAL_DIFF = 1; // Correct goal difference

/**
 * Calculate points for a single user prediction against actual result.
 */
function calcPoints(pred: { predictedHomeScore: number; predictedAwayScore: number }, actual: { homeScore: number; awayScore: number }): number {
  let pts = 0;

  const predResult = pred.predictedHomeScore > pred.predictedAwayScore ? 'HOME'
    : pred.predictedHomeScore < pred.predictedAwayScore ? 'AWAY' : 'DRAW';
  const actualResult = actual.homeScore > actual.awayScore ? 'HOME'
    : actual.homeScore < actual.awayScore ? 'AWAY' : 'DRAW';

  // Correct result (win/draw/loss)
  if (predResult === actualResult) {
    pts += POINTS_RESULT;
  }

  // Exact score
  if (pred.predictedHomeScore === actual.homeScore && pred.predictedAwayScore === actual.awayScore) {
    pts += POINTS_EXACT;
  }

  // Correct goal difference
  const predDiff = pred.predictedHomeScore - pred.predictedAwayScore;
  const actualDiff = actual.homeScore - actual.awayScore;
  if (predDiff === actualDiff && predResult !== actualResult) {
    // Only award if not already counted as correct result
    pts += POINTS_GOAL_DIFF;
  }

  return pts;
}

// GET /api/leaderboard?limit=50
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const limit = Math.min(Number(url.searchParams.get('limit') ?? 50), 100);

  // Get all finished matches with scores
  const finishedMatches = await prisma.match.findMany({
    where: { status: 'FINISHED', homeScore: { not: null }, awayScore: { not: null } },
    select: { id: true, homeScore: true, awayScore: true },
  });

  if (finishedMatches.length === 0) {
    return Response.json({ data: [] });
  }

  const matchMap = new Map(finishedMatches.map(m => [m.id, { homeScore: m.homeScore!, awayScore: m.awayScore! }]));

  // Get all user predictions for finished matches
  const predictions = await prisma.userPrediction.findMany({
    where: { matchId: { in: [...matchMap.keys()] } },
    include: { user: { include: { guestProfile: true } } },
  });

  // Aggregate per user
  const userStats = new Map<string, {
    userId: string;
    displayName: string;
    points: number;
    exactScores: number;
    resultHits: number;
    totalPredictions: number;
    currentStreak: number;
    maxStreak: number;
  }>();

  // Sort predictions by match date for streak calculation
  const matchDates = new Map(
    (await prisma.match.findMany({
      where: { id: { in: [...matchMap.keys()] } },
      select: { id: true, matchDate: true },
    })).map(m => [m.id, m.matchDate.getTime()])
  );

  // Group by user, sort by match date
  const byUser = new Map<string, typeof predictions>();
  for (const p of predictions) {
    if (!byUser.has(p.userId)) byUser.set(p.userId, []);
    byUser.get(p.userId)!.push(p);
  }

  for (const [userId, userPreds] of byUser) {
    // Sort by match date ascending for streak
    userPreds.sort((a, b) => (matchDates.get(a.matchId) ?? 0) - (matchDates.get(b.matchId) ?? 0));

    let points = 0;
    let exactScores = 0;
    let resultHits = 0;
    let currentStreak = 0;
    let maxStreak = 0;

    for (const pred of userPreds) {
      const actual = matchMap.get(pred.matchId)!;
      const pts = calcPoints(pred, actual);
      points += pts;

      if (pred.predictedHomeScore === actual.homeScore && pred.predictedAwayScore === actual.awayScore) {
        exactScores++;
      }
      if (pts >= POINTS_RESULT) {
        resultHits++;
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }

    const displayName = userPreds[0]?.user.guestProfile?.displayName ?? `游客${userId.slice(-4)}`;

    userStats.set(userId, {
      userId,
      displayName,
      points,
      exactScores,
      resultHits,
      totalPredictions: userPreds.length,
      currentStreak,
      maxStreak,
    });
  }

  // Sort by points desc, then exact scores desc
  const ranked = [...userStats.values()]
    .sort((a, b) => b.points - a.points || b.exactScores - a.exactScores)
    .slice(0, limit)
    .map((entry, i) => ({ rank: i + 1, ...entry }));

  return Response.json({ data: ranked });
}
