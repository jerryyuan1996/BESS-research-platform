// Local review queue only. Reads snapshots, never fetches or publishes.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { sha256, verifyContentChecksum } from '../../etl/lib/envelope.mjs';
import { PENDING_POLICY_EVENTS } from '../../policy/pending-events.mjs';
import { OUTLOOK_MARKETS } from '../../src/marketOutlook/load.js';
import { newsItems } from '../../src/policy/intelligence.js';
import { MARKET_NOTES } from '../../src/policy/marketNotes.js';
import { priceScan, watchList } from './projection.mjs';

const WEEK = 7 * 86_400_000;
// Geography comes from newsItems/tagHeadline. Only a title can trigger a topic.
const TOPICS = [
  ['展望', /\b(?:outlooks?|forecasts?|projections?|scenarios?|adequacy|winter readiness)\b/i],
  ['规则与采购', /\b(?:regulat(?:or|ory|ions?)|tariffs?|rules?|reforms?|consultations?|auctions?|tenders?|MACSE|polic(?:y|ies)|deadlines?|storage program(?:me)?s?)\b/i],
  ['价格与市场结构', /\b(?:negative prices?|capture prices?|day[- ]ahead|wholesale prices?|curtailment|congestion|market design|grid access|co[- ]?location|hybrids?|solar[- ]plus[- ]storage|offtake)\b/i],
];

function articleKey(value) {
  const url = new URL(value);
  url.hash = '';
  for (const name of [...url.searchParams.keys()]) {
    if (/^(utm_.*|gclid|fbclid)$/i.test(name)) url.searchParams.delete(name);
  }
  url.searchParams.sort();
  return url.href;
}

export function scanNews(snapshot, now = Date.now()) {
  const unavailable = {status:snapshot === null ? 'missing' : 'invalid', candidates:[], sources:[]};
  if (!snapshot) return unavailable;
  const {envelopeChecksum, ...body} = snapshot;
  const fetched = Date.parse(body.fetchedAt);
  if (body.datasetId !== 'industry-news' || body.schemaVersion !== 1 || body.authority !== 'observed' ||
      !Number.isFinite(fetched) || fetched > now || !Array.isArray(body.series) ||
      !Array.isArray(body.derived?.sourceStatus) || body.derived.sourceStatus.some(s => !s?.source || !s.status) ||
      !verifyContentChecksum(snapshot) ||
      envelopeChecksum !== sha256(body)) return unavailable;
  const sources = body.derived.sourceStatus.map(({source, status}) => ({source,status}));
  const result = {status:'ok', fetchedAt:body.fetchedAt, sources, candidates:[]};
  if (now - fetched > WEEK) return {...result, status:'stale'};

  const ready = new Set(sources.filter(s => s.status === 'ok' && s.source !== 'Modo Energy').map(s => s.source));
  const series = body.series.filter(row => ready.has(row?.source) && typeof row.url === 'string' &&
    Date.parse(row.t) >= now - WEEK && Date.parse(row.t) <= fetched)
    .sort((a,b) => Date.parse(b.t) - Date.parse(a.t));
  const seen = new Set();
  for (const item of newsItems({series})) {
    const markets = item.markets.filter(id => OUTLOOK_MARKETS.includes(id));
    const topic = TOPICS.find(([,pattern]) => pattern.test(item.title));
    if (!markets.length || !topic) continue;
    const key = articleKey(item.url);
    if (seen.has(key)) continue;
    seen.add(key);
    // Preserve the publisher's exact title. Machine translations can change
    // numbers, currency or price units and have no evidentiary role here.
    result.candidates.push({
      id:'news:' + key, kind:'news', status:'candidate', markets, t:item.t, title:[item.title],
      topic:topic[0], matched:item.title.match(topic[1])[0], source:item.source, url:item.url,
    });
  }
  return result;
}

function readNews() {
  try {
    return JSON.parse(readFileSync(new URL('../../public/data/public/industry-news.json', import.meta.url), 'utf8'));
  } catch (error) {
    return error.code === 'ENOENT' ? null : undefined;
  }
}

export async function scanRadar(now = Date.now()) {
  const asOf = new Date(now).toISOString(), today = asOf.slice(0,10);
  const {candidates, ...news} = scanNews(readNews(), now);
  const prices = priceScan(now);
  const notes = MARKET_NOTES.filter(n => n.t <= today);
  const due = n => n.reviewBy && n.reviewBy <= today;
  const tracking = notes.filter(n => !due(n));
  const queue = [
    ...PENDING_POLICY_EVENTS.filter(p => p.t <= today && p.checkedAt <= today).map(p => ({...p, kind:'policy'})),
    ...notes.filter(due).map(n => ({...n, status:'review_due'})),
    ...prices.filter(p => p.observation).map(p => ({...p.observation, status:'candidate'})),
    ...candidates,
  ];
  const markets = (await watchList()).map(row => {
    const related = items => items.filter(item => item.markets.includes(row.market)).map(item => item.id);
    return {...row, queueIds:related(queue), trackingIds:related(tracking)};
  });
  return {asOf, mode:'local_review', news, prices:prices.map(({observation,...p}) => p), queue, tracking, markets};
}

const STATUS = {
  ok:'正常', signal:'触发', quiet:'未触发', stale:'已过期', invalid:'校验失败', missing:'缺失',
  incomplete:'不完整', 'retained-previous':'沿用旧数据', unavailable:'不可用',
};

function brief({asOf, news, prices, queue, tracking, markets}) {
  const lines = [
    `本地情报复核 · ${asOf} · ${markets.length} 个市场 · ${queue.length} 项待核查`,
    '市场标签仅用于定位线索。请核对原文、适用范围及时间，候选不改变政策档案或投资判断。',
    `新闻快照 · ${STATUS[news.status]} ${news.fetchedAt ?? ''} · 近 168 小时，限正常来源、覆盖市场和标题关键词命中。Modo 另行人工阅读。`,
    ...news.sources.filter(s => s.status !== 'ok').map(s => `  ${s.source} · ${STATUS[s.status] ?? s.status}`),
    '电价 · ' + prices.map(p => `${p.zone} ${STATUS[p.status]}`).join('，'),
  ];
  const labels = {policy:'政策待审', signal:'电价候选', outlook:'展望到期'};
  const notices = new Set();
  for (const item of queue) {
    const label = labels[item.kind] ?? `新闻候选 · ${item.topic}`;
    lines.push('', `[${label}] ${item.markets.join('/')} · ${item.t.slice(0,10)} · ${item.title[1] ?? item.title[0]}`,
      `  ${item.source} · ${item.url}`);
    if (item.notice) notices.add([item.notice, item.licenceUrl].filter(Boolean).join(' · '));
  }
  lines.push('', ...notices, `持续跟踪 ${tracking.length} 条市场观察与展望。用 --json 查看各市场指标、复核要点与来源状态。`);
  return lines.map(line => line.replace(/\p{Cc}/gu, ' ')).join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = await scanRadar();
  console.log(process.argv.includes('--json') ? JSON.stringify(report, null, 2) : brief(report));
}
