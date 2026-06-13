import { NextRequest } from 'next/server';
import { standingRoutes } from '@worldcup/api';

export async function GET(req: NextRequest, { params }: { params: Promise<{ group: string }> }) {
  const { group } = await params;
  const url = new URL(req.url);
  const ctx = {
    method: 'GET',
    url: req.url,
    params: { group },
    query: Object.fromEntries(url.searchParams),
    headers: req.headers,
  };
  return standingRoutes.getStandingsByGroup.run(ctx);
}
