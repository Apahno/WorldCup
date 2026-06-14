import { NextRequest } from 'next/server';
import { getAccuracyReport } from '@worldcup/api';
import { verifyAdmin } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const denied = verifyAdmin(req);
  if (denied) return denied;

  try {
    const report = await getAccuracyReport();
    return Response.json({ data: report });
  } catch (err: any) {
    return Response.json(
      { error: { code: 'ACCURACY_ERROR', message: err.message } },
      { status: 500 },
    );
  }
}
