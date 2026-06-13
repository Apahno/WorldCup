import { prisma } from '../client';

export const teamRepository = {
  async list(group?: string) {
    const where = group ? { group } : {};
    return prisma.team.findMany({
      where,
      include: { teamStats: true },
      orderBy: { eloRating: 'desc' },
    });
  },

  async getById(id: string) {
    return prisma.team.findUnique({
      where: { id },
      include: {
        players: true,
        teamStats: true,
        homeMatches: {
          include: { awayTeam: true },
          orderBy: { matchDate: 'desc' },
          take: 5,
        },
        awayMatches: {
          include: { homeTeam: true },
          orderBy: { matchDate: 'desc' },
          take: 5,
        },
      },
    });
  },

  async getByFifaCode(code: string) {
    return prisma.team.findUnique({ where: { fifaCode: code } });
  },

  async upsert(data: {
    fifaCode: string;
    name: string;
    flagUrl?: string | null;
    group?: string | null;
    eloRating?: number;
  }) {
    return prisma.team.upsert({
      where: { fifaCode: data.fifaCode },
      create: { ...data, eloRating: data.eloRating ?? 1500 },
      update: { name: data.name, flagUrl: data.flagUrl, group: data.group },
    });
  },

  async updateElo(id: string, eloRating: number) {
    return prisma.team.update({ where: { id }, data: { eloRating } });
  },

  async listByGroup(group: string) {
    return prisma.team.findMany({
      where: { group },
      include: { teamStats: true },
      orderBy: { fifaCode: 'asc' },
    });
  },
};
