import { userPredictionRepository } from '@worldcup/db';

function resultOf(home: number, away: number) {
  if (home > away) return 'HOME';
  if (home < away) return 'AWAY';
  return 'DRAW';
}

export async function getLeaderboard() {
  const predictions = await userPredictionRepository.listFinishedWithResults();
  const rows = new Map<string, {
    userId: string;
    displayName: string;
    points: number;
    exactScores: number;
    resultHits: number;
    streak: number;
    currentStreak: number;
  }>();

  for (const pred of predictions) {
    const homeScore = pred.match.homeScore ?? 0;
    const awayScore = pred.match.awayScore ?? 0;
    const key = pred.userId;
    const row = rows.get(key) ?? {
      userId: key,
      displayName: pred.user.guestProfile?.displayName ?? pred.user.username,
      points: 0,
      exactScores: 0,
      resultHits: 0,
      streak: 0,
      currentStreak: 0,
    };

    const actualResult = resultOf(homeScore, awayScore);
    const predictedResult = resultOf(pred.predictedHomeScore, pred.predictedAwayScore);
    const exact = pred.predictedHomeScore === homeScore && pred.predictedAwayScore === awayScore;
    const goalDiff = pred.predictedHomeScore - pred.predictedAwayScore === homeScore - awayScore;

    if (predictedResult === actualResult) {
      row.points += 3;
      row.resultHits += 1;
      row.currentStreak += 1;
      row.streak = Math.max(row.streak, row.currentStreak);
    } else {
      row.currentStreak = 0;
    }
    if (exact) {
      row.points += 5;
      row.exactScores += 1;
    } else if (goalDiff) {
      row.points += 1;
    }
    rows.set(key, row);
  }

  return Array.from(rows.values())
    .sort((a, b) => b.points - a.points || b.exactScores - a.exactScores || b.resultHits - a.resultHits)
    .map((row, index) => ({
      rank: index + 1,
      displayName: row.displayName,
      points: row.points,
      exactScores: row.exactScores,
      resultHits: row.resultHits,
      streak: row.streak,
    }));
}
