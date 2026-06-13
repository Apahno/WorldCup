import { z } from 'zod';
import { voteRepository, matchRepository } from '@worldcup/db';
import { createHandler } from '../middleware/handler-factory';
import { refreshCommunityPrediction } from '../services/prediction.service';

const voteSchema = z.object({
  matchId: z.string(),
  sessionId: z.string().optional(),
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

    const vote = await voteRepository.upsert({
      matchId: body.matchId,
      sessionId: body.sessionId,
      voteType: body.voteType,
    });

    // Refresh community prediction after vote
    try {
      await refreshCommunityPrediction(body.matchId);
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
