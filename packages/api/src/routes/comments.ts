import { z } from 'zod';
import { commentRepository, ensureGuestUser, matchRepository } from '@worldcup/db';
import { createHandler } from '../middleware/handler-factory';

const commentSchema = z.object({
  matchId: z.string().min(1),
  sessionId: z.string().min(8),
  nickname: z.string().trim().max(24).optional(),
  content: z.string().trim().min(2).max(500),
  stance: z.enum(['HOME_WIN', 'DRAW', 'AWAY_WIN']).nullable().optional(),
});

export const listComments = createHandler({
  querySchema: z.object({
    matchId: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(50).optional(),
  }),
  handler: async ({ query }) => {
    const comments = await commentRepository.listByMatch(query.matchId, query.limit ?? 30);
    return { data: comments as any };
  },
  cache: { ttl: 10 },
});

export const createComment = createHandler({
  bodySchema: commentSchema,
  handler: async ({ body }) => {
    const match = await matchRepository.getById(body.matchId);
    if (!match) throw new Error('Match not found');
    const user = await ensureGuestUser(body.sessionId, body.nickname);
    const comment = await commentRepository.create({
      matchId: body.matchId,
      userId: user.id,
      content: body.content,
      stance: body.stance ?? null,
    });
    return { data: comment as any };
  },
});
