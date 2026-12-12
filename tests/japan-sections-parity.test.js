import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import './helpers/pin-design.mjs';
import { beforeJapanGridRefresh } from './helpers/apac-outlook-parity.mjs';
import { beforeOutlookRefresh } from './helpers/outlook-refresh-parity.mjs';
import { digests } from './helpers/market-sections.mjs';
const { japanDigests, japanSections } = await import('./helpers/japan-sections.mjs');
async function preDecemberDigests(region, language) {
  const current = await japanSections(region, language);
  const withOriginalHome = await beforeOutlookRefresh(current, 'jp', region);
  return digests(beforeJapanGridRefresh(withOriginalHome, region, language));
}

const remaining=({benchmark,...active})=>active;
const fixture = JSON.parse(await readFile(new URL('./fixtures/jp-sections-content.json', import.meta.url)));

test('Japan lazy sections preserve every pre-split value, sentence, source and block in both languages and every lens', async () => {
  assert.match(fixture.sourceSha256, /^[0-9a-f]{64}$/);
  for (const language of ['en','zh']) for (const region of ['tokyo','kyushu','hokkaido','compare']){
    const key = language + '/' + region;
    assert.deepEqual(await preDecemberDigests(region, language), remaining(fixture.readings[key]), key);
    assert.equal(Object.keys(fixture.readings[key]).length, 13, 'twelve routed sections plus the preserved unrouted benchmark');
    assert.ok(Object.values(fixture.readings[key]).reduce((n,s) => n+s.bytes,0) > 120000, 'substantial research is fingerprinted');
  }
  /* A late return to Tokyo must not retain the last language or compare lens. */
  assert.deepEqual(await preDecemberDigests('tokyo', 'en'), remaining(fixture.readings['en/tokyo']));
});

test('Japan regional lazy sections still build distinct region readings', async () => {
  const tokyo = await japanDigests('tokyo','en');
  const kyushu = await japanDigests('kyushu','en');
  const hokkaido = await japanDigests('hokkaido','en');
  for (const section of ['energy','grid','duration']){
    assert.notEqual(tokyo[section].sha, kyushu[section].sha, section + ' Tokyo/Kyushu');
    assert.notEqual(kyushu[section].sha, hokkaido[section].sha, section + ' Kyushu/Hokkaido');
  }
  const chinese = JSON.stringify(await japanSections('compare','zh'));
  assert.match(chinese, /东京/); assert.match(chinese, /九州/); assert.match(chinese, /北海道/);
});


test('current grid bindings use dated operator evidence and preserve the signed story vintage', async () => {
  const { JP_STORY_VALUES, JP_CURRENT_GRID } = await import('../src/markets/jp/data/storyEvidenceValues.js');
  const { JP_STORY_PROVENANCE } = await import('../src/markets/jp/data/storyEvidenceProvenance.js');
  const { composeStory } = await import('../src/markets/jp/story.js');
  const { storySources, storyValues, storyWithAvailableValues } = await import('../src/markets/jp/storyBindings.js');

  assert.equal(JP_STORY_VALUES.national.converterYear, 2027);
  assert.equal(JP_STORY_VALUES.national.chargingControlSystems, 27);
  assert.equal(JP_STORY_VALUES.national.chargingControlNotice, '2026-04-10');
  assert.equal(JP_STORY_PROVENANCE['national.converterYear'].checkedOn, '2026-11-05');
  assert.equal(JP_STORY_PROVENANCE['national.chargingControlSystems'].sourceRef, 'SRC-JP-11');

  const tokyo = storyValues({ id: 'jp_tokyo' });
  const hokkaido = storyValues({ id: 'jp_hokkaido' });
  assert.deepEqual(tokyo.converterYear, ['November 2031', '2031年11月']);
  assert.equal(hokkaido.chargingControlSystems, '28');
  assert.equal(JP_CURRENT_GRID.hokkaidoCharging.noticeDate, '2026-10-23');
  const sources = storySources();
  const tokyoStory = storyWithAvailableValues(composeStory('tokyo'), tokyo);
  const hokkaidoStory = storyWithAvailableValues(composeStory('hokkaido'), hokkaido);
  assert.deepEqual(tokyoStory.claims['CL-JP-02'].sources, ['SRC-JP-14', 'SRC-JP-GRID-20261126']);
  assert.deepEqual(hokkaidoStory.claims['CL-JP-21'].sources, ['SRC-JP-11', 'SRC-JP-CHARGE-20261023']);
  assert.match(sources['SRC-JP-GRID-20261126'].url, /106\/seibi_106_04_01\.pdf/);
  assert.match(sources['SRC-JP-CHARGE-20261023'].url, /1253223_2078\.html$/);
  assert.match(sources['SRC-JP-11'].url, /1253068_2078\.html$/);
});
