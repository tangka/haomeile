import rawCatalog from '../../content/tips.json' with { type: 'json' };
import {
  validateTipCatalog,
  type TipCatalog,
  type TipCopy,
  type TipVendor,
  type TipArticle,
} from './tip-catalog';

export type { TipCatalog, TipCopy, TipVendor, TipArticle } from './tip-catalog';

export const DEFAULT_TIP_CATALOG = validateTipCatalog(rawCatalog);
export const TIP_ARTICLES = DEFAULT_TIP_CATALOG.articles;

const publishedTimeFormat = new Intl.DateTimeFormat('sv-SE', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Asia/Singapore',
});

export function tipPublishedTime(iso: string): string {
  return publishedTimeFormat.format(new Date(iso));
}

export function tipPageTitle(title: string, locale: 'zh' | 'en'): string {
  return locale === 'zh'
    ? `${title} · 使用小技巧 · 号没了`
    : `${title} · Tips · Haomeile`;
}

export function tipLinkHref(
  href: string | TipCopy,
  locale: 'zh' | 'en',
): string {
  return typeof href === 'string' ? href : href[locale];
}

export function tipVendors(
  slug: string,
  catalog: TipCatalog = DEFAULT_TIP_CATALOG,
): TipVendor[] {
  return Object.hasOwn(catalog.vendors, slug) ? catalog.vendors[slug] : [];
}

export function tipNext(
  slug: string,
  catalog: TipCatalog = DEFAULT_TIP_CATALOG,
): TipArticle[] {
  if (!Object.hasOwn(catalog.next, slug)) return [];
  return catalog.next[slug].flatMap(
    (next) => catalog.articles.find((tip) => tip.slug === next) ?? [],
  );
}

export const TIP_PATHS = TIP_ARTICLES.map(({ slug }) => '/tips/' + slug);
