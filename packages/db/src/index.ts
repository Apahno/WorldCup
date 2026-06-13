export { prisma } from './client';
export { matchRepository } from './repository/match.repository';
export { teamRepository } from './repository/team.repository';
export { predictionRepository } from './repository/prediction.repository';
export { voteRepository } from './repository/vote.repository';
export { standingRepository, apiCacheRepository } from './repository/standing.repository';
export type * from '@prisma/client';
