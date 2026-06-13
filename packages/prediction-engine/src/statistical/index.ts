import type { PredictionInput, PredictionOutput, TeamStats } from '@worldcup/core';
import { AVG_GOALS_HOME, AVG_GOALS_AWAY, probabilityConfidence, clamp } from '@worldcup/core';
import { eloProbabilities } from './elo';
import { poissonScoreMatrix, calcLambdaHome, calcLambdaAway } from './poisson';
import { generateExplanation } from '../explain';

/**
 * Statistical prediction combining ELO + Poisson distribution.
 * ELO: 70% weight for probabilities
 * Poisson: 30% weight for probabilities + score prediction
 */
export function predictStatistical(input: PredictionInput): PredictionOutput {
  const { homeTeam, awayTeam, homeStats, awayStats, stage, isNeutralVenue } = input;

  // 1. ELO-based probabilities
  const eloProbs = eloProbabilities(homeTeam.eloRating, awayTeam.eloRating, isNeutralVenue);

  // 2. Poisson score matrix
  const defaultStats: TeamStats = {
    id: '', teamId: '',
    matchesPlayed: 0, wins: 0, draws: 0, losses: 0,
    goalsFor: Math.round(AVG_GOALS_HOME * 10), goalsAgainst: Math.round(AVG_GOALS_AWAY * 10),
    points: 0,
  };

  const hs = homeStats ?? defaultStats;
  const as = awayStats ?? defaultStats;

  const avgForHome = hs.matchesPlayed > 0 ? hs.goalsFor / hs.matchesPlayed : AVG_GOALS_HOME;
  const avgAgainstHome = hs.matchesPlayed > 0 ? hs.goalsAgainst / hs.matchesPlayed : AVG_GOALS_AWAY;
  const avgForAway = as.matchesPlayed > 0 ? as.goalsFor / as.matchesPlayed : AVG_GOALS_AWAY;
  const avgAgainstAway = as.matchesPlayed > 0 ? as.goalsAgainst / as.matchesPlayed : AVG_GOALS_HOME;

  const lambdaHome = calcLambdaHome({
    eloHome: homeTeam.eloRating,
    eloAway: awayTeam.eloRating,
    avgGoalsForHome: avgForHome,
    avgGoalsForAway: avgForAway,
    avgGoalsAgainstHome: avgAgainstHome,
    avgGoalsAgainstAway: avgAgainstAway,
    isNeutralVenue,
  });

  const lambdaAway = calcLambdaAway({
    eloHome: homeTeam.eloRating,
    eloAway: awayTeam.eloRating,
    avgGoalsForHome: avgForHome,
    avgGoalsForAway: avgForAway,
    avgGoalsAgainstHome: avgAgainstHome,
    avgGoalsAgainstAway: avgAgainstAway,
    isNeutralVenue,
  });

  const poisson = poissonScoreMatrix(lambdaHome, lambdaAway);

  // 3. Blend ELO (70%) and Poisson (30%) probabilities
  const homeWinProb = eloProbs.homeWin * 0.7 + poisson.homeWinProb * 0.3;
  const drawProb = eloProbs.draw * 0.7 + poisson.drawProb * 0.3;
  const awayWinProb = eloProbs.awayWin * 0.7 + poisson.awayWinProb * 0.3;

  // 4. Predicted scores from Poisson
  const predictedHomeScore = Math.round(poisson.predictedHomeScore * 10) / 10;
  const predictedAwayScore = Math.round(poisson.predictedAwayScore * 10) / 10;

  // 5. Confidence
  const rawConfidence = probabilityConfidence(homeWinProb, drawProb, awayWinProb);

  // Adjust confidence based on ELO reliability (both teams well-established)
  const minMatches = Math.min(hs.matchesPlayed, as.matchesPlayed);
  const dataQualityBoost = clamp(minMatches / 20, 0, 0.2); // +0.2 max for 20+ matches
  const confidence = clamp(rawConfidence + dataQualityBoost, 0, 1);

  // 6. Explanation
  const explanation = generateExplanation({
    homeTeam,
    awayTeam,
    homeWinProb,
    drawProb,
    awayWinProb,
    predictedHomeScore,
    predictedAwayScore,
    confidence,
    eloProbs,
    poissonResult: poisson,
    lambdaHome,
    lambdaAway,
    isNeutralVenue,
  });

  return {
    modelType: 'STATISTICAL',
    predictedHomeScore,
    predictedAwayScore,
    homeWinProb: Math.round(homeWinProb * 10000) / 10000,
    drawProb: Math.round(drawProb * 10000) / 10000,
    awayWinProb: Math.round(awayWinProb * 10000) / 10000,
    confidence: Math.round(confidence * 10000) / 10000,
    explanation,
  };
}
