import { afterEach, beforeEach, expect, test } from 'bun:test';
import { resolve } from 'node:path';
import { openDatabase, type LocalDatabase } from '../../src/server/database';
import {
  observeRadarRead,
  startRadarObservation,
} from '../../src/server/radar-observation';
import { cleanup } from '../../src/worker/cleanup';

let db: LocalDatabase;
const start = new Date('2026-12-29T15:59:00Z');
const at = (seconds: number) => new Date(start.getTime() + seconds * 1000);

beforeEach(async () => {
  db = openDatabase(':memory:');
  await db.migrate(resolve(import.meta.dir, '../../migrations'));
});
afterEach(() => db.close());

function read(
  seconds: number,
  ip = '192.0.2.9',
  ua = 'curl/8.0 private-agent',
) {
  const req = new Request('https://haomeile.rip/radar?private-query', {
    headers: {
      'CF-Connecting-IP': ip,
      'User-Agent': ua,
      Cookie: 'visitor=private-cookie',
    },
  });
  return observeRadarRead(
    { DB: db.binding, PEPPER: 'isolated-test-value' },
    req,
    at(seconds),
  );
}
async function rows() {
  return (
    await db.binding
      .prepare(
        "SELECT key, window_start, count FROM rate_limits WHERE key GLOB 'radar_watch:*' ORDER BY window_start",
      )
      .all<{ key: string; window_start: string; count: number }>()
  ).results;
}

test('observation is off by default, retries preserve the end time and collection expires at 24 hours', async () => {
  await read(0);
  expect(await rows()).toHaveLength(0);
  const window = await startRadarObservation(db.binding, start);
  expect(window).toEqual({
    start: start.toISOString(),
    end: at(86400).toISOString(),
  });
  expect(await startRadarObservation(db.binding, at(2000))).toEqual(window);
  await read(86399);
  await read(86400);
  await read(86401);
  expect((await rows()).map((r) => r.count)).toEqual([1]);
  await cleanup({ DB: db.binding }, at(4 * 86400));
  expect(await rows()).toEqual([]);
});

test('groups by minute, keeps coarse categories and rotates the opaque network token at UTC+8 midnight', async () => {
  await startRadarObservation(db.binding, start);
  await read(0);
  await read(38);
  await read(60);
  await read(128);
  await read(185, '192.0.2.8', 'Googlebot/2.1');
  await read(240, '127.0.0.1');
  await read(241, '::1');
  await read(242, '');
  const data = await rows();
  expect(data.map((r) => r.count)).toEqual([2, 1, 1, 1]);
  expect(data[0].key).toMatch(/^radar_watch:\d+:script:[0-9a-f]{24}$/);
  expect(data[1].key).not.toBe(data[0].key);
  expect(data[2].key).toBe(data[1].key);
  expect(data[3].key).toContain(':indexer:');
  expect(JSON.stringify(data)).not.toMatch(
    /192\.0\.2|private-|curl|Googlebot|isolated-test/,
  );
});
