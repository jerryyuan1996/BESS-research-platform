import { gridMapById } from '../gridMapRegistry.js';
import { congestionFor } from '../congestionRegistry.js';

// Keep the same section and evidence contracts as the priced dashboards. A
// worked example is carried in its own card and never becomes an engine input.
export const paragraph = (en, zh) => ({ t: 'p', text: [en, zh] });
export const implication = (en, zh) => ({ t: 'why', text: [en, zh] });
export const table = (head, rows, num = []) => ({ t: 'table', head, rows, num });
export const kpi = (l, v, d, badge = 'official') => ({ l, v, d, b: [badge] });
export const card = (title, blocks, refs = [], badges = ['calc']) => ({
  t: 'card', title, mt: false, live: false, badges,
  blocks: [...blocks, ...refs.map(src => ({ t: 'src', src, use: src.use }))],
});

export function bars(source, name, xs, vals, unit, color, decimals = 0) {
  return {
    t: 'bar',
    cfg: {
      dataset: { source: source.file, asOf: source.date, url: source.url },
      xs, bw: 44, labels: true, h: 230,
      yfmt: v => v.toFixed(decimals) + unit,
      series: [{ name, color, vals }],
    },
  };
}

export function evidenceSections(api, tabs, outlook, history, chapters) {
  const { M, SRC, MKT } = api;
  const titles = Object.fromEntries(tabs);
  const section = (key, blocks) => ({ head: titles[key], blocks });
  const id = MKT.id;
  return () => ({
    home: section('home', [card(['Investment question', '投资问题'], [
      { t: 'band-story', b: ['Core storyline', '核心叙事'], text: outlook.summary, outlook },
      { t: 'kpis', items: chapters.kpis },
      { t: 'why', text: M.nextMilestone },
    ], chapters.refs, ['official'])]),
    case: section('case', [{ t: 'investment-case', marketId: id }]),
    entry: section('entry', [{ t: 'entry-ledger', marketId: id }]),
    story: { head: history.head, blocks: history.cards },
    capacity: section('capacity', chapters.capacity),
    energy: section('energy', chapters.energy),
    services: section('services', chapters.services),
    duration: section('duration', [card(['Duration comparison', '储能时长对比'], chapters.duration, chapters.durationRefs)]),
    pipeline: section('pipeline', chapters.pipeline),
    grid: section('grid', [
      card(['Grid map', '电网地图'], [
        { t: 'geo-grid-map', data: gridMapById(id + '-grid-map') },
      ], [], ['official']),
      { t: 'congestion', data: congestionFor(id) },
      ...chapters.grid,
    ]),
    portfolio: section('portfolio', [
      card(['How the reference case earns its return', '基准项目的收入和成本口径'], [
        { t: 'p', text: M.screen.treatment },
        { t: 'p', text: M.screen.basis },
        { t: 'why', text: M.sub },
      ], M.screen.refs),
      ...chapters.portfolio,
    ]),
    data: section('data', [
      card(['Evidence needed for a project bid', '项目出价前待核实的证据'], [
        { t: 'p', text: M.seedWarn },
        table([['Evidence', '证据'], ['How it changes the decision', '如何影响判断']], chapters.checks),
        { t: 'why', text: M.nextMilestone },
      ]),
      card(['Source register and downloads', '来源与数据下载'], [
        paragraph('The export covers observed data and published rules. Worked examples are excluded.',
          '下载文件收录观测数据与已公布规则，剔除演示算例。'),
        { t: 'exports' },
      ], Object.values(SRC), ['official']),
    ]),
  });
}
