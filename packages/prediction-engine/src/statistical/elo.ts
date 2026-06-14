import {
  ELO_HOME_ADVANTAGE,
  ELO_K_GROUP,
  ELO_K_KNOCKOUT,
  eloWinProbability,
  updateElo as coreUpdateElo,
  clamp,
} from '@worldcup/core';

// P2-10: Use core ELO utilities — no duplication
export const expectedWinProb = eloWinProbability;

/**
 * Expected draw probability based on ELO proximity.
 * Empirical model: draw is most likely when teams are evenly matched.
 */
export function expectedDrawProb(eloA: number, eloB: number): number {
  const diff = Math.abs(eloA - eloB);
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
    case 'round_of_32':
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
 * Update ELO after a match result. Wraps core utility with goal difference multiplier.
 */
export function updateElo(
  elo: number,
  opponentElo: number,
  actual: number,
  k: number,
  goalDiff: number,
): number {
  return coreUpdateElo(elo, opponentElo, actual, k, goalDiff);
}
