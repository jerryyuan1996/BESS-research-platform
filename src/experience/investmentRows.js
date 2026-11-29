import { HOME_BRIEFING } from '../briefing/homeData.js';
import { NEM_SUB5_REFERENCE } from '../opportunities/nemDistributionReference.js';

const nemDistribution = {
	...NEM_SUB5_REFERENCE,
	referenceOnly: true,
	label: ['South Australia distribution storage · Sub-5 MW · Aggregated trading', '南澳配网储能｜Sub-5 MW · 聚合交易'],
	why: [
		'Screen a standalone distribution battery against SA1 prices and SAPN charges. The result depends on contracted two-way limits and aggregator settlement terms.',
		'以 SA1 电价及 SAPN 费率筛选独立配网储能。经济性取决于合同约定的双向限额及聚合商结算条款。',
	],
	action: {
		text: [
			'Consider ready-to-build entry once an effective SAPN agreement and written capacity allocation establish usable import and export rights. Verify the full connection-fee receipt, validity and market access before committing.',
			'SAPN 接入协议生效且容量分配文件确认可用充放电权后，可考虑在具备开工条件时入场。投入前核验全额连接费凭证、文件有效期和市场准入。',
		],
	},
	econ: { priced: false },
};

const nemUtilityLabel = ['NEM utility-scale storage · long-term tender contract · 4h', 'NEM 大型储能｜长期招标合同 · 4 小时'];

/** Governed route definitions are selectable as references even when another
 * investor's lens owns the recommendation; no call is borrowed across lenses. */
export function investmentRowsFor(row, lens = 'infraFund') {
	const calls = HOME_BRIEFING.lenses[lens]?.rows || [];
	const plays = Object.values(HOME_BRIEFING.plays)
		.filter((p) => p.market === row.id)
		.map((play) => (play.id === 'nem-ltda-4h' ? { ...play, label: nemUtilityLabel } : play));
	if (row.id === 'nem') plays.push(nemDistribution);
	const rows = plays.length
		? plays.map((play) => {
				if (play.id === row.play?.id) return play === row.play ? row : { ...row, play };
				const call = calls.find((r) => r.market === row.id && r.play === play.id);
				return {
					...call,
					id: row.id,
					market: row.market,
					play,
					econ: play.econ || {},
					stage: play.referenceOnly ? null : call?.stage || 'ready-to-build',
					call: call?.call || 'reference',
					referenceOnly: !call,
				};
			})
		: [row];
	if (!['pjm', 'ercot', 'caiso'].includes(row.id)) return rows;
	return rows.flatMap((r) =>
		['non-feoc', 'chinese'].map((supplyCase) => ({
			...r,
			supplyCase,
			caseLabel:
				supplyCase === 'chinese'
					? ['Chinese DC block · no credit', '中国电池舱 · 无抵免']
					: ['Non-FEOC DC block · model tax credit', '非 FEOC 电池舱 · 模型抵免'],
		})),
	);
}
