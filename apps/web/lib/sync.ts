/**
 * Trigger data sync from Football-Data.org API.
 * Call this on page load to get live scores.
 */

let lastSyncTime = 0;
const SYNC_INTERVAL = 30_000; // 30 seconds between syncs
const LIVE_INTERVAL = 15_000; // 15 seconds during live matches

export async function syncIfNeeded(isLive = false): Promise<void> {
  const interval = isLive ? LIVE_INTERVAL : SYNC_INTERVAL;
  if (Date.now() - lastSyncTime < interval) return;

  lastSyncTime = Date.now();
  try {
    await fetch('/api/admin/sync', { method: 'GET' });
  } catch {
    // non-critical — silently fail
  }
}
