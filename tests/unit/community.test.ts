import { describe, expect, it } from 'vitest';
import cases from '../../docs/research/community-cases.json';
import { isIndexedTomb, safeCommunitySource } from '../../src/shared/community';
import { VENDOR_ANSWERS } from '../../src/shared/vendor-answers';

describe('community summaries', () => {
  it('cites appeal timeline rows by the canonical source stored for the record', () => {
    const stored = new Set(
      cases.map(
        (item) => `${item.vendor} ${safeCommunitySource(item.source_url)}`,
      ),
    );
    for (const [vendor, answer] of Object.entries(VENDOR_ANSWERS)) {
      for (const row of answer.timeline?.rows ?? []) {
        expect(safeCommunitySource(row.source)).toBe(row.source);
        expect(stored.has(`${vendor} ${row.source}`), row.source).toBe(true);
      }
    }
  });

  it('offers first-hand submissions for indexing, never community retellings', () => {
    expect(isIndexedTomb({ origin: 'submission' })).toBe(true);
    expect(isIndexedTomb({ origin: 'community' })).toBe(false);
  });

  it('opens every summary in the third person and carries no identifiers', () => {
    for (const { story, story_en } of cases) {
      expect(story).toMatch(/^原帖作者说，/);
      expect(story_en).toMatch(/^The original poster says/);
      expect(story + story_en).not.toMatch(
        /@|\bTS-[0-9a-f]|\bC-[A-Za-z0-9]{8}|[0-9a-f]{8}-[0-9a-f]{4}-/,
      );
    }
  });
});
