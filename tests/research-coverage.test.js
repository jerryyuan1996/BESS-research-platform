import test from 'node:test';
import assert from 'node:assert/strict';
import { publicMarkets, bySlug, marketPath, ALLOCATION_MARKETS } from '../src/markets/registry.js';
import { researchMarkets } from '../src/markets/research.js';

test('public research adds four unique routes and keeps the Dutch investment case', () => {
	assert.equal(publicMarkets.length, 26);
	assert.equal(new Set(publicMarkets.map(m => m.manifest.id)).size, 26);
	assert.equal(new Set(publicMarkets.map(marketPath)).size, 26);
	assert.deepEqual(researchMarkets.map(m => m.id), ['se', 'dk', 'fr', 'nz']);
	assert.ok(ALLOCATION_MARKETS().includes(bySlug('netherlands')));
	assert.equal(ALLOCATION_MARKETS().length, 22);
});

function bilingual(pair) {
	assert.equal(pair.length, 2);
	for (const text of pair) assert.ok(typeof text === 'string' && text.trim());
}
for (const manifest of researchMarkets) {
	test(manifest.slug + ' publishes bilingual evidence without model inputs', async () => {
		const market = bySlug(manifest.slug);
		assert.ok(!market.comparison && !ALLOCATION_MARKETS().includes(market));
		const { default: profile } = await market.loadProfile();
		assert.equal(manifest.id, profile.id);
		assert.deepEqual(profile.name, manifest.name);
		assert.equal(profile.currency, manifest.currency);
		assert.equal(profile.region, manifest.region);
		assert.deepEqual(profile.coordinates, manifest.coordinates);
		bilingual(profile.headline);
		bilingual(profile.summary);
		assert.deepEqual(profile.sections.map(s => s.id), ['market', 'revenue', 'grid', 'risk']);
		assert.equal(profile.metrics.length, 3);
		for (const item of profile.metrics) {
			[item.value, item.label, item.period].forEach(bilingual);
			assert.ok(profile.sources[item.source]);
		}
		for (const section of profile.sections) {
			[section.title, section.body, section.check].forEach(bilingual);
			assert.ok(section.sources.length && section.sources.every(id => profile.sources[id]));
		}
		for (const ref of Object.values(profile.sources)) {
			assert.ok(ref.publisher);
			bilingual(ref.title);
			bilingual(ref.date);
			assert.equal(new URL(ref.url).protocol, 'https:');
		}
	});
}
