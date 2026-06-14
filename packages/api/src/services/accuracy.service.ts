import { prisma } from '@worldcup/db';

export interface AccuracyReport {
  overall: {
    brierScore: number;       // 0-1, lower is better (0=perfect)
    logLoss: number;          // lower is better
    accuracy: number;         // fraction of matches where highest-prob outcome won
    totalMatches: number;
  };
  byModelType: Record<string, {
    brierScore: number;
    logLoss: number;
    accuracy: number;
    matchCount: number;
    avgConfidence: number;
    calibrationError: number; // |avg_confidence - accuracy| → 0=perfectly calibrated
  }>;
  recentResults: Array<{
    matchId: string;
    homeTeam: string;
    awayTeam: string;
    homeScore: number;
    awayScore: number;
    bestPrediction: {
      modelType: string;
      predictedWinner: string;
      correct: boolean;
      confidence: number;
    };
  }>;
}

/**
 * Compute prediction accuracy by comparing predictions to finished matches.
 */
export async function getAccuracyReport(): Promise<AccuracyReport> {
  // Find all finished matches that have predictions
  const finishedMatches = await prisma.match.findMany({
    where: {
      status: 'FINISHED',
      homeScore: { not: null },
      awayScore: { not: null },
    },
    include: {
      homeTeam: true,
      awayTeam: true,
      predictions: true,
    },
    orderBy: { matchDate: 'desc' },
  });

  if (finishedMatches.length === 0) {
    return {
      overall: { brierScore: 0, logLoss: 0, accuracy: 0, totalMatches: 0 },
      byModelType: {},
      recentResults: [],
    };
  }

  const modelStats: Record<string, {
    brierSum: number;
    logSum: number;
    correct: number;
    count: number;
    confSum: number;
  }> = {};

  let overallBrier = 0;
  let overallLog = 0;
  let overallCorrect = 0;
  let totalPreds = 0;

  const recentResults: AccuracyReport['recentResults'] = [];

  for (const match of finishedMatches) {
    const actualHome = match.homeScore!;
    const actualAway = match.awayScore!;
    const actualOutcome = actualHome > actualAway ? 'HOME' : actualAway > actualHome ? 'AWAY' : 'DRAW';

    // One-hot encoding for outcome
    const actualProbs = {
      HOME_WIN: actualOutcome === 'HOME' ? 1 : 0,
      DRAW: actualOutcome === 'DRAW' ? 1 : 0,
      AWAY_WIN: actualOutcome === 'AWAY' ? 1 : 0,
    };

    let bestForMatch: AccuracyReport['recentResults'][0]['bestPrediction'] | null = null;

    for (const pred of match.predictions) {
      const probs = {
        HOME_WIN: pred.homeWinProb ?? 0.33,
        DRAW: pred.drawProb ?? 0.33,
        AWAY_WIN: pred.awayWinProb ?? 0.33,
      };

      // Brier Score: (1/N) * Σ(predicted - actual)² → averaged over 3 outcomes
      const brier = (
        Math.pow(probs.HOME_WIN - actualProbs.HOME_WIN, 2) +
        Math.pow(probs.DRAW - actualProbs.DRAW, 2) +
        Math.pow(probs.AWAY_WIN - actualProbs.AWAY_WIN, 2)
      ) / 3;

      // Log Loss: -actual * log(predicted) — clip predictions to avoid log(0)
      const eps = 1e-10;
      const logH = actualProbs.HOME_WIN * Math.log(Math.max(probs.HOME_WIN, eps));
      const logD = actualProbs.DRAW * Math.log(Math.max(probs.DRAW, eps));
      const logA = actualProbs.AWAY_WIN * Math.log(Math.max(probs.AWAY_WIN, eps));
      const logLoss = -(logH + logD + logA);

      // Which outcome did this prediction say was most likely?
      const predWinner = probs.HOME_WIN > probs.DRAW && probs.HOME_WIN > probs.AWAY_WIN ? 'HOME'
        : probs.AWAY_WIN > probs.DRAW ? 'AWAY' : 'DRAW';
      const correct = predWinner === actualOutcome;

      // Track per-model-type stats
      const mt = pred.modelType;
      if (!modelStats[mt]) modelStats[mt] = { brierSum: 0, logSum: 0, correct: 0, count: 0, confSum: 0 };
      modelStats[mt]!.brierSum += brier;
      modelStats[mt]!.logSum += logLoss;
      modelStats[mt]!.correct += correct ? 1 : 0;
      modelStats[mt]!.count++;
      modelStats[mt]!.confSum += pred.confidence ?? 0;

      overallBrier += brier;
      overallLog += logLoss;
      overallCorrect += correct ? 1 : 0;
      totalPreds++;

      // Track best prediction per match (for recent results)
      if (!bestForMatch || (pred.confidence ?? 0) > (bestForMatch.confidence)) {
        bestForMatch = {
          modelType: mt,
          predictedWinner: predWinner === 'HOME' ? match.homeTeam.name : predWinner === 'AWAY' ? match.awayTeam.name : 'Draw',
          correct,
          confidence: pred.confidence ?? 0,
        };
      }
    }

    // Show up to 10 recent results
    if (recentResults.length < 10 && bestForMatch) {
      recentResults.push({
        matchId: match.id,
        homeTeam: match.homeTeam.name,
        awayTeam: match.awayTeam.name,
        homeScore: actualHome,
        awayScore: actualAway,
        bestPrediction: bestForMatch,
      });
    }
  }

  // Compute per-model stats
  const byModelType: AccuracyReport['byModelType'] = {};
  for (const [mt, stats] of Object.entries(modelStats)) {
    byModelType[mt] = {
      brierScore: stats.count > 0 ? stats.brierSum / stats.count : 0,
      logLoss: stats.count > 0 ? stats.logSum / stats.count : 0,
      accuracy: stats.count > 0 ? stats.correct / stats.count : 0,
      matchCount: stats.count,
      avgConfidence: stats.count > 0 ? stats.confSum / stats.count : 0,
      calibrationError: stats.count > 0
        ? Math.abs((stats.confSum / stats.count) - (stats.correct / stats.count))
        : 0,
    };
  }

  return {
    overall: {
      brierScore: totalPreds > 0 ? overallBrier / totalPreds : 0,
      logLoss: totalPreds > 0 ? overallLog / totalPreds : 0,
      accuracy: totalPreds > 0 ? overallCorrect / totalPreds : 0,
      totalMatches: finishedMatches.length,
    },
    byModelType,
    recentResults,
  };
}
