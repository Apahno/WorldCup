import { createHash } from 'crypto';
import { prisma } from '../client';

function safeName(nickname: string | undefined, fallback: string) {
  const trimmed = nickname?.trim().slice(0, 24);
  return trimmed || fallback;
}

export function guestUsername(sessionId: string) {
  const hash = createHash('sha1').update(sessionId).digest('hex').slice(0, 10);
  return `guest_${hash}`;
}

export async function ensureGuestUser(sessionId: string, nickname?: string) {
  const username = guestUsername(sessionId);
  const displayName = safeName(nickname, `游客${username.slice(-4)}`);

  const user = await prisma.user.upsert({
    where: { username },
    create: { username },
    update: {},
  });

  await prisma.guestProfile.upsert({
    where: { sessionId },
    create: { sessionId, userId: user.id, displayName },
    update: { displayName },
  });

  return prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    include: { guestProfile: true },
  });
}

export const guestRepository = {
  ensureGuestUser,
};
