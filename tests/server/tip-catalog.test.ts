import { expect, test } from 'bun:test';
import {
  mkdirSync,
  mkdtempSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createTipCatalogReader } from '../../src/server/tip-catalog';
import { DEFAULT_TIP_CATALOG } from '../../src/shared/tips';
import { validateTipCatalog } from '../../src/shared/tip-catalog';

test('the same process sees an atomic catalog replacement and retains its last valid snapshot', () => {
  const dir = mkdtempSync(join(tmpdir(), 'haomeile-catalog-'));
  try {
    const dist = join(dir, 'release', 'dist');
    mkdirSync(dist, { recursive: true });
    const catalogFile = join(dir, 'release', 'tips.json');
    const read = createTipCatalogReader(dist);
    expect(read()).toBe(DEFAULT_TIP_CATALOG);
    const edited = structuredClone(DEFAULT_TIP_CATALOG);
    edited.articles[0].heading.en = 'A live headline';
    writeFileSync(catalogFile + '.new', JSON.stringify(edited));
    renameSync(catalogFile + '.new', catalogFile);
    const live = read();
    expect(live.articles[0].heading.en).toBe('A live headline');
    expect(read()).toBe(live);
    writeFileSync(catalogFile + '.new', '{"broken":');
    renameSync(catalogFile + '.new', catalogFile);
    expect(read()).toBe(live);
    rmSync(catalogFile);
    symlinkSync(join(dir, 'other-catalog.json'), catalogFile);
    writeFileSync(
      join(dir, 'other-catalog.json'),
      JSON.stringify({ ...edited, articles: [], vendors: {}, next: {} }),
    );
    expect(read()).toBe(live);
    rmSync(catalogFile);
    expect(read()).toBe(DEFAULT_TIP_CATALOG);
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
});

test('rejects invalid editorial links, duplicated identities and dangling related articles', () => {
  const edited = structuredClone(DEFAULT_TIP_CATALOG);
  const first = edited.articles[0];
  first.steps[0].link = {
    href: { zh: 'https://example.org', en: 'javascript:void(0)' },
    label: first.heading,
  };
  expect(() => validateTipCatalog(edited)).toThrow('Invalid tip article');
  delete first.steps[0].link;
  edited.articles.push({ ...first, slug: 'another-slug' });
  expect(() => validateTipCatalog(edited)).toThrow('Duplicate tip');
  edited.articles.pop();
  edited.next[first.slug] = ['missing-article'];
  expect(() => validateTipCatalog(edited)).toThrow('Invalid related tip');
});

test('rejects an empty catalog and noncanonical source IDs', () => {
  expect(() =>
    validateTipCatalog({ articles: [], next: {}, vendors: {} }),
  ).toThrow('at least one');
  const edited = structuredClone(DEFAULT_TIP_CATALOG);
  edited.articles[0].source = 'https://x.com/i/article/0123';
  expect(() => validateTipCatalog(edited)).toThrow('Invalid tip article');
});
