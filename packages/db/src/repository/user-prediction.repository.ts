import { prisma } from '../client';

export const userPredictionRepository = {
  async upsert(data: {
    userId: string;
    matchId: string;
    predictedHomeScore: number;
    predictedAwayScore: number;
  }) {
    return prisma.userPrediction.upsert({
      where: { userId_matchId: { userId: data.userId, matchId: data.matchId } },
      create: data,
      update: {
        predictedHomeScore: data.predictedHomeScore,
        predictedAwayScore: data.predictedAwayScore,
      },
      include: {
        match: { include: { homeTeam: true, awayTeam: true } },
        user: { include: { guestProfile: true } },
      },
    });
  },

  async getByUser(userId: string) {
    return prisma.userPrediction.findMany({
      where: { userId },
      include: {
        match: { include: { homeTeam: true, awayTeam: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  async listFinishedWithResults() {
    return prisma.userPrediction.findMany({
      where: {
        match: {
          status: 'FINISHED',
          homeScore: { not: null },
          awayScore: { not: null },
        },
      },
      include: {
        user: { include: { guestProfile: true } },
        match: { include: { homeTeam: true, awayTeam: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  },
};
