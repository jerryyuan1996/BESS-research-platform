import { HOME_BRIEFING } from '../briefing/homeData.js';

/** Each cohort keeps its own call. Only the selected row owns the financial case. */
export function storyRowsFor(row, lens = 'infraFund') {
	if (!['it', 'pl'].includes(row.id)) return [row];
	const rows = HOME_BRIEFING.lenses[lens]?.rows || [];
	const own = rows.filter((r) => r.market === row.id);
	const project = (r) => {
		if (r.play === row.play?.id) return row;
		const play = HOME_BRIEFING.plays[`${row.id}/${r.play}`];
		return { ...r, id: row.id, market: row.market, play, econ: play?.econ || {} };
	};
	return row.id === 'it' ? own.map(project) : [row, ...own.filter((r) => r.play !== row.play?.id).map(project)];
}
