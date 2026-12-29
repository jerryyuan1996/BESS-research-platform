import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { publicMarkets } from '../src/markets/registry.js';
import { OFFTAKES, OFFTAKE_REVIEW } from '../src/experience/offtake/evidence.js';
import { settlementChoices } from '../src/experience/offtake/example.js';
import { casesFor } from '../src/storage/disclosures.js';

test('Every public market and the distribution case has dated bilingual owner and lender evidence', () => {
	const ids = [...publicMarkets.map((m) => m.manifest.id), 'nem-sub5'];
	assert.deepEqual(Object.keys(OFFTAKES).sort(), ids.sort());
	assert.match(OFFTAKE_REVIEW, /^\d{4}-\d{2}-\d{2}$/);
	for (const id of ids) {
		const entry = OFFTAKES[id];
		assert.ok(entry.deal && entry.kind && entry.status, id);
		for (const key of ['title', 'terms', 'owner', 'risk', 'proof', ...(entry.contrast ? ['contrast'] : [])]) {
			assert.equal(entry[key].length, 2, id + '/' + key);
			assert.match(entry[key][0], /[a-zA-Z]/);
			assert.match(entry[key][1], /\p{Script=Han}/u);
		}
		assert.ok(entry.sources.length >= (entry.contrast ? 2 : 1), id);
		assert.equal(new Set(entry.sources.map((s) => s.url)).size, entry.sources.length, id);
		for (const { url, label, date } of entry.sources) {
			const target = new URL(url);
			assert.equal(target.protocol, 'https:', id);
			assert.ok(target.pathname.length > 1 && !target.username && !target.password && label, id);
			assert.match(date, /^\d{4}(?:-\d{2}(?:-\d{2})?|–\d{2})?$/);
			if (date.length === 10) assert.ok(date <= OFFTAKE_REVIEW, id);
		}
		if (entry.lesson) assert.ok(casesFor(id).some((d) => d.mode === entry.lesson), id + ' has no local simulator for ' + entry.lesson);
	}
});

test('Each offtake policy link resolves to evidence for that same market in the current public snapshot', () => {
	const root = new URL('../public/data/public/policy/', import.meta.url);
	const read = (file) => JSON.parse(readFileSync(new URL(file, root), 'utf8'));
	const { head } = read('index.json');
	const { instruments } = read('snapshots/' + head + '.json');
	for (const [market, entry] of Object.entries(OFFTAKES)) {
		if (!entry.policy) continue;
		const [id, captions] = entry.policy;
		const record = instruments.find((instrument) => instrument.id === id);
		assert.ok(record?.markets.includes(market), market + ' / ' + id);
		assert.match(captions[0], /[a-zA-Z]/);
		assert.match(captions[1], /\p{Script=Han}/u);
	}
});

test('Evidence distinguishes conditional selections, tenders, signed contracts, mandates and an ended trial', () => {
	assert.equal(OFFTAKES.pjm.status, 'conditional');
	assert.equal(OFFTAKES.pt.status, 'tender');
	assert.equal(OFFTAKES.fr.status, 'signed');
	assert.ok(OFFTAKES.fr.sources.some(({ label }) => label === 'GazelEnergie'));
	assert.match(OFFTAKES.fr.terms[1], /底价和分成比例须查合同/);
	assert.equal(OFFTAKES.nz.status, 'signed');
	assert.match(OFFTAKES.nz.contrast[0], /ended early/);
	assert.equal(OFFTAKES.ie.status, 'mandate');
	assert.equal(OFFTAKES['nem-sub5'].deal === OFFTAKES.nem.deal, false);
	assert.match(OFFTAKES['nem-sub5'].terms[0], /New South Wales/);
	assert.match(OFFTAKES['nem-sub5'].risk[0], /South Australian/);
	assert.match(OFFTAKES['nem-sub5'].contrast[0], /outside this sub-5 MW screen/);
	assert.match(OFFTAKES.jp_hokkaido.deal, /Ishikari/);
	assert.match(OFFTAKES.jp_kyushu.deal, /Ashiya/);
	assert.match(OFFTAKES.se.terms[0], /SE2/);
	assert.match(OFFTAKES.se.risk.join(' ') + OFFTAKES.se.proof.join(' '), /SE3/);
	assert.equal(casesFor('pl').find((d) => d.mode === 'guarantee').termSource, OFFTAKES.pl.sources[1].url);
});

test('The contract exercise explains payment, residual risk and lender checks without scenario amounts', () => {
	assert.equal(settlementChoices.length, 4);
	assert.equal(new Set(settlementChoices.map((entry) => entry.label[0])).size, 4);
	for (const entry of settlementChoices) {
		for (const field of ['label', 'income', 'risk', 'proof']) {
			assert.equal(entry[field].length, 2);
			for (const text of entry[field]) {
				assert.ok(text.length);
				assert.doesNotMatch(text, /[0-9%]/);
			}
		}
	}
	assert.match(settlementChoices[2].risk[0], /loan payment/);
	assert.match(settlementChoices[3].risk[1], /基差风险/);
});
