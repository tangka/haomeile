import { localePath, tr, type Locale } from '../shared/i18n';
import {
  tipLinkHref,
  tipNext,
  tipPageTitle,
  tipPublishedTime,
  tipVendors,
  type TipArticle,
  type TipCatalog,
  type TipVendor,
} from '../shared/tips';
import {
  TIP_DIRECTORY_NAME,
  TIP_DIRECTORY_DESCRIPTION,
} from '../shared/tips-page-copy';

const vendorLabels: Record<
  TipVendor,
  { name: string; answer: string; cases: string; appeal: string }
> = {
  claude: {
    name: 'Claude',
    answer: 'Claude Code 提示组织停用怎么办',
    cases: '查看 Claude 停用案例',
    appeal: 'Claude 官方申诉入口',
  },
  codex: {
    name: 'ChatGPT / Codex',
    answer: 'Codex 或 ChatGPT 账号被停用',
    cases: '查看 Codex 停用案例',
    appeal: 'Codex / OpenAI 官方申诉入口',
  },
  antigravity: {
    name: 'Google AI / Antigravity',
    answer: 'Antigravity 403 或服务停用怎么办',
    cases: '查看 Antigravity 停用案例',
    appeal: 'Antigravity 官方申诉入口',
  },
};

function breadcrumbs(site: string, locale: Locale, heading?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: tr('纪念墙', locale),
        item: site + localePath('/', locale),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: tr('使用小技巧', locale),
        ...(heading && { item: site + localePath('/tips', locale) }),
      },
      ...(heading ? [{ '@type': 'ListItem', position: 3, name: heading }] : []),
    ],
  };
}

export function renderTipsDirectory(
  catalog: TipCatalog,
  locale: Locale,
  site: string,
  escape: (value: string) => string,
) {
  const articles = [...catalog.articles].sort(
    (a, b) => Date.parse(b.sourcePublishedAt) - Date.parse(a.sourcePublishedAt),
  );
  const name = tr(TIP_DIRECTORY_NAME, locale);
  const description = tr(TIP_DIRECTORY_DESCRIPTION, locale);
  const url = (slug: string) => localePath('/tips/' + slug, locale);
  const html = articles
    .map((tip) => {
      const id = escape('tip-title-' + tip.slug);
      const vendors = tipVendors(tip.slug, catalog)
        .map((vendor) => vendorLabels[vendor].name)
        .join(' · ');
      return `<li><a class="tip-preview" href="${escape(url(tip.slug))}" aria-labelledby="${id}"><span id="${id}" class="tip-title">${escape(tip.heading[locale])}</span><span class="tip-vendor">${escape(vendors)}</span><time datetime="${escape(tip.sourcePublishedAt)}" title="UTC+8">${escape(tipPublishedTime(tip.sourcePublishedAt))}</time></a></li>`;
    })
    .join('');
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name,
      description,
      url: site + localePath('/tips', locale),
      inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: articles.map((tip, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: tip.heading[locale],
          url: site + url(tip.slug),
        })),
      },
    },
    breadcrumbs(site, locale),
  ];
  return {
    html,
    title: tr(TIP_DIRECTORY_NAME + ' · 号没了', locale),
    description,
    jsonLd,
  };
}

export function renderTipDetail(
  catalog: TipCatalog,
  tip: TipArticle,
  locale: Locale,
  site: string,
  escape: (value: string) => string,
) {
  const heading = tip.heading[locale];
  const description = tip.summary[locale];
  const label = (zh: string) => escape(tr(zh, locale));
  const link = (path: string, title: string) =>
    `<a href="${escape(localePath(path, locale))}">${escape(title)}</a>`;
  const sourceLink = (zh: string) =>
    `<a href="${escape(tip.source)}" target="_blank" rel="noopener noreferrer">${label(zh)}</a>`;
  const sourceTime = tipPublishedTime(tip.sourcePublishedAt);
  const provenance = tr(
    `本站根据 ${tip.sourceAuthor} 于 ${sourceTime.slice(0, 10)} 发布的原文整理，非原文作者撰写。`,
    locale,
  );
  const steps = tip.steps
    .map(({ text, link: action }) => {
      const anchor = action
        ? ' ' + link(tipLinkHref(action.href, locale), action.label[locale])
        : '';
      return `<li>${escape(text[locale])}${anchor}</li>`;
    })
    .join('');
  const next = tipNext(tip.slug, catalog)
    .map(
      (article) =>
        `<li>${link('/tips/' + article.slug, article.heading[locale])}</li>`,
    )
    .join('');
  const vendors = tipVendors(tip.slug, catalog);
  const related =
    vendors
      .map((vendor) => {
        const labels = vendorLabels[vendor];
        return [
          link('/v/' + vendor + '#answer', tr(labels.answer, locale)),
          link('/v/' + vendor, tr(labels.cases, locale)),
          link('/appeal#' + vendor, tr(labels.appeal, locale)),
        ].join(' ');
      })
      .join(' ') || link('/appeal', tr('官方申诉入口', locale));
  const originalTitle = tip.hideSourceTitle
    ? ''
    : `<span class="tip-original-title" lang="zh-CN" translate="no">《${escape(tip.sourceTitle)}》</span>`;
  const html = `<nav class="tip-crumbs" aria-label="${label('文章导航')}">${link('/tips', tr('返回技巧目录', locale))}</nav>
    <div class="page-head"><h1>${escape(heading)}</h1><p>${escape(description)}</p></div>
    <p class="tip-provenance">${escape(provenance)} ${sourceLink('查看原文')}</p>
    <p>${escape(tip.experience[locale])}</p>
    <h2>${label('操作步骤')}</h2><ol>${steps}</ol>
    <section class="tip-next" aria-labelledby="tip-next-title"><h2 id="tip-next-title">${label('接着看')}</h2><ul>${next}<li>${link('/radar', tr('额度什么时候可能重置', locale))}</li></ul></section>
    <p class="tip-source">${sourceLink('阅读 X 长文')} <span>${escape(tip.sourceAuthor)}</span> <time datetime="${escape(tip.sourcePublishedAt)}" title="UTC+8">${escape(sourceTime)}</time> ${originalTitle}</p>
    <nav class="tip-related" aria-label="${label('相关入口')}">${related}</nav>`;
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: heading,
      description,
      inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
      url: site + localePath('/tips/' + tip.slug, locale),
      datePublished: tip.publishedAt,
      dateModified: tip.modifiedAt,
      author: {
        '@type': 'Organization',
        name: tr('号没了', locale),
        url: site + localePath('/', locale),
      },
      publisher: {
        '@type': 'Organization',
        name: 'Haomeile',
        url: site + localePath('/', locale),
      },
      isBasedOn: {
        '@type': 'CreativeWork',
        url: tip.source,
        author: { '@type': 'Person', name: tip.sourceAuthor },
        datePublished: tip.sourcePublishedAt,
      },
      citation: [
        tip.source,
        ...tip.steps.flatMap(({ link }) =>
          link ? [tipLinkHref(link.href, locale)] : [],
        ),
      ],
      step: tip.steps.map(({ text, link }, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        text: text[locale],
        ...(link && { url: tipLinkHref(link.href, locale) }),
      })),
    },
    breadcrumbs(site, locale, heading),
  ];
  return { html, title: tipPageTitle(heading, locale), description, jsonLd };
}
