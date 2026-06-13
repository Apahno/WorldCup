import { z } from 'zod';
import { teamRepository } from '@worldcup/db';
import { createHandler } from '../middleware/handler-factory';

export const listTeams = createHandler({
  querySchema: z.object({
    group: z.string().optional(),
  }),
  handler: async ({ query }) => {
    const teams = await teamRepository.list(query.group);
    return { data: teams as any };
  },
  cache: { ttl: 300 },
});

export const getTeamById = createHandler({
  handler: async ({ params }) => {
    const team = await teamRepository.getById(params.id!);
    if (!team) {
      throw new Error('Team not found');
    }
    return { data: team as any };
  },
  cache: { ttl: 300 },
});
