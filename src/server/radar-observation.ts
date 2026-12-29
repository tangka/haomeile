import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import type { Bindings } from '../worker/types';
import { beijingDay } from '../worker/lib/time';

const DAY = 86_400_000;
const marker = 'radar_watch_start';

// Use the same short-lived storage and automatic cleanup as the rate counters.
// This separate namespace never consumes a verification or reading allowance.
async function activeStart(db: Bindings['DB'], now: Date) {
  return db
    .prepare(
      'SELECT window_start FROM rate_limits WHERE key=? AND window_start>? AND window_start<=? ORDER BY window_start DESC LIMIT 1',
    )
    .bind(
      marker,
      new Date(now.getTime() - DAY).toISOString(),
      now.toISOString(),
    )
    .first<string>('window_start');
}

/** Operator-only CLI. A retry or application restart cannot extend a running window. */
export async function startRadarObservation(
  db: Bindings['DB'],
  now = new Date(),
) {
  const timestamp = now.toISOString();
  await db
    .prepare(
      'INSERT INTO rate_limits (key,window_start,count) SELECT ?,?,1 WHERE NOT EXISTS (SELECT 1 FROM rate_limits WHERE key=? AND window_start>?)',
    )
    .bind(
      marker,
      timestamp,
      marker,
      new Date(now.getTime() - DAY).toISOString(),
    )
    .run();
  const start = await activeStart(db, now);
  if (!start) throw new Error('No active radar observation window');
  return { start, end: new Date(Date.parse(start) + DAY).toISOString() };
}

// Hints only. Both browser and robot headers can be spoofed.
function trafficClass(headers: Headers) {
  if (
    /prefetch|prerender/i.test(
      headers.get('sec-purpose') || headers.get('purpose') || '',
    )
  )
    return 'prefetch';
  const ua = headers.get('user-agent') || '';
  if (
    /googlebot|google-inspectiontool|bingbot|baiduspider|applebot|yandexbot|duckduckbot|oai-searchbot/i.test(
      ua,
    )
  )
    return 'indexer';
  if (
    /twitterbot|facebookexternalhit|telegrambot|slackbot|discordbot|linkedinbot|whatsapp|embedly/i.test(
      ua,
    )
  )
    return 'preview';
  if (/haomeile-radar-check|uptimerobot|better uptime|pingdom/i.test(ua))
    return 'monitor';
  if (/bot|spider|crawler|scrapy/i.test(ua)) return 'crawler';
  if (
    /curl\/|wget\/|python-|aiohttp|httpx|go-http-client|node-fetch|^node$|undici|headless/i.test(
      ua,
    )
  )
    return 'script';
  if (headers.get('sec-fetch-mode') === 'navigate') return 'navigation';
  return 'other';
}

export async function observeRadarRead(
  env: Pick<Bindings, 'DB' | 'PEPPER'>,
  request: Request,
  now = new Date(),
) {
  // prepareRequest has already replaced client-supplied addresses at the proxy boundary.
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip || !isIP(ip) || /^(?:127\.|::1$|::ffff:127\.)/i.test(ip)) return;
  const start = await activeStart(env.DB, now);
  if (!start) return;
  const source = createHmac('sha256', env.PEPPER)
    .update(['radar-watch', start, beijingDay(now), ip].join('\0'))
    .digest('hex')
    .slice(0, 24);
  const key = [
    'radar_watch',
    Date.parse(start),
    trafficClass(request.headers),
    source,
  ].join(':');
  await env.DB.prepare(
    'INSERT INTO rate_limits (key,window_start,count) VALUES (?,?,1) ON CONFLICT(key,window_start) DO UPDATE SET count=count+1',
  )
    .bind(key, now.toISOString().slice(0, 16))
    .run();
}
