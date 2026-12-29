import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { byId } from '../markets/registry.js';
import { deadlineLines, deadlineTiming } from '../governance/deadlines.js';

export function deadlinePanel(schedule, marketId = null, renderImpact = null) {
  const matches = link => !marketId || link.market === marketId;
  const relevant = event => event.links.some(matches);
  const active = schedule.active.filter(relevant), history = schedule.history.filter(relevant);
  if (!active.length && !history.length) return null;
  const now = new Date();
  function record(event) {
    const d = event.externalDeadline;
    const lines = deadlineLines(event, L([0,1]), deadlineTiming(d, now));
    return h('li', { class:'bf-li', 'data-deadline':event.id },
      h('strong', {}, L(event.title)),
      ...lines.map(line => h('div', {}, line)),
      h('details', {},
        h('summary', {}, L(['Source and regional actions','公告与分区行动'])),
        d.url ? h('a', { href:d.url, target:'_blank', rel:'noopener noreferrer' }, d.version, ' ↗')
          : L(['Source to verify','来源待核']),
        h('p', {}, d.sourceText),
        ...event.links.filter(matches).map(link => {
          const m = byId(link.market).manifest;
          return h('div', {}, h('a', { href:'/markets/'+m.slug }, L(m.name), ' ↗'),
            link.impact ? h('p', {}, L(link.impact)) : null,
            link.trigger && renderImpact ? renderImpact(link.trigger) : null);
        })));
  }
  return h('section', { class:'card bf-card deadline-panel', id:'external-deadlines' },
    h('h2', { class:'bf-h' }, L(['External deadlines','外部截止日期']), ' · ', active.length),
    h('ul', { class:'bf-list' }, active.map(record)),
    history.length ? h('details', {}, h('summary', {}, L(['Previous notices and closed events','历史公告及已结案事件'])),
      h('ul', { class:'bf-list' }, history.map(record))) : null);
}
