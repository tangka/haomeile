import { describe, expect, it } from 'vitest';
import {
  GUIDES,
  GUIDE_MESSAGES,
  GUIDE_PATHS,
  isGuideLink,
  type Bi,
} from '../../src/shared/guides';
import { trTemplate as tr } from '../../src/worker/template-messages';

const texts = (guide: (typeof GUIDES)[number]): Bi[] => [
  guide.title,
  guide.heading,
  guide.description,
  guide.lead,
  ...guide.sections.flatMap((section) => [
    section.heading,
    ...section.blocks.flatMap((block): Bi[] =>
      block.kind === 'p'
        ? [block.text]
        : block.kind === 'table'
          ? [
              ...block.head,
              ...block.rows.flat().map((cell) => (isGuideLink(cell) ? cell.label : cell)),
            ]
          : block.kind === 'links'
            ? block.items.map((item) => item.label)
            : block.items,
    ),
  ]),
];

describe('original guides', () => {
  it('cite official https sources and link only to known places', () => {
    for (const guide of GUIDES) {
      expect(guide.sources.length).toBeGreaterThan(2);
      for (const source of guide.sources) expect(source.href).toMatch(/^https:\/\//);
      for (const section of guide.sections)
        for (const block of section.blocks)
          if (block.kind === 'links')
            for (const item of block.items) expect(item.href).toMatch(/^\/[a-z0-9/#-]*$/);
    }
    expect(GUIDE_PATHS).toEqual(GUIDES.map((guide) => '/guides/' + guide.slug));
  });

  it('give every Chinese sentence one English rendering', () => {
    for (const guide of GUIDES)
      for (const { zh, en } of texts(guide)) {
        expect(en).not.toMatch(/[一-鿿]/);
        if (zh !== en) expect(tr(zh, 'en')).toBe(GUIDE_MESSAGES[zh] ?? en);
      }
  });

  it('never repeat one Chinese sentence with two meanings', () => {
    const seen = new Map<string, string>();
    for (const guide of GUIDES)
      for (const { zh, en } of texts(guide)) {
        if (seen.has(zh)) expect(seen.get(zh)).toBe(en);
        seen.set(zh, en);
      }
  });
});
