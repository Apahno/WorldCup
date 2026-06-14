import { prisma } from '../client';

export const commentRepository = {
  async listByMatch(matchId: string, limit = 30) {
    return prisma.comment.findMany({
      where: { matchId },
      include: { user: { include: { guestProfile: true } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  },

  async create(data: { matchId: string; userId: string; content: string; stance?: string | null }) {
    return prisma.comment.create({
      data,
      include: { user: { include: { guestProfile: true } } },
    });
  },

  async countByMatches(matchIds: string[]) {
    if (matchIds.length === 0) return new Map<string, number>();
    const rows = await prisma.comment.groupBy({
      by: ['matchId'],
      where: { matchId: { in: matchIds } },
      _count: true,
    });
    return new Map(rows.map((row) => [row.matchId, row._count]));
  },
};
