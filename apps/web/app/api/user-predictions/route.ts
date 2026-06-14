import { NextRequest } from 'next/server';
import { prisma } from '@worldcup/db';

// Hash sessionId to a stable short ID for username
function hashSession(sessionId: string): string {
  let hash = 0;
  for (let i = 0; i < sessionId.length; i++) {
    hash = ((hash << 5) - hash + sessionId.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(36).slice(0, 8);
}

// GET /api/user-predictions?sessionId=xxx
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const sessionId = url.searchParams.get('sessionId');
  if (!sessionId) {
    return Response.json({ error: { message: 'sessionId required' } }, { status: 400 });
  }

  const guest = await prisma.guestProfile.findUnique({ where: { sessionId } });
  if (!guest) {
    return Response.json({ data: [] });
  }

  const predictions = await prisma.userPrediction.findMany({
    where: { userId: guest.userId },
    include: { match: { include: { homeTeam: true, awayTeam: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return Response.json({ data: predictions });
}

// POST /api/user-predictions
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { matchId, sessionId, nickname, predictedHomeScore, predictedAwayScore } = body;

  if (!matchId || !sessionId || predictedHomeScore == null || predictedAwayScore == null) {
    return Response.json({ error: { message: 'Missing required fields' } }, { status: 400 });
  }

  // Check match exists and is open
  const match = await prisma.match.findUnique({ where: { id: matchId } });
  if (!match) {
    return Response.json({ error: { message: 'Match not found' } }, { status: 404 });
  }
  if (match.status === 'FINISHED') {
    return Response.json({ error: { message: 'Match already finished' } }, { status: 400 });
  }

  // Upsert guest user
  const username = `guest_${hashSession(sessionId)}`;
  let guest = await prisma.guestProfile.findUnique({ where: { sessionId } });

  if (!guest) {
    // Create user + guest profile in a transaction
    const user = await prisma.user.create({
      data: {
        username,
        guestProfile: {
          create: {
            sessionId,
            displayName: nickname || `游客${sessionId.slice(-4)}`,
          },
        },
      },
      include: { guestProfile: true },
    });
    guest = user.guestProfile!;
  } else if (nickname) {
    // Update display name if provided
    await prisma.guestProfile.update({
      where: { id: guest.id },
      data: { displayName: nickname },
    });
  }

  // Upsert prediction
  const prediction = await prisma.userPrediction.upsert({
    where: { userId_matchId: { userId: guest.userId, matchId } },
    create: {
      userId: guest.userId,
      matchId,
      predictedHomeScore: Number(predictedHomeScore),
      predictedAwayScore: Number(predictedAwayScore),
    },
    update: {
      predictedHomeScore: Number(predictedHomeScore),
      predictedAwayScore: Number(predictedAwayScore),
    },
  });

  return Response.json({ data: prediction });
}
