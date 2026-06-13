import { z } from 'zod';
import { matchRepository } from '@worldcup/db';
import { createHandler } from '../middleware/handler-factory';

const matchFilterSchema = z.object({
  stage: z.string().optional(),
  group: z.string().optional(),
  date: z.string().optional(),
  status: z.string().optional(),
  limit: z.coerce.number().optional().default(20),
  offset: z.coerce.number().optional().default(0),
});

export const listMatches = createHandler({
  querySchema: matchFilterSchema,
  handler: async ({ query, db }) => {
    const { matches, total } = await matchRepository.list({
      stage: query.stage as any,
      group: query.group,
      date: query.date,
      status: query.status as any,
      limit: query.limit,
      offset: query.offset,
    });
    return {
      data: matches as any,
      meta: { total, offset: query.offset, limit: query.limit },
    };
  },
  cache: { ttl: 60 },
});

export const getMatchById = createHandler({
  handler: async ({ params, db }) => {
    const match = await matchRepository.getById(params.id!);
    if (!match) {
      throw new Error('Match not found');
    }
    return { data: match as any };
  },
  cache: { ttl: 30 },
});

export const getUpcomingMatches = createHandler({
  handler: async () => {
    const matches = await matchRepository.upcoming(10);
    return { data: matches as any };
  },
  cache: { ttl: 60 },
});

export const getLiveMatches = createHandler({
  handler: async () => {
    const matches = await matchRepository.live();
    return { data: matches as any };
  },
  cache: { ttl: 15 },
});
