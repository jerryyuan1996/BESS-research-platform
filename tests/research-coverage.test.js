import test from 'node:test';
import assert from 'node:assert/strict';
import { publicMarkets, bySlug, marketPath, ALLOCATION_MARKETS } from '../src/markets/registry.js';
import { researchMarkets } from '../src/markets/research.js';
import { anchorText, VERDICT_IDS } from '../src/governance/investability.js';
import { screenCase, screenInputs } from '../src/markets/_shared/researchScreen.js';
import { researchOutlook } from '../src/markets/_shared/researchOutlook.js';
import { ATLAS } from '../src/experience/orbitAtlas.js';
import { loadResearchGrid } from '../src/experience/researchPage.js';

test('each research page has dated network evidence, a three-period grid and seven distinct readings', async () => {
	const outlines = new Set();
	for (const market of publicMarkets.filter(m => m.loadProfile)) {
		const { default: grid } = await loadResearchGrid(market.manifest.id);
		const { default: profile } = await market.loadProfile();
		const { id } = profile;
		assert.equal(grid.marketId, id);
		outlines.add(grid.boundary.features[0].id);
		assert.ok(grid.points.length >= 9 && grid.routes.length >= 3, id);
		assert.ok(grid.overview.length >= 3, id);
		for (const fact of grid.overview) {
			bilingual(fact.title);
			bilingual(fact.body);
			assert.ok(grid.sourceCatalog.some(ref => ref.url === fact.url));
		}
		assert.deepEqual(grid.periodOrder, ['past', 'current', 'future']);
		for (const key of grid.periodOrder) {
			for (const field of ['label', 'kicker', 'thesis', 'implication']) bilingual(grid.periods[key][field]);
			assert.ok(grid.routes.some(r => r.periods.includes(key)), id + ' / ' + key);
			assert.ok(grid.points.some(p => p.periods.includes(key)), id + ' / ' + key);
		}
		const operating = grid.routes.filter(r => r.periods.includes('current'));
		assert.ok(operating.length >= 2 && operating.every(r => r.layer !== 'plan'));
		assert.ok(grid.routes.some(r => r.layer === 'plan' && r.periods.length === 1));
		assert.deepEqual(ATLAS[id].lines, operating.map(r => r.coords));
		const outlook = researchOutlook(profile, grid);
		assert.deepEqual(outlook.logics.map(l => l.id), ['L1','L2','L3','L4','L5','L6','L7']);
		for (const logic of outlook.logics) {
			for (const field of ['takeaway', 'reading', 'metric']) bilingual(logic[field]);
			assert.ok(logic.sourceIds.length && logic.sourceIds.every(key => outlook.sources[key]?.url.startsWith('https://')), id + logic.id);
		}
	}
	assert.equal(outlines.size, 4);
});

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
	test(manifest.slug + ' keeps sourced scenario inputs and proposed grades outside allocation', async () => {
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
		const { review } = profile;
		assert.ok(VERDICT_IDS.includes(review.verdict));
		[review.project, review.product, review.basis, review.thesis, review.upgrade, review.stop].forEach(bilingual);
		assert.ok(review.refs.length && review.refs.every(key => profile.sources[key]));
		assert.ok(review.insights.length >= 2);
		for (const {title, body, sources} of review.insights) {
			[title, body].forEach(bilingual);
			assert.ok(sources.length && sources.every(key => profile.sources[key]));
		}
		assert.ok(Object.keys(review.ratings).length >= 4);
		assert.ok(!review.ratings.assetReturn);
		for (const [dimension, {grade, reason, sources}] of Object.entries(review.ratings)) {
			assert.ok(Number.isInteger(grade) && anchorText(dimension, grade));
			bilingual(reason);
			assert.ok(sources.length && sources.every(key => profile.sources[key]));
		}
		const inputs = screenInputs(review);
		for (const check of review.checks) {
			bilingual(check.label);
			assert.ok(profile.sources[check.source]);
			assert.ok(Object.keys(check.values).every(key => key in inputs));
			assert.ok(Number.isFinite(screenCase(review, {...inputs, ...check.values}).npv));
		}
		const result = screenCase(review, inputs);
		assert.equal(result.annual.length, review.years);
		assert.ok(result.requiredPrice > 0);
		assert.ok(Math.abs(screenCase(review, {...inputs,price:result.requiredPrice}).npv) < 1e-5);
		assert.ok(Math.abs(screenCase(review, {...inputs,price:result.requiredPrice}).irr - 0.1) < 1e-8);
		assert.ok(Math.abs(screenCase(review, {...inputs,fade:0,hurdle:0}).annualGap -
			(inputs.capex / inputs.years - result.annual[0].cash)) < 1e-6);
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
