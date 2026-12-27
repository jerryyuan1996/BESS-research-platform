import test from 'node:test';
import assert from 'node:assert/strict';
import { riskColumns, riskMatrix } from '../src/experience/riskMatrixModel.js';
import { DIMENSION_IDS, anchorText, effectiveGrade } from '../src/governance/investability.js';
import { researchMarkets } from '../src/markets/research.js';
import { boardMarketIds, boardViewFor } from '../src/markets/viewBoard.js';
import { manifest as netherlands } from '../src/markets/nl/manifest.js';

const on = '2026-12-27';
const card = (id, holdIRR) => ({
	id,
	market: { manifest: id === 'nl' ? netherlands : { name: [id, id], slug: id } },
	region: 'europe',
	investment: { holdIRR },
});

test('the heatmap presents all investment dimensions in both languages and keeps a single Dutch row', () => {
	assert.deepEqual(riskColumns.map((col) => col.id), DIMENSION_IDS);
	assert.equal(riskColumns.length, 14);
	for (const { label, question } of riskColumns) {
		for (const pair of [label, question]) {
			assert.match(pair[0], /[a-z]/i);
			assert.match(pair[1], /\p{Script=Han}/u);
		}
	}
	const cards = [...boardMarketIds(), 'es', 'ca_on', 'sa'].map((id) => card(id, null));
	const rows = riskMatrix(cards, on);
	assert.equal(new Set(rows.map((row) => row.id)).size, rows.length);
	assert.deepEqual(rows.map((row) => row.id), [...cards.map((row) => row.id), ...researchMarkets.map((m) => m.id)]);
	const nl = rows.find((row) => row.id === 'nl');
	assert.deepEqual(nl.name, netherlands.name);
	assert.equal(nl.slug, 'netherlands');
	assert.equal(nl.region, 'europe');
	const labels = ['Dutch market', '荷兰市场'];
	assert.deepEqual(riskMatrix([{ ...card('nl', null), labels }], on)[0].name, labels);
});

test('risk reverses effective grades and keeps their published descriptions', () => {
	const rows = riskMatrix(boardMarketIds().map((id) => card(id, null)), on);
	for (const { id, cells } of rows) {
		const grades = boardViewFor(id)?.grades;
		if (!grades) continue;
		for (const key of DIMENSION_IDS) {
			const { grade, applied } = effectiveGrade(grades[key], on);
			assert.equal(cells[key].risk, 6 - grade);
			assert.equal(cells[key].grade, grade);
			assert.equal(cells[key].applied, applied);
			if (key !== 'assetReturn') assert.deepEqual(cells[key].anchor, anchorText(key, grade));
		}
	}
});

test('the return benchmark includes priced but ungraded cards, excludes missing values and preserves analyst grades', () => {
	const rows = [card('fi', 0.5), card('ca_on', 0.4), card('nl', 0.3), card('gb', 0.2), card('sa', NaN)];
	rows.push({ ...card('it', undefined), econ: { hold: 0.1 } });
	const [fi, ca, nl, gb, sa, it] = riskMatrix(rows, on);
	assert.equal(fi.cells.assetReturn.grade, boardViewFor('fi').grades.assetReturn.grade);
	assert.equal(fi.cells.assetReturn.rank, undefined);
	assert.equal(ca.cells.assetReturn.risk, null);
	assert.equal(sa.cells.assetReturn.risk, null);
	assert.deepEqual(nl.cells.assetReturn, {
		grade: 3, risk: 3, rank: 3, count: 5, applied: false, anchor: anchorText('assetReturn', 3),
	});
	assert.equal(gb.cells.assetReturn.rank, 4);
	assert.equal(it.cells.assetReturn.risk, 5);
	assert.equal(riskMatrix([card('nl', null)], on)[0].cells.assetReturn.grade, boardViewFor('nl').grades.assetReturn.grade);
});

test('the held layer applies through its review date and then lapses', () => {
	const cell = (date) => riskMatrix([card('wa', null)], date)[0].cells.capitalAtRisk;
	const { grade, held } = boardViewFor('wa').grades.capitalAtRisk;
	const tomorrow = new Date(held.reviewBy);
	tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
	const after = cell(tomorrow.toISOString().slice(0, 10));
	assert.equal(cell(held.reviewBy).applied, true);
	assert.equal(cell(held.reviewBy).risk, 6 - held.grade);
	assert.equal(after.applied, false);
	assert.equal(after.risk, 6 - grade);
	assert.throws(() => cell(undefined), /evaluation date/);
});

test('unrated cells have no implicit risk, score, rank or anchor and retain market navigation', () => {
	const [sa, ...research] = riskMatrix([card('sa', null)], on);
	assert.deepEqual(research.map(({ id, name, slug, region }) => ({ id, name, slug, region })),
		researchMarkets.map(({ id, name, slug, region }) => ({ id, name, slug, region })));
	for (const row of [sa, ...research]) {
		assert.deepEqual(Object.keys(row.cells), DIMENSION_IDS);
		for (const cell of Object.values(row.cells)) {
			assert.deepEqual(cell, { risk: null, grade: null, anchor: null, applied: false });
		}
	}
});
