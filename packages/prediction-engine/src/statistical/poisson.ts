import { AVG_GOALS_HOME, AVG_GOALS_AWAY } from '@worldcup/core';

/**
 * Poisson probability mass function.
 * P(X = k) = (λ^k * e^(-λ)) / k!
 */
function poissonPmf(lambda: number, k: number): number {
  if (lambda <= 0) return k === 0 ? 1 : 0;
  return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
}

const factorialCache: number[] = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];

function factorial(n: number): number {
  if (n < factorialCache.length) return factorialCache[n]!;
  let result = factorialCache[factorialCacheCacheLen - 1]!;
  for (let i = factorialCacheCacheLen; i <= n; i++) {
    result *= i;
    factorialCache.push(result);
  }
  return result;
}
const factorialCacheCacheLen = factorialCache.length;

/**
 * Calculate expected goals (lambda) for a team.
 */
export interface PoissonInput {
  eloHome: number;
  eloAway: number;
  avgGoalsForHome: number;  // avg goals scored per match by home team
  avgGoalsForAway: number;
  avgGoalsAgainstHome: number; // avg conceded by home team
  avgGoalsAgainstAway: number;
  isNeutralVenue: boolean;
}

export function calcLambdaHome(input: PoissonInput): number {
  const attackStrength = input.avgGoalsForHome / AVG_GOALS_HOME;
  const defenseWeakness = input.avgGoalsAgainstAway / AVG_GOALS_HOME;
  const homeBoost = input.isNeutralVenue ? 1.0 : 1.15;
  return Math.max(0.1, AVG_GOALS_HOME * attackStrength * defenseWeakness * homeBoost);
}

export function calcLambdaAway(input: PoissonInput): number {
  const attackStrength = input.avgGoalsForAway / AVG_GOALS_AWAY;
  const defenseWeakness = input.avgGoalsAgainstHome / AVG_GOALS_AWAY;
  return Math.max(0.1, AVG_GOALS_AWAY * attackStrength * defenseWeakness);
}

/**
 * Full score matrix using Poisson distribution.
 * Returns probabilities for each scoreline up to maxGoals.
 */
export function poissonScoreMatrix(
  lambdaHome: number,
  lambdaAway: number,
  maxGoals?: number,
): {
  scoreMatrix: number[][];
  homeWinProb: number;
  drawProb: number;
  awayWinProb: number;
  predictedHomeScore: number;
  predictedAwayScore: number;
} {
  // P2-18: Auto-size maxGoals based on lambda to capture 99.9%+ of probability mass
  const maxLambda = Math.max(lambdaHome, lambdaAway);
  const size = maxGoals ?? Math.max(10, Math.ceil(maxLambda * 3 + 3));

  const matrix: number[][] = [];
  let homeWinProb = 0;
  let drawProb = 0;
  let awayWinProb = 0;
  let weightedHome = 0;
  let weightedAway = 0;
  let totalWeight = 0;

  for (let i = 0; i <= size; i++) {
    matrix[i] = [];
    for (let j = 0; j <= size; j++) {
      const prob = poissonPmf(lambdaHome, i) * poissonPmf(lambdaAway, j);
      matrix[i]![j] = prob;
      totalWeight += prob;

      weightedHome += i * prob;
      weightedAway += j * prob;

      if (i > j) homeWinProb += prob;
      else if (i === j) drawProb += prob;
      else awayWinProb += prob;
    }
  }

  // Tail check: if significant probability mass is lost, warn
  if (totalWeight < 0.99) {
    console.warn(`[poisson] Tail loss: ${((1 - totalWeight) * 100).toFixed(2)}% beyond ${size} goals (lambda: ${lambdaHome.toFixed(2)}/${lambdaAway.toFixed(2)})`);
  }

  return {
    scoreMatrix: matrix,
    homeWinProb,
    drawProb,
    awayWinProb,
    predictedHomeScore: totalWeight > 0 ? weightedHome / totalWeight : lambdaHome,
    predictedAwayScore: totalWeight > 0 ? weightedAway / totalWeight : lambdaAway,
  };
}
