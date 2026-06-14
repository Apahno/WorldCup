import { NextRequest } from 'next/server';
import { voteRoutes } from '@worldcup/api';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = {
    method: 'GET',
    url: '',
    params: { id },
    query: {},
    headers: new Headers(),
  };
  return voteRoutes.getVotesByMatch.run(ctx);
}
