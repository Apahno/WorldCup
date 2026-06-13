import { NextRequest } from 'next/server';
import { standingRoutes } from '@worldcup/api';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const ctx = {
    method: 'GET',
    url: req.url,
    params: {},
    query: Object.fromEntries(url.searchParams),
    headers: req.headers,
  };
  return standingRoutes.getAllStandings.run(ctx);
}
