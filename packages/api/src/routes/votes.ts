import { z } from 'zod';
import { voteRepository, matchRepository, predictionRepository } from '@worldcup/db';
import { createHandler } from '../middleware/handler-factory';
import { refreshCommunityPrediction } from '../services/prediction.service';
import { ensemblePredict } from '@worldcup/prediction-engine';

// Simple in-memory rate limiter: sessionId → last vote timestamp (ms)
// Cleans every 10 minutes. Per-session: max 1 vote per 3 seconds.
const voteTimestamps = new Map<string, number>();
const VOTE_COOLDOWN_MS = 3000;

setInterval(() => {
  const now = Date.now();
  for (const [key, ts] of voteTimestamps) {
    if (now - ts > 600_000) voteTimestamps.delete(key);
  }
}, 600_000).unref();

const voteSchema = z.object({
  matchId: z.string(),
  sessionId: z.string().optional(),
  userId: z.string().optional(),
  voteType: z.enum(['HOME_WIN', 'DRAW', 'AWAY_WIN']),
});

export const castVote = createHandler({
  bodySchema: voteSchema,
  handler: async ({ body }) => {
    const match = await matchRepository.getById(body.matchId);
    if (!match) throw new Error('Match not found');

    if (match.status !== 'SCHEDULED' && match.status !== 'LIVE') {
      throw new Error('Voting is closed for this match');
    }

    // Rate limit: 1 vote per session per 3 seconds
    const rateKey = body.sessionId ?? body.userId ?? 'anon';
    const lastVote = voteTimestamps.get(rateKey);
    if (lastVote && Date.now() - lastVote < VOTE_COOLDOWN_MS) {
      throw new Error('Voting too fast. Please wait 3 seconds.');
    }
    voteTimestamps.set(rateKey, Date.now());

    const vote = await voteRepository.upsert({
      matchId: body.matchId,
      sessionId: body.sessionId,
      userId: body.userId,
      voteType: body.voteType,
    });

    // Refresh community prediction after vote
    try {
      await refreshCommunityPrediction(body.matchId);
    } catch {
      // non-critical
    }

    // P1-9: Also refresh ENSEMBLE prediction so the user sees updated blended results
    try {
      const allPreds = await predictionRepository.getByMatch(body.matchId);
      const statPred = allPreds.find(p => p.modelType === 'STATISTICAL');
      const mlPred = allPreds.find(p => p.modelType === 'ML');
      const commPred = allPreds.find(p => p.modelType === 'COMMUNITY');

      const tally = await voteRepository.getTally(body.matchId);
      const hoursToKickoff = match.matchDate
        ? (new Date(match.matchDate).getTime() - Date.now()) / 3600000
        : 48;

      const ensembleResult = ensemblePredict(
        {
          statistical: statPred ? {
            modelType: 'STATISTICAL',
            predictedHomeScore: statPred.predictedHomeScore,
            predictedAwayScore: statPred.predictedAwayScore,
            homeWinProb: statPred.homeWinProb ?? 0,
            drawProb: statPred.drawProb ?? 0,
            awayWinProb: statPred.awayWinProb ?? 0,
            confidence: statPred.confidence ?? 0,
            explanation: { summary: '', factors: [], methodology: '', confidenceBreakdown: { dataQuality: 0, modelConsensus: 0, historicalAccuracy: 0 } },
          } : undefined,
          ml: mlPred ? {
            modelType: 'ML',
            predictedHomeScore: mlPred.predictedHomeScore,
            predictedAwayScore: mlPred.predictedAwayScore,
            homeWinProb: mlPred.homeWinProb ?? 0,
            drawProb: mlPred.drawProb ?? 0,
            awayWinProb: mlPred.awayWinProb ?? 0,
            confidence: mlPred.confidence ?? 0,
            explanation: { summary: '', factors: [], methodology: '', confidenceBreakdown: { dataQuality: 0, modelConsensus: 0, historicalAccuracy: 0 } },
          } : undefined,
          community: commPred ? {
            modelType: 'COMMUNITY',
            predictedHomeScore: commPred.predictedHomeScore,
            predictedAwayScore: commPred.predictedAwayScore,
            homeWinProb: commPred.homeWinProb ?? 0,
            drawProb: commPred.drawProb ?? 0,
            awayWinProb: commPred.awayWinProb ?? 0,
            confidence: commPred.confidence ?? 0,
            explanation: { summary: '', factors: [], methodology: '', confidenceBreakdown: { dataQuality: 0, modelConsensus: 0, historicalAccuracy: 0 } },
          } : undefined,
        },
        { mlAvailable: !!mlPred, commVoteCount: tally.totalVotes, hoursToKickoff },
      );

      await predictionRepository.upsert({
        matchId: body.matchId,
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
    } catch {
      // non-critical
    }

    return { data: vote as any };
  },
});

export const getVotesByMatch = createHandler({
  handler: async ({ params }) => {
    const tally = await voteRepository.getTally(params.id!);
    return { data: tally as any };
  },
  cache: { ttl: 10 },
});

export const getVotesBySession = createHandler({
  querySchema: z.object({
    sessionId: z.string(),
  }),
  handler: async ({ query }) => {
    const votes = await voteRepository.getBySession(query.sessionId);
    return { data: votes as any };
  },
});
