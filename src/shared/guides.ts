/**
 * Original guides written by this site. Every statement comes from an official
 * help page listed in `sources`, or from counts over the community records in
 * docs/research/community-cases.json on the date given. Topic counts match the
 * Chinese story: 第三方|网关|代理 (not 子代理), 身份|证件, 退款.
 */
export interface Bi {
  zh: string;
  en: string;
}
export interface GuideLink {
  href: string;
  label: Bi;
}
export type GuideCell = Bi | GuideLink;
export type GuideBlock =
  | { kind: 'p'; text: Bi }
  | { kind: 'list'; items: Bi[] }
  | { kind: 'steps'; items: Bi[] }
  | { kind: 'table'; head: Bi[]; rows: GuideCell[][] }
  | { kind: 'links'; items: GuideLink[] };
export interface GuideSection {
  id: string;
  heading: Bi;
  blocks: GuideBlock[];
}
export interface Guide {
  slug: string;
  title: Bi;
  heading: Bi;
  description: Bi;
  lead: Bi;
  publishedAt: string;
  modifiedAt: string;
  sections: GuideSection[];
  sources: GuideLink[];
}

const b = (zh: string, en: string): Bi => ({ zh, en });
const link = (href: string, zh: string, en: string): GuideLink => ({
  href,
  label: b(zh, en),
});

const SRC = {
  claudeAppeal: link(
    'https://support.claude.com/en/articles/8241253-safeguards-warnings-and-appeals',
    'Claude：警告、停用与申诉',
    'Claude: safeguards warnings and appeals',
  ),
  claudeErrors: link(
    'https://platform.claude.com/docs/en/api/errors',
    'Claude API：错误代码',
    'Claude API: errors',
  ),
  claudeKey: link(
    'https://support.claude.com/en/articles/12304248-manage-api-key-environment-variables-in-claude-code',
    'Claude Code：API Key 环境变量',
    'Claude Code: API key environment variables',
  ),
  claudeExport: link(
    'https://support.claude.com/en/articles/9450526',
    'Claude：导出数据',
    'Claude: export your data',
  ),
  claudeRefund: link(
    'https://support.claude.com/en/articles/12386328-request-a-refund-for-a-paid-claude-plan',
    'Claude：付费套餐退款',
    'Claude: request a refund for a paid plan',
  ),
  claudeCancel: link(
    'https://support.claude.com/en/articles/8325617-cancel-your-pro-max-or-ultra-subscription',
    'Claude：取消 Pro、Max 或 Ultra',
    'Claude: cancel Pro, Max or Ultra',
  ),
  openaiAppeal: link(
    'https://help.openai.com/articles/10562188',
    'OpenAI：账号警告、停用与关闭',
    'OpenAI: account warnings, suspensions and closures',
  ),
  openaiErrors: link(
    'https://developers.openai.com/api/docs/guides/error-codes',
    'OpenAI API：错误代码',
    'OpenAI API: error codes',
  ),
  openaiExport: link(
    'https://help.openai.com/en/articles/7260999-how-do-i-export-my-chatgpt-history-and-data',
    'ChatGPT：导出聊天记录和数据',
    'ChatGPT: export your history and data',
  ),
  openaiCancel: link(
    'https://help.openai.com/articles/7232927',
    'ChatGPT：取消订阅',
    'ChatGPT: cancel your subscription',
  ),
  openaiRefund: link(
    'https://help.openai.com/articles/7232895',
    'ChatGPT：订阅退款',
    'ChatGPT: subscription refunds',
  ),
  agFaq: link(
    'https://antigravity.google/docs/faq',
    'Antigravity：常见问题',
    'Antigravity: FAQ',
  ),
  agPlans: link(
    'https://antigravity.google/docs/plans',
    'Antigravity：套餐与额度',
    'Antigravity: plans and quotas',
  ),
  agAppeal: link(
    'https://antigravity.google.com/appeal',
    'Antigravity：官方申诉页（需登录）',
    'Antigravity: official appeal page (sign-in required)',
  ),
  agForm: link(
    'https://forms.gle/hGzM9MEUv2azZsrb9',
    'Antigravity：旧申诉表单',
    'Antigravity: older appeal form',
  ),
  googleOneCancel: link(
    'https://support.google.com/googleone/answer/9056360',
    'Google One：取消会员',
    'Google One: cancel your membership',
  ),
  googleOneRefund: link(
    'https://support.google.com/googleone/answer/2736362',
    'Google One：退款政策',
    'Google One: refund policy',
  ),
  playCancel: link(
    'https://support.google.com/googleplay/answer/7018481',
    'Google Play：取消订阅',
    'Google Play: cancel a subscription',
  ),
  playRefund: link(
    'https://support.google.com/googleplay/answer/15574897',
    'Google Play：联系开发者或申请退款',
    'Google Play: contact the developer or request a refund',
  ),
  takeout: link(
    'https://support.google.com/accounts/answer/3024190',
    'Google Takeout：下载你的数据',
    'Google Takeout: download your data',
  ),
  appleCancel: link(
    'https://support.apple.com/en-us/118428',
    'Apple：取消订阅',
    'Apple: cancel a subscription',
  ),
  appleRefund: link(
    'https://support.apple.com/en-us/118223',
    'Apple：申请退款',
    'Apple: request a refund',
  ),
};

const STATS_DATE = '2026-12-23';

export const GUIDES: Guide[] = [
  {
    slug: 'error-messages',
    title: b(
      'Claude、Codex、Antigravity 报错速查：是封号、限额还是设置问题 · 号没了',
      'Claude, Codex and Antigravity error messages: ban, limit or setup? · Haomeile',
    ),
    heading: b(
      'Claude、Codex、Antigravity 报错速查',
      'Claude, Codex and Antigravity error messages explained',
    ),
    description: b(
      '把 403 服务停用、组织停用、账号停用、401、429、地区不可用等提示分成四类，对照官方说明写清楚：是不是封号、先做什么、去哪里申诉。',
      'Sorts 403 service disabled, organization disabled, account deactivated, 401, 429 and region errors into four groups, with what each means and what to do first, based on official help pages.',
    ),
    lead: b(
      '看到报错先别急着申诉。很多提示只是额度用完、登录凭据过期或者地区不支持，等一等或改个设置就好；只有真正的停用才需要走官方申诉。下面按官方说明把常见提示分成四类。',
      'Do not file an appeal the moment you see an error. Many messages only mean a limit was reached, a credential expired or a region is not supported, and waiting or changing a setting fixes them. Only a real suspension needs the official appeal. Below, common messages are sorted into four groups based on official help pages.',
    ),
    publishedAt: '2026-12-09',
    modifiedAt: '2026-12-23',
    sections: [
      {
        id: 'groups',
        heading: b('先分清是哪一类', 'First, find the group'),
        blocks: [
          {
            kind: 'table',
            head: [
              b('类别', 'Group'),
              b('常见提示', 'Typical message'),
              b('是不是封号', 'Is it a ban?'),
              b('先做什么', 'First step'),
            ],
            rows: [
              [
                b('额度或限速', 'Limit or rate limit'),
                b('429、rate limit、额度用完', '429, rate limit, quota used up'),
                b('不是', 'No'),
                b('等额度恢复，或减少并发请求', 'Wait for the quota to return, or send fewer requests at once'),
              ],
              [
                b('登录凭据', 'Credentials'),
                b('401、API Key 无效或已撤销', '401, API key invalid or revoked'),
                b('通常不是', 'Usually not'),
                b('重新登录，或换一个新的 API Key', 'Sign in again, or create a new API key'),
              ],
              [
                b('地区或资格', 'Region or eligibility'),
                b('当前地区不可用、账号不符合条件', 'Not available in your location, account not eligible'),
                b('不是', 'No'),
                b('核对所在地区、账号地区和年龄验证', 'Check where you are, your account country and age verification'),
              ],
              [
                b('停用', 'Suspension'),
                b('服务已停用、组织已停用、账号已停用', 'Service, organization or account disabled'),
                b('是', 'Yes'),
                b('用受影响的账号走官方申诉，只提交一次', 'Appeal once, officially, from the affected account'),
              ],
            ],
          },
        ],
      },
      {
        id: 'antigravity',
        heading: b('Antigravity', 'Antigravity'),
        blocks: [
          {
            kind: 'table',
            head: [
              b('提示', 'Message'),
              b('意思', 'Meaning'),
              b('先做什么', 'First step'),
            ],
            rows: [
              [
                b(
                  'This service has been disabled in this account for violation of Terms of Service（403）',
                  'This service has been disabled in this account for violation of Terms of Service (403)',
                ),
                b(
                  '这个账号的 Antigravity 被停用。官方常见问题说，这类停用只影响 Antigravity，不影响整个 Google 账号。',
                  'Antigravity is suspended for this account. The official FAQ says such a suspension does not affect the wider Google Account.',
                ),
                b(
                  '用受影响的账号打开官方申诉页 antigravity.google.com/appeal，显示停用就按提示提交一次。旧申诉表写明，恢复后再次违规会永久停用。',
                  'Open the official appeal page, antigravity.google.com/appeal, with the affected account and submit once if it shows a suspension. The older form states that repeat violations after reinstatement lead to a permanent suspension.',
                ),
              ],
              [
                b(
                  'not eligible / not currently available in your location',
                  'not eligible / not currently available in your location',
                ),
                b(
                  '地区或资格不符合。官方常见问题列出了支持的国家和地区，并说明未满 18 岁不能使用。',
                  'Region or eligibility. The official FAQ lists supported countries and says Antigravity is unavailable to users under 18.',
                ),
                b(
                  '核对自己所在地区是否在列表里，在 Google 账号里完成年龄验证。这不需要申诉。',
                  'Check that your location is on the list and complete age verification in your Google Account. No appeal is needed.',
                ),
              ],
              [
                b('付费后仍显示 Starter Quota', 'Paid plan still shows Starter Quota'),
                b('套餐权益没有同步到客户端，不是停用。', 'The plan has not reached the client yet. It is not a suspension.'),
                link(
                  '/tips/antigravity-paid-plan-starter-quota',
                  '按这篇的步骤核对',
                  'Follow the steps in this guide',
                ),
              ],
              [
                b('额度用完、429', 'Quota used up, 429'),
                b(
                  '官方套餐页说，免费版和 AI Plus 的额度每周刷新，AI Pro 和 Ultra 每五小时刷新，另有每周上限。',
                  'The official plans page says Free and AI Plus quotas refresh weekly, AI Pro and Ultra every five hours, with weekly caps on top.',
                ),
                b('等刷新，或在设置里决定是否用 AI Credits 超额。', 'Wait for the refresh, or decide in settings whether to use AI credits for overages.'),
              ],
            ],
          },
          {
            kind: 'p',
            text: b(
              '官方常见问题写明：不能把 Antigravity 的登录凭据（比如 OAuth 令牌）直接放进第三方软件里用。想在第三方工具里调用 Gemini，可以用 Google AI Studio 的 API Key；Google AI Ultra 会员也可以在官方列出的参与应用里用 Google 登录。原样运行官方程序是允许的，包括套第三方界面（比如通过 ACP）和命令行的无界面模式（agy -p）；不允许把它当成模型代理，或者多人共用一份权益。',
              'The official FAQ states that Antigravity entitlements or credentials, such as OAuth tokens, may not be used directly inside third-party software. To use Gemini from third-party tools, use a Google AI Studio API key; Google AI Ultra members can also sign in with Google in participating apps. Running the unmodified official program is permitted, including behind a third-party UI (for example over ACP) or in headless mode (agy -p). Using it as a raw model proxy, or sharing one entitlement among several people, is not.',
            ),
          },
        ],
      },
      {
        id: 'claude',
        heading: b('Claude 和 Claude Code', 'Claude and Claude Code'),
        blocks: [
          {
            kind: 'table',
            head: [
              b('提示', 'Message'),
              b('意思', 'Meaning'),
              b('先做什么', 'First step'),
            ],
            rows: [
              [
                b('账号被停用', 'Account banned'),
                b(
                  '官方说明列出的原因包括：多次违反使用政策、在不支持的地区创建账号、违反服务条款。',
                  'Reasons listed officially include repeated Usage Policy violations, creating the account from an unsupported location, and Terms of Service violations.',
                ),
                b(
                  '登录被停用的账号，打开 claude.ai/restricted 填申诉表。必须登录才能看到表单。',
                  'Sign in to the banned account and fill out the form at claude.ai/restricted. You must be signed in to see it.',
                ),
              ],
              [
                b('组织被暂停（on hold）', 'Organization on hold'),
                b('组织层面的限制。', 'A restriction on the organization.'),
                b('在受限页面里，点受影响组织旁边的 Request a review。', 'On the restricted screen, click Request a review next to the affected organization.'),
              ],
              [
                b('Claude Code 里登录状态不对', 'Claude Code uses the wrong login'),
                b(
                  '官方说明：Claude Code 会优先使用环境变量里的 API Key，而不是订阅登录。',
                  'Officially, Claude Code prefers an API key in an environment variable over a subscription login.',
                ),
                b(
                  '想用订阅额度，就不要设置 ANTHROPIC_API_KEY。先排除这一点，再判断是不是停用。',
                  'To use your subscription, leave ANTHROPIC_API_KEY unset. Rule this out before treating it as a suspension.',
                ),
              ],
              [
                b('API 401、403', 'API 401, 403'),
                b(
                  '401 是凭据有问题，比如 Key 写错、被撤销或过期；403 是这个 Key 没有权限用对应资源。',
                  '401 means a credential problem, such as a malformed, revoked or expired key. 403 means the key lacks permission for that resource.',
                ),
                b('检查或更换 API Key 和权限。', 'Check or replace the API key and its permissions.'),
              ],
              [
                b('API 429、529', 'API 429, 529'),
                b(
                  '429 是组织触发了速率限制，或到了当前等级的每月花费上限；529 是 API 暂时过载。',
                  '429 means the organization hit a rate limit or its usage tier’s monthly spend cap. 529 means the API is temporarily overloaded.',
                ),
                b(
                  '限速和过载稍后重试。花费上限触发的 429，官方说明在访问恢复前会一直失败，重试没用。',
                  'For rate limits and overload, retry later. A spend-cap 429 keeps failing until access resumes, so retrying does not help.',
                ),
              ],
            ],
          },
          {
            kind: 'p',
            text: b(
              '被停用的 Free、Pro、Max、Ultra 用户仍然可以登录导出或删除自己的数据，不用联系 Anthropic；能导出多少，可能因违规类型受限。官方页面也提醒，目前申诉回复比平时慢。',
              'Banned Free, Pro, Max and Ultra users can still sign in to export or delete their data without contacting Anthropic, though what can be exported may be restricted depending on the violation. The official page also notes that appeal responses are currently slower than normal.',
            ),
          },
        ],
      },
      {
        id: 'codex',
        heading: b('Codex 和 ChatGPT', 'Codex and ChatGPT'),
        blocks: [
          {
            kind: 'table',
            head: [
              b('提示', 'Message'),
              b('意思', 'Meaning'),
              b('先做什么', 'First step'),
            ],
            rows: [
              [
                b('账号已停用（deactivated）', 'Account deactivated'),
                b(
                  '可能是临时停用，也可能是永久关闭，以通知邮件为准。官方说明里，只有部分涉及暴力或儿童安全的停用写明是 24 或 48 小时。',
                  'It may be a temporary suspension or a permanent closure; the notice says which. Officially, only certain suspensions related to violence or child safety last 24 or 48 hours.',
                ),
                b(
                  '用停用通知邮件里的申诉链接；没有邮件时用官方申诉表；收不到任何通知就通过帮助中心联系支持。',
                  'Use the appeal link in the notice email. Without it, use the official appeal form. With no notice at all, contact support through the Help Center.',
                ),
              ],
              [
                b('API 401', 'API 401'),
                b('Key 无效、已撤销，或不属于当前组织和项目。', 'The key is invalid, revoked, or belongs to another organization or project.'),
                b('换一个新的 API Key。', 'Create a new API key.'),
              ],
              [
                b('API 429', 'API 429'),
                b(
                  '可能是请求太快，也可能是预付余额用完或达到组织用量上限。',
                  'Requests may be too fast, prepaid credits may be used up, or the organization may have reached its usage limit.',
                ),
                b(
                  '限速就按 Retry-After 等待；余额和上限类的 429，官方说明重试不会恢复，要处理账单。',
                  'For rate limits, wait as Retry-After says. For credit or limit errors, the docs say retrying will not restore access; fix billing instead.',
                ),
              ],
            ],
          },
          {
            kind: 'p',
            text: b(
              '申诉时，OpenAI 建议写上用户 ID 和组织 ID（如果有）、为什么认为是误判，以及为保护账号做过什么；不要写完整银行卡号和安全码。官方也说明，提交复核不保证恢复。',
              'When appealing, OpenAI suggests including your user ID and organization ID if available, why you believe it was a mistake, and what you did to secure the account. Do not include a full card number or security code. Requesting a review does not guarantee restoration.',
            ),
          },
        ],
      },
      {
        id: 'data',
        heading: b('本站记录里的情况', 'What our records show'),
        blocks: [
          {
            kind: 'p',
            text: b(
              `截至 ${STATS_DATE}，本站整理了 603 条公开的账号停用自述：Antigravity 384 条，Claude 201 条，Codex 18 条。绝大多数是停用，少数是身份验证、地区或扣费问题。`,
              `As of ${STATS_DATE}, this site has summarized 603 public first-person reports: 384 about Antigravity, 201 about Claude and 18 about Codex. Most describe suspensions; a few are about identity checks, regions or billing.`,
            ),
          },
          {
            kind: 'list',
            items: [
              b(
                'Antigravity 的 384 条里，有 131 条的摘要提到第三方工具、网关或代理，其中也包括作者说自己没用过的情况。',
                'Of the 384 Antigravity reports, 131 summaries mention third-party tools, gateways or proxies, including authors who say they never used one.',
              ),
              b(
                'Claude 的 201 条里，有 37 条提到身份验证或证件。',
                'Of the 201 Claude reports, 37 mention identity verification or documents.',
              ),
              b(
                '这些都是作者自述，不代表厂商认定的原因，也不能当成停用概率。',
                'These are the authors’ own accounts. They are not the vendors’ stated reasons and are not a probability of being suspended.',
              ),
            ],
          },
          {
            kind: 'links',
            items: [
              link('/v/antigravity', 'Antigravity 停用记录与处理步骤', 'Antigravity suspensions and what to do'),
              link('/v/claude', 'Claude 停用记录与处理步骤', 'Claude suspensions and what to do'),
              link('/v/codex', 'Codex 停用记录与处理步骤', 'Codex suspensions and what to do'),
              link('/appeal', '三家官方申诉入口', 'Official appeal forms for all three'),
            ],
          },
        ],
      },
    ],
    sources: [
      SRC.agFaq,
      SRC.agPlans,
      SRC.agAppeal,
      SRC.agForm,
      SRC.claudeAppeal,
      SRC.claudeKey,
      SRC.claudeErrors,
      SRC.openaiAppeal,
      SRC.openaiErrors,
    ],
  },
  {
    slug: 'cancel-and-refund',
    title: b(
      'Claude、ChatGPT、Google AI 会员怎么取消和退款：网页、苹果、Google Play 对照 · 号没了',
      'How to cancel and get refunds for Claude, ChatGPT and Google AI plans: web, Apple and Google Play · Haomeile',
    ),
    heading: b(
      'AI 会员取消与退款：三种付款渠道对照',
      'Cancelling and refunding AI plans by payment channel',
    ),
    description: b(
      '同一个 AI 会员，在网页、苹果 App Store、Google Play 付款，取消和退款的入口、规则都不一样。按官方说明整理成对照表，附退款要准备的东西。',
      'The same AI plan bought on the web, the Apple App Store or Google Play has different cancel paths and refund rules. A side-by-side table from official help pages, plus what to prepare.',
    ),
    lead: b(
      '最常见的误会有两个：以为删掉 App 就取消了，以为取消就会退款。其实取消只是停止下一次续费，退款要另外申请；而且钱在哪里付的，就要去哪里取消和退款。',
      'Two mistakes are common: thinking that deleting the app cancels the plan, and thinking that cancelling refunds it. Cancelling only stops the next renewal; a refund is a separate request. And you cancel and request refunds where you paid.',
    ),
    publishedAt: '2026-12-09',
    modifiedAt: '2026-12-23',
    sections: [
      {
        id: 'rules',
        heading: b('先记住三条', 'Three rules first'),
        blocks: [
          {
            kind: 'list',
            items: [
              b(
                '在哪里付的钱，就在哪里取消。卸载 App 不会取消订阅，ChatGPT 和 Google Play 的官方说明都写了这一点。',
                'Cancel where you paid. Uninstalling the app does not cancel the subscription; the ChatGPT and Google Play help pages both say so.',
              ),
              b(
                '取消只停止以后的续费，已付的钱不会自动退。取消后，已付费的时间一般还能继续用。',
                'Cancelling stops future renewals and does not refund past charges. You can usually keep using what you already paid for.',
              ),
              b(
                'Claude 和 ChatGPT 都建议在下一个扣费日前至少 24 小时取消。',
                'Claude and ChatGPT both recommend cancelling at least 24 hours before the next billing date.',
              ),
            ],
          },
        ],
      },
      {
        id: 'cancel',
        heading: b('去哪里取消', 'Where to cancel'),
        blocks: [
          {
            kind: 'table',
            head: [
              b('付款渠道', 'Paid through'),
              b('Claude', 'Claude'),
              b('ChatGPT', 'ChatGPT'),
              b('Google AI（Google One）', 'Google AI (Google One)'),
            ],
            rows: [
              [
                b('网页或官方 App', 'Web or official app'),
                b('设置 → Billing → Cancel', 'Settings → Billing → Cancel'),
                b('设置 → Billing → Cancel plan', 'Settings → Billing → Cancel plan'),
                b('Google One 应用：菜单 → 设置 → 取消会员', 'Google One app: Menu → Settings → Cancel membership'),
              ],
              [
                b('苹果 App Store', 'Apple App Store'),
                b(
                  'iPhone 设置 → 你的名字 → 订阅 → 选中订阅 → 取消订阅',
                  'iPhone Settings → your name → Subscriptions → the subscription → Cancel Subscription',
                ),
                b(
                  'iPhone 设置 → 你的名字 → 订阅 → 选中订阅 → 取消订阅',
                  'iPhone Settings → your name → Subscriptions → the subscription → Cancel Subscription',
                ),
                b(
                  '在 App Store 的订阅里取消，再到 Google 账号里删除这个方案',
                  'Cancel under App Store subscriptions, then remove the plan in your Google Account',
                ),
              ],
              [
                b('Google Play', 'Google Play'),
                b(
                  'Google Play 的订阅页 → 选中订阅 → 取消订阅',
                  'Google Play subscriptions page → the subscription → Cancel subscription',
                ),
                b(
                  'Google Play 的订阅页 → 选中订阅 → 取消订阅',
                  'Google Play subscriptions page → the subscription → Cancel subscription',
                ),
                b(
                  'Google Play 的订阅页 → 选中订阅 → 取消订阅',
                  'Google Play subscriptions page → the subscription → Cancel subscription',
                ),
              ],
            ],
          },
        ],
      },
      {
        id: 'refund',
        heading: b('能不能退款', 'Can you get a refund'),
        blocks: [
          {
            kind: 'table',
            head: [
              b('付款渠道', 'Paid through'),
              b('官方规则', 'Official rule'),
              b('怎么申请', 'How to ask'),
            ],
            rows: [
              [
                b('Claude 网页', 'Claude on the web'),
                b(
                  '原则上不退款，法律要求或欺诈除外；欧洲经济区和英国用户在购买后 14 天内可以按使用情况退款。',
                  'Payments are non-refundable except where law requires or in cases of fraud. Users in the EEA and UK may get a prorated refund within 14 days of purchase.',
                ),
                b('在 Claude 里的客服对话中发起退款申请。', 'Start a refund request in the in-app support messenger.'),
              ],
              [
                b('ChatGPT 网页', 'ChatGPT on the web'),
                b(
                  '一般不退款；个人订阅在扣费后 7 天内、且没用过时，可以酌情退款，超过 7 天不按比例退。欧盟、英国、土耳其 14 天内可按比例退；韩国 7 天内没用过可全额退，其他情况按剩余时间退；巴西另有规则，首次退款在扣费后 7 天内可全额退。',
                  'Generally non-refundable. An unused individual subscription may be refunded at OpenAI’s discretion within seven days of the charge, with no prorated refund after that. The EU, UK and Turkey allow prorated refunds within 14 days; Korea allows a full refund within 7 days if unused, otherwise a prorated one. Brazil has its own rules, with a full first refund within 7 days of the charge.',
                ),
                b(
                  '登录扣费的账号，在帮助中心对话里申请，一般 5 到 7 个工作日处理。',
                  'Signed in to the charged account, ask in the Help Center chat. Processing takes 5 to 7 business days.',
                ),
              ],
              [
                b('Google One / Google AI', 'Google One / Google AI'),
                b(
                  '大多数国家和地区不退款；欧洲经济区、英国和瑞士 14 天内可以撤回，韩国 7 天内没用过可以退，以色列可以申请按剩余天数退一部分。',
                  'Non-refundable in most countries. The EEA, UK and Switzerland allow withdrawal within 14 days; Korea within 7 days if unused. Israel may allow a partial refund for the days left.',
                ),
                b('按 Google One 退款政策页的入口申请。', 'Use the route on the Google One refund policy page.'),
              ],
              [
                b('苹果 App Store', 'Apple App Store'),
                b(
                  '由苹果决定，不是 AI 公司决定。申请退款不会自动取消订阅。',
                  'Apple decides, not the AI company. Requesting a refund does not cancel the subscription.',
                ),
                b(
                  '登录 reportaproblem.apple.com → 我想要 → 请求退款 → 选原因和订阅 → 提交。苹果说一般 24 到 48 小时内会有更新。',
                  'Sign in at reportaproblem.apple.com → I’d like to → Request a refund → choose a reason and the subscription → Submit. Apple says to expect an update in 24 to 48 hours.',
                ),
              ],
              [
                b('Google Play', 'Google Play'),
                b(
                  '购买超过 48 小时想退款，Google 建议先联系开发者；也可以在 Play 的订单记录里报告问题，一般一天内有结果，最长四天。',
                  'For a refund more than 48 hours after purchase, Google suggests contacting the developer first. You can also report a problem from your Play order history; a decision usually comes within a day and at most four.',
                ),
                b(
                  'Claude：带上 Google Play 账号邮箱或订单号联系 Claude 支持。ChatGPT：在帮助中心对话里申请，约 10 个工作日，符合条件的全额退。',
                  'Claude: contact Claude Support with your Google Play email or order number. ChatGPT: ask in the Help Center chat; about 10 business days, refunded in full when eligible.',
                ),
              ],
            ],
          },
        ],
      },
      {
        id: 'prepare',
        heading: b('申请退款前准备好这些', 'Have these ready before asking'),
        blocks: [
          {
            kind: 'steps',
            items: [
              b(
                '确认这笔钱是在哪个渠道付的：看银行或支付记录里的商户名，或者在苹果、Google Play 的订单记录里查。',
                'Confirm the channel: check the merchant name on your bank or payment record, or look in your Apple or Google Play order history.',
              ),
              b(
                '记下订单号、扣款日期和金额，截图收据。',
                'Note the order number, charge date and amount, and save the receipt.',
              ),
              b(
                '用付款的那个账号登录后再申请。ChatGPT 的退款要求登录被扣费的账号。',
                'Sign in to the account that paid before asking. ChatGPT requires the charged account.',
              ),
              b(
                '先取消续费，再申请退款。在苹果申请退款不会顺带取消订阅。',
                'Cancel the renewal first, then ask for a refund. An Apple refund request does not cancel the subscription.',
              ),
              b(
                '向银行提出扣款争议前想清楚。Claude 和 OpenAI 都写明，争议处理期间客服无法另外退款。',
                'Think before disputing the charge with your bank. Claude and OpenAI both say support cannot issue a refund while a dispute is open.',
              ),
            ],
          },
          {
            kind: 'p',
            text: b(
              `账号被停用后要退款的人不少：截至 ${STATS_DATE}，本站整理的 201 条 Claude 停用自述里，有 54 条提到退款，结果有批准也有被拒。具体看各渠道的规则和个案。`,
              `Many people ask for refunds after a suspension. As of ${STATS_DATE}, 54 of the 201 Claude reports on this site mention refunds, some approved and some refused. Outcomes depend on the channel’s rules and the case.`,
            ),
          },
          {
            kind: 'links',
            items: [
              link('/tips/claude-pro-apple-receipt-refund', 'Claude Pro 付款后仍是 Free：核对苹果收据和退款', 'Claude Pro still Free after paying: Apple receipt and refund'),
              link('/tips/apple-in-app-purchase-review', '苹果内购提示 Purchase Not Completed 怎么办', 'Apple says Purchase Not Completed'),
              link('/guides/before-and-after-suspension', '账号停用前后的止损清单', 'A checklist for before and after a suspension'),
            ],
          },
        ],
      },
    ],
    sources: [
      SRC.claudeCancel,
      SRC.claudeRefund,
      SRC.openaiCancel,
      SRC.openaiRefund,
      SRC.googleOneCancel,
      SRC.googleOneRefund,
      SRC.playCancel,
      SRC.playRefund,
      SRC.appleCancel,
      SRC.appleRefund,
    ],
  },
  {
    slug: 'before-and-after-suspension',
    title: b(
      'AI 账号停用前后止损清单：导出数据、停止续费、留好凭证 · 号没了',
      'Before and after an AI account suspension: export data, stop renewals, keep records · Haomeile',
    ),
    heading: b(
      '账号停用前后的止损清单',
      'A checklist for before and after a suspension',
    ),
    description: b(
      '趁还能登录先导出 Claude、ChatGPT 和 Google 的数据，停掉续费，留好订单和报错信息；被停用后只申诉一次，再按本站整理的记录估计要等多久。',
      'While you can still sign in, export your Claude, ChatGPT and Google data, stop renewals and keep orders and error details. After a suspension, appeal once and use our records to gauge the wait.',
    ),
    lead: b(
      '账号停用往往没有预告。下面这份清单分成“现在就做”和“停用以后”两部分，每一步都对应官方说明。',
      'Suspensions often come without warning. This checklist has two parts, what to do now and what to do after a suspension, and every step follows an official help page.',
    ),
    publishedAt: '2026-12-09',
    modifiedAt: '2026-12-23',
    sections: [
      {
        id: 'export',
        heading: b('现在就做：导出数据', 'Now: export your data'),
        blocks: [
          {
            kind: 'table',
            head: [
              b('产品', 'Product'),
              b('入口', 'Where'),
              b('要注意', 'Watch out'),
            ],
            rows: [
              [
                b('Claude', 'Claude'),
                b('网页版或桌面版：设置 → Privacy → Export data。手机 App 里不能导出。', 'Web or desktop app: Settings → Privacy → Export data. Not available in the mobile apps.'),
                b(
                  '下载链接发到账号邮箱，24 小时后失效，可能只能用一次。上传过的原始文件不在导出里。',
                  'The link goes to your account email, expires after 24 hours and may work only once. Original uploaded files are not included.',
                ),
              ],
              [
                b('ChatGPT', 'ChatGPT'),
                b('设置 → 数据控制 → 导出数据 → 确认导出。', 'Settings → Data controls → Export data → Confirm export.'),
                b(
                  '准备好后发邮件或短信通知，最长可能要 7 天；链接收到后 24 小时内有效，要登录同一个账号下载。',
                  'You get an email or text when it is ready, which can take up to 7 days. The link lasts 24 hours and needs the same account signed in.',
                ),
              ],
              [
                b('Google 账号', 'Google Account'),
                b('takeout.google.com → 选择产品 → 选送达方式和文件格式 → 创建导出。', 'takeout.google.com → choose products → choose delivery and file type → Create export.'),
                b(
                  '导出文件大约 7 天后过期，每个文件最多下载 5 次。',
                  'The archive expires in about 7 days and each file can be downloaded at most 5 times.',
                ),
              ],
            ],
          },
          {
            kind: 'p',
            text: b(
              'Claude 的官方说明还写到：被停用的 Free、Pro、Max、Ultra 用户仍可登录导出或删除数据。所以就算已经被停用，也先试着登录导出；能导出的内容可能因违规类型受限。',
              'Claude’s help page also says banned Free, Pro, Max and Ultra users can still sign in to export or delete their data. Even after a ban, try signing in to export first; what you can export may be restricted depending on the violation.',
            ),
          },
        ],
      },
      {
        id: 'records',
        heading: b('现在就做：留好凭证', 'Now: keep records'),
        blocks: [
          {
            kind: 'steps',
            items: [
              b('截图订阅页和收据，记下付款渠道、订单号和扣费日期。', 'Screenshot your subscription page and receipts, and note the channel, order number and charge date.'),
              b(
                '记下自己用的是哪个客户端：官方网页、官方 App、官方命令行，还是第三方工具。申诉时要说清楚。',
                'Note which client you use: the official website, app or CLI, or a third-party tool. You will need to say so in an appeal.',
              ),
              b(
                '不要在公开论坛贴完整的邮箱、报错编号和订单号。Google 论坛的回复也提醒，贴报错编号不会让申诉进入复查队列。',
                'Do not post your full email, error IDs or order numbers in public forums. Google forum replies also note that posting an error ID does not put an appeal into the review queue.',
              ),
            ],
          },
        ],
      },
      {
        id: 'after',
        heading: b('停用以后：只申诉一次', 'After a suspension: appeal once'),
        blocks: [
          {
            kind: 'steps',
            items: [
              b(
                '先用报错速查判断是不是真的停用。额度、登录和地区问题不需要申诉。',
                'Use the error guide to confirm it is really a suspension. Limits, logins and regions do not need an appeal.',
              ),
              b(
                '用受影响的账号，在官方入口提交一次：Claude 在 claude.ai/restricted；OpenAI 用停用邮件里的链接或官方申诉表；Antigravity 用官方申诉页 antigravity.google.com/appeal。',
                'Appeal once from the affected account through the official route: Claude at claude.ai/restricted; OpenAI through the link in the notice email or the official form; Antigravity at antigravity.google.com/appeal.',
              ),
              b(
                '在申诉里写清楚用途、用的客户端，以及为什么认为是误判。',
                'Say what you use it for, which client you use and why you think it was a mistake.',
              ),
              b(
                '先停掉续费，避免停用期间继续扣钱。',
                'Stop the renewal so you are not charged while suspended.',
              ),
              b(
                'Antigravity 恢复后，到 Google 账号的第三方授权页删掉不用的授权。旧申诉表写明，恢复后再次违规会永久停用。',
                'After Antigravity is restored, remove unused third-party access in your Google Account. The older appeal form states that repeat violations after reinstatement are permanent.',
              ),
            ],
          },
        ],
      },
      {
        id: 'wait',
        heading: b('要等多久，结果怎样', 'How long, and what happens'),
        blocks: [
          {
            kind: 'p',
            text: b(
              'Claude 和 OpenAI 的说明页没有写申诉多久会有答复。Antigravity 申诉页提交后会显示预计 24 到 72 小时，本站也有很多等得更久的记录。下面是本站整理的公开自述里，作者最后一次更新时的状态。',
              'The Claude and OpenAI help pages do not say how long an appeal takes. The Antigravity appeal page shows an estimate of 24 to 72 hours after you submit, and many cases on this site waited longer. Below is the last status the authors reported in the public accounts this site has summarized.',
            ),
          },
          {
            kind: 'table',
            head: [
              b('产品', 'Product'),
              b('记录数', 'Reports'),
              b('已恢复', 'Restored'),
              b('被拒', 'Refused'),
              b('还在等', 'Still waiting'),
              b('没提申诉', 'No appeal stated'),
            ],
            rows: [
              [b('Antigravity', 'Antigravity'), b('384', '384'), b('30', '30'), b('10', '10'), b('266', '266'), b('78', '78')],
              [b('Claude', 'Claude'), b('201', '201'), b('28', '28'), b('74', '74'), b('26', '26'), b('73', '73')],
              [b('Codex', 'Codex'), b('18', '18'), b('2', '2'), b('9', '9'), b('5', '5'), b('2', '2')],
            ],
          },
          {
            kind: 'p',
            text: b(
              `统计日期 ${STATS_DATE}。“还在等”是作者发帖或最后更新时的状态，不代表现在；这些是作者自述，不能当成恢复率。写清楚等了几天的记录，单独统计在「申诉要等多久」页。`,
              `Counted on ${STATS_DATE}. “Still waiting” is the status when the author posted or last updated, not today. These are the authors’ own accounts and are not a restoration rate. Cases with a stated wait are counted separately on the appeal wait times page.`,
            ),
          },
          {
            kind: 'links',
            items: [
              link('/guides/error-messages', 'Claude、Codex、Antigravity 报错速查', 'Claude, Codex and Antigravity error messages explained'),
              link('/guides/cancel-and-refund', 'AI 会员取消与退款对照', 'Cancelling and refunding AI plans'),
              link('/appeal-times', '申诉要等多久', 'How long do appeals take?'),
              link('/v/claude', 'Claude 停用记录与处理步骤', 'Claude suspensions and what to do'),
              link('/appeal', '三家官方申诉入口', 'Official appeal forms for all three'),
            ],
          },
        ],
      },
    ],
    sources: [
      SRC.claudeExport,
      SRC.claudeAppeal,
      SRC.openaiExport,
      SRC.openaiAppeal,
      SRC.takeout,
      SRC.agAppeal,
      SRC.agForm,
      SRC.agFaq,
    ],
  },
];

export const GUIDE_PATHS = GUIDES.map((guide) => '/guides/' + guide.slug);

const isLink = (cell: GuideCell): cell is GuideLink => 'href' in cell;

/** zh → en pairs for the static template translation pass. */
export const GUIDE_MESSAGES: Record<string, string> = (() => {
  const pairs: Bi[] = [
    b('账号手册', 'Guides'),
    b('官方出处', 'Official sources'),
    b('更新于', 'Updated'),
    b('本站原创', 'Written by this site'),
    b(
      '本文由号没了根据官方帮助页面和本站整理的公开记录写成。官方规则会变，操作前请以下面的官方页面为准。',
      'Written by Haomeile from official help pages and the public records this site has summarized. Official rules change, so check the pages below before acting.',
    ),
  ];
  for (const guide of GUIDES) {
    pairs.push(guide.title, guide.heading, guide.description, guide.lead);
    for (const section of guide.sections) {
      pairs.push(section.heading);
      for (const block of section.blocks) {
        if (block.kind === 'p') pairs.push(block.text);
        else if (block.kind === 'list' || block.kind === 'steps')
          pairs.push(...block.items);
        else if (block.kind === 'links')
          pairs.push(...block.items.map((item) => item.label));
        else {
          pairs.push(...block.head);
          for (const row of block.rows)
            for (const cell of row) pairs.push(isLink(cell) ? cell.label : cell);
        }
      }
    }
    pairs.push(...guide.sources.map((source) => source.label));
  }
  const messages: Record<string, string> = {};
  for (const { zh, en } of pairs) if (zh !== en) messages[zh] = en;
  return messages;
})();

export { isLink as isGuideLink };
