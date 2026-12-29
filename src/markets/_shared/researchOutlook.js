import { screenCase, screenInputs } from './researchScreen.js';

// The seven readings use the untouched local screen. Changing the calculator
// never changes the evidence, the draft recommendation or a portfolio grade.
const questions = {
	se: {
		need: ['Test the SE2–SE3 bottleneck before buying a spread', '核实 SE2 与 SE3 瓶颈能否支撑价差'],
		competition: ['Compare qualified storage with FCR-N purchases', '把预认证储能与 FCR-N 采购量对比'],
		delivery: ['Reserve extra power in each direction', '两个方向均须留足额外功率'],
		timing: ['Verify the rights secured by the study fee', '核实研究费能换来哪些接网权利'],
		contract: ['Reprice the contract at lower awards in SE3', '按 SE3 较低的中标量重算合同收入'],
		proof: ['SE3 award logs, balancing costs and minimum payments', 'SE3 中标记录、平衡成本与最低付款条款'],
		refs: ['november', 'fcr', 'ffrAward'],
	},
	dk: {
		need: ['Can the battery and solar plant export together?', '电池和光伏能否同时送电？'],
		competition: ['Shared solar connections affect available MW', '光储共用接网点影响可申报功率'],
		delivery: ['Use the western DK1 product and lot size', '按西区 DK1 产品与申报单位测算'],
		timing: ['Confirm additional import rights before buying land', '买地前先核实新增取电权'],
		contract: ['Check which project revenues are pledged', '逐项核实哪些项目收入可用于还贷'],
		proof: ['Signed offtake, connection priority and lender covenants', '已签购电协议、接网顺位与贷款约束'],
		refs: ['grenaa', 'portfolio', 'allocation'],
	},
	fr: {
		need: ['Can a second battery charge alongside Cernay?', '新增电池能与 Cernay 同时充电吗？'],
		competition: ['Separate certified capacity from reservations', '区分认证容量和接网预留量'],
		delivery: ['Check the strict power margin for symmetric bids', '双向报价须满足严格的功率裕度要求'],
		timing: ['Match the connection offer to both directions', '核对要约中的送电和取电权利'],
		contract: ['Verify the winter award for this site', '逐站核验冬季容量中标文件'],
		proof: ['Awarded MW, term, penalties and any optimiser floor', '中标功率、期限、违约扣款及优化商保底'],
		refs: ['auction', 'saleux'],
	},
	nz: {
		need: ['Verify the shared import limit at Glenbrook', '核实格伦布鲁克两期共用的取电上限'],
		competition: ['Compare each new unit at its own node', '按各自节点比较新增机组'],
		delivery: ['Include the cost of charging losses', '计入往返损耗增加的购电成本'],
		timing: ['Confirm phase two metering and dispatch dates', '核实二期计量点和调度起始日'],
		contract: ['Separate cash receipts from avoided fuel costs', '拆分现金收入与节省的燃料费'],
		proof: ['Metered energy, reserve payments and signed third-party sales', '计量电量、备用回款和已签第三方销售合同'],
		refs: ['offers', 'reserve', 'budget'],
	},
};

export function researchOutlook(profile, grid) {
	const { id, review } = profile;
	const q = questions[id];
	const inputs = screenInputs(review);
	const { annual, requiredPrice } = screenCase(review, inputs);
	const unit = review.currency + (review.kind === 'nz-energy' ? '/MWh' : '/MW/h');
	const comparison = review.price.toFixed(2) + ' → ' + requiredPrice.toFixed(2) + ' ' + unit;
	const { current, future } = grid.periods;
	const focus = [...grid.points, ...grid.routes].find(p => p.id === grid.defaultSelectedId);
	const plans = grid.routes.filter(r => r.layer === 'plan');
	const access = review.ratings.gridScarcity || review.ratings.approvalTransparency;
	const saturation = review.ratings.saturation;
	const competition = saturation || { reason: current.thesis, sources: ['ruakaka', 'glenbrook', 'huntly'] };
	const sources = { ...profile.sources };
	for (const item of [...grid.points, ...grid.routes]) {
		sources['grid-' + item.id] = { url: item.sourceUrl, publisher: item.source };
	}
	sources.network = { url: grid.sourceUrl, publisher: grid.source };
	const funding = review.ratings.revenueCertainty;
	const cash = funding?.reason || review.insights[2].body;
	const finding = (status, takeaway, reading, metric, sourceIds) => ({ status, takeaway, reading, metric, sourceIds });
	const power = inputs.power + ' MW / ' + inputs.energy + ' MWh → ' + annual[0].mw + ' MW';
	return {
		marketId: id, asOf: grid.sourceCatalog[0].checkedAt, sources,
		investmentMeaning: review.thesis, whatWouldChange: review.upgrade,
		logics: [
			finding('observed', q.need, focus.note, focus.investor, ['grid-' + focus.id]),
			finding('proxy', q.competition, competition.reason,
				['Qualified MW and actual awards in the same period', '同一时段的合格申报功率与实际中标量'],
				saturation ? saturation.sources : competition.sources.map(key => 'grid-' + key)),
			finding('proxy', q.delivery, review.basis,
				['Design → first-year offer limit · ' + power, '设计规模 → 首年可申报上限 · ' + power], review.refs),
			finding('proxy', ['Test the local sample against a 10% return', '对照当地样本与 10% 回报门槛'],
				review.thesis, ['Default sample → required price · ' + comparison, '默认样本 → 所需价格 · ' + comparison], review.refs),
			finding('gap', q.timing, access.reason, profile.sections.find(s => s.id === 'grid').check, access.sources),
			finding('gap', q.contract, cash, q.proof, [...new Set([...q.refs, ...(funding?.sources || [])])]),
			finding('proxy', future.kicker, future.thesis, future.implication, ['network', ...plans.map(p => 'grid-' + p.id)]),
		].map((logic, i) => ({ ...logic, id: 'L' + (i + 1) })),
	};
}
