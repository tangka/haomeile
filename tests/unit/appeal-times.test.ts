import { describe, expect, it } from 'vitest';
import cases from '../../docs/research/community-cases.json';
import {
  APPEAL_ANSWERS,
  APPEAL_DATA_DATE,
  APPEAL_PAGE,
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

  it('counts what it claims', () => {
    expect(APPEAL_STATS).toMatchObject({
      form: 14,
      formWithin4: 13,
      staff: 5,
      clYes: 9,
      clYesWithinDay: 9,
      cxRefused: 5,
      cxRefusedWithinDay: 5,
    });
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
