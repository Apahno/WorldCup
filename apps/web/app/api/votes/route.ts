import { NextRequest } from 'next/server';
import { voteRoutes } from '@worldcup/api';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const ctx = {
    method: 'GET',
    url: req.url,
    params: {},
    query: Object.fromEntries(url.searchParams),
    headers: req.headers,
  };
  return voteRoutes.getVotesBySession.run(ctx);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const url = new URL(req.url);
  const ctx = {
    method: 'POST',
    url: req.url,
    params: {},
    query: {},
    body,
    headers: req.headers,
  };
  return voteRoutes.castVote.run(ctx);
}
