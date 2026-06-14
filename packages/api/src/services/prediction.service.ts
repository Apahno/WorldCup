import type { Match, Team, TeamStats } from '@worldcup/core';
import {
  matchRepository,
  teamRepository,
  predictionRepository,
  voteRepository,
} from '@worldcup/db';
import {
  predictStatistical,
  predictCommunity,
  predictML,
  ensemblePredict,
} from '@worldcup/prediction-engine';
import {
  getTeamForm,
  getHeadToHead,
  getFifaRanking,
} from './enrichment.service';

/**
 * Generate all predictions for a match and persist to DB.
 * Idempotent: returns existing predictions if all 4 types already exist.
 */
export async function generateAllPredictions(matchId: string, force = false) {
  // Idempotency check: skip if all predictions already exist
  if (!force) {
    const existing = await predictionRepository.getByMatch(matchId);
    const types = existing.map(p => p.modelType);
    const allPresent = ['STATISTICAL', 'ML', 'COMMUNITY', 'ENSEMBLE'].every(t => types.includes(t));
    if (allPresent) {
      return existing;
    }
  }

  const match = await matchRepository.getById(matchId);
  if (!match) throw new Error(`Match ${matchId} not found`);

  const homeTeam = match.homeTeam;
  const awayTeam = match.awayTeam;
  const homeStats = await teamRepository.getById(homeTeam.id);
  const awayStats = await teamRepository.getById(awayTeam.id);

  // ── Enrichment: FIFA ranking, recent form, H2H ──
  const [homeForm, awayForm, h2h] = await Promise.all([
    getTeamForm(homeTeam.id).catch(() => null),
    getTeamForm(awayTeam.id).catch(() => null),
    getHeadToHead(homeTeam.id, awayTeam.id).catch(() => null),
  ]);

  const homeFifaRank = getFifaRanking(homeTeam.fifaCode);
  const awayFifaRank = getFifaRanking(awayTeam.fifaCode);

  const homeRecentForm = homeForm?.last5.map(f => f.result).join(' ') ?? null;
  const awayRecentForm = awayForm?.last5.map(f => f.result).join(' ') ?? null;

  const h2hSummary = h2h && h2h.totalMatches > 0
    ? `${h2h.totalMatches}次交锋: ${homeTeam.name} ${h2h.teamAWins}胜 ${h2h.teamADraws}平, ${awayTeam.name} ${h2h.teamBWins}胜`
    : null;

  const input = {
    homeTeam: homeTeam as unknown as Team,
    awayTeam: awayTeam as unknown as Team,
    homeStats: homeStats?.teamStats as unknown as TeamStats | null,
    awayStats: awayStats?.teamStats as unknown as TeamStats | null,
    stage: match.stage as any,
    isNeutralVenue: true,
    homeFifaRank,
    awayFifaRank,
    homeRecentForm,
    awayRecentForm,
    homeLast5Goals: homeForm ? `${homeForm.summary.goalsFor}GF ${homeForm.summary.goalsAgainst}GA` : null,
    awayLast5Goals: awayForm ? `${awayForm.summary.goalsFor}GF ${awayForm.summary.goalsAgainst}GA` : null,
    headToHead: h2hSummary,
  };

  // 1. Statistical prediction (always available)
  const statResult = predictStatistical(input);
  await predictionRepository.upsert({
    matchId: match.id,
    modelType: 'STATISTICAL',
    predictedHomeScore: statResult.predictedHomeScore,
    predictedAwayScore: statResult.predictedAwayScore,
    homeWinProb: statResult.homeWinProb,
    drawProb: statResult.drawProb,
    awayWinProb: statResult.awayWinProb,
    confidence: statResult.confidence,
    methodology: statResult.explanation.methodology,
    features: JSON.stringify(statResult.explanation.factors),
  });

  // 2. ML prediction
  const mlResult = await predictML(input);
  await predictionRepository.upsert({
    matchId: match.id,
    modelType: 'ML',
    predictedHomeScore: mlResult.predictedHomeScore,
    predictedAwayScore: mlResult.predictedAwayScore,
    homeWinProb: mlResult.homeWinProb,
    drawProb: mlResult.drawProb,
    awayWinProb: mlResult.awayWinProb,
    confidence: mlResult.confidence,
    methodology: mlResult.explanation.methodology,
    features: JSON.stringify(mlResult.explanation.factors),
  });

  // 3. Community prediction (based on current votes)
  const tally = await voteRepository.getTally(matchId);
  const commResult = predictCommunity(tally, statResult, input);
  await predictionRepository.upsert({
    matchId: match.id,
    modelType: 'COMMUNITY',
    predictedHomeScore: commResult.predictedHomeScore,
    predictedAwayScore: commResult.predictedAwayScore,
    homeWinProb: commResult.homeWinProb,
    drawProb: commResult.drawProb,
    awayWinProb: commResult.awayWinProb,
    confidence: commResult.confidence,
    methodology: commResult.explanation.methodology,
    features: JSON.stringify(commResult.explanation.factors),
  });

  // 4. Ensemble prediction
  const hoursToKickoff = match.matchDate
    ? (new Date(match.matchDate).getTime() - Date.now()) / 3600000
    : 48;
  const ensembleResult = ensemblePredict(
    { statistical: statResult, ml: mlResult, community: commResult },
    { mlAvailable: true, commVoteCount: tally.totalVotes, hoursToKickoff },
  );
  await predictionRepository.upsert({
    matchId: match.id,
    modelType: 'ENSEMBLE',
    predictedHomeScore: ensembleResult.predictedHomeScore,
    predictedAwayScore: ensembleResult.predictedAwayScore,
    homeWinProb: ensembleResult.homeWinProb,
    drawProb: ensembleResult.drawProb,
    awayWinProb: ensembleResult.awayWinProb,
    confidence: ensembleResult.confidence,
    methodology: ensembleResult.explanation.methodology,
    features: JSON.stringify(ensembleResult.explanation.factors),
  });

  return predictionRepository.getByMatch(matchId);
}

/**
 * Regenerate community prediction when votes change.
 */
export async function refreshCommunityPrediction(matchId: string) {
  const match = await matchRepository.getById(matchId);
  if (!match) throw new Error(`Match ${matchId} not found`);

  const tally = await voteRepository.getTally(matchId);

  // Get existing statistical prediction for anchoring
  const statPred = await predictionRepository.getByMatchAndType(matchId, 'STATISTICAL');

  const input = {
    homeTeam: match.homeTeam as unknown as Team,
    awayTeam: match.awayTeam as unknown as Team,
    homeStats: null,
    awayStats: null,
    stage: match.stage as any,
    isNeutralVenue: true,
  };

  let statResult = undefined;
  if (statPred) {
    statResult = {
      modelType: 'STATISTICAL' as const,
      predictedHomeScore: statPred.predictedHomeScore,
      predictedAwayScore: statPred.predictedAwayScore,
      homeWinProb: statPred.homeWinProb ?? 0,
      drawProb: statPred.drawProb ?? 0,
      awayWinProb: statPred.awayWinProb ?? 0,
      confidence: statPred.confidence ?? 0,
      explanation: { summary: '', factors: [], methodology: '', confidenceBreakdown: { dataQuality: 0, modelConsensus: 0, historicalAccuracy: 0 } },
    };
  }

  const commResult = predictCommunity(tally, statResult, input);
  await predictionRepository.upsert({
    matchId,
    modelType: 'COMMUNITY',
    predictedHomeScore: commResult.predictedHomeScore,
    predictedAwayScore: commResult.predictedAwayScore,
    homeWinProb: commResult.homeWinProb,
    drawProb: commResult.drawProb,
    awayWinProb: commResult.awayWinProb,
    confidence: commResult.confidence,
    methodology: commResult.explanation.methodology,
    features: JSON.stringify(commResult.explanation.factors),
  });

  return predictionRepository.getByMatchAndType(matchId, 'COMMUNITY');
}
