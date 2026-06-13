import type { VoteType } from '@worldcup/core';
import { prisma } from '../client';

export const voteRepository = {
  async getTally(matchId: string) {
    const votes = await prisma.vote.groupBy({
      by: ['voteType'],
      where: { matchId },
      _count: true,
    });

    const homeWin = votes.find((v) => v.voteType === 'HOME_WIN')?._count ?? 0;
    const draw = votes.find((v) => v.voteType === 'DRAW')?._count ?? 0;
    const awayWin = votes.find((v) => v.voteType === 'AWAY_WIN')?._count ?? 0;
    const total = homeWin + draw + awayWin;

    return {
      matchId,
      totalVotes: total,
      homeWinCount: homeWin,
      drawCount: draw,
      awayWinCount: awayWin,
      homeWinPct: total > 0 ? homeWin / total : 0,
      drawPct: total > 0 ? draw / total : 0,
      awayWinPct: total > 0 ? awayWin / total : 0,
    };
  },

  async upsert(data: { matchId: string; userId?: string; sessionId?: string; voteType: VoteType }) {
    if (data.userId) {
      return prisma.vote.upsert({
        where: { matchId_userId: { matchId: data.matchId, userId: data.userId } },
        create: data as any,
        update: { voteType: data.voteType },
      });
    }
    if (data.sessionId) {
      return prisma.vote.upsert({
        where: { matchId_sessionId: { matchId: data.matchId, sessionId: data.sessionId } },
        create: data as any,
        update: { voteType: data.voteType },
      });
    }
    return prisma.vote.create({ data: data as any });
  },

  async getBySession(sessionId: string) {
    return prisma.vote.findMany({
      where: { sessionId },
      include: { match: true },
      orderBy: { createdAt: 'desc' },
    });
  },

  async countByMatch(matchId: string) {
    return prisma.vote.count({ where: { matchId } });
  },
};
