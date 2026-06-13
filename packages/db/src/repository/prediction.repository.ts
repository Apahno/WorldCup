import type { ModelType } from '@worldcup/core';
import { prisma } from '../client';

export const predictionRepository = {
  async getByMatch(matchId: string) {
    return prisma.prediction.findMany({
      where: { matchId },
      orderBy: { createdAt: 'desc' },
    });
  },

  async getByMatchAndType(matchId: string, modelType: ModelType) {
    return prisma.prediction.findUnique({
      where: { matchId_modelType: { matchId, modelType } },
    });
  },

  async upsert(data: {
    matchId: string;
    modelType: ModelType;
    predictedHomeScore: number;
    predictedAwayScore: number;
    homeWinProb: number | null;
    drawProb: number | null;
    awayWinProb: number | null;
    confidence: number | null;
    methodology: string | null;
    features: string | null;
  }) {
    return prisma.prediction.upsert({
      where: { matchId_modelType: { matchId: data.matchId, modelType: data.modelType } },
      create: data,
      update: {
        predictedHomeScore: data.predictedHomeScore,
        predictedAwayScore: data.predictedAwayScore,
        homeWinProb: data.homeWinProb,
        drawProb: data.drawProb,
        awayWinProb: data.awayWinProb,
        confidence: data.confidence,
        methodology: data.methodology,
        features: data.features,
      },
    });
  },

  async deleteForMatch(matchId: string) {
    return prisma.prediction.deleteMany({ where: { matchId } });
  },
};
