import { REVENUE_SUMMARIES } from '../src/experience/revenueSummaries.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { markets } from '../src/markets/registry.js';
import { INVESTMENT_LOGICS, LOGIC_IDS } from '../src/marketOutlook/framework.js';
import { OUTLOOK_MARKETS, loadMarketOutlook } from '../src/marketOutlook/load.js';

const bilingual = (value, label) => {
  assert.ok(Array.isArray(value) && value.length === 2, `${label}: English and Chinese required`);
  for (const text of value) assert.ok(typeof text === 'string' && text.trim().length > 0, `${label}: empty copy`);
  assert.match(value[1], /[\u3400-\u9fff]/, `${label}: Chinese copy required`);
};
const isoDate = /^\d{4}-\d{2}-\d{2}$/;

test('every allocation market has one dated seven-logic research record', async () => {
  const expected = markets.map(market => market.manifest.id).sort();
  assert.deepEqual([...OUTLOOK_MARKETS].sort(), expected);
  assert.deepEqual(LOGIC_IDS, ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7']);
  for (const logic of INVESTMENT_LOGICS) {
    for (const field of ['title', 'short', 'explanation', 'indicators', 'decision']) bilingual(logic[field], `${logic.id}.${field}`);
    assert.equal(logic.steps.length, 3, `${logic.id}: three illustrated steps`);
    assert.equal(logic.signs.length, logic.steps.length - 1);
    for (const step of logic.steps) bilingual(step, `${logic.id}.steps`);
  }
  const headlines = new Set();
  for (const id of expected) {
    const record = await loadMarketOutlook(id);
    assert.equal(record.marketId, id);
    assert.match(record.asOf, isoDate);
    assert.ok(['strong', 'fair', 'thin'].includes(record.confidence), `${id}: evidence marker`);
    for (const field of ['horizon', 'stage', 'headline', 'summary', 'demandOutlook', 'investmentMeaning', 'whatWouldChange']) bilingual(record[field], `${id}.${field}`);
    headlines.add(record.headline[0]);
    assert.deepEqual(record.logics.map(logic => logic.id), LOGIC_IDS, `${id}: every logic exactly once, in order`);
    assert.ok(record.facts.length >= 3, `${id}: dated evidence needed`);
    bilingual(record.ownerCase, id+'.ownerCase');
    const previews = REVENUE_SUMMARIES[id];
    assert.equal(Object.keys(previews).length,4);
    for (const [key,value] of Object.entries(previews)) bilingual(value,id+'.'+key);
    assert.ok(record.watch.length >= 2, `${id}: observable change conditions needed`);
    for (const watch of record.watch) {
      bilingual(watch.indicator, `${id}.watch.indicator`);
      bilingual(watch.why, `${id}.watch.why`);
    }
    for (const [key, source] of Object.entries(record.sources)) {
      assert.ok(source.publisher && source.title && source.locator, `${id}/${key}: traceable source`);
      assert.equal(new URL(source.url).protocol, 'https:', `${id}/${key}: public source URL`);
      assert.match(source.checkedOn, isoDate);
      assert.ok(source.checkedOn <= record.asOf, `${id}/${key}: review cannot predate evidence check`);
      if (source.publishedOn != null) {
        assert.match(source.publishedOn, isoDate);
        assert.ok(source.publishedOn <= record.asOf, `${id}/${key}: no future publication treated as observed`);
      }
      assert.ok(['full-text', 'official-index'].includes(source.access), `${id}/${key}: access depth`);
      bilingual(source.scope, `${id}/${key}.scope`);
    }
    const references = (item, label, required) => {
      assert.ok(Array.isArray(item.sourceIds), `${label}: source references required`);
      if (required) assert.ok(item.sourceIds.length, `${label}: evidence must be traceable`);
      for (const key of item.sourceIds) assert.ok(record.sources[key], `${label}: unknown source ${key}`);
    };
    assert.equal(new Set(record.facts.map(fact => fact.id)).size, record.facts.length, `${id}: unique fact identifiers`);
    for (const fact of record.facts) {
      assert.ok(['observed', 'forecast', 'award', 'rule', 'pipeline'].includes(fact.kind), `${id}/${fact.id}: evidence type`);
      bilingual(fact.text, `${id}/${fact.id}.text`);
      bilingual(fact.period, `${id}/${fact.id}.period`);
      references(fact, `${id}/${fact.id}`, true);
    }
    for (const logic of record.logics) {
      bilingual(logic.takeaway, id+'.'+logic.id+'.takeaway');
      assert.ok(['observed', 'proxy', 'gap'].includes(logic.status), `${id}/${logic.id}: evidence status`);
      bilingual(logic.reading, `${id}/${logic.id}.reading`);
      bilingual(logic.metric, `${id}/${logic.id}.metric`);
      references(logic, `${id}/${logic.id}`, logic.status !== 'gap');
    }
  }
  assert.equal(headlines.size, expected.length, 'regional markets must have their own conclusions');
});

test('an unknown market fails explicitly instead of receiving a generic investment narrative', async () => {
  for (const id of ['unknown', 'constructor', 'toString', '__proto__']) {
    await assert.rejects(loadMarketOutlook(id), /Unknown market/);
  }
});
