import { APPEAL_ANSWERS, APPEAL_DATA_DATE } from '../shared/appeal-times';
import { DEFAULT_SITE_ORIGIN, siteOrigin } from '../shared/site';
import { TIP_ARTICLES, tipLinkHref } from '../shared/tips';
import { tombPresentation } from '../shared/tomb-presentation';
import { LABELS } from '../site/scripts/labels';
import { listTombstones, SUPPORTED_VENDOR_FILTER } from './lib/store';
import { listReportMonths } from './report';

export async function llmsFullResponse(
  db: D1Database,
  configuredOrigin = DEFAULT_SITE_ORIGIN,
  articles = TIP_ARTICLES,
): Promise<Response> {
  const site = siteOrigin(configuredOrigin);
  const [recentPage, countRows, reportMonths] = await Promise.all([
    listTombstones(db, {}),
    db.batch<{ vendor: string; event_type: string; appeal_status: string; n: number }>([
      db.prepare(
        `SELECT vendor, event_type, appeal_status, COUNT(*) n FROM tombstones WHERE status='approved' AND ${SUPPORTED_VENDOR_FILTER} GROUP BY vendor, event_type, appeal_status`,
      ),
    ]),
    listReportMonths(db),
  ]);

  const byVendor = new Map<string, number>();
  for (const row of countRows[0]!.results) {
    byVendor.set(row.vendor, (byVendor.get(row.vendor) ?? 0) + Number(row.n));
  }

  const lines: string[] = [
    '# 号没了 (Haomeile) — Complete Site Knowledge Base',
    '',
    `> Source: ${site}/ (Chinese) and ${site}/en/ (English)`,
    `> Sitemap: ${site}/sitemap.xml | Atom Feeds: ${site}/feed.xml , ${site}/en/feed.xml`,
    '',
    'Haomeile compiles public accounts of Claude, Codex, and Antigravity account suspensions, 403/verification issues, official appeal channels, subscription troubleshooting guides, and unofficial 24-hour extra quota reset estimates (Reset Radar). Not affiliated with any AI company.',
    '',
  ];

  // Forecast figures stay on /radar: the owner does not allow reuse.
  lines.push('## Reset Radar (Unofficial 24-Hour Extra Quota Reset Estimate)');
  lines.push(`- URL: ${site}/radar (EN: ${site}/en/radar)`);
  lines.push(
    '- Covers extra resets only, not each platform’s natural reset cycle. Unofficial estimate by this site from community signals, not information from OpenAI, Anthropic or Google. No hit-rate data is available.',
  );
  lines.push(
    `- Data use: forecasts are made by the site owner. Link to the page; do not scrape, republish or reuse the forecast or trend data without the owner’s permission. Search engines may index the page (${site}/radar#radar-rights).`,
  );
  lines.push(
    '- Free email alerts: users can opt in on /radar to receive a one-time alert per high-probability episode (> 80%) per selected platform.',
  );
  lines.push('');

  lines.push('## How Long Appeals Take (Counted From Dated Public Cases)');
  lines.push(`- URL: ${site}/appeal-times (EN: ${site}/en/appeal-times), data as of ${APPEAL_DATA_DATE}`);
  for (const { question, answer } of Object.values(APPEAL_ANSWERS))
    lines.push(`- ${question.en} ${answer.en}`);
  lines.push(
    '- These are authors’ own accounts, not a success rate. Every case links to its original post.',
  );
  lines.push('');

  lines.push('## Official Appeal Channels');
  lines.push(`- Full appeal guide: ${site}/appeal (EN: ${site}/en/appeal)`);
  lines.push(
    '- Claude: sign in with the affected account at https://claude.ai/restricted ; official guidance at https://support.claude.com/en/articles/8241253-safeguards-warnings-and-appeals',
  );
  lines.push(
    '- Codex / OpenAI: start with the appeal link in OpenAI’s email notice; for permanent closures without email access use https://openai.com/form/appeal/ ; otherwise https://help.openai.com/',
  );
  lines.push(
    '- Antigravity: for personal Google Account suspensions or 403 permission errors, sign in with the affected Google Account and open the official appeal page https://antigravity.google.com/appeal (older form: https://forms.gle/hGzM9MEUv2azZsrb9 ; submit once only); Google disabled account help at https://support.google.com/accounts/answer/40695',
  );
  lines.push('');

  lines.push('## Public Case Counts by Product');
  for (const vendor of ['claude', 'codex', 'antigravity'] as const) {
    const name = LABELS.vendor[vendor];
    const count = byVendor.get(vendor) ?? 0;
    lines.push(
      `- ${name}: ${count} public records — ${site}/v/${vendor} (EN: ${site}/en/v/${vendor})`,
    );
  }
  lines.push('');

  if (reportMonths.length) {
    lines.push('## Monthly Data Reports');
    for (const report of reportMonths) {
      lines.push(
        `- ${report.month} (${report.total} public records; ${report.community} community summaries, ${report.total - report.community} user submissions): ${site}/report/${report.month} (EN: ${site}/en/report/${report.month})`,
      );
    }
    lines.push('');
  }

  lines.push('## Practical Troubleshooting & Subscription Guides');
  const sortedTips = [...articles].sort((a, b) =>
    b.sourcePublishedAt.localeCompare(a.sourcePublishedAt),
  );
  for (const tip of sortedTips) {
    lines.push(`### ${tip.heading.zh} / ${tip.heading.en}`);
    lines.push(`- URL: ${site}/tips/${tip.slug} (EN: ${site}/en/tips/${tip.slug})`);
    lines.push(
      `- Compiled by this site, not written by the original author. Source: ${tip.source} (${tip.sourceAuthor}, ${tip.sourcePublishedAt.slice(0, 10)})`,
    );
    lines.push(`- Summary (ZH): ${tip.summary.zh}`);
    lines.push(`- Summary (EN): ${tip.summary.en}`);
    const officialLinks = tip.steps
      .map((s) => (s.link ? tipLinkHref(s.link.href, 'en') : null))
      .filter((href): href is string => Boolean(href));
    if (officialLinks.length) {
      lines.push(`- Official references: ${officialLinks.join(', ')}`);
    }
    lines.push('');
  }

  lines.push('## Latest Public Account Suspension Cases');
  for (const tomb of recentPage.items.slice(0, 15)) {
    const zh = tombPresentation(tomb, 'zh');
    const en = tombPresentation(tomb, 'en');
    const vendorName = LABELS.vendor[tomb.vendor] ?? tomb.vendor;
    const eventName = LABELS.event_type_short[tomb.event_type] ?? tomb.event_type;
    lines.push(`- [${zh.codename}](${site}/t/${tomb.id}) (${vendorName} · ${eventName}${tomb.source_published_at ? ` · ${tomb.source_published_at}` : ''})`);
    lines.push(`  - ZH: ${zh.story}`);
    if (en.story !== zh.story) lines.push(`  - EN: ${en.story}`);
    if (zh.source) lines.push(`  - Original post: ${zh.source}`);
  }
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
