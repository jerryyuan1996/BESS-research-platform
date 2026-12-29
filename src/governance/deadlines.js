// Forward calendar only. The dated analyst record stays intact. A revision
// gets a new id and points back to its predecessor via supersedes.
export const DEADLINES = [
  {
    id: 'pt-resp-ata-4', linkedFrom: '2026-12-22', status: 'unconfirmed', reviewBy: '2027-01-22',
    title: ['Portugal · RESP applications for standalone and co-located storage', '葡萄牙 · 独立储能及新能源配储接网申请'],
    externalDeadline: {
      date: '2027-01-05', time: '23:59', timeZone: 'Europe/Lisbon',
      version: 'DGEG · Atas n.º 4 · 2026-12-22',
      sourceText: 'até às 23h59 do dia 5 de janeiro de 2027',
      url: 'https://www.dgeg.gov.pt/pt/destaques/procedimentos-concorrenciais-prorrogacao-do-prazo-de-apresentacao-de-candidaturas-ate-5-de-janeiro-de-2027/',
    },
    tasks: [{ leadDays: 1, text: ['Confirm participation intent, the applicable lot and access restrictions.', '核实参与意向、适用标包与接入限制。'] }],
    links: [{ market: 'pt', play: 'pt-mer-4h', priorDue: '2027-01-22' }],
  },
  {
    id: 'jp-ltda-round-4', linkedFrom: '2026-10-31', status: 'unconfirmed',
    title: ['Japan · national LTDA round 4 bids', '日本 · 全国长期脱碳电源拍卖第四轮投标'],
    externalDeadline: {
      date: '2027-01-26', time: null, timeZone: 'Asia/Tokyo',
      version: 'OCCTO · 2026-10-09', sourceText: '2027年1月19日（火）〜2027年1月26日（火）　応札の受付期間',
      url: 'https://www.occto.or.jp/news/013615.html',
    },
    tasks: [{ leadDays: 1, text: ['Verify the closing time and review each region’s constraints.', '核对截止时刻，逐区复核限制条件。'] }],
    links: ['hokkaido', 'kyushu', 'tokyo'].map(region => ({
      market: 'jp_' + region, play: 'jp-' + region + '-ltda-6h', priorDue: '2027-01-26',
      trigger: 'jp-' + region + '-ltda-round-4-bids',
    })),
  },
];

const isDay = value => /^\d{4}-\d\d-\d\d$/.test(value) && Number.isFinite(Date.parse(value))
  && new Date(value).toISOString().slice(0, 10) === value;
const order = (a, b) => (a.actionDue || 'z').localeCompare(b.actionDue || 'z');

// Compare wall times in the issuer's zone, through the stated minute.
// Never turn a calendar month, a date alone or a disputed time into an instant.
export function deadlineTiming(d, now) {
  if (!d.timeZone || !d.url || !d.version || d.conflict || !isDay(d.date) || !d.time) return 'verify';
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone:d.timeZone, hourCycle:'h23',
      year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit' }).formatToParts(now);
    const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
    return p.year+'-'+p.month+'-'+p.day+' '+p.hour+':'+p.minute > d.date+' '+d.time ? 'elapsed' : 'open';
  } catch { return 'verify'; }
}

export function deadlineSchedule(records, now, views) {
  // A replay before the play was written cannot link its future action.
  records = records.filter(r => !r.linkedFrom || r.linkedFrom <= now.toISOString().slice(0, 10));
  const ids = new Map();
  const replaced = new Set();
  const active = [], history = [];
  for (const r of records) {
    if (!r.id || ids.has(r.id)) throw new Error('Duplicate or missing deadline id ' + r.id);
    ids.set(r.id, r);
  }
  for (const r of records) {
    if (!r.supersedes) continue;
    if (!ids.has(r.supersedes) || replaced.has(r.supersedes)) throw new Error(r.id+' invalid supersedes '+r.supersedes);
    replaced.add(r.supersedes);
    const path = new Set();
    for (let v = r; v; v = ids.get(v.supersedes)) {
      if (path.has(v.id)) throw new Error('Circular deadline revision '+v.id);
      path.add(v.id);
    }
  }
  for (const r of records) {
    const d = r.externalDeadline;
    const fail = problem => { throw new Error('Deadline '+r.id+' · '+problem); };
    if (!isDay(d.date) && !/^\d{4}-(0[1-9]|1[0-2])$/.test(d.date)) fail('invalid date');
    if (d.time && (!isDay(d.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(d.time))) fail('invalid time');
    if (r.reviewBy && !isDay(r.reviewBy)) fail('invalid reviewBy');
    const tasks = r.tasks.map(t => {
      let actionDue = t.actionDue ?? null;
      if (t.leadDays != null) {
        if (actionDue || !Number.isInteger(t.leadDays) || t.leadDays < 0) fail('invalid leadDays');
        if (isDay(d.date)) actionDue = new Date(Date.parse(d.date) - t.leadDays * 86400000).toISOString().slice(0,10);
      }
      if (actionDue && !isDay(actionDue)) fail('invalid actionDue');
      if (actionDue && actionDue.slice(0, d.date.length) > d.date) fail('actionDue '+actionDue+' after '+d.date);
      return { ...t, actionDue };
    }).sort(order);
    const archived = replaced.has(r.id) || ['declined','submitted','resolved'].includes(r.status);
    const externalDeadline = { ...d };
    const links = r.links.map(link => {
      const view = views?.get(link.market);
      const action = view?.plays?.[link.play]?.action;
      if (!archived && views && (!action || action.due !== link.priorDue)) fail('check linked action '+link.market+'/'+link.play+' · '+action?.due);
      const trigger = view?.triggers?.find(t => t.id === link.trigger);
      if (link.trigger && views && (!trigger || trigger.expected !== d.date)) externalDeadline.conflict = true;
      return { ...link, impact: archived ? null : action?.text };
    });
    const timing = deadlineTiming(externalDeadline, now);
    const actionDue = tasks.find(t => !t.done)?.actionDue ?? null;
    const item = { ...r, externalDeadline, links, tasks, timing, actionDue, status: replaced.has(r.id) ? 'superseded' : r.status };
    (archived ? history : active).push(item);
  }
  active.sort((a,b) => order(a,b) || a.externalDeadline.date.localeCompare(b.externalDeadline.date) || a.id.localeCompare(b.id));
  return { active, history };
}

export const deadlineStatus = {
  unconfirmed: ['Participation unconfirmed','参与意向待确认'], preparing: ['Preparing','准备中'],
  declined: ['Not participating','已决定不参与'], submitted: ['Submitted','已提交'],
  resolved: ['Resolved','已结案'], superseded: ['Superseded','公告已被替代'],
  verify: ['Verify deadline details','截止信息待核实'], elapsed: ['Deadline passed · verify outcome','截止已过，结果待核'],
};
export function deadlineLines(event, lang, timing = event.timing) {
  const d = event.externalDeadline;
  const status = deadlineStatus[event.status][lang];
  const archived = ['declined','submitted','resolved','superseded'].includes(event.status);
  const extra = archived || timing === 'open' ? '' : ' · ' + deadlineStatus[timing][lang];
  const date = [d.date, d.time, d.timeZone].filter(Boolean).join(' ');
  const lines = [date+' · '+status+extra];
  if (event.outcome) lines.push(event.outcome[lang]);
  for (const t of event.tasks) {
    const label = t.done ? ['Completed','已完成'] : archived || timing === 'elapsed'
      ? ['Original check','原计划核查'] : ['Internal check','内部核查'];
    lines.push(label[lang]+' · '+(t.actionDue || ['Date to verify','日期待核'][lang])+' · '+t.text[lang]);
  }
  if (event.reviewBy) lines.push(['Follow-up review','后续复核'][lang]+' · '+event.reviewBy);
  return lines;
}
