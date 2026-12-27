import { gradeByFifths } from '../comparison/returnGrades.js';
import { BASIS, DIMENSIONS, anchorText, effectiveGrade } from '../governance/investability.js';
import { researchMarkets } from '../markets/research.js';
import { boardViewFor } from '../markets/viewBoard.js';

// Describe the adverse end of each scale. The investment grades run in the
// opposite direction, with 5 representing the most favourable conditions.
const labels = {
	assetReturn: ['Low returns', '回报偏低'],
	revenueCertainty: ['Unsecured revenue', '收入未锁定'],
	capitalAtRisk: ['Capital at risk', '前期资本'],
	approvalTransparency: ['Unclear approvals', '审批不透明'],
	timeToRevenue: ['Late revenue', '收入延迟'],
	gridScarcity: ['Grid constraints', '并网受限'],
	foreignEntry: ['Entry barriers', '外资准入'],
	supplyChainOrigin: ['Origin rules', '原产地限制'],
	policyStability: ['Rule changes', '政策变动'],
	demandGrowth: ['Weak demand', '需求疲弱'],
	saturation: ['Saturation', '市场饱和'],
	debtAvailability: ['Credit constraints', '融资受限'],
	exitLiquidity: ['Illiquid exit', '退出困难'],
	scaleRepeatability: ['Limited growth', '扩张受限'],
};

export const riskColumns = DIMENSIONS.map(({ id, question }) => ({ id, label: labels[id], question }));

function riskCells(grades, ranking, on) {
	const cells = {};
	for (const { id } of riskColumns) {
		const stored = grades?.[id];
		// Match entry/assessment.js. A card return can refresh a derived grade
		// only. The effective grade still depends on the review date.
		const ranked = id === 'assetReturn' && stored?.basis === BASIS.DERIVED && ranking;
		const { grade, applied } = effectiveGrade(ranked ? { ...stored, grade: ranked.grade } : stored, on);
		const cell = { risk: grade == null ? null : 6 - grade, grade, anchor: anchorText(id, grade), applied };
		if (id === 'assetReturn' && grade != null) {
			if (ranked && !applied) {
				cell.rank = ranked.rank;
				cell.count = ranked.count;
			} else {
				// A separate grade can differ from the current model quintile.
				cell.anchor = ['The recorded return grade applies here.', '此处沿用已记录的资产回报评级。'];
			}
		}
		cells[id] = cell;
	}
	return cells;
}

/** Pass the full opportunity set before any display filters or sorting.
 * All priced cards enter the benchmark, including markets without grades. */
export function riskMatrix(rows, on) {
	const ranks = gradeByFifths(rows.map((row) => [row.id, row.investment?.holdIRR ?? row.econ?.hold]));
	const modelled = rows.map(({ id, labels, market, region }) => ({
		id,
		name: labels || market.manifest.name,
		slug: market.manifest.slug,
		region,
		cells: riskCells(boardViewFor(id)?.grades, ranks[id], on),
	}));
	const research = researchMarkets.map(({ id, name, slug, region }) => ({
		id,
		name,
		slug,
		region,
		cells: riskCells(null, null, on),
	}));
	return [...modelled, ...research];
}
