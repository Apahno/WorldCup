import { NextRequest } from 'next/server';
import { teamRoutes } from '@worldcup/api';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const ctx = {
    method: 'GET',
    url: req.url,
    params: { id },
    query: Object.fromEntries(url.searchParams),
    headers: req.headers,
  };
  return teamRoutes.getTeamById.run(ctx);
}
