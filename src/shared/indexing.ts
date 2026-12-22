/**
 * Tips retell someone else's article, and by December 21 they were four fifths
 * of the sitemap while Google and Bing had dropped nearly the whole site. Only
 * tips that searchers or readers actually used, or that are about suspensions
 * and refunds, are offered for indexing. A new tip stays readable but is not
 * indexed until it is added here on evidence.
 */
export const INDEXED_TIPS: ReadonlySet<string> = new Set([
  // Bing and Copilot, November: 55 impressions, 10 clicks, 25 citations.
  'google-ai-colab-check-units-stop-session',
  // Bing, November: 38 impressions, 6 clicks.
  'antigravity-paid-plan-starter-quota',
  // Google, November: impressions or clicks.
  'google-ai-pro-switch-to-annual',
  'google-ai-ultra-plan-evaluation',
  // Most visited tips, November and December.
  'antigravity-first-install-google-ai-pro',
  'claude-max-google-play-recovery',
  'google-ai-pro-change-credit-billing-account',
  // What this site is about: suspensions and refunds.
  'claude-portal-suspension-review',
  'claude-pro-apple-receipt-refund',
  'claude-pro-web-invoice-refund',
]);

export const isIndexedTip = (slug: string): boolean => INDEXED_TIPS.has(slug);

/** Paths worth telling search engines about; the rest carry noindex. */
export function isIndexedPath(path: string): boolean {
  const tip = /^\/tips\/([^/]+)$/.exec(path);
  return !tip || isIndexedTip(tip[1]!);
}
