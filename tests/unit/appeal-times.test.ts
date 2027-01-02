import { describe, expect, it } from 'vitest';
import cases from '../../docs/research/community-cases.json';
import {
  APPEAL_ANSWERS,
  APPEAL_DATA_DATE,
  APPEAL_PAGE,
  APPEAL_PUBLISHED_DATE,
  APPEAL_ROWS,
  APPEAL_STATS,
  APPEAL_TEASER,
  PAGE_SAYS_FINE,
  QUIETLY_BACK,
  SUSPENDED_AGAIN,
} from '../../src/shared/appeal-times';
import { INDEXED_TIPS, isIndexedPath } from '../../src/shared/indexing';
import { TIP_ARTICLES } from '../../src/shared/tips';
import { trTemplate } from '../../src/worker/template-messages';

const byKey = new Map(cases.map((item) => [item.key, item]));

describe('appeal wait data', () => {
  it('uses each reviewed case once, for its own product', () => {
    const keys = APPEAL_ROWS.map((row) => row.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const row of APPEAL_ROWS) {
      expect(byKey.get(row.key)?.vendor, row.key).toBe(row.vendor);
      expect(byKey.get(row.key)!.source_published_at <= APPEAL_DATA_DATE).toBe(true);
      expect(row.hours).toBeGreaterThan(0);
      expect(row.hours).toBeLessThanOrEqual(31 * 24);
    }
    for (const key of [
      ...SUSPENDED_AGAIN.map((row) => row.key),
      ...PAGE_SAYS_FINE,
      ...QUIETLY_BACK,
    ])
      expect(byKey.has(key), key).toBe(true);
  });

  it('keeps the first publication date when the data is refreshed', () => {
    expect(APPEAL_PUBLISHED_DATE).toBe('2026-12-21');
    expect(APPEAL_DATA_DATE >= APPEAL_PUBLISHED_DATE).toBe(true);
  });

  it('agrees with the reviewed outcome of every case', () => {
    const again = new Set(SUSPENDED_AGAIN.map((row) => row.key));
    for (const row of APPEAL_ROWS) {
      const status = byKey.get(row.key)!.appeal_status;
      if (row.outcome === 'waiting') expect(status, row.key).toBe('pending');
      if (row.outcome === 'refused') expect(status, row.key).toBe('rejected');
      // A first appeal that worked, then a second suspension still open.
      if (row.outcome === 'restored' && status !== 'restored')
        expect(again.has(row.key), row.key).toBe(true);
    }
  });

  // The page says these things in words. If one fails after new rows are
  // added, rewrite the sentence in APPEAL_ANSWERS or APPEAL_PAGE to match.
  it('still supports the sentences around the numbers', () => {
    const hours = (vendor: string, outcome: string) =>
      APPEAL_ROWS.filter(
        (row) => row.vendor === vendor && row.outcome === outcome && !row.staff,
      ).map((row) => row.hours);
    // 首次申诉恢复后再次停用，仍计入首轮恢复时长。
    const longest = Math.max(...hours('antigravity', 'restored'));
    expect(longest).toBe(13 * 24);
    expect(APPEAL_STATS.formLongestDays).toBe(longest / 24);
    expect(APPEAL_ANSWERS.antigravity.answer.zh).toContain('最长约 13 天');
    expect(APPEAL_ANSWERS.antigravity.answer.en).toContain('about 13 days');
    // 联系工作人员后恢复、等了至少一周的记录
    const longStaffWaits = APPEAL_ROWS.filter(
      (row) =>
        row.vendor === 'antigravity' &&
        row.outcome === 'restored' &&
        row.staff &&
        row.hours >= 7 * 24,
    );
    expect(APPEAL_STATS.staffAfterWeek).toBe(longStaffWaits.length);
    expect(longStaffWaits.map((row) => row.hours / 24)).toEqual(
      expect.arrayContaining([8, 22, 30]),
    );
    // Claude：恢复记录全部在 1 天内，最快约 3 小时；等了 13 到 29 天
    expect(APPEAL_STATS.clYesWithinDay).toBe(APPEAL_STATS.clYes);
    expect(Math.min(...hours('claude', 'restored'))).toBe(3);
    expect(Math.min(...hours('claude', 'waiting'))).toBe(13 * 24);
    expect(Math.max(...hours('claude', 'waiting'))).toBe(29 * 24);
    // Codex：被拒都在 1 天内；两条恢复记录约 7 天和将近 1 个月
    expect(APPEAL_STATS.cxRefusedWithinDay).toBe(APPEAL_STATS.cxRefused);
    expect(hours('codex', 'restored')).toEqual([7 * 24, 30 * 24]);
    expect(APPEAL_STATS.total).toBe(APPEAL_ROWS.length);
    expect(APPEAL_STATS.agWaiting7).toBe(
      APPEAL_ROWS.filter(
        (row) =>
          row.vendor === 'antigravity' &&
          row.outcome === 'waiting' &&
          row.hours >= 168,
      ).length,
    );
  });

  it('renders every sentence in English', () => {
    for (const { zh, en } of [
      ...Object.values(APPEAL_PAGE),
      ...Object.values(APPEAL_TEASER),
      ...Object.values(APPEAL_ANSWERS).flatMap((item) => [item.question, item.answer]),
      ...APPEAL_ROWS.map((row) => row.label),
      ...SUSPENDED_AGAIN.map((row) => row.label),
    ]) {
      expect(en).not.toMatch(/[\u4e00-\u9fff]/);
      expect(trTemplate(zh, 'en')).not.toMatch(/[\u4e00-\u9fff]/);
    }
  });
});

describe('tips offered for indexing', () => {
  it('names real tips and leaves new ones out by default', () => {
    const slugs = new Set(TIP_ARTICLES.map((tip) => tip.slug));
    for (const slug of INDEXED_TIPS) expect(slugs.has(slug), slug).toBe(true);
    expect(isIndexedPath('/tips/a-tip-added-tomorrow')).toBe(false);
    expect(isIndexedPath('/tips')).toBe(true);
    expect(isIndexedPath('/v/claude')).toBe(true);
  });
});
