import { z } from 'zod';
import { ensureGuestUser, matchRepository, userPredictionRepository } from '@worldcup/db';
import { createHandler } from '../middleware/handler-factory';

const scorePredictionSchema = z.object({
  matchId: z.string().min(1),
  sessionId: z.string().min(8),
  nickname: z.string().trim().max(24).optional(),
  predictedHomeScore: z.number().int().min(0).max(20),
  predictedAwayScore: z.number().int().min(0).max(20),
});

export const upsertUserPrediction = createHandler({
  bodySchema: scorePredictionSchema,
  handler: async ({ body }) => {
    const match = await matchRepository.getById(body.matchId);
    if (!match) throw new Error('Match not found');
    if (match.status !== 'SCHEDULED') {
      throw new Error('Prediction is closed for this match');
    }
    if (new Date(match.matchDate).getTime() <= Date.now()) {
      throw new Error('Prediction is closed for this match');
    }

    const user = await ensureGuestUser(body.sessionId, body.nickname);
    const prediction = await userPredictionRepository.upsert({
      userId: user.id,
      matchId: body.matchId,
      predictedHomeScore: body.predictedHomeScore,
      predictedAwayScore: body.predictedAwayScore,
    });

    return { data: prediction as any };
  },
});

export const getUserPredictionsBySession = createHandler({
  querySchema: z.object({
    sessionId: z.string().min(8),
  }),
  handler: async ({ query }) => {
    const user = await ensureGuestUser(query.sessionId);
    const predictions = await userPredictionRepository.getByUser(user.id);
    return { data: predictions as any };
  },
});
