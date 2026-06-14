import type { Prisma } from '@prisma/client';
import { prisma } from '../client';
import type { MatchFilter } from '@worldcup/core';

const matchInclude = {
  homeTeam: true,
  awayTeam: true,
  predictions: true,
  votes: true,
} satisfies Prisma.MatchInclude;

export const matchRepository = {
  async list(filter: MatchFilter) {
    const where: Prisma.MatchWhereInput = {};
    if (filter.stage) where.stage = filter.stage;
    if (filter.group) where.group = filter.group;
    if (filter.status) where.status = filter.status;
    if (filter.date) {
      const d = new Date(filter.date);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      where.matchDate = { gte: d, lt: next };
    }

    const [matches, total] = await Promise.all([
      prisma.match.findMany({
        where,
        include: { homeTeam: true, awayTeam: true, predictions: true },
        orderBy: { matchDate: 'asc' },
        skip: filter.offset ?? 0,
        take: filter.limit ?? 20,
      }),
      prisma.match.count({ where }),
    ]);

    return { matches, total };
  },

  async getById(id: string) {
    return prisma.match.findUnique({
      where: { id },
      include: {
        homeTeam: true,
        awayTeam: true,
        predictions: true,
      },
    });
  },

  async getByExternalId(externalId: number) {
    return prisma.match.findUnique({ where: { externalId } });
  },

  async upcoming(limit = 5) {
    return prisma.match.findMany({
      where: {
        status: { in: ['SCHEDULED', 'LIVE'] },
        matchDate: { gte: new Date() },
      },
      include: { homeTeam: true, awayTeam: true, predictions: true },
      orderBy: { matchDate: 'asc' },
      take: limit,
    });
  },

  async live() {
    return prisma.match.findMany({
      where: { status: 'LIVE' },
      include: { homeTeam: true, awayTeam: true, predictions: true },
      orderBy: { matchDate: 'asc' },
    });
  },

  async upsert(data: {
    externalId?: number;
    homeTeamId: string;
    awayTeamId: string;
    stage: string;
    group?: string | null;
    matchDate: Date;
    stadium?: string | null;
    status?: string;
    homeScore?: number | null;
    awayScore?: number | null;
    winner?: string | null;
  }) {
    if (data.externalId) {
      return prisma.match.upsert({
        where: { externalId: data.externalId },
        create: {
          externalId: data.externalId,
          homeTeamId: data.homeTeamId,
          awayTeamId: data.awayTeamId,
          stage: data.stage,
          group: data.group,
          matchDate: data.matchDate,
          stadium: data.stadium,
          status: data.status ?? 'SCHEDULED',
          homeScore: data.homeScore,
          awayScore: data.awayScore,
          winner: data.winner,
        },
        update: {
          status: data.status,
          homeScore: data.homeScore,
          awayScore: data.awayScore,
          winner: data.winner,
        },
      });
    }
    return prisma.match.create({ data: { ...data, externalId: data.externalId } });
  },

  async updateResult(
    id: string,
    data: { homeScore: number; awayScore: number; winner: string; status?: string },
  ) {
    return prisma.match.update({
      where: { id },
      data: { ...data, status: data.status ?? 'FINISHED' },
    });
  },

  async count(where?: Prisma.MatchWhereInput) {
    return prisma.match.count({ where });
  },
};
