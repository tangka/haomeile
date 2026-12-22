# 号没了 · 搜索、AI 引用、统计与广告交接

交接快照更新于 2026 年 11 月 23 日 16:50（新加坡/北京时间）。站点是 [haomeile.rip](https://haomeile.rip/)，仓库是 `tangka/haomeile`，开发、合并与部署统一使用 `main`。11 月 23 日核对的线上代码为 `f591079`（线上发布包 `20261123074147-f591079`）。涉及账户、收录状态或流量时，以当轮后台核对为准。

[新加坡生产部署](../DEPLOY-SERVER.md)是线上发布入口。[SEO 设计稿](../design/SEO.md)和 [main 分支的早期运营计划](https://github.com/tangka/haomeile/blob/35329be7b5e78a787f1b3f3a84a80e0730b86da9/docs/OPERATIONS.md)提供历史背景。站长后续决定保留「使用小技巧」、启用 GA4，并在 AdSense 审核通过后再加广告。

## 线上已经完成的事

| 项目                  | 已核对的结果                                                                                                                                                                             | 实现或记录                                                                                                                                 |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Google Search Console | `https://haomeile.rip/` 网址前缀资源已验证。站点地图已处理（上次读取 `2026-11-23`，原显示 104 个网址，线上 `/sitemap.xml` 现已增至 108 个）。实查 `/`、`/appeal`、`/tips`、`/v/claude`、`/v/codex`、`/v/antigravity` 6 个核心页**全部已编入索引**且规范网址匹配，三个 `/v/*` 页已检出有效 `Breadcrumbs`；上次抓取时间均在 `15:35` 新版发布前，且「请求编入索引」触发 reCAPTCHA 需站长手动完成。 | [首页模板](../src/site/pages/index.astro)，`e631d97`、`d7d2f13`、`901c790`、`f591079` |
| 品牌词曝光            | 实际在 Google 搜「号没了」时第一页尚无本站；搜 `"haomeile.rip"` 已可被 AI 搜索识别引用。Search Console 效果报告仍显示「正在处理数据，请过 1 天左右再来查看」。 | [Search Console 效果报告](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fhaomeile.rip%2F) |
| 搜索标题、语言切换与内链 | 移除中文路径基于 `Accept-Language` 的强制 302 跳转，在顶部导航栏新增显式 `English` / `中文` 切换；修复 `/t/:id` 重复词「账号账号停用」（影响 25/32 条案例）；统一英文标题后缀与 `og:site_name` 为 `Haomeile`；扩充 `/appeal`（含 Antigravity 403、Starter Quota、Codex 401、Claude 恢复问答）与三个 `/v/*` 产品页专属标题/摘要/内链；`/en/tips` 展示英文标题并保留原中文标题出处；修复 3 处硬编码中文官方文档外链。 | [渲染](../src/worker/render.ts)、[本地化](../src/worker/localize.ts)、[申诉页](../src/site/pages/appeal.astro)、[顶栏](../src/site/components/SiteHeader.astro)，`901c790`、`f591079` |
| AI 搜索与结构化数据    | 公开页均直出 HTML 且不因 `Accept-Language` 跳转。`/appeal` 已加 `FAQPage` + `BreadcrumbList`，`/tips` 与 `/v/*` 已加 `CollectionPage` + `BreadcrumbList`，13 篇 `/tips/*` 已加 `HowTo`（含 `author`/`datePublished`/`citation`/`isBasedOn`）+ `BreadcrumbList`，`/t/*` 已补 `publisher`/`mainEntityOfPage`/社区摘要 `inLanguage`。`llms.txt` 已补全 13 篇指南、官方申诉摘要和完整英文入口。Bing Webmaster Tools 尚未登录核对。 | [robots.txt](../public/robots.txt)、[llms.txt](../public/llms.txt)、[技巧页](../src/site/pages/tips/[slug].astro)，`901c790` |
| GA4 与 Cloudflare     | **Cloudflare Web Analytics**（MCP 实拉 `11-22 ~ 11-23 08:42 UTC`）：累计 **108 Visits / 148 Page views**（`11-22` 为 12/16，`11-23` 为 96/132）；Top 页面为 `/tips/antigravity-first-install-google-ai-pro`（53 Visits / 57 Views）、`/`（20/34）、`/tips/claude-max-google-play-recovery`（21/21）；已出现来自 `www.google.com`（2 Visits）与 `cn.bing.com`（1 Visit）的自然搜索访问及微信（8 Visits）。**GA4** 实时概览正常采集（11-23 下午见实时 `page_view`），标准报表因默认截至 `11-22` 且有 24–48h 延迟暂显示 0，待次日核对 `11-23` 数据。 | [GA4 脚本](../public/assets/ga4.js)、[部署和环境配置](../DEPLOY-SERVER.md#网站访问统计)，`2b556b8` |
| AdSense               | 线上 `/ads.txt` 返回 200 且与仓库逐字节一致，公开页未加载任何广告脚本。本轮浏览器访问 `adsense.google.com` 触发 `accounts.google.com` 二次验证未读取最新审批状态，需站长在「网站」列表核对是否已变为「准备就绪」。 | [ads.txt](../public/ads.txt)，`9306a32` |

站点地图里的 104 是 Google 发现的网址数。“百度是否收录”“目前自然搜索日活”“AI 是否已引用”和“广告审核是否通过”都需要各自的证据。直接访问某页成功，只能验证该页当前可访问。

## 普通搜索怎么继续

- 从 Search Console 的「网址检查」读首页和目标页面的收录、上次抓取、Google 选定的规范网址。再用「效果」按查询和页面看曝光、点击、点击率与平均排名。记录日期范围和区域。品牌词目前只是一次搜索快照，适合留作对照。
- 点进 sitemap 详情看最近读取、处理状态和发现网址数。新提交时，列表曾短暂显示「无法抓取」，而详情已经显示成功。若问题持续，再按 Google 文档使用实际网址测试，核对 XML、抓取权限和响应状态。 [Google 站点地图报告](https://support.google.com/webmasters/answer/7451001)
- 一页解决一个具体问题。从「Claude 封号怎么申诉」「Codex 账号停用」「Antigravity 403」「Claude Max 扣费后还是 Free」起步。已有产品页和指南先补明确步骤、官方入口和来源，把新增内容从相关页面连过去。
- 中文内容对应英文页面有自己的标题、描述和 canonical，语言切换路径由服务端输出。修改 Astro 文案时同步 [英文映射](../src/shared/en-static.ts)，并检查 [本地化重写](../src/worker/localize.ts)。
- 页面有实质更新时，验收上线后向 Search Console 请求重抓。重复提交同一个网址不会提高队列优先级，Google 也可能按页面内容重新选择搜索标题。 [Google 标题规则](https://developers.google.com/search/docs/appearance/title-link) · [请求重新抓取](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

优先维护的入口为 [纪念墙](https://haomeile.rip/)、[Claude 案例](https://haomeile.rip/v/claude)、[Codex 案例](https://haomeile.rip/v/codex)、[Antigravity 案例](https://haomeile.rip/v/antigravity)、[申诉页](https://haomeile.rip/appeal) 和 [技巧目录](https://haomeile.rip/tips)。

## AI 搜索怎么继续

- 用可直接读取的 HTML 给出具体回答、操作步骤和可核对的来源。公开摘要保留原帖日期，有明确事发日期时单独记载。把官方申诉说明、用户经历和本站整理分别标明在对应来源或栏目里。
- 使用搜索端的实际引用作为 GEO 结果。爬虫 User-Agent 测试返回 200，只说明该请求能读取页面。ChatGPT 搜索抓取使用 `OAI-SearchBot`，Google AI 搜索沿用正常的索引和摘要资格，`llms.txt` 可给支持它的工具作导航。 [OpenAI 爬虫说明](https://developers.openai.com/api/docs/bots) · [Google AI 搜索指南](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- 下一项可独立接手的工作是核对 Bing Webmaster Tools 是否已经有本站。完成验证后提交现有 sitemap，用 AI Performance 观察引用页和引用次数。提交、收录、引用分别记状态。涉及连接新的账号或授权关联账号时，交给站长核对。 [Bing 站点验证](https://www2.bing.com/webmasters/help/add-and-verify-site-12184f8b) · [Bing AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/)

## 内容怎么继续做

**当前策略以仓库根目录的 [AGENTS.md](../AGENTS.md) 为准（2026-12-21）。** 每日任务只收录案例，并同步更新申诉等待明细；使用小技巧不再每天新增。

- 纪念墙先查 X，再查 Reddit、GitHub Issues 和开发者论坛。优先查近 48 小时的第一人称停用经历，再扩至一周，最远查近一个月。核对公开日期、作者后续和申诉状态，按规范化原帖地址去重。社区摘要用中英文第三人称转述，以“原帖作者说，”开头并注明出处，账号标识、工单号和私人信息留在原处。 [案例清单](research/community-cases.json) · [收录约定](research/README.md) · [生产导入说明](../DEPLOY-SERVER.md#社区资料导入)
- **2026-12-21 起，新增的小技巧默认不参与收录**（noindex，不进站点地图，不推送）。不要为了收录再追加小技巧。确实有搜索展示、点击或访问的，把 slug 和依据加进 [收录名单](../src/shared/indexing.ts)。新案例里作者写清楚了等待时间的，加进 [申诉等待明细](../src/shared/appeal-times.ts)，并更新 `APPEAL_DATA_DATE`。
- 使用小技巧选近 30 天的中文 X 原生长文。保留原标题、作者、原始发布时间和 `x.com/i/article/` 长文链接，按原生文章 ID 去重。从原帖核对作者的实操，用官方说明复核入口和步骤。目录一篇一行，详情保留原文出处。入口为 [技巧数据](../content/tips.json)。
- 账户停用经历适合记录时间、通知、已经尝试的操作和已知结果。恢复结果按原帖可见进度转述。新的申诉与账单指南优先覆盖本人通过正规渠道能完成的问题。

可以对照同一个案例从不同入口呈现的方式。纪念墙讲当事人的经过，指南讲核对 Google Play 订单和联系支持的步骤。 [Claude 停用及恢复的记录 #0031](https://haomeile.rip/t/RY2SSJDOPW) · [Max 仍显示 Free 的排查指南](https://haomeile.rip/tips/claude-max-google-play-recovery)

## 统计和 AdSense 的使用边界

GA4 适合看活跃用户、浏览与流量来源。Cloudflare 的 Visits 是访问口径，和 Page views 的浏览次数不同。SEO 成效看 Search Console 的自然搜索数据，AI 引用与来自 AI 页面的一次访问也分别记录。GA4 当前发送的页面地址只含站点和路径，referrer 只保留来源站点。测试事件、短时实时数字和成熟的日常流量应按各自口径记录。

GA4 和 Cloudflare 注入由 [服务端](../src/worker/render.ts)控制，覆盖线上公开阅读页，立碑、制卡、管理、后台、API 和错误页面不加载统计。现有统计按 [数据说明](https://haomeile.rip/privacy)披露。复核统计使用正常浏览事件和 GA4 实时报告。

站长已明确要求**等网站审核通过后再加广告**。复查以 [AdSense「网站」列表](https://adsense.google.com/) 中 `haomeile.rip` 的审批状态为准，看到「准备就绪」再设计广告位置、隐私和同意设置、上线与复核。提交审核时已用 `ads.txt` 验证，线上页面当前不加载广告脚本。截图里的广告预览和自动广告开关属于设置页面。 [AdSense 审批状态说明](https://support.google.com/adsense/answer/12170222?hl=zh-Hans)

## 多个 AI 怎么分工与验收

| 可以独立接手的任务 | 交付标准                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| 搜索数据与抓取     | 给出 URL、索引结果、查询和日期范围，确认一个可复现的问题或整理一组值得更新的页面。                |
| 内容与 AI 引用     | 围绕一个用户问题完善已存在的页面，给出原文和官方来源，核对结果、时点以及中英文页面。              |
| 广告准备           | 核实 AdSense 审核结果和缺的事项。审核通过后按站长要求实现广告，核对实际上线的页面范围和后台状态。 |

工作从 `tangka/haomeile` 的最新 `origin/main` 开始。各自在工作分支或工作树上修改，测试后合入并推送 `main`，生产部署机从已推送的 `main` 构建。对外发帖、改账号授权、启用广告和生产发布按站长当前授权执行。登录、付款、密钥和私有配置留在现有受限环境。

### 常用核对命令

```sh
git status --short --branch
pnpm check
pnpm lint
pnpm test
pnpm test:e2e tests/e2e/release-copy.spec.ts tests/e2e/responsive.spec.ts
curl -fsS https://haomeile.rip/api/health
curl -fsS https://haomeile.rip/sitemap.xml
curl -fsS https://haomeile.rip/ads.txt | cmp - public/ads.txt
```

修改社区数据时运行 `pnpm exec bun test tests/server/community.test.ts`，导入后用公开 API 和详情核对原帖及编号。修改页面时在中英文线上地址核对标题、摘要、canonical、hreflang、实际正文、内链和抓取权限。日常应用发布用 [现有新加坡部署脚本](../DEPLOY-SERVER.md)，打包前提交待构建版本，本地保留一版发布包（`d7b92fc`）。每次交接写出提交号、测试结果、已上线地址和后台待处理状态。

最近一次 SEO/GEO 发布（`901c790` + `f591079`，线上版本 `20261123074147-f591079`）通过类型检查、Lint、214 项 Worker 测试、48 项 Bun 服务端测试和 53 项端到端测试（`release-copy`、`responsive`、`i18n`）。线上 16 项回读检查及顶栏语言切换均已复核。下一步待处理：1）站长在 GSC 手动过一次 reCAPTCHA 为 `/appeal`、`/v/claude`、`/v/codex`、`/v/antigravity`、`/tips` 请求重抓；2）登录 Bing Webmaster Tools 验证并提交 `/sitemap.xml`（Cloudflare 已观测到 `cn.bing.com` 来访）；3）核对 AdSense「网站」列表状态与次日 GA4 `11-23` 标准报表；4）补齐 Codex 近期案例（当前仅 6 条，远低于 Claude/Antigravity 各 13 条）。

## 第二轮记录（2026-11-24，Claude）

分工：`main` 是唯一主线。开工前先取 `origin/main`，各自在自己的分支改，测完合回 `main`，部署只用 `main`。`claude/seo-geo-2` 由 Claude 使用；其他 AI 不要再从 `codex/implement-haomeile` 部署，否则会覆盖这一轮内容。

| 项 | 状态 | 提交 |
| --- | --- | --- |
| S1 | 16 篇技巧已改成本站转述，有出处行、`isBasedOn` 和测试。43 条社区案例改成第三人称，`/t/*` 加出处行、`isBasedOn`，新增 `update-community` | `117e652`，案例见后续 `S1` 提交 |
| S2 | 页脚、关于页、`llms.txt` 的独立声明；隐私页写明广告 Cookie | `32a31b3` |
| S3 | `/v/antigravity`、`/v/claude` 首屏答案和 Starter Quota 页。`/v/codex` 没做。常见通知只写核对过的官方页面和原帖，没有统计“通知原文” | `60adc09` |
| S4 | `/t/*` 有处理办法、同类记录和全部记录；没有同类记录的过薄社区整理为 `noindex` 并移出 sitemap | 见后续 `S4` 提交 |
| S7 | 已上线 `/report/:yyyy-mm` 与 `/en/report/:yyyy-mm`（按北京时间 UTC+8 归档，区分用户投稿与社区整理，含事件分布、申诉提及、常见提示词与口径局限，不写封号率与排名），`Article` + `BreadcrumbList` 引用 `#org`，已接入 sitemap、Atom 订阅源、`llms.txt`、`llms-full.txt`、首页与三个厂商页链接及自动搜索推送 | 本轮 `S7:` 提交 |
| S5 | 首页 `Organization`（`#org`）、关于页三节与联系邮箱均已上线；`/t/*` 与 `/report/*` 的 `publisher` / 社区 `author` 已关联 `#org` | `73d9a77`、本轮提交 |
| S6 | 雷达公开说明直出，标明非官方、只算额外重置、没有命中率数据 | `71b3c1d`、`93c32f3` |
| S8 | 没有新增 FAQ / HowTo 标记 | |
| S9 | 已补齐 2026-11-26 实查数据快照、Bing AI Performance 基线、GA4「AI 助手」自定义渠道组规则与月度 10 题 AI 引用追踪表 | 本轮提交 |
| 测试 | 导入测试原来会用正式网址通知 IndexNow 和 WebSub，已改 | `f5ad51d` |
| 发布 | `scripts/auto-release.mjs` 与 `deploy-haomeile` skill；打包不再夹带 macOS `._` 文件 | `19b95f3`、`4cabdbf`、`8e66887` |

- 没有新的数据库迁移。
- 合并 `codex/implement-haomeile` 后 e2e 75 项通过；第二批技巧后再次 75 项通过。之后只改了发布脚本和文档。
- 待站长：Search Console 给改过的页面请求重抓，并确认网站纳入生成式 AI 功能；GA4 渠道组和时区；关于页的处理时限、复查周期、最近一次更正日期；是否不显示三篇技巧的原标题。
- GA4 的浏览次数曾重复计数：Google 代码启动时自己发一条 page_view，`ga4.js` 又手动发了一条；写在 `config` 里的去参数地址也不生效。11 月 25 日改为在 `js` 之前 `set`，不再手动发。此前的 GA4 浏览量仍偏高，浏览量先看 Cloudflare。

## 2026-12-03 ~ 2026-12-07 核查与 AdSense 初审拒审判断（Antigravity）

### 1. GSC 索引验证结果与 S13 瘦身核对（12-03 / 12-06）

- **12-03 实查**：`11-29` 启动的「已抓取 - 尚未编入索引」验证在 **`2026-12-01` 判为验证失败**；受影响页面从 11-23 的 `54` 页升至 11-30 的 `155` 页（`146` 待定、`9` 失败），失败页不仅包含 6 个 `/t/*`（5 个 `/en/t/*`），还波及 `/tips/antigravity-paid-plan-starter-quota`、`/tips/google-ai-pro-switch-to-annual` 与 `/en/v/claude`。当时线上 Sitemap 已膨胀至 `410` 个 URL，其中 `/t/*` + `/en/t/*` 占 `320` 个（`78%`）。
- **12-06 核对**：`6abbdc0`（S13）上线后，社区整理单页已移出索引，线上 `/sitemap.xml` 已从 `410` 个 URL 瘦身至 **`96` 个**（`/tips/*` 35 + `/en/tips/*` 35 + 核心页 24 + 原创投稿 2）。后续观察 GSC 索引报告刷新消化情况。

### 2. Google AdSense 初审拒审实查（`pub-4201426094059275`，12-06 ~ 12-07）

- **后台状态**：访问 `adsense.google.com` 的 `/sites/list`、`/policycenter` 等路由均自动重定向到 `/onboarding`，显示账号级拒审 **「您的账号未获批准 — 您需要先纠正一些问题，然后才能使用 AdSense（符合 AdSense 计划政策）」**；左侧隐藏「网站」「政策中心」。邮件内「您的专属 AdSense 帮助页面」（跳往通用帮助 `answer/10568458`）与「查看您的申请」（回到 `/onboarding`）均未给出额外单站细分明细。**当前未点击「重新提交」，线上保持零广告脚本。**
- **拒审邮件定性**：邮件未提及「重复账号」或「违规封禁」，并在底部明确提示 **「专业提示：想要申请获批？内容才是关键。内容不足或质量欠佳之类的问题很常见，而且不难解决。」**——可确认属于新站常见的 **低价值内容 / 内容不足或质量欠佳（Low value content）** 拒审。

### 3. 原因判断

1. **审核窗口早于 S13 瘦身生效**：本次初审跨越 `11-23 ~ 12-05`，大概率评估的是 `12-04` S13 上线前（Sitemap 410 URL、78% 为第三方短摘录 `/t/*`）的旧状态。
2. **当前整站观感仍偏「二次整理站」**：即使 S13 瘦身后，96 个可索引页中仍有 70 个是 `/tips/*` + `/en/tips/*`，且每篇顶部均显眼标注「根据他人原文整理，非原文作者撰写」；首页 `/` 打开后视觉主体仍是「原帖作者说……」的第三方转述卡片流；叠加域名上线刚满两周（11-22 上线），极易触发 AdSense 自动化初审对「聚合/转述站」的低价值拦截。

### 4. 下次「重新提交」前的整改建议（暂不急于重提）

1. **新增 4–6 篇 100% 本站一手原创深度文章**（不挂「根据他人原文整理」，每篇 1,200–2,000 字，带对照表与实操清单）：
   - 《Antigravity / Claude / Codex 常见报错代码速查与处理对照表》（401 / 403 / 429 / Org Disabled / Starter Quota / 地区限制）
   - 《AI 付费订阅渠道与退款规则对比：网页直充 vs Apple App Store vs Google Play》
   - 《账号停用后的资料抢救与止损清单：聊天导出、取消续费、账单取证》
   - 扩充 `/report/2026-11`（及后续 `2026-12`）为带深度文字复盘的月度研究报告
2. **调整首页 `/` 视觉重心**：让审核员进入首页第一眼看到本站原创的「问题排查指南 / 错误码速查 / 月度数据报告」核心入口，弱化首屏第三方转述墙占比。
3. **补齐 `/terms`（使用条款与免责声明）并挂到页脚**：补齐 `关于 / 联系我们 / 数据与隐私 / 使用条款` 四件套。
4. **把控重提时机**：完成上述改造并上线后，待 GSC 索引报告刷新消化掉 S13 瘦身（未索引页明显回落）且站点上线满 **3–4 周**（约 12 月中下旬），再在 AdSense 后台点击「重新提交」。

## 2026-11-29 实查数据快照（较 11-26 全面起量）

- **Google Analytics 4**（`a417189443p565392568`，近 7/28 天截至 `2026-11-28`）：**314 活跃用户**（310 新用户）、**443 会话**（322 互动会话，72.69% 互动率，人均互动 36 秒）。搜索引擎合计 **60 次会话（占比 13.5%，较 11-26 翻 3 倍）**：`cn.bing.com / referral` 22 + `bing / organic` 15（**Bing 合计 37**）、**`google / organic` 21**、**`baidu / organic` 2（百度破零）**；另含 Direct 351、微信 21。自定义渠道组 **`含 AI 助手`** 已创建生效，当前直接引流会话为 **0**。
- **Bing Webmaster Tools**（`https://haomeile.rip/`）：
  - **Search Performance**（`11-24 ~ 11-27`）：**26 次点击 / 192 次展示 / 13.54% 平均 CTR**。核心词排名极佳：`antigravity申诉后多久`（排名 **1.0**，50% CTR）、`antigravity由于违反服务条款，此账户已禁用该服务。请提交申诉以继续使用本产品。`（排名 **1.0**，50% CTR）、`google colab怎么看额度`（排名 4.33，66.7% CTR）、`antigravity starter quota`（30 展示 / 排名 5.23）。Top 3 页面：`/v/antigravity`（64 展示 / 9 点击）、`/tips/google-ai-colab-check-units-stop-session`（55 / 10）、`/tips/antigravity-paid-plan-starter-quota`（38 / 6）。
  - **AI Performance（Microsoft Copilots & Partners，`11-24 ~ 11-27`）**：**总引用数从 0 暴涨至 `88 次`**（Avg. Cited Pages `1`）：`/v/antigravity` **62 次**、`/tips/google-ai-colab-check-units-stop-session` **25 次**、`/` **1 次**。
- **Google Search Console**（`https://haomeile.rip/`，`11-22 ~ 11-27`）：**10 次点击 / 159 次展示 / 6.3% CTR / 平均排名 9.2**（较 11-26 翻 3 倍+）。索引报告首次出数：**已编入索引 80 页 / 未编入索引 65 页**（54 页「已抓取 - 尚未编入索引」：32 个 `/en/*` + 22 个中文，主要为 `/t/*` 32 页、`/tips*` 18 页、`/en/v/antigravity` 1 页、`/en/about` 1 页、`/feed.xml` & `/en/feed.xml` 2 页；6 页主动 `noindex`；5 页 `/?cursor=` 正常规范备用页）。核心词 `antigravity 403 申诉` 排第 **4.5 名（50% CTR）**，`/v/antigravity` 拿到 3 点击 / 25% CTR；高展示 0 点击机会：`/en/tips/google-ai-pro-switch-to-annual`（28 展示、排名 7.9）、`/en/appeal`（22 展示、排名 7.2）、`/appeal`（17 展示、排名 13.2），以及英文精确报错词 `"this service has been disabled in this account for violation of terms of service"`（排名 10.0–13.0）。本轮已针对上述页面优化标题/描述与精确报错措辞，并为 Atom Feed 添加 `X-Robots-Tag: noindex, follow`。
- **Google AdSense**（`pub-4201426094059275`）：仍为 **`正在准备`**，`Ads.txt` **`已授权`**（最近更新 `2026-11-23 14:09 CST`），线上继续零广告脚本。

## 2026-11-26 实查数据快照

- **Google Analytics 4**（`a417189443p565392568`，近 7 天截至 `2026-11-25`）：**245 活跃用户**（242 新用户、46 回访）、**343 会话**、**83.67% 互动率**（注：11 月 25 日修复重复 `page_view` 前的 1,270 浏览量偏高，后续以修复后日数据为准）。会话来源：Direct 296（86.3%）、微信 `weixin110.qq.com` 19（5.54%）、**`google / organic` 17（4.96%）**、`(not set)` 10、**`cn.bing.com` 2**、`aimanhunt.online` 1、**`bing / organic` 1**（搜索引擎合计 **20 次会话**，较 11-23 的 3 次明显上升）。热门访问页：`/`、`/radar`、`/tips/antigravity-first-install-google-ai-pro`、`/tips`、`/tips/claude-max-google-play-recovery`、`/tips/google-ai-pro-change-credit-billing-account`、`/tips/google-ai-pro-switch-to-annual`、`/en/`、`/v/antigravity`。
- **Google Search Console**（`https://haomeile.rip/`，效果数据 `2026-11-22 ~ 11-23`）：**3 次点击 / 49 次展示 / 6.1% CTR / 平均排名 9.4**（`11-23` 单日 40 展示、排名 8.4）。Sitemap 状态 **`成功`**（上次读取 `2026-11-25`，已发现 **170 个网址**）。增强功能全部有效：**HTTPS 91 有效 / 0 无效**、**面包屑导航 68 有效**、**数据集 2 有效**、**讨论论坛 1 有效**。核心展示页：`/en/appeal`（14 展示、排名 6.9、0 点击）、`/appeal`（11 展示、排名 7.9、0 点击）、`/en/tips/google-ai-pro-switch-to-annual`（5 展示、排名 7.8）、`/tips/google-ai-ultra-plan-evaluation`（1 点击、4 展示）；核心查询：`antigravity appeal`（排名 7.0，4 展示）、`submit appeal antigravity`（排名 8.0）、`antigravity apeal`（排名 9.0）、`google play claude 退款`（排名 22.0）。
- **Bing Webmaster Tools**（`https://haomeile.rip/`）：`/sitemap.xml` 状态 **`Success`**（抓取 `2026-11-23`，110 URLs，0 错误）。Search Performance 仍提示等待 48 小时；**AI Performance**（`2026-08-26 ~ 11-25`）当前为 **`Total Citations: 0`**、**`Avg. Cited Pages: 0`**。
- **Google AdSense**（`pub-4201426094059275`）：`haomeile.rip` 审批状态仍为 **`正在准备`（Getting ready）**，`Ads.txt` 为 **`已授权`（Authorized）**，最近更新 `2026-11-23 14:09 CST`。线上继续不加载任何广告脚本。
- **Cloudflare Web Analytics**：本轮 Cloudflare MCP refresh token 已过期（`invalid_grant`），需在 Plugins Manager 重新授权后再拉取最新 RUM。

## S9 · AI 访问与引用月度追踪

### GA4「AI 助手」自定义渠道组配置（已于 2026-11-26 在 GA4 后台创建生效）

已在 GA4 管理 → 数据显示 → 渠道组创建 **`含 AI 助手`**（排在 `15 AI 助手`，位于 `Referral` 与内置 `AI Assistant` 之上；主渠道组保持 `默认渠道组`），匹配规则为 **来源部分匹配正则**：

```text
chatgpt\.com|perplexity\.ai|copilot\.microsoft\.com|gemini\.google\.com|claude\.ai|kimi\.moonshot\.cn|kimi\.com|doubao\.com|deepseek\.com|yuanbao\.tencent\.com
```

### Bing Webmaster Tools AI Performance 月度记录

| 月份 | Total Citations | Avg. Cited Pages | 主要 Grounding Queries / 引用页 | 备注 |
| --- | ---: | ---: | --- | --- |
| 2026-11（11-26 核对） | 0 | 0 | 无数据 | 11-23 刚验证并提交 sitemap（110 URLs） |
| 2026-11（11-29 核对） | **88** | 1 | `/v/antigravity`（62）、`/tips/google-ai-colab-check-units-stop-session`（25）、`/`（1） | GEO 正式破零起量；Microsoft Copilots & Partners 来源 |

### 固定 10 题 AI 引用月度核对表

每月在 ChatGPT、Perplexity、Gemini、Copilot、Kimi、DeepSeek 各测一次，填写 `是（/路径）` 或 `否`：

| # | 固定问题 | 2026-11 | 2026-12 |
| --- | --- | --- | --- |
| 1 | Claude 账号被封或组织停用怎么申诉？ | 待首轮人工/无登录复测 | |
| 2 | Claude 解封后 Max 订阅仍显示 Free 怎么办？ | 待首轮复测 | |
| 3 | Claude 网页或 Apple 扣费后怎么申请退款？ | 待首轮复测 | |
| 4 | Antigravity 出现 403 或服务停用怎么申诉，一般等多久？ | 待首轮复测 | |
| 5 | Antigravity 开通 Google AI Pro / Ultra 后仍显示 Starter Quota 怎么办？ | 待首轮复测 | |
| 6 | Codex 或 ChatGPT 账号停用怎么申诉，401 报错一定是封号吗？ | 待首轮复测 | |
| 7 | How to submit an Antigravity appeal and how long does it take? | 待首轮复测 | |
| 8 | Claude organization disabled after identity verification — how to request a review? | 待首轮复测 | |
| 9 | Google AI Pro 每月 $10 Cloud 赠金换结算账号怎么领？ | 待首轮复测 | |
| 10 | Claude、Codex、Antigravity 2026 年 11 月封号与申诉公开记录汇总 | 待首轮复测 | |
