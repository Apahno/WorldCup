import { z } from 'zod';
import { standingRepository } from '@worldcup/db';
import { createHandler } from '../middleware/handler-factory';

export const getAllStandings = createHandler({
  handler: async () => {
    const standings = await standingRepository.getAllGroups();
    return { data: standings as any };
  },
  cache: { ttl: 60 },
});

export const getStandingsByGroup = createHandler({
  handler: async ({ params }) => {
    const standings = await standingRepository.getByGroup(params.group!);
    return { data: standings as any };
  },
  cache: { ttl: 60 },
});
