import { prisma } from '../client';

export const standingRepository = {
  async getByGroup(group: string) {
    return prisma.standing.findMany({
      where: { group },
      include: { team: true },
      orderBy: [{ points: 'desc' }, { goalDiff: 'desc' }, { goalsFor: 'desc' }],
    });
  },

  async getAllGroups() {
    return prisma.standing.findMany({
      include: { team: true },
      orderBy: [{ group: 'asc' }, { points: 'desc' }, { goalDiff: 'desc' }],
    });
  },

  async upsert(data: {
    group: string;
    position: number;
    teamId: string;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDiff: number;
    points: number;
  }) {
    return prisma.standing.upsert({
      where: { group_teamId: { group: data.group, teamId: data.teamId } },
      create: data,
      update: data,
    });
  },

  async updateAllForGroup(
    group: string,
    standings: Array<{
      teamId: string;
      played: number;
      won: number;
      drawn: number;
      lost: number;
      goalsFor: number;
      goalsAgainst: number;
      goalDiff: number;
      points: number;
    }>,
  ) {
    // Clear group then re-insert
    await prisma.standing.deleteMany({ where: { group } });
    for (let i = 0; i < standings.length; i++) {
      const s = standings[i]!;
      await prisma.standing.create({
        data: {
          group,
          position: i + 1,
          teamId: s.teamId,
          played: s.played,
          won: s.won,
          drawn: s.drawn,
          lost: s.lost,
          goalsFor: s.goalsFor,
          goalsAgainst: s.goalsAgainst,
          goalDiff: s.goalDiff,
          points: s.points,
        },
      });
    }
  },
};

export const apiCacheRepository = {
  async get(endpoint: string) {
    const cached = await prisma.apiCache.findFirst({
      where: { endpoint, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    return cached ? JSON.parse(cached.response) : null;
  },

  async set(endpoint: string, response: unknown, ttlMs: number) {
    const expiresAt = new Date(Date.now() + ttlMs);
    return prisma.apiCache.create({
      data: {
        endpoint,
        response: JSON.stringify(response),
        expiresAt,
      },
    });
  },

  async cleanup() {
    return prisma.apiCache.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  },
};
