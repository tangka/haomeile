/**
 * How long appeals took, taken one by one from the reviewed summaries in
 * docs/research/community-cases.json. A record is listed only when its author
 * said, or dated, how long they had waited; vague ones are left out. Every
 * figure on /appeal-times is counted from these rows, never typed in.
 */
export interface Bi {
  zh: string;
  en: string;
}
export type AppealVendor = 'antigravity' | 'claude' | 'codex';
export type AppealOutcome = 'restored' | 'refused' | 'waiting';
export interface AppealRow {
  /** Key in community-cases.json, which holds the link to the original post. */
  key: string;
  vendor: AppealVendor;
  outcome: AppealOutcome;
  hours: number;
  label: Bi;
  /** Restored after the author reached someone at Google, not the form alone. */
  staff?: true;
}

/** The day /appeal-times went live. It stays put when the data is refreshed. */
export const APPEAL_PUBLISHED_DATE = '2026-12-21';
export const APPEAL_DATA_DATE = '2027-01-02';

const b = (zh: string, en: string): Bi => ({ zh, en });
const DAY = 24;
const about = (n: number, unit: 'h' | 'd'): Bi =>
  unit === 'h'
    ? b(`约 ${n} 小时`, `About ${n} ${n === 1 ? 'hour' : 'hours'}`)
    : b(`约 ${n} 天`, `About ${n} ${n === 1 ? 'day' : 'days'}`);

const settled =
  (vendor: AppealVendor, outcome: 'restored' | 'refused') =>
  (key: string, hours: number, label: Bi, staff?: true): AppealRow => ({
    key: `${vendor}-${key}`,
    vendor,
    outcome,
    hours,
    label,
    ...(staff && { staff }),
  });

/** `from` is the first appeal, or the days the author said had passed. */
const waiting = (
  vendor: AppealVendor,
  key: string,
  from: string | number,
  seen?: string,
): AppealRow => {
  const days =
    typeof from === 'number'
      ? from
      : Math.round((Date.parse(seen!) - Date.parse(from)) / 86_400_000);
  return {
    key: `${vendor}-${key}`,
    vendor,
    outcome: 'waiting',
    hours: days * DAY,
    label: b(`至少 ${days} 天`, `At least ${days} ${days === 1 ? 'day' : 'days'}`),
  };
};

const ag = settled('antigravity', 'restored');
const agNo = settled('antigravity', 'refused');
const agWait = (key: string, from: string | number, seen?: string) =>
  waiting('antigravity', key, from, seen);
const cl = settled('claude', 'restored');
const clNo = settled('claude', 'refused');
const cx = settled('codex', 'restored');
const cxNo = settled('codex', 'refused');

export const APPEAL_ROWS: AppealRow[] = [
  // Antigravity: first appeal, restored without the author naming a contact.
  ag('google-215155', 3, b('当天', 'Same day')),
  ag('forum-202911', DAY, about(1, 'd')),
  ag('x-2122577253800526118', DAY, about(1, 'd')),
  ag('reddit-1xvuvgd', 34, about(34, 'h')),
  ag('x-2127434161010917814', 36, b('一两天', 'A day or two')),
  ag('google-205388', 2 * DAY, about(2, 'd')),
  ag('google-206372', 2 * DAY, about(2, 'd')),
  ag('x-2133473999934067126', 2 * DAY, about(48, 'h')),
  ag('google-205630', 49, about(49, 'h')),
  ag('x-2126118817172791452', 60, about(60, 'h')),
  ag('google-202508', 66, about(66, 'h')),
  ag('google-201493', 3 * DAY, about(3, 'd')),
  ag('google-220422', 3 * DAY, b('3 天', '3 days')),
  ag('x-2127989271781167220', 80, b('3 天多', 'Over 3 days')),
  ag('x-2129818560474263792', 130, b('5 天多', 'Over 5 days')),
  ag('google-216929', 13 * DAY, b('13 天', '13 days')),
  // Antigravity: restored after reaching someone at Google.
  ag('x-2130788395710562415', 1, about(1, 'h'), true),
  ag('x-2127628097457373326', 10, b('不到 1 天', 'Under a day'), true),
  ag('x-2128349653909541276', DAY, about(1, 'd'), true),
  // This wait is for a second suspension. The author contacted staff
  // but could not say which channel resolved it.
  ag(
    'google-217271',
    8 * DAY,
    b('再次停用后约 8 天', 'About 8 days after a second suspension'),
    true,
  ),
  ag('google-210107', 22 * DAY, about(22, 'd'), true),
  ag('x-2125869674395009032', 30 * DAY, b('约 1 个月', 'About a month'), true),
  agNo('google-217217', 7 * DAY, b('7 天', '7 days')),
  // Antigravity: still suspended when the author last posted.
  agWait('forum-195031', '2026-10-21', '2026-10-29'),
  agWait('forum-203618', '2026-11-18', '2026-11-22'),
  agWait('forum-203919', '2026-11-18', '2026-11-23'),
  agWait('forum-204136', '2026-11-20', '2026-11-24'),
  agWait('forum-204485', 7),
  agWait('google-203910', '2026-11-17', '2026-11-23'),
  agWait('google-204134', 2),
  agWait('google-205018', 14),
  agWait('x-2125580248070975892', 8),
  agWait('google-205118', '2026-11-17', '2026-11-25'),
  agWait('google-205445', '2026-11-23', '2026-11-30'),
  agWait('google-205377', '2026-11-25', '2026-11-26'),
  agWait('google-205586', '2026-11-12', '2026-11-26'),
  agWait('google-205652', '2026-11-18', '2026-11-26'),
  agWait('google-205534', 3),
  agWait('google-205895', 3),
  agWait('x-2125583129364828593', 7),
  agWait('google-203318', 5),
  agWait('google-206017', '2026-11-22', '2026-11-27'),
  agWait('google-206024', 3),
  agWait('google-205530', '2026-11-17', '2026-11-26'),
  agWait('google-205729', '2026-11-21', '2026-11-26'),
  agWait('google-206405', '2026-11-22', '2026-11-28'),
  agWait('google-206467', 3),
  agWait('google-206539', 14),
  agWait('google-206658', 5),
  agWait('google-203447', 7),
  agWait('google-206685', 4),
  agWait('google-206731', '2026-11-17', '2026-11-29'),
  agWait('google-206829', '2026-11-26', '2026-11-29'),
  agWait('x-2126956292761887163', 17),
  agWait('google-206960', '2026-11-21', '2026-11-30'),
  agWait('google-207063', 7),
  agWait('google-205818', '2026-11-15', '2026-12-03'),
  agWait('google-207164', '2026-11-23', '2026-11-30'),
  agWait('google-207710', '2026-11-21', '2026-12-05'),
  agWait('google-208180', '2026-11-27', '2026-12-02'),
  agWait('x-2127914429320954064', '2026-12-01', '2026-12-02'),
  agWait('x-2127977576044036374', '2026-11-25', '2026-12-02'),
  agWait('google-208738', '2026-11-25', '2026-12-03'),
  agWait('google-208793', 6),
  agWait('x-2128534751871217763', '2026-11-26', '2026-12-04'),
  agWait('google-209302', '2026-12-01', '2026-12-04'),
  agWait('google-209194', 6),
  agWait('google-209699', 3),
  agWait('x-2129437213989769495', '2026-12-04', '2026-12-06'),
  agWait('google-209928', 3),
  agWait('reddit-1yemcro', 15),
  agWait('google-210906', '2026-12-02', '2026-12-18'),
  agWait('google-210914', '2026-12-04', '2026-12-08'),
  agWait('x-2130342284289859747', 3),
  agWait('x-2130447254959829081', 14),
  agWait('x-2130252873430892759', 7),
  agWait('google-211650', '2026-12-03', '2026-12-10'),
  agWait('google-211897', '2026-12-04', '2026-12-10'),
  agWait('google-212323', '2026-12-06', '2026-12-11'),
  agWait('google-211774', 4),
  agWait('x-2131054101660057781', '2026-12-03', '2026-12-14'),
  agWait('reddit-1yifnp7', 5),
  agWait('google-212737', '2026-11-19', '2026-12-12'),
  agWait('google-212197', '2026-12-02', '2026-12-11'),
  agWait('google-209371', '2026-12-04', '2026-12-11'),
  agWait('x-2132002393361383865', 7),
  agWait('google-212832', '2026-12-03', '2026-12-12'),
  agWait('google-212851', '2026-12-07', '2026-12-12'),
  agWait('google-213755', '2026-12-11', '2026-12-14'),
  agWait('google-213746', '2026-12-10', '2026-12-14'),
  agWait('google-213290', '2026-11-30', '2026-12-14'),
  agWait('google-213307', 3),
  agWait('google-214224', '2026-12-11', '2026-12-15'),
  agWait('google-214219', 13),
  agWait('google-214010', 7),
  agWait('google-213890', '2026-11-15', '2026-12-14'),
  agWait('google-213856', 3),
  agWait('google-213825', 2),
  agWait('google-214368', 14),
  agWait('google-214514', '2026-11-27', '2026-12-16'),
  agWait('google-214562', 7),
  agWait('google-214687', '2026-12-12', '2026-12-16'),
  agWait('google-214810', 4),
  agWait('google-214998', '2026-12-12', '2026-12-17'),
  agWait('google-215089', '2026-12-06', '2026-12-18'),
  agWait('google-215094', '2026-12-04', '2026-12-17'),
  agWait('x-2130176231824138389', 7),
  agWait('reddit-1yl7tas', 9),
  agWait('google-215386', '2026-12-07', '2026-12-18'),
  agWait('google-215411', '2026-12-14', '2026-12-18'),
  agWait('google-215423', '2026-12-11', '2026-12-18'),
  agWait('google-215497', '2026-12-12', '2026-12-17'),
  agWait('google-215567', '2026-12-03', '2026-12-18'),
  agWait('x-2130197605707874324', '2026-12-01', '2026-12-11'),
  agWait('google-212488', '2026-12-08', '2026-12-22'),
  agWait('google-214331', '2026-12-04', '2026-12-18'),
  agWait('google-215596', '2026-12-02', '2026-12-18'),
  agWait('google-215604', '2026-12-17', '2026-12-18'),
  agWait('google-215648', 14),
  agWait('google-215734', 2),
  agWait('google-215857', '2026-12-15', '2026-12-19'),
  agWait('google-216019', '2026-12-15', '2026-12-19'),
  agWait('google-216063', 3),
  agWait('google-216068', 14),
  agWait('google-216244', 30),
  agWait('x-2131558164151546277', 7),
  agWait('x-2133469259103662123', '2026-12-17', '2026-12-18'),
  agWait('reddit-1yo4p6b', '2026-12-06', '2026-12-16'),
  agWait('google-216302', '2026-12-04', '2026-12-20'),
  agWait('google-216425', '2026-12-13', '2026-12-21'),
  agWait('google-216427', '2026-12-04', '2026-12-21'),
  agWait('google-216468', 30),
  agWait('google-216598', '2026-12-17', '2026-12-21'),
  agWait('google-216619', 3),
  agWait('google-216652', '2026-12-04', '2026-12-23'),
  agWait('google-216752', 30),
  agWait('google-216759', 3),
  agWait('google-216795', 7),
  agWait('google-216806', 14),
  agWait('google-216927', '2026-12-21', '2026-12-22'),
  agWait('google-216930', 17),
  agWait('x-2129721690158772583', 9),
  agWait('google-216584', 20),
  agWait('google-214343', '2026-12-05', '2026-12-23'),
  agWait('google-215991', '2026-12-03', '2026-12-19'),
  agWait('google-216995', '2026-12-19', '2026-12-22'),
  agWait('google-217074', 12),
  agWait('google-217090', 24),
  agWait('google-217115', 7),
  agWait('google-217224', 3),
  {
    key: 'antigravity-x-2126486588989530611',
    vendor: 'antigravity',
    outcome: 'waiting',
    hours: 20,
    label: b('至少 20 小时', 'At least 20 hours'),
  },
  agWait('x-2130562035171905848', 12),
  agWait('google-216600', 3),
  agWait('google-217264', '2026-12-21', '2026-12-23'),
  agWait('google-217285', 3),
  agWait('google-217336', '2026-12-15', '2026-12-23'),
  // 217411 reports 42 days since the first filing, beyond the 31-day limit.
  agWait('google-217425', '2026-12-04', '2026-12-25'),
  agWait('google-217470', '2026-12-23', '2026-12-24'),
  agWait('google-217473', 7),
  agWait('google-217534', '2026-12-17', '2026-12-24'),
  agWait('google-217587', '2026-12-16', '2026-12-24'),
  agWait('google-217593', '2026-12-04', '2027-01-02'),
  agWait('google-217695', 1),
  agWait('google-217740', '2026-11-29', '2026-12-25'),
  agWait('google-217769', '2026-12-24', '2026-12-25'),
  agWait('google-217918', 3),
  agWait('google-218045', '2026-12-24', '2027-01-01'),
  {
    key: 'antigravity-google-218075',
    vendor: 'antigravity',
    outcome: 'waiting',
    hours: 165 + 44 / 60,
    label: b('至少 165 小时 44 分', 'At least 165 hours 44 minutes'),
  },
  agWait('google-218092', 2),
  agWait('google-218143', 5),
  agWait('google-218349', '2026-12-25', '2026-12-29'),
  agWait('google-218174', 15),
  {
    key: 'antigravity-google-218311',
    vendor: 'antigravity',
    outcome: 'waiting',
    hours: 180 + 22 / 60,
    label: b('至少 180 小时 22 分', 'At least 180 hours 22 minutes'),
  },
  agWait('google-218379', 3),
  // 218417 says over a month, without an exact day count for this chart.
  agWait('google-218469', 7),
  agWait('google-218620', 23),
  agWait('google-218700', '2026-12-24', '2026-12-28'),
  agWait('google-218722', '2026-12-25', '2026-12-28'),
  // 218340: the same author documented a Nov 17 appeal in 210240.
  // Still blocked on Dec 30, beyond the 31-day limit.
  agWait('google-218922', '2026-12-22', '2026-12-28'),
  agWait('google-218936', 3),
  agWait('google-219046', '2026-12-20', '2026-12-28'),
  agWait('google-219095', 7),
  agWait('google-219198', 3),
  agWait('google-219237', '2026-12-03', '2026-12-29'),
  agWait('google-219258', 3),
  agWait('google-219281', 25),
  agWait('google-219487', 15),
  agWait('google-219521', '2026-12-27', '2026-12-29'),
  agWait('google-219620', 3),
  agWait('google-219630', '2026-12-25', '2026-12-30'),
  agWait('google-219632', 3),
  agWait('google-219666', 7),
  agWait('google-219701', '2026-12-24', '2026-12-30'),
  agWait('google-219912', 3),
  agWait('google-219920', 5),
  agWait('google-219921', '2026-12-25', '2026-12-31'),
  agWait('google-219989', '2026-12-22', '2026-12-31'),
  agWait('google-219995', 7),
  agWait('google-220002', '2026-12-25', '2027-01-01'),
  agWait('google-220015', 30),
  agWait('google-220057', 7),
  agWait('google-220077', 5),
  agWait('google-220129', 14),
  agWait('google-220290', 4),
  agWait('google-220299', 14),
  agWait('google-220301', 4),
  agWait('google-220433', 3),
  {
    ...agWait('google-220458', 2),
    label: b('再次停用后申诉，至少 2 天', 'At least 2 days on appeal after a second suspension'),
  },
  agWait('google-220465', '2026-12-28', '2027-01-02'),
  // Claude
  cl('x-2126796766767104043', 3, about(3, 'h')),
  cl('x-2132378073756791067', 3.5, b('3 个多小时', 'Over 3 hours')),
  cl('x-2122627665253269891', 3.53, b('3 小时 32 分', '3 hours 32 minutes')),
  cl('x-2126187718321521109', 3.55, b('3 小时 33 分', '3 hours 33 minutes')),
  cl('x-2126375563627737548', 5, b('几小时', 'A few hours')),
  cl('reddit-1xd2osf', 20, b('不到 1 天', 'Under a day')),
  cl('github-110572', DAY, b('1 天内', 'Within a day')),
  cl('x-2122863073694523573', DAY, about(1, 'd')),
  cl('x-2126117310863949824', DAY, about(1, 'd')),
  clNo('reddit-1ysiuds', 0.5, b('30 分钟', '30 minutes')),
  clNo('reddit-1ylcwph', 2, b('不到 2 小时', 'Under 2 hours')),
  clNo('x-2131472142781079746', 2, b('2 小时内', 'Within 2 hours')),
  clNo('x-2131077286325870797', 2, about(2, 'h')),
  clNo('github-113757', 5, b('几小时', 'A few hours')),
  clNo('x-2125413366105780547', 12, b('当天', 'Same day')),
  clNo('x-2126673212885131764', 12, b('当天', 'Same day')),
  clNo('x-2128659313677959604', 12, b('当天', 'Same day')),
  clNo('x-2129387048578568560', 2 * DAY, about(2, 'd')),
  waiting('claude', 'reddit-1xyzkh4', '2026-11-05', '2026-11-18'),
  waiting('claude', 'reddit-1yfmdvk', '2026-11-16', '2026-12-08'),
  waiting('claude', 'github-111884', '2026-10-25', '2026-11-23'),
  waiting('claude', 'github-113950', '2026-11-18', '2026-12-04'),
  // Codex / ChatGPT
  cx('openai-community-1384852', 7 * DAY, about(7, 'd')),
  cx('x-2130088077523907022', 30 * DAY, b('将近 1 个月', 'Nearly a month')),
  cxNo('reddit-1y35dit', 0.01, b('33 秒', '33 seconds')),
  cxNo('x-2124925156493787292', 0.02, b('同一分钟', 'Within the same minute')),
  cxNo('reddit-1y5zob5', 0.17, b('约 10 分钟', 'About 10 minutes')),
  cxNo('openai-community-1451273', 52 / 60, b('52 分钟', '52 minutes')),
  cxNo('x-2131056731329626309', 1, about(1, 'h')),
  cxNo('reddit-1ykyscz', 2, about(2, 'h')),
  cxNo('reddit-1xkjr9k', DAY, about(1, 'd')),
  waiting('codex', 'openai-community-1383773', 7),
];

/** Access restored, then suspended again. */
export const SUSPENDED_AGAIN: { key: string; label: Bi }[] = [
  { key: 'antigravity-google-215155', label: b('当天下午', 'The same afternoon') },
  {
    key: 'antigravity-google-219289',
    label: b('发现恢复的当天下午', 'The afternoon they found access was back'),
  },
  { key: 'antigravity-google-201493', label: b('几小时后', 'Hours later') },
  { key: 'antigravity-forum-202911', label: b('第二天', 'The next day') },
  { key: 'antigravity-google-213876', label: b('第二天', 'The next day') },
  { key: 'antigravity-google-217426', label: b('约 36 小时后', 'About 36 hours later') },
  { key: 'antigravity-google-217571', label: b('2 天后', '2 days later') },
  { key: 'antigravity-google-216929', label: b('3 天后', '3 days later') },
  { key: 'antigravity-google-206372', label: b('3 天后', '3 days later') },
  { key: 'antigravity-google-205388', label: b('6 天后', '6 days later') },
  { key: 'antigravity-google-204538', label: b('两周内', 'Within two weeks') },
  {
    key: 'antigravity-google-220422',
    label: b(
      '11 月底首次停用，圣诞节前后再次停用',
      'First suspended in late November, then again around Christmas',
    ),
  },
  {
    key: 'antigravity-google-220458',
    label: b('恢复后首次登录时', 'On the first sign-in after restoration'),
  },
  {
    key: 'antigravity-google-218942',
    label: b('第二次恢复后的第二周', 'In the second week after the second restoration'),
  },
  { key: 'antigravity-google-212406', label: b('发出第一条消息后', 'After the first message') },
  {
    key: 'antigravity-google-217054',
    label: b('只测试了一次，下次登录时发现', 'On returning after one test chat'),
  },
  {
    key: 'antigravity-google-217271',
    label: b('同步云端文件时，间隔未说明', 'During a Drive sync, interval unspecified'),
  },
  { key: 'antigravity-forum-204089', label: b('再次使用前', 'Before using it again') },
  {
    key: 'antigravity-google-211334',
    label: b('加入 Ultra 家庭组时', 'On joining an Ultra family group'),
  },
  { key: 'antigravity-google-206435', label: b('间隔未说明', 'Interval not stated') },
  { key: 'antigravity-google-207052', label: b('间隔未说明', 'Interval not stated') },
];

/** The appeal page said access was fine while the app still returned the error. */
export const PAGE_SAYS_FINE = [
  'antigravity-google-205018',
  'antigravity-google-207710',
  'antigravity-google-209194',
  'antigravity-google-212838',
  'antigravity-google-213890',
  'antigravity-google-215497',
  'antigravity-google-210837',
  'antigravity-google-215815',
  'antigravity-google-218340',
  'antigravity-google-206685',
  'antigravity-x-2130814864994238946',
  'antigravity-google-212354',
  'antigravity-google-214782',
];

/** Banned Claude accounts whose owners found access back without a new decision. */
export const QUIETLY_BACK = [
  'claude-x-2125946259563544843',
  'claude-x-2126100656864084307',
  'claude-x-2126241722527318148',
  'claude-x-2126699868307816653',
  'claude-x-2130494887481229504',
  'claude-x-2136368650336481547',
];

export const rowsFor = (vendor: AppealVendor, outcome: AppealOutcome) =>
  APPEAL_ROWS.filter((row) => row.vendor === vendor && row.outcome === outcome);

const within = (rows: AppealRow[], days: number) =>
  rows.filter((row) => row.hours <= days * DAY).length;
const beyond = (rows: AppealRow[], days: number) =>
  rows.filter((row) => row.hours >= days * DAY).length;
const median = (rows: AppealRow[]) => {
  const hours = rows.map((row) => row.hours).sort((a, z) => a - z);
  const middle = Math.floor(hours.length / 2);
  return hours.length % 2
    ? hours[middle]!
    : (hours[middle - 1]! + hours[middle]!) / 2;
};

const form = rowsFor('antigravity', 'restored').filter((row) => !row.staff);
const staff = rowsFor('antigravity', 'restored').filter((row) => row.staff);
const agWaiting = rowsFor('antigravity', 'waiting');
const clYes = rowsFor('claude', 'restored');
const clRefused = rowsFor('claude', 'refused');
const clWaiting = rowsFor('claude', 'waiting');
const cxYes = rowsFor('codex', 'restored');
const cxRefused = rowsFor('codex', 'refused');

export const APPEAL_STATS = {
  total: APPEAL_ROWS.length,
  form: form.length,
  formWithin4: within(form, 4),
  formMedianHours: Math.round(median(form)),
  formLongestDays: Math.round(Math.max(...form.map((row) => row.hours)) / DAY),
  staff: staff.length,
  staffAfterWeek: beyond(staff, 7),
  agRefused: rowsFor('antigravity', 'refused').length,
  agWaiting: agWaiting.length,
  agWaiting7: beyond(agWaiting, 7),
  agWaiting14: beyond(agWaiting, 14),
  clYes: clYes.length,
  clYesWithinDay: within(clYes, 1),
  clRefused: clRefused.length,
  clRefusedWithinDay: within(clRefused, 1),
  clWaiting: clWaiting.length,
  cxYes: cxYes.length,
  cxRefused: cxRefused.length,
  cxRefusedWithinDay: within(cxRefused, 1),
};
const s = APPEAL_STATS;

/** One quotable answer per product; also used on the homepage and in FAQ data. */
export const APPEAL_ANSWERS: Record<AppealVendor, { question: Bi; answer: Bi }> = {
  antigravity: {
    question: b(
      'Antigravity 申诉要等多久？',
      'How long does an Antigravity appeal take?',
    ),
    answer: b(
      `申诉页给的预计是 24 到 72 小时。在未提到联系工作人员的 ${s.form} 条恢复记录里，${s.formWithin4} 条在 4 天内恢复，最长约 ${s.formLongestDays} 天，中位数约 ${s.formMedianHours} 小时。另有 ${s.agWaiting7} 条记录等到第 7 天仍没恢复。`,
      `The appeal page estimates 24 to 72 hours. Of the ${s.form} timed restorations with no mention of staff contact, ${s.formWithin4} came within 4 days. The longest wait was about ${s.formLongestDays} days and the median was about ${s.formMedianHours} hours. In another ${s.agWaiting7} cases the author was still locked out after 7 days or more.`,
    ),
  },
  claude: {
    question: b('Claude 申诉要等多久？', 'How long does a Claude appeal take?'),
    answer: b(
      `Claude 出结果通常很快。能算出时长的 ${s.clYes} 条恢复记录全部在 1 天内，最快约 3 小时；${s.clRefused} 条被拒记录里，${s.clRefusedWithinDay} 条在当天就收到了拒绝。也有 ${s.clWaiting} 条等了 13 到 29 天还没有结果。`,
      `Claude decisions usually come fast. All ${s.clYes} restorations we could time came within a day, the quickest in about 3 hours. Of ${s.clRefused} refusals, ${s.clRefusedWithinDay} arrived the same day. In ${s.clWaiting} cases there was still no answer after 13 to 29 days.`,
    ),
  },
  codex: {
    question: b(
      'Codex 和 ChatGPT 申诉要等多久？',
      'How long does a Codex or ChatGPT appeal take?',
    ),
    answer: b(
      `拒绝来得快，恢复来得慢。${s.cxRefused} 条被拒记录都在 1 天内收到答复，最快的只用了 33 秒；${s.cxYes} 条恢复记录分别等了约 7 天和将近 1 个月。样本很少，只能当参考。`,
      `Refusals are fast and restorations are slow. All ${s.cxRefused} refusals came within a day, the fastest in 33 seconds. The ${s.cxYes} restorations took about 7 days and nearly a month. The sample is small, so treat it as a rough guide.`,
    ),
  },
};

const formLate = s.form - s.formWithin4;

/** Page copy. Counts are filled in from the rows above. */
export const APPEAL_PAGE = {
  title: b(
    `Antigravity、Claude 申诉要等多久？${s.total} 条真实等待记录 · 号没了`,
    `How long do Antigravity and Claude appeals take? ${s.total} dated cases · Haomeile`,
  ),
  description: b(
    `按 ${s.total} 条公开记录统计：Antigravity 靠申诉恢复的大多在 4 天内，${s.agWaiting7} 条过了 7 天仍没恢复；Claude 多在当天出结果。每条附原帖链接。`,
    `Counted from ${s.total} public cases: most Antigravity appeals that worked did so within 4 days, ${s.agWaiting7} cases were still waiting after 7, and Claude usually decides the same day. Every case links to its source.`,
  ),
  heading: b('申诉要等多久', 'How long do appeals take?'),
  lead: b(
    `官方只给预计时间，不公布实际等了多久。我们从公开帖子里挑出写清楚等待时间的 ${s.total} 条，逐条核对，按产品分开统计。每条都能点开原帖。`,
    `The companies publish estimates, not how long people really wait. We picked out the ${s.total} public posts that state it clearly, checked them one by one and counted them by product. Every one links to the original post.`,
  ),
  asOf: b('数据截至', 'Data as of'),
  chartTitle: b(
    'Antigravity 恢复和等待分布，每个方块代表一条记录',
    'Antigravity restorations and pending appeals, one square per case',
  ),
  chartAlt: b(
    `Antigravity 申诉等待天数分布。${s.form} 条申诉恢复记录集中在前 4 天；${s.staff} 条在联系上工作人员后恢复；${s.agWaiting} 条最后更新时仍在等，其中 ${s.agWaiting7} 条已等了 7 天以上。`,
    `Days waited on Antigravity appeals. The ${s.form} restorations by appeal cluster in the first 4 days; ${s.staff} came after reaching staff; ${s.agWaiting} were still waiting at the last update, ${s.agWaiting7} of them for 7 days or more.`,
  ),
  chartRestored: b(
    `恢复了：${s.form + s.staff} 条`,
    `Restored: ${s.form + s.staff}`,
  ),
  chartWaiting: b(
    `最后更新时还在等：${s.agWaiting} 条`,
    `Still waiting when last seen: ${s.agWaiting}`,
  ),
  chartOfficial: b('官方预计', 'Official estimate'),
  chartAxis: b('申诉后天数', 'Days since the appeal'),
  legendForm: b('申诉后恢复', 'Restored by appeal'),
  legendStaff: b('联系上工作人员后恢复', 'Restored after reaching staff'),
  legendWaiting: b('还在等', 'Still waiting'),
  readTitle: b('这张图说明什么', 'What the chart shows'),
  readCluster: b(
    `恢复集中在前 4 天。超过 4 天、又没提到联系过工作人员的恢复记录，只有 ${formLate} 条。另有 ${s.agRefused} 条被拒记录，等待时间列在下方明细中。`,
    `Restorations cluster in the first 4 days. Only ${formLate} came later than that without the author mentioning staff. The table below also lists wait times for declined appeals (${s.agRefused}).`,
  ),
  readStaff: b(
    `有 ${s.staff} 条恢复记录提到联系过 Google 工作人员，其中 ${s.staffAfterWeek} 条等了至少 7 天。有的作者同时走了几个申诉渠道，自己也不确定哪个起了作用。`,
    `In ${s.staff} cases the authors reported contact with Google staff before access returned. In ${s.staffAfterWeek} of those cases they waited at least 7 days. Some tried several channels and could not tell which one worked.`,
  ),
  readSilent: b(
    '恢复时不一定有邮件。多位作者是退出再登录，才发现已经能用了。',
    'There may be no email. Several authors only found out by signing out and back in.',
  ),
  readBias: b(
    '不要把它当成恢复概率。恢复的人不一定回来更新，还在等的人更愿意发帖。',
    'Do not read it as a success rate. People who get back in may never update their post, and people still waiting are more likely to write one.',
  ),
  stepsTitle: b('按等了几天来处理', 'What to do, by how long you have waited'),
  step1: b(
    '第 0 到 3 天：等。论坛的支持回复说重复提交不会加快。每天退出再登录试一次。',
    'Days 0 to 3: wait. Support replies on the forum say resubmitting does not speed things up. Sign out and back in once a day to check.',
  ),
  step2: b(
    `第 4 到 7 天：打开官方申诉页看状态。有 ${PAGE_SAYS_FINE.length} 条记录的申诉页显示权限正常，应用却仍提示停用。遇到这种情况，在应用里提交反馈日志，并留好截图。`,
    `Days 4 to 7: check the status on the official appeal page. In ${PAGE_SAYS_FINE.length} cases the page showed active access while the app still reported a suspension. If that happens, send feedback logs from the app and keep screenshots.`,
  ),
  step3: b(
    '超过 7 天：先处理扣费。多条记录写到，Google One 客服看不到申诉进度，只能处理账单。决定不续费的话，在下个扣费日前取消。',
    'Past 7 days: deal with the billing. Several authors report that Google One support cannot see appeal progress and can only help with payments. If you do not want to renew, cancel before the next billing date.',
  ),
  officialAppeal: b('Antigravity 官方申诉页', 'Official Antigravity appeal page'),
  cancelGuide: b('怎么取消和退款', 'How to cancel and get a refund'),
  agMore: b('Antigravity 停用的完整处理步骤', 'Full steps for an Antigravity suspension'),
  clEstimate: b(
    '页面给的预计更长。三位作者看到的预计都是大约 10 天。',
    'The page may show a longer estimate. Three authors were quoted about 10 days.',
  ),
  clBack: b(
    `以前被封过的老号，先重新登录一次。有 ${QUIETLY_BACK.length} 条记录的作者发现账号已经恢复，没提到新的批准通知。其中 4 条集中在 11 月 26 日到 28 日。`,
    `If an old account was banned, try signing in again. In ${QUIETLY_BACK.length} cases the authors found they had access again without mentioning a new approval notice. Four of those reports came between November 26 and 28.`,
  ),
  clPlan: b(
    '恢复后常常变成免费版。停用期间被取消的付费套餐，需要自己重新订阅。',
    'Restored accounts often come back on the free plan. A paid plan cancelled during the ban has to be bought again.',
  ),
  clMore: b('Claude 停用的完整处理步骤', 'Full steps for a Claude ban'),
  cxMore: b('Codex 停用的完整处理步骤', 'Full steps for a Codex deactivation'),
  againTitle: b('恢复以后，又被停的有多快', 'Restored, then suspended again: how soon'),
  againIntro: b(
    `有 ${SUSPENDED_AGAIN.length} 个 Antigravity 账号恢复后又被停用。官方写明，恢复后再次违规会永久停用，所以重新使用前，先到 Google 账号的第三方授权页删掉不用的授权，关掉还在后台运行的第三方工具。`,
    `${SUSPENDED_AGAIN.length} Antigravity accounts were suspended again after regaining access. Google states that a repeat violation is permanent, so before using it again, remove unused third-party access in your Google Account and stop third-party tools still running in the background.`,
  ),
  againWhen: b('再次停用的时间', 'Suspended again'),
  methodTitle: b('这些数字怎么来的', 'How these figures were made'),
  method1: b(
    '来源是 Google AI 开发者论坛、X、Reddit、GitHub 和 OpenAI 社区的公开帖子。只收作者写明了日期或等待时长的，说得含糊的不算。',
    'Sources are public posts on the Google AI Developers Forum, X, Reddit, GitHub and the OpenAI community. A post counts only if the author gave dates or a length of time.',
  ),
  method2: b(
    '“还在等”按作者最后一次更新时已经等的天数计算，实际等待只会更长。之后有没有恢复，我们不知道。',
    '“Still waiting” is the time already waited at the author’s last update, so the real wait is longer. We do not know whether access came back later.',
  ),
  method3: b(
    '每个账号按作者自述只计一次。若统计的是再次停用后的等待时间，明细中会标明。',
    'We count each account once, based on the author’s report. The table identifies waits after a second suspension.',
  ),
  method4: b('发现哪条不对，请写信告诉我们：', 'If a case is wrong, write to us:'),
  recordsTitle: b('全部记录', 'All cases'),
  recordsIntro: b('点原帖可以核对每一条。', 'Open the original post to check any of them.'),
  colWait: b('等了多久', 'Waited'),
  colOutcome: b('结果', 'Outcome'),
  colSeen: b('作者最后更新', 'Last update'),
  colSource: b('原帖', 'Original post'),
  restored: b('已恢复', 'Restored'),
  refused: b('被拒', 'Refused'),
  waiting: b('还在等', 'Still waiting'),
  crumb: b('申诉等待时间', 'Appeal wait times'),
};

/** Homepage and cross-link copy. */
export const APPEAL_TEASER = {
  heading: b('申诉到底要等多久', 'How long appeals really take'),
  line: b(
    `Antigravity 有 ${s.form} 条恢复记录没提到联系工作人员，其中 ${s.formWithin4} 条在 4 天内恢复。另有 ${s.agWaiting7} 条等了至少 7 天仍未恢复。`,
    `Of ${s.form} Antigravity restorations with no mention of staff contact, ${s.formWithin4} came within 4 days. Another ${s.agWaiting7} were still waiting after 7 days.`,
  ),
  more: b(
    `看 ${s.total} 条等待记录和分布图`,
    `See ${s.total} dated cases and the chart`,
  ),
};

/** Template strings of /appeal-times, zh → en, for the worker's English pass. */
export const APPEAL_TIME_MESSAGES: Record<string, string> = Object.fromEntries(
  [
    ...APPEAL_ROWS.map((row) => row.label),
    ...SUSPENDED_AGAIN.map((row) => row.label),
    ...Object.values(APPEAL_ANSWERS).flatMap((item) => [item.question, item.answer]),
    ...Object.values(APPEAL_PAGE),
    ...Object.values(APPEAL_TEASER),
  ].map(({ zh, en }) => [zh, en]),
);
