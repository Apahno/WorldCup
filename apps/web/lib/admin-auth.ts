import { NextRequest } from 'next/server';

/**
 * Verify admin token from request header.
 * Returns null if authorized, or a Response if rejected.
 */
export function verifyAdmin(req: NextRequest): Response | null {
  const token = process.env.ADMIN_TOKEN;
  const isDev = process.env.NODE_ENV === 'development';

  if (!token) {
    if (isDev) {
      console.warn('[admin] No ADMIN_TOKEN set — allowing in dev mode');
      return null;
    }
    return Response.json(
      { error: { code: 'FORBIDDEN', message: 'Admin token not configured' } },
      { status: 403 },
    );
  }

  const provided = req.headers.get('x-admin-token');
  if (provided !== token) {
    return Response.json(
      { error: { code: 'UNAUTHORIZED', message: 'Invalid admin token' } },
      { status: 401 },
    );
  }

  return null; // authorized
}
