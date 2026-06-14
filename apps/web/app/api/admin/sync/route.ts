import { NextRequest } from 'next/server';
import { syncMatchesToDB, rebuildStandings } from '@worldcup/api';
import { verifyAdmin } from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  const denied = verifyAdmin(req);
  if (denied) return denied;

  try {
    const result = await syncMatchesToDB();
    const synced = result.synced ?? 0;
    const updated = result.updated ?? 0;
    if (synced > 0 || updated > 0) {
      await rebuildStandings();
    }
    return Response.json({ data: { ...result, synced, updated } });
  } catch (err: any) {
    return Response.json({ error: { code: 'SYNC_ERROR', message: err.message } }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const denied = verifyAdmin(req);
  if (denied) return denied;

  try {
    const result = await syncMatchesToDB();
    const synced = result.synced ?? 0;
    const updated = result.updated ?? 0;
    if (synced > 0 || updated > 0) {
      await rebuildStandings();
    }
    return Response.json({
      data: {
        ...result,
        synced,
        updated,
        lastSync: new Date().toISOString(),
        apiKeyConfigured: !!process.env.FOOTBALL_DATA_API_KEY,
      },
    });
  } catch (err: any) {
    return Response.json({ error: { code: 'SYNC_ERROR', message: err.message } }, { status: 500 });
  }
}
