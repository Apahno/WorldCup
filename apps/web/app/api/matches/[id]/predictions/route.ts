import { NextRequest } from 'next/server';
import { predictionRoutes } from '@worldcup/api';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const type = url.searchParams.get('type');
  const routeParams: Record<string, string> = { id };
  if (type) routeParams.type = type;

  const ctx = {
    method: 'GET',
    url: req.url,
    params: routeParams,
    query: Object.fromEntries(url.searchParams),
    headers: req.headers,
  };

  if (type) {
    return predictionRoutes.getPredictionByType.run(ctx);
  }
  return predictionRoutes.getPredictionsByMatch.run(ctx);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = {
    method: 'POST',
    url: req.url,
    params: { id },
    query: {},
    headers: req.headers,
  };
  return predictionRoutes.generatePredictions.run(ctx);
}
