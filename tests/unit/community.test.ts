import { describe, expect, it } from 'vitest';
import cases from '../../docs/research/community-cases.json';
import { isIndexedTomb } from '../../src/shared/community';

describe('community summaries', () => {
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
