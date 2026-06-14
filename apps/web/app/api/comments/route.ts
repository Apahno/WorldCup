import { NextRequest } from 'next/server';
import { prisma } from '@worldcup/db';

const MAX_CONTENT_LENGTH = 500;

// Hash sessionId to a stable short ID
function hashSession(sessionId: string): string {
  let hash = 0;
  for (let i = 0; i < sessionId.length; i++) {
    hash = ((hash << 5) - hash + sessionId.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(36).slice(0, 8);
}

// GET /api/comments?matchId=xxx&limit=20
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const matchId = url.searchParams.get('matchId');
  if (!matchId) {
    return Response.json({ error: { message: 'matchId required' } }, { status: 400 });
  }

  const limit = Math.min(Number(url.searchParams.get('limit') ?? 20), 50);

  const comments = await prisma.comment.findMany({
    where: { matchId },
    include: {
      user: { include: { guestProfile: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  const data = comments.map(c => ({
    id: c.id,
    matchId: c.matchId,
    content: c.content,
    stance: c.stance,
    createdAt: c.createdAt,
    displayName: c.user.guestProfile?.displayName ?? `游客${c.userId.slice(-4)}`,
  }));

  return Response.json({ data });
}

// POST /api/comments
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { matchId, sessionId, nickname, content, stance } = body;

  if (!matchId || !sessionId || !content) {
    return Response.json({ error: { message: 'Missing required fields' } }, { status: 400 });
  }

  if (typeof content !== 'string' || content.trim().length === 0) {
    return Response.json({ error: { message: 'Content cannot be empty' } }, { status: 400 });
  }

  if (content.length > MAX_CONTENT_LENGTH) {
    return Response.json({ error: { message: `Content too long (max ${MAX_CONTENT_LENGTH} chars)` } }, { status: 400 });
  }

  // Check match exists
  const match = await prisma.match.findUnique({ where: { id: matchId } });
  if (!match) {
    return Response.json({ error: { message: 'Match not found' } }, { status: 404 });
  }

  // Ensure guest user exists
  const username = `guest_${hashSession(sessionId)}`;
  let guest = await prisma.guestProfile.findUnique({ where: { sessionId } });

  if (!guest) {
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
    await prisma.guestProfile.update({
      where: { id: guest.id },
      data: { displayName: nickname },
    });
  }

  const validStances = ['HOME_WIN', 'DRAW', 'AWAY_WIN', null];
  const stanceValue = validStances.includes(stance) ? stance : null;

  const comment = await prisma.comment.create({
    data: {
      matchId,
      userId: guest.userId,
      content: content.trim().slice(0, MAX_CONTENT_LENGTH),
      stance: stanceValue,
    },
  });

  return Response.json({ data: { ...comment, displayName: guest.displayName } });
}
