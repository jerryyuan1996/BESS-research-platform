import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import briefing from '../vite-plugin-briefing.js';

// Exercise the plugin's real dynamic import boundary with a small counting model.
async function fixture(t, config) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'briefing-cache-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const dir = path.join(root, 'src', 'briefing');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(root, 'package.json'), '{"type":"module"}');
  await writeFile(path.join(dir, 'disk.js'), [
    'let reads = 0, models = 0;',
    'export async function readBriefingInputs(root, { watch }) {',
    '  watch(root + "/input.json");',
    '  return { reads: ++reads, views: [] };',
    '}',
    'export function briefingFromInputs({ reads }) { return { reads, models: ++models }; }',
  ].join('\n'));
  await writeFile(path.join(dir, 'model.js'),
    'export const designProjection = x => x, deskProjection = x => x;');
  const plugin = briefing();
  plugin.configResolved({ root, ...config });
  plugin.buildStart();
  const load = async name => {
    const paths = [];
    const js = await plugin.load.call({ addWatchFile: f => paths.push(f) }, path.join(dir, name + '.js'));
    assert.deepEqual(paths, [root + '/input.json']);
    return JSON.parse(js.slice(js.indexOf('{'), js.indexOf(';')));
  };
  return { plugin, load };
}

test('full and design projections share one snapshot per single build', async t => {
  const { plugin, load } = await fixture(t, { command: 'build' });
  const [full, design] = await Promise.all([load('briefingData'), load('designData')]);
  assert.deepEqual(full, { reads: 1, models: 1 });
  assert.deepEqual(design, full);
  plugin.buildStart();
  assert.deepEqual(await load('designData'), { reads: 2, models: 2 });
  plugin.watchChange();
  assert.deepEqual(await load('briefingData'), { reads: 3, models: 3 });
});

for (const config of [{ command: 'serve' }, { command: 'build', build: { watch: {} } }]) {
  test(config.command + ' in a long-lived session reads new inputs', async t => {
    const { load } = await fixture(t, config);
    assert.deepEqual(await load('briefingData'), { reads: 1, models: 1 });
    assert.deepEqual(await load('designData'), { reads: 2, models: 2 });
  });
}
