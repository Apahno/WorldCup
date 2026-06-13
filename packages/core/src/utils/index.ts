/**
 * ELO expected win probability.
 * P(team wins) = 1 / (1 + 10^((elo_opponent - elo_team) / 400))
 */
export function eloWinProbability(eloA: number, eloB: number, homeAdvantage = 0): number {
  const adjustedEloA = eloA + homeAdvantage;
  return 1 / (1 + Math.pow(10, (eloB - adjustedEloA) / 400));
}

/**
 * Calculate new ELO after a match.
 * actual: 1 = win, 0.5 = draw, 0 = loss
 */
export function updateElo(
  elo: number,
  opponentElo: number,
  actual: number,
  k: number,
  goalDiff = 0,
): number {
  const expected = eloWinProbability(elo, opponentElo);
  let multiplier = 1;
  if (goalDiff >= 3) multiplier = 1.75;
  else if (goalDiff >= 2) multiplier = 1.5;
  else if (goalDiff === 1) multiplier = 1.0;

  return elo + k * multiplier * (actual - expected);
}

/**
 * Format match date string for display.
 */
export function formatMatchDate(isoString: string, locale = 'zh-CN'): string {
  const date = new Date(isoString);
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Generate a random session ID for anonymous voting.
 */
export function generateSessionId(): string {
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Group matches by date.
 */
export function groupByDate<T extends { matchDate: string }>(
  matches: T[],
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const m of matches) {
    const dateKey = m.matchDate.slice(0, 10);
    const arr = map.get(dateKey) ?? [];
    arr.push(m);
    map.set(dateKey, arr);
  }
  return map;
}

/**
 * Clamp a number between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Calculate confidence based on how close probabilities are to uniform.
 * If prediction is 33/33/33, confidence is 0. If one is 100%, confidence is 1.
 */
export function probabilityConfidence(home: number, draw: number, away: number): number {
  const max = Math.max(home, draw, away);
  // Scale from 0.33-1.0 → 0.0-1.0
  return clamp((max - 0.333) / (1 - 0.333), 0, 1);
}
