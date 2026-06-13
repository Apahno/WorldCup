import { PrismaClient } from '@prisma/client';
import { TEAMS_2026, MATCH_SCHEDULE } from '@worldcup/core';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Seed teams
  console.log('Seeding teams...');
  for (const [fifaCode, data] of Object.entries(TEAMS_2026)) {
    await prisma.team.upsert({
      where: { fifaCode },
      create: {
        fifaCode,
        name: data.name,
        group: data.group,
        eloRating: data.elo,
      },
      update: {
        name: data.name,
        group: data.group,
        eloRating: data.elo,
      },
    });

    // Create TeamStats if not exists
    const team = await prisma.team.findUnique({ where: { fifaCode } });
    if (team) {
      await prisma.teamStats.upsert({
        where: { teamId: team.id },
        create: { teamId: team.id },
        update: {},
      });
    }
  }

  // 2. Seed matches from schedule
  console.log('Seeding matches...');
  let created = 0;
  let skipped = 0;

  for (const m of MATCH_SCHEDULE) {
    if (m.homeTeam === '???' || m.awayTeam === '???') {
      skipped++;
      continue;
    }

    const homeTeam = await prisma.team.findUnique({ where: { fifaCode: m.homeTeam } });
    const awayTeam = await prisma.team.findUnique({ where: { fifaCode: m.awayTeam } });

    if (!homeTeam || !awayTeam) {
      console.warn(`  ⚠ Skipping match: ${m.homeTeam} vs ${m.awayTeam} (team not found)`);
      skipped++;
      continue;
    }

    const existing = await prisma.match.findFirst({
      where: {
        homeTeamId: homeTeam.id,
        awayTeamId: awayTeam.id,
        stage: m.stage,
      },
    });

    if (!existing) {
      await prisma.match.create({
        data: {
          homeTeamId: homeTeam.id,
          awayTeamId: awayTeam.id,
          stage: m.stage,
          group: m.group,
          matchDate: new Date(m.date),
          stadium: m.stadium,
          status: 'SCHEDULED',
        },
      });
      created++;
    } else {
      skipped++;
    }
  }

  // 3. Initialize standings (empty)
  console.log('Seeding standings...');
  const teams = await prisma.team.findMany({ where: { group: { not: null } } });
  const groups = new Map<string, typeof teams>();
  for (const t of teams) {
    const g = t.group!;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)!.push(t);
  }

  for (const [group, groupTeams] of groups) {
    for (let i = 0; i < groupTeams.length; i++) {
      await prisma.standing.upsert({
        where: { group_teamId: { group, teamId: groupTeams[i]!.id } },
        create: {
          group,
          position: i + 1,
          teamId: groupTeams[i]!.id,
          played: 0, won: 0, drawn: 0, lost: 0,
          goalsFor: 0, goalsAgainst: 0, goalDiff: 0, points: 0,
        },
        update: {},
      });
    }
  }

  console.log(`✅ Seed complete: ${teams.length} teams, ${created} matches created, ${skipped} skipped`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
