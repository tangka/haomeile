export interface TipCopy {
  zh: string;
  en: string;
}

export type TipVendor = 'claude' | 'codex' | 'antigravity';

export interface TipArticle {
  slug: string;
  /** Written by this site; the author's own title appears only as a citation. */
  heading: TipCopy;
  sourceTitle: string;
  /** Link to the post without repeating a title this site does not want to carry. */
  hideSourceTitle?: true;
  summary: TipCopy;
  experience: TipCopy;
  steps: {
    text: TipCopy;
    link?: { href: string | TipCopy; label: TipCopy };
  }[];
  source: `https://x.com/i/article/${string}`;
  sourceAuthor: string;
  sourcePublishedAt: string;
  /** First added to this site, and last edited here. */
  publishedAt: string;
  modifiedAt: string;
}

export interface TipCatalog {
  articles: TipArticle[];
  vendors: Record<string, TipVendor[]>;
  next: Record<string, string[]>;
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function copy(value: unknown): value is TipCopy {
  return record(value) && text(value.zh) && text(value.en);
}

function timestamp(value: unknown): value is string {
  return (
    text(value) &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(
      value,
    ) &&
    Number.isFinite(Date.parse(value))
  );
}

function safeUrl(value: unknown): boolean {
  if (!text(value) || !value.startsWith('https://')) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

function step(value: unknown): boolean {
  if (!record(value) || !copy(value.text)) return false;
  if (value.link === undefined) return true;
  const link = value.link;
  if (!record(link) || !copy(link.label)) return false;
  return (
    safeUrl(link.href) ||
    (copy(link.href) && safeUrl(link.href.zh) && safeUrl(link.href.en))
  );
}

function article(value: unknown): value is TipArticle {
  if (
    !record(value) ||
    !text(value.slug) ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug)
  )
    return false;
  return (
    copy(value.heading) &&
    text(value.sourceTitle) &&
    (value.hideSourceTitle === undefined || value.hideSourceTitle === true) &&
    copy(value.summary) &&
    copy(value.experience) &&
    Array.isArray(value.steps) &&
    value.steps.length > 0 &&
    value.steps.every(step) &&
    text(value.source) &&
    /^https:\/\/x\.com\/i\/article\/[1-9]\d*$/.test(value.source) &&
    text(value.sourceAuthor) &&
    /^@[a-zA-Z0-9_]{1,15}$/.test(value.sourceAuthor) &&
    timestamp(value.sourcePublishedAt) &&
    timestamp(value.publishedAt) &&
    timestamp(value.modifiedAt)
  );
}

/** The live server and the publisher apply the same checks to repository data. */
export function validateTipCatalog(value: unknown): TipCatalog {
  if (
    !record(value) ||
    !Array.isArray(value.articles) ||
    !record(value.vendors) ||
    !record(value.next)
  )
    throw new Error(
      'Expected a tip catalog with articles, vendors and next links',
    );
  if (value.articles.length === 0)
    throw new Error('Expected at least one tip article');
  const slugs = new Set<string>();
  const sources = new Set<string>();
  for (const [index, item] of value.articles.entries()) {
    if (!article(item))
      throw new Error('Invalid tip article at index ' + index);
    if (slugs.has(item.slug) || sources.has(item.source))
      throw new Error('Duplicate tip slug or source at index ' + index);
    slugs.add(item.slug);
    sources.add(item.source);
  }
  for (const [slug, vendors] of Object.entries(value.vendors)) {
    if (
      !slugs.has(slug) ||
      !Array.isArray(vendors) ||
      vendors.some((v) => !['claude', 'codex', 'antigravity'].includes(v))
    )
      throw new Error('Invalid vendor list for ' + slug);
  }
  for (const [slug, next] of Object.entries(value.next)) {
    if (
      !slugs.has(slug) ||
      !Array.isArray(next) ||
      new Set(next).size !== next.length ||
      next.some((other) => other === slug || !slugs.has(other))
    )
      throw new Error('Invalid related tip for ' + slug);
  }
  return value as unknown as TipCatalog;
}
