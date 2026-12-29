import test from 'node:test';
import assert from 'node:assert/strict';
import { briefingFromDisk } from '../src/briefing/disk.js';
import { renderDigest } from '../src/briefing/markdown.js';
import { DEADLINES, deadlineSchedule } from '../src/governance/deadlines.js';

const now = new Date('2026-12-29T12:00:00Z');
const pt = DEADLINES[0];
const example = (id, due) => ({ ...pt, id, tasks: [{ text: ['Check', '核查'], actionDue: due }] });

test('the release check identifies a late prerequisite and permits later reviews', () => {
  assert.throws(() => deadlineSchedule([example('too-late', '2027-01-22')], now), /too-late.*2027-01-22.*2027-01-05/);
  assert.throws(() => deadlineSchedule([example('invalid', '2027-02-30')], now), /invalid/);
  const list = Array.from({ length: 6 }, (_, i) => example('event-' + i, '2026-12-' + (31 - i)));
  list[0].tasks.unshift({ text: ['Done','已完成'], actionDue: '2026-12-01', done: true });
  const { active } = deadlineSchedule(list, now);
  assert.equal(active.length, 6);
  assert.equal(active.at(-1).id, 'event-0');
  assert.equal(active[0].reviewBy, '2027-01-22');

  // A signed action must never be silently overwritten by an older link.
  const view = new Map([['pt', { plays: { 'pt-mer-4h': { action: {due:'2027-01-28'} } } }]]);
  assert.throws(() => deadlineSchedule([pt], now, view), /pt-resp-ata-4.*pt-mer-4h.*2027-01-28/);
  // A replay before this notice was linked cannot borrow the new date.
  const replay = deadlineSchedule([pt], new Date('2026-12-21T00:00:00Z'), view);
  assert.deepEqual(replay, { active:[], history:[] });
});

test('extensions preserve old notice and work dates, closed events leave the active list', () => {
  const later = { ...pt, id: 'revision', supersedes: pt.id,
    externalDeadline: { ...pt.externalDeadline, date: '2027-01-11', version: 'test' } };
  const { active, history } = deadlineSchedule([later, pt], now);
  assert.equal(active.length, 1);
  assert.equal(active[0].tasks[0].actionDue, '2027-01-10');
  assert.equal(history[0].tasks[0].actionDue, '2027-01-04');
  assert.equal(history[0].externalDeadline.date, '2027-01-05');
  assert.equal(pt.tasks[0].actionDue, undefined);
  for (const status of ['declined','submitted']) {
    const closed = deadlineSchedule([{ ...pt, status, outcome: ['Recorded','已记录'] }], now);
    assert.equal(closed.active.length, 0);
    assert.equal(closed.history[0].status, status);
  }
  assert.throws(() => deadlineSchedule([{ ...later, supersedes: 'absent' }], now), /absent/);
});

test('deadlines respect local minutes and withhold elapsed status on uncertainty', () => {
  const at = (external, stamp) => deadlineSchedule([{ ...pt, externalDeadline: { ...pt.externalDeadline, ...external } }],
    new Date(stamp)).active[0];
  assert.equal(at({}, '2027-01-05T23:59:00Z').timing, 'open');
  assert.equal(at({}, '2027-01-06T00:00:00Z').timing, 'elapsed');
  assert.equal(at({ timeZone: 'Asia/Tokyo' }, '2027-01-05T15:01:00Z').timing, 'elapsed');
  for(const partial of [{ timeZone: null }, { timeZone: 'unknown' }, { conflict:true }, { url:null }, { time:null }, { date:'2027-01', time:null }]){
    const event = at(partial, '2027-04-01T12:00:00Z');
    assert.equal(event.timing, 'verify');
    if (partial.date) assert.equal(event.tasks[0].actionDue, null);
  }
});

test('one shared auction and separate PT dates lead both desk and bilingual digest', async () => {
  const b = await briefingFromDisk({ now });
  const [portugal, japan] = b.deadlines.active;
  assert.equal(portugal.actionDue, '2027-01-04');
  assert.equal(b.plays['pt/pt-mer-4h'].action.due, portugal.actionDue);
  assert.equal(japan.links.length, 3);
  assert.equal(japan.timing, 'verify');
  const regionalIds = new Set(japan.links.map(l => l.trigger));
  assert.equal(b.catalysts.some(id => regionalIds.has(id)), false);
  for (const id of regionalIds) assert.ok(b.triggers[id], 'retain region-specific evidence');
  for (const lens of Object.values(b.lenses)) {
    assert.ok(lens.actions.length <= 5);
    assert.ok(!lens.actions.some(a => a.market === 'pt' || a.market.startsWith('jp_')));
  }
  const digest = renderDigest(b);
  assert.ok(digest.indexOf('## External deadlines') < digest.indexOf('## What changed'));
  assert.equal(digest.split(japan.externalDeadline.url).length, 3);
  for(const part of digest.split('<details><summary>中文</summary>')){
    assert.match(part, /2027-01-05 23:59.*Europe\/Lisbon/);
    assert.match(part, /2027-01-04/);
    assert.match(part, /2027-01-22/);
    for (const link of japan.links) assert.ok(part.includes(b.markets[link.market].slug));
  }
  const after = await briefingFromDisk({ now: new Date('2027-02-01T00:00Z') });
  assert.ok(!after.queue.some(q => q.kind === 'action' && q.market === 'pt'));
  assert.ok(!after.queue.some(q => q.kind === 'overdue' && q.trigger?.endsWith('ltda-round-4-bids')));
});
