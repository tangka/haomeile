import { env } from 'cloudflare:workers';
import { expect, it } from 'vitest';
import { DEFAULT_TIP_CATALOG, type TipCatalog } from '../../src/shared/tips';
import { app } from '../../src/worker';
import type { Bindings } from '../../src/worker/types';

it('serves the request catalog in both languages, even on first publication or withdrawal of a slug', async () => {
  const shell =
    '<html><head><title></title><meta property="og:url" content=""></head><body><ul data-ssr="tip-list"></ul><article data-ssr="tip-detail"></article></body></html>';
  const bindings: Bindings = {
    ...(env as unknown as Bindings),
    ASSETS: {
      async fetch(input: RequestInfo | URL) {
        const request = new Request(input);
        const path = new URL(request.url).pathname;
        if (request.headers.has('If-None-Match'))
          return new Response(null, { status: 304 });
        const body = ['/tips/', '/_templates/tip/'].includes(path)
          ? shell
          : '<html><body>Missing</body></html>';
        return new Response(body, {
          headers: { 'Content-Type': 'text/html', ETag: '"template"' },
        });
      },
    },
  };
  const original = DEFAULT_TIP_CATALOG.articles[0];
  const newTip = {
    ...original,
    slug: 'new-guide',
    heading: { zh: '新文', en: 'A new <guide>' },
  };
  const tips: TipCatalog = {
    articles: [newTip],
    vendors: { 'new-guide': ['claude'] },
    next: {},
  };
  for (const locale of ['zh', 'en'] as const) {
    const prefix = locale === 'zh' ? '' : '/en';
    const path = prefix + '/tips/' + newTip.slug;
    const fetch = (route: string) =>
      app.request(
        'https://haomeile.rip' + route,
        { headers: { 'If-None-Match': '"template"' } },
        { ...bindings, TIPS: tips },
      );
    const directory = await (await fetch(prefix + '/tips')).text();
    expect(directory).toContain('href="' + path + '"');
    expect(directory).not.toContain('/tips/' + original.slug);
    const detail = await fetch(path + '/index.html');
    expect(detail.status).toBe(200);
    expect(detail.headers.has('ETag')).toBe(false);
    const html = await detail.text();
    expect(html).toContain(
      '<h1>' + (locale === 'en' ? 'A new &lt;guide&gt;' : '新文') + '</h1>',
    );
    expect(html).toContain('href="' + prefix + '/v/claude#answer"');
    const [howTo] = JSON.parse(
      html.match(/application\/ld\+json">(.*?)<\/script>/s)![1],
    );
    expect(howTo.name).toBe(newTip.heading[locale]);
    expect(howTo.url).toBe('https://haomeile.rip' + path);
    for (const suffix of ['', '/', '.html', '/index.html']) {
      const removed = await fetch(prefix + '/tips/' + original.slug + suffix);
      expect(removed.status).toBe(404);
    }
  }
});
