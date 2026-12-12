import assert from 'node:assert/strict';
import {restoreMenu} from './retired-menu-parity.mjs';
import { readFile } from 'node:fs/promises';
import { loadMarketOutlook } from '../../src/marketOutlook/load.js';

const previous = JSON.parse(await readFile(new URL('../contracts/pre-outlook-core-copy.json', import.meta.url)));

// The user explicitly requested new current narratives on 1 December 2026.
// Keep every existing section fixture frozen. Assert the new shared narrative,
// then reverse only that paragraph and its new renderer payload for the old
// hash comparison. Every other value, paragraph, block and source still has to
// match the pre-split contract. This function does not mutate the live specs.
export async function beforeOutlookRefresh(sections, owner, region) {
  const original = previous.markets[owner];
  assert.ok(original, owner + ': original paragraph has a recorded source');
  const compare = owner === 'jp' && region === 'compare';
  const current = compare ? null : await loadMarketOutlook(owner === 'jp' ? `jp_${region}` : owner);
  let replaced = 0;
  const reverse = value => {
    if (Array.isArray(value)) return value.map(reverse);
    if (!value || typeof value !== 'object') return value;
    if (value.t === 'band-story' && Object.hasOwn(value, 'outlook')) {
      replaced++;
      if (compare) {
        assert.equal(value.outlook, undefined);
        assert.deepEqual(value.text, [
          'Tokyo, Kyushu and Hokkaido share national rules but differ in electricity demand, renewable surplus and charging access. Read each region separately before choosing a project.',
          '东京、九州与北海道共用全国规则，但用电需求、风光富余和充电条件各不相同。选择项目之前，需要分别判断各地区。',
        ]);
      } else {
        assert.deepEqual(value.outlook, current, owner + ': full evidence record must match the market overview');
        assert.deepEqual(value.text, current.summary, owner + ': research excerpt must use the same current reading');
      }
      const restored = { ...value, text: original.text };
      delete restored.outlook;
      return restored;
    }
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, reverse(item)]));
  };
  const home = reverse(sections.home);
  assert.equal(replaced, 1, owner + ': only one core paragraph is exempted');
  return restoreMenu({ ...sections, home },owner);
}
