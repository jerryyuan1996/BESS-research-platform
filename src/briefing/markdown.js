/* ---------------------------------------------------------------------------
   THE WEEKLY DIGEST — the briefing as Markdown, for a GitHub issue.

   The same briefing object the home page reads (model.js), rendered for the
   weekly issue (plan decision 7): the call, what changed in the last week,
   what is coming, the shortlist, what to build, the next actions and the
   analyst's queue — with links into the site for the five-minute brief.

   English first, then the whole of it again in Chinese inside a <details>
   block, so the issue is bilingual without being twice as long to scan.

   Layering: no DOM, no engine. A pure function of the briefing.
   --------------------------------------------------------------------------- */

import { TIER_LABEL, EVIDENCE_LABEL, CHANGE_CLASS_ORDER, CATALYST_WINDOW_DAYS } from '../governance/briefing.js';
import { TRIGGER_DIRECTION_LABEL } from '../governance/triggers.js';
import { percent, perMW, dateText, marketName } from './sentences.js';
import { playTitle } from '../governance/playTitle.js';
import { deadlineLines } from '../governance/deadlines.js';

export const SITE_URL = 'https://globalbess.vercel.app';
const DAY = 86_400_000;
const ARROW = { up: '↗', down: '↘', either: '↔' };

/** The Monday of the reader's week, in Perth (UTC+8), where the digest is read. */
export function weekOf(now){
  const perth = new Date(now.getTime() + 8 * 3_600_000);
  const day = perth.getUTCDay();
  const monday = new Date(perth.getTime() - ((day + 6) % 7) * DAY);
  return monday.toISOString().slice(0, 10);
}

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

function renderLang(b, lens, days, siteUrl, lang){
  const t = (pair) => (Array.isArray(pair) ? pair[lang] : pair);
  const L = (en, zh) => (lang === 0 ? en : zh);
  const view = b.lenses[lens];
  const now = new Date(b.builtAt);
  const since = new Date(now.getTime() - days * DAY).toISOString();
  const marketLink = (id) => `[${t(marketName(id))}](${siteUrl}/markets/${b.markets[id]?.slug ?? id})`;
  const lines = [];

  if (b.deadlines?.active.length){
    lines.push(L('## External deadlines','## 外部截止日期'), '');
    for (const event of b.deadlines.active){
      const d = event.externalDeadline;
      lines.push('### '+t(event.title), '', ...deadlineLines(event, lang).map(s => '- '+s),
        d.url ? '- ['+d.version+']('+d.url+')' : L('- Source to verify','- 来源待核'), '');
      for (const link of event.links) lines.push('- '+marketLink(link.market)+' · '+t(link.impact));
      lines.push('');
    }
  }

  lines.push(L('## Your next actions', '## 下一步行动'), '');
  if (!view.actions.length) lines.push(L('None dated.', '暂无。'));
  for (const a of view.actions){
    const p = b.plays[`${a.market}/${a.play}`];
    lines.push(`- ${a.due ? `**${t(dateText(a.due))}** · ` : ''}${marketLink(a.market)} · ${t(playTitle(p))}: ${t(a.text)}`);
  }
  lines.push('');

  // The public purchase list uses exactly the home page's qualified results.
  // Written market calls and legacy design NPV do not substitute for a price.

  const changes = b.changes.filter(c => c.at >= since && (!c.archetype || c.archetype === lens))
    .sort((a, c) => CHANGE_CLASS_ORDER.indexOf(a.cls) - CHANGE_CLASS_ORDER.indexOf(c.cls) || c.at.localeCompare(a.at));
  lines.push(L(`## What changed in the last ${days} days`, `## 过去${days}天的变化`), '');
  if (!changes.length) lines.push(L('Nothing material.', '没有重要变化。'));
  for (const c of changes.slice(0, 12)){
    const day = c.at.slice(0, 10);
    if (c.cls === 'news') lines.push(`- ${day} · ${c.markets.map(m => t(marketName(m))).join(', ')} · [${cell(c.title)}](${c.url}) (${c.publisher})`);
    else lines.push(`- ${day} · ${t(c.text)}`);
  }
  if (changes.length > 12) lines.push(L(`- …and ${changes.length - 12} more on [/changes](${siteUrl}/changes).`, `- ……另有${changes.length - 12}条，见[/changes](${siteUrl}/changes)。`));
  lines.push('');

  if (b.nemPrices){
    const { title, method, headers, rows } = b.nemPrices;
    const line = values => '| ' + values.map(cell).join(' | ') + ' |';
    lines.push(`<details><summary>${t(title)}</summary>`, '', t(method), '',
      line(t(headers)), line(t(headers).map(() => '---')), ...rows.map(row => line(t(row.cells))), '', '</details>', '');
  }

  const horizon = new Date(now.getTime() + CATALYST_WINDOW_DAYS * DAY).toISOString().slice(0, 10);
  const coming = b.catalysts.map(id => b.triggers[id]).filter(x => (x.expected.length === 7 ? `${x.expected}-01` : x.expected) <= horizon);
  lines.push(L(`## What's coming in ${CATALYST_WINDOW_DAYS} days`, `## 未来${CATALYST_WINDOW_DAYS}天`), '');
  if (!coming.length) lines.push(L('No dated catalyst.', '没有已定日期的触发事件。'));
  for (const x of coming){
    lines.push(`- ${t(dateText(x.expected))} · ${marketLink(x.market)} · ${t(x.label)} ${ARROW[x.direction] || ''} ${t(TRIGGER_DIRECTION_LABEL[x.direction] || ['', ''])}`.trimEnd());
  }
  lines.push('');

  const acquisitions=(b.acquisitions?.[lens]||[]).filter(r=>r.call!=='avoid');
  if(acquisitions.length){
      lines.push(L('## Acquisition reference by market','## 各市场收购参照'),'',
      `| ${L('Market / stage','市场／阶段')} | ${L('Price ceiling, USD/MW','收购上限，美元／MW')} | ${L('Target annual return','目标年化收益率')} |`,
      '|---|---|---|');
    for(const r of acquisitions){
      if(r.status==='reference'){
        const money=x=>'$'+(Math.floor(x*r.fxToUSD/1000)*1000).toLocaleString('en-US');
        for(const c of r.referenceCases){
          if(c.key!=='base'&&c.key!=='favourable')continue;
          const name=c.key==='base'?L('reference','基准'):L('favourable','较有利');
          const price=c.status==='priced'?money(c.pricePerMW):L('Improve cost or income terms','需改善建设或收入条件');
          const timing=r.stage==='operating'?L('operating','已投运'):`${c.assumptions.codYears}–${c.assumptions.latestCodYears} ${L('years to operation','年投运')}`;
          const returnText=c.status==='priced'?percent(c.targetReturn):L('Target not reached: ','尚未达到目标：')+percent(c.targetReturn);
          lines.push(`| ${marketLink(r.market)} · ${r.hours}h · ${r.stage} · ${name} | ${price} · ${timing} | ${returnText} · ${c.returnBasis} · ${r.currency} |`);
        }
        continue;
      }
      const basis=r.returnBasis==='equity'?L('equity','股东回报'):L('all-cash','全现金回报');
      const route=r.route==='hold'?L('hold','长持'):L(`sale in operating year ${r.exitYear}`,`投运后第${r.exitYear}年出售`);
      lines.push(`| ${marketLink(r.market)} · ${r.hours}h · ${r.stage} | $${Math.floor(r.priceUSDPerMW).toLocaleString('en-US')} | ${percent(r.targetReturn)} · ${basis} · ${route} · ${r.currency} |`);
    }
      lines.push('',L('Reference ranges use public information and stated assumptions. Each endpoint has its own price, income and timetable. Hover over the live page for assumptions and sources.',
        '参考区间使用公开资料和明确假设；两端分别对应自己的价格、收入和投运时间。网页悬浮窗提供完整假设及来源。'),'');
  }
  lines.push('');

  lines.push(L('## What to build', '## 应建什么'), '');
  const rates=Object.values(b.plays).map(p=>p.econ?.valuationRates).find(Boolean);
  if(rates) lines.push(L(
    `Valuation rates: secured ${percent(rates.secured)}, unawarded renewals ${percent(rates.renewal)}, merchant ${percent(rates.merchant)}. Exit is measured from operations.`,
    `估值折现率：锁定收入${percent(rates.secured)}、未中标续约收入${percent(rates.renewal)}、市场化收入${percent(rates.merchant)}。退出年度从投运起算。`),'');
  for (const x of b.build) lines.push(`- ${t(x.line)}`);
  lines.push('');

  if (b.reviewStatus?.length) {
    lines.push(L('## Observation and strategy review', '## 数据观察与策略复核'), '');
    lines.push(L(`Latest coverage and fetch times are independent across local feeds. See [/desk](${siteUrl}/desk) for individual datasets. Unlinked snapshots leave analysis unknown.`,
      `本地数据的覆盖与获取时间分别取最晚值，各数据集详见[分析师待办](${siteUrl}/desk)。快照未关联时，无法判断分析是否完成。`), '',
      L('| Market | Coverage through | Fetched | Analysed snapshot | Approved strategy | Last approved change |',
        '| 市场 | 覆盖至 | 获取于 | 已分析快照 | 已批准策略 | 最近批准变更 |'), '|---|---|---|---|---|---|');
    for (const r of b.reviewStatus) {
      const values = [marketLink(r.market), r.coverageTo, r.fetchedAt,
        r.lastAnalysedSnapshot || L('Snapshot unlinked', '快照未关联'), r.approvedStrategyVersion, r.lastApprovedChange];
      lines.push('| ' + values.map(v => cell(v || '—')).join(' | ') + ' |');
    }
    lines.push('');
  }

  const mine = b.queue.filter(q => q.kind !== 'disagreement' || q.archetype === lens);
  const others = b.queue.length - mine.length;
  lines.push(L(`## Analyst queue (${mine.length})`, `## 分析师待办（${mine.length}）`), '');
  for (const q of mine) lines.push(`- ${t(q.text)} \`${q.path}\``);
  if (others) lines.push(L(`- ${others} more for the other investors on [/desk](${siteUrl}/desk).`, `- 其他投资者另有${others}条，见[/desk](${siteUrl}/desk)。`));
  lines.push('');
  return lines;
}

/** The digest as Markdown. */
export function renderDigest(briefing, { lens = briefing.defaultLens, days = 7, siteUrl = SITE_URL } = {}){
  const now = new Date(briefing.builtAt);
  const head = [
    `# Briefing — week of ${weekOf(now)}`, '',
    `Infrastructure-fund lens · built ${briefing.builtAt.slice(0, 16).replace('T', ' ')} UTC · [open the briefing](${siteUrl}/briefing)`, '',
  ];
  return [
    ...head,
    ...renderLang(briefing, lens, days, siteUrl, 0),
    '<details><summary>中文</summary>', '',
    ...renderLang(briefing, lens, days, siteUrl, 1),
    '</details>', '',
  ].join('\n');
}
