import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { products } from '../src/storage/products.js';
import { example, choices } from '../src/storage/cases.js';
import { refs } from '../src/storage/sources.js';
import { readings } from '../src/storage/evidence.js';
import { sample } from '../src/storage/sample.js';
import { guide, localChecks } from '../src/storage/contractGuide.js';
import { disclosures, casesFor } from '../src/storage/disclosures.js';
import { scenarios, settle, structures, payoff, readHedge, shareHedge, readInputs, shareInputs } from '../src/storage/settlement.js';

const zh = (s) => s,
	en = (_, s) => s;
const row = (id, choice = choices[id], t = zh) => example(id, choice, t);
const num = (c) => Number(c.value.replaceAll(',', '').replace('−', '-'));

test('the teaching samples stay separate from returns and retain the observed price periods', () => {
	assert.equal(sample.sourceCommit, 'c1c397dd0b260059fff4cc66d865a603a4f2212f');
	assert.deepEqual(
		sample.week.map((d) => d.length),
		Array(7).fill(24),
	);
	assert.equal(sample.powe * sample.dur, sample.ener);
	assert.equal(sample.countries.length, 17);
	assert.equal(sample.raw.dc.length, 6);
	for (const [name, n, step, first, last, mwh] of [
		['sa', 288, 5, 156, 228, 1],
		['jp', 48, 30, 24, 36, 5],
	]) {
		assert.deepEqual(
			sample.raw[name].map((v) => v.day),
			[22, 23, 24, 25],
		);
		for (const [k, day] of sample.raw[name].entries()) {
			assert.equal(day.a.length, n);
			assert.equal(day.flag.length, n);
			const c = row(name === 'sa' ? 0 : 1, k);
			assert.ok(Math.abs(num(c) - mwh * (0.9 * day.a[last] - day.a[first])) < 0.051);
			assert.equal((c.frame(first).p * step) / 60, -mwh);
			assert.ok(Math.abs((c.frame(last).p * step) / 60 - 0.9 * mwh) < 1e-9);
		}
	}
	assert.deepEqual([num(row(0, 1)), num(row(0, 3))], [130.97, -168.88]);
});
test('both languages expose the same ten trading cases, data and research references', () => {
	assert.equal(new Set(products).size, 10);
	for (let id = 0; id < products.length; id++) {
		for (let k = 0; k < row(id).options.length; k++) {
			const a = row(id, k),
				b = row(id, k, en);
			assert.equal(a.value, b.value);
			assert.deepEqual(a.plot.y, b.plot.y);
			assert.equal(a.flow.length, 3);
			assert.notEqual(a.title, b.title);
			for (const key of [a.refs, readings(zh)[a.finding][4]].join(' ').split(' ').filter(Boolean))
				assert.match(refs[key][1], /^https:\/\//);
			for (const [i, y] of a.plot.y.entries()) {
				assert.ok(Number.isFinite(y));
				assert.ok(Number.isFinite(a.frame(i).p));
			}
		}
	}
});
test('availability, activation, congestion and reactive headroom retain distinct settlement bases', () => {
	const options = (id) => row(id).options.map((_, k) => num(row(id, k)));
	assert.deepEqual(options(2), [0, 120, 240]);
	assert.deepEqual(options(3), [261, 261, 261]);
	assert.ok(row(3, 0).frame(16).p > 0 && row(3, 2).frame(16).p < 0);
	assert.equal(Math.abs(row(3, 1).frame(16).p), 0);
	assert.deepEqual(options(4), [93.2, 230, 178.8]);
	assert.deepEqual(options(5), [234.9, 215, 34.9]);
	assert.deepEqual(options(6), [10, 8, 6, 0]);
	assert.deepEqual(options(7), [10, 11, 11]);
	assert.equal(row(7, 1).account.paid, 0);
	assert.deepEqual(options(8).slice(0, 3), [33.3, 66.7, 100]);
	assert.equal(row(8, 3).value, '—');
	assert.deepEqual(options(9), [4000, 2000, 0]);
	// The former German fee lesson now belongs to Financial products.
	for (const net of [30, 60, 90]) {
		const result = settle('toll', { net }, 100);
		assert.equal(result.owner, 50);
		assert.equal(result.counterparty, net - 50);
	}
	assert.ok(readFileSync(new URL('../public/licenses/three.txt', import.meta.url), 'utf8').includes('MIT License'));
});

import { markets } from '../src/markets/registry.js';
import { mandates } from '../src/storage/localMandates.js';
import { strategy } from '../src/storage/strategy.js';
import { localDays } from '../src/storage/priceExercise.js';

test('a signed deal only enables its own local product, with distinct evidence and terms', () => {
	const ids = markets.map(({ manifest }) => manifest.id).sort();
	assert.deepEqual(Object.keys(localChecks(en)).sort(), ids);
	assert.equal(new Set(disclosures.map((d) => d.market + '/' + d.mode)).size, disclosures.length);
	assert.deepEqual(new Set(disclosures.map((d) => d.mode)), new Set(structures));
	for (const item of disclosures) {
		assert.ok(ids.includes(item.market));
		assert.match(item.url, /^https:\/\//);
		assert.ok(item.parties && item.year);
		assert.ok(item.fact.every(Boolean));
		assert.notEqual(...item.fact);
	}
	for (const id of ids) {
		assert.ok(localChecks(zh)[id]);
		assert.notEqual(localChecks(zh)[id], localChecks(en)[id]);
		for (const { mode, market } of casesFor(id)) {
			assert.equal(market, id);
			for (const field of ['name', 'how', 'bank', 'risk', 'outlook']) {
				assert.ok(guide(en, id)[mode][field]);
				assert.notEqual(guide(en, id)[mode][field], guide(zh, id)[mode][field]);
			}
		}
	}
	const modes = (id) =>
		casesFor(id)
			.map((c) => c.mode)
			.sort();
	assert.deepEqual(modes('gb'), ['floor', 'index', 'toll']);
	assert.deepEqual(modes('de'), ['dayAhead', 'toll', 'virtual']);
	assert.deepEqual(modes('fi'), ['floor']);
	assert.deepEqual(modes('nem'), ['virtual']);
	assert.deepEqual(modes('wa'), []);
	assert.deepEqual(modes('jp_tokyo'), []);
	assert.match(casesFor('jp_kyushu')[0].parties, /Ashiya/);
	assert.match(casesFor('jp_hokkaido')[0].parties, /Ishikari/);
	assert.notEqual(guide(en, 'de').dayAhead.floating, guide(en, 'es').dayAhead.floating);
});

test('each plotted segment matches the owner settlement, including the floor kink and swap basis', () => {
	for (const mode of structures) {
		for (const coverage of [0, 35, 100]) {
			for (const row of scenarios) {
				const { points, field, pivot, x, owner } = payoff(mode, row, coverage);
				assert.equal(x, row[field]);
				assert.equal(owner, settle(mode, row, coverage).owner);
				assert.equal(points[1].owner, points[1].site);
				for (let v = -30; v <= 120; v += 5) {
					const [a, b] = v < pivot ? points : points.slice(1);
					const interpolated = a.owner + ((v - a.x) / (b.x - a.x)) * (b.owner - a.owner);
					const actual = settle(mode, { ...row, [field]: v }, coverage).owner;
					assert.ok(Math.abs(interpolated - actual) < 1e-8);
				}
			}
		}
	}
	assert.deepEqual(
		payoff('index', scenarios[2], 100).points.map((p) => p.site),
		[30, 30, 30],
	);
	assert.equal(payoff('floor', scenarios[0], 100).pivot, 40);
});

test('shared finance controls accept only in-range quantities on the slider steps', () => {
	for (const values of scenarios) {
		const sample = { coverage: 75, values };
		assert.deepEqual(readInputs(shareInputs(sample)), sample);
	}
	for (const invalid of [null, '', '1,2', '110,20,30,40,50', '100,25,-40,60,45', '20,25,30,41,50', '35,50,<,0,50']) {
		assert.equal(readInputs(invalid), null);
	}
});

test('alternative contracts allocate a single trading result, including negative and partial settlements', () => {
	for (const mode of structures) {
		for (const row of [...scenarios, { ...scenarios[0], net: -25 }]) {
			for (const pct of [0, 35, 80, 100]) {
				const { owner, counterparty } = settle(mode, row, pct);
				assert.ok(Math.abs(owner + counterparty - row.net) < 1e-8);
				if (!pct) assert.equal(owner, row.net);
			}
		}
	}
	const owner = (mode, row, pct = 100) => settle(mode, row, pct).owner;
	assert.equal(owner('toll', scenarios[0]), 50);
	assert.equal(owner('toll', scenarios[1], 80), 45);
	assert.equal(owner('merchant', { net: -25 }), -25);
	assert.equal(owner('merchant', scenarios[0]), 54);
	assert.equal(owner('floor', scenarios[1]), 40);
	assert.equal(owner('floor', scenarios[0]), 54);
	assert.equal(owner('index', scenarios[2]), -10);
	assert.equal(owner('index', scenarios[2], 50), 10);
	assert.equal(owner('dayAhead', scenarios[2]), 55);
	assert.equal(owner('virtual', scenarios[2]), -5);
});

test('each market has a bilingual product, primary source and desk-specific exercise', () => {
	const ids = markets.map(({ manifest }) => manifest.id);
	assert.deepEqual(Object.keys(mandates).sort(), ids.sort());
	for (const { manifest } of markets) {
		const details = mandates[manifest.id];
		assert.match(details.source[1], /^https:\/\//);
		for (const pair of [details.thesis, details.product, details.test]) {
			assert.ok(pair[0] && pair[1]);
			assert.notEqual(pair[0], pair[1]);
		}
		if (['nem', 'fi', 'gb', 'de', 'jp_tokyo'].includes(manifest.id)) continue;
		const options = strategy(manifest, 0, en).options;
		const results = new Set();
		for (let j = 0; j < options.length; j++) {
			const row = strategy(manifest, j, en);
			const translated = strategy(manifest, j, zh);
			results.add(row.amount);
			assert.ok(Number.isFinite(row.amount));
			assert.deepEqual(row.plot.y, translated.plot.y);
			assert.equal(row.value, translated.value);
			assert.notEqual(row.title, translated.title);
			for (const [i, p] of row.plot.y.entries()) {
				const frame = row.frame(i);
				assert.equal(frame.p, p);
				assert.equal(frame.reverse, p < 0);
				assert.ok(frame.soc >= 0 && frame.soc <= 1 && Math.abs(p) <= 10);
				assert.ok(frame.at && frame.power && frame.read);
			}
		}
		assert.equal(results.size, options.length);
	}
});

test('delivery, commitments, reserve offers and indexed spreads test distinct constraints', () => {
	const results = (id) => [0, 1, 2, 3].map((i) => strategy({ id, name: [id, id] }, i, en).amount);
	assert.deepEqual(results('wa'), [10, 40 / 7, 5, 40 / 12]);
	assert.deepEqual(results('pjm'), [10, 40 / 6, 5, 4]);
	assert.deepEqual(results('ercot'), [10, 7, 4, 0]);
	assert.deepEqual(results('sa'), [10, 5, 0, -10]);
	assert.deepEqual(results('jp_hokkaido'), [-14.5, -1, 8, 35]);
});

test('price exercises reject mismatched zones, unsupported units, partial dates and future dispatch', () => {
	const id = 'jp_kyushu';
	const start = Date.UTC(2026, 1, 1, 15);
	const sample = {
		schemaVersion: 1,
		authority: 'observed',
		marketId: id,
		datasetId: 'jp-kyushu-jepx',
		units: { price: 'JPY/MWh' },
		coverage: { resolution: 'PT30M' },
		fetchedAt: new Date(start + 86400000).toISOString(),
		source: { url: 'https://example.com', attribution: 'Test' },
		series: Array.from({ length: 96 }, (_, i) => ({ t: new Date(start + i * 1800000).toISOString(), v: i })),
	};
	const days = localDays(sample, id);
	assert.equal(days.length, 1);
	assert.equal(days[0][0], '2026-02-02');
	assert.equal(days[0][1].length, 48);
	assert.equal(days[0][1][0].slot, '00:00');
	assert.deepEqual(localDays(sample, 'jp_hokkaido'), []);
	assert.deepEqual(localDays({ ...sample, series: sample.series.slice(1) }, id), []);
	assert.deepEqual(localDays({ ...sample, units: { price: 'USD/MWh' } }, id), []);
});

test('three-party cash is conserved across floor references, capacity treatment, coverage and expiry', () => {
	const values={net:20,index:25};
	for(const [basis,additive,expected] of [['actual',false,30],['actual',true,37.5],['indexed',false,27.5],['indexed',true,32.5]]){
		const terms={basis,additive,floor:30,capacity:7.5};
		const full=settle('guarantee',values,100,terms);
		assert.equal(full.owner,expected);
		assert.equal(full.owner+full.counterparty,27.5);
		assert.equal(settle('guarantee',values,50,terms).owner,27.5+full.change/2);
		assert.equal(settle('guarantee',values,0,terms).owner,27.5);
		assert.equal(settle('guarantee',values,100,{...terms,active:false}).owner,27.5);
		assert.equal(settle('guarantee',{net:40,index:36},100,terms).owner,47.5);
		assert.equal(settle('guarantee',values,100,{...terms,capacity:0}).owner,basis==='indexed'?25:30);
		const line=payoff('guarantee',values,80,terms);
		assert.equal(line.field,basis==='indexed'?'index':'net');
		assert.equal(line.pivot,additive?30:22.5);
		for (const point of line.points) {
			const sample={...values,[line.field]:point.x};
			assert.equal(point.owner,settle('guarantee',sample,80,terms).owner);
			assert.equal(point.site,sample.net+terms.capacity);
		}
		const shared={...terms,capacity:10};
		assert.deepEqual(readHedge(shareHedge(shared)),shared);
	}
	for(const raw of ['v2,actual,inside,40,10','v1,actual,inside,0,10','v1,indexed,additive,50,-5','v1,actual,inside,35,4','v1,indexed,inside,45,35'])assert.equal(readHedge(raw),null);
});

test('an indexed floor can leave the owner short after a missed spike or trading loss', () => {
	const receipts = (basis, net, index, additive=false, active=true) =>
		settle('guarantee', { net, index }, 100, { basis, additive, floor:30, capacity:7.5, active }).owner;
	for (const additive of [false,true]) {
		assert.equal(receipts('actual',20,20,additive),receipts('indexed',20,20,additive));
		assert.equal(receipts('indexed',20,36,additive),27.5);
		assert.equal(receipts('actual',-10,36,additive),additive ? 37.5 : 30);
		assert.equal(receipts('indexed',-10,36,additive),-2.5);
		assert.equal(receipts('actual',-10,36,additive,false),-2.5);
	}
});
