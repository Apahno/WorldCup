import {
  ELO_HOME_ADVANTAGE,
  ELO_K_GROUP,
  ELO_K_KNOCKOUT,
  clamp,
} from '@worldcup/core';

/**
 * Calculate expected win probability from ELO difference.
 */
export function expectedWinProb(eloA: number, eloB: number, homeAdvantage = 0): number {
  return 1 / (1 + Math.pow(10, (eloB - (eloA + homeAdvantage)) / 400));
}

/**
 * Expected draw probability based on ELO proximity.
 * Empirical model: draw is most likely when teams are evenly matched.
 */
export function expectedDrawProb(eloA: number, eloB: number): number {
  const diff = Math.abs(eloA - eloB);
  // Max draw prob ~30% when ELO diff = 0, decays exponentially
  return 0.3 * Math.exp(-diff / 200);
}

/**
 * Full ELO-based probabilities (adjusted to sum to 1).
 */
export function eloProbabilities(
  eloHome: number,
  eloAway: number,
  isNeutralVenue: boolean,
): { homeWin: number; draw: number; awayWin: number } {
  const ha = isNeutralVenue ? 0 : ELO_HOME_ADVANTAGE;
  const pHome = expectedWinProb(eloHome, eloAway, ha);
  const pAway = expectedWinProb(eloAway, eloHome, -ha);
  const pDraw = expectedDrawProb(eloHome, eloAway);

  // Adjust so home + draw + away = 1
  const spare = 1 - pDraw;
  const totalWin = pHome + pAway;
  const homeWin = totalWin > 0 ? (pHome / totalWin) * spare : spare / 2;
  const awayWin = totalWin > 0 ? (pAway / totalWin) * spare : spare / 2;

  return { homeWin, draw: pDraw, awayWin };
}

/**
 * Get K-factor for ELO update based on stage.
 */
export function getKFactor(stage: string): number {
  switch (stage) {
    case 'group':
      return ELO_K_GROUP;
    case 'round_of_16':
    case 'quarter_final':
    case 'semi_final':
    case 'third_place':
    case 'final':
      return ELO_K_KNOCKOUT;
    default:
      return ELO_K_GROUP;
  }
}

/**
 * Update ELO after a match result.
 */
export function updateElo(
  elo: number,
  opponentElo: number,
  actual: number, // 1=win, 0.5=draw, 0=loss
  k: number,
  goalDiff: number,
): number {
  const expected = expectedWinProb(elo, opponentElo);
  let multiplier = 1;
  if (goalDiff >= 3) multiplier = 1.75;
  else if (goalDiff >= 2) multiplier = 1.5;
  else if (goalDiff >= 1) multiplier = 1.0;

  return elo + k * multiplier * (actual - expected);
}
