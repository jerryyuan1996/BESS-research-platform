import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { NEM_SUB5_REFERENCE } from '../opportunities/nemDistributionReference.js';
import { networkReplay, sa1CycleReplay } from '../opportunities/nemNetworkReplay.js';
import { link, metric, sectionTitle } from './chrome.js';

const SA_SOURCES = {
	prices: 'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/data-nem/aggregated-data',
	exemption:
		'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/participate-in-the-market/registration/exemption-from-registering-as-a-generator-in-the-nem',
	aggregation:
		'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/participate-in-the-market/registration/register-as-a-small-generation-aggregator-sga-in-the-nem',
	constraints: 'https://www.sapowernetworks.com.au/connections/connect-solar-and-ev-chargers/large-embedded-generation/',
	market: 'https://www.aemo.com.au/newsroom/media-release/qed-q3-2026',
};

const source = (url, label) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, L(label));

export function nemDistributionCase(row) {
	const { powerMW, hours } = NEM_SUB5_REFERENCE;
	const size = `${powerMW} MW / ${powerMW * hours} MWh`;
	const grid = `/markets/${row.market.manifest.slug}/grid?play=${row.play.id}`;
	return h(
		'div',
		{ id: 'overview' },
		h(
			'section',
			{ id: 'decision', class: 'ix-section ix-panel ix-decision-panel ic-decision-panel' },
			sectionTitle(['SOUTH AUSTRALIA · SA1', '南澳 · SA1'], ['Investment decision', '投资判断']),
			h(
				'div',
				{ class: 'ic-decision-returns' },
				metric(['Reference battery', '参考储能'], size, ['Standalone screening design', '独立储能筛选原型']),
				metric(['Asset stage', '资产阶段'], L(['Reference only', '参考方案'])),
				metric(['Financing and project IRR', '融资与项目 IRR'], L(['Pending evidence', '待核验']), [
					'Pending site costs, the two-way operating envelope, aggregation terms and lender sizing.',
					'待核验场址成本、双向运行边界、聚合条款和贷款额度。',
				]),
			),
			h('p', {}, L(row.play.action.text)),
			link(grid, ['Grid connection, charges and regional constraints ↗', '并网、费用与区域约束 ↗'], 'ix-text-link', {
				'data-market-research': 'grid',
				'data-market': row.id,
			}),
		),
		h(
			'section',
			{ id: 'revenue', class: 'ix-section' },
			sectionTitle(['REVENUE', '收入'], ['SA1 trading and network charges', 'SA1 交易与配网费用']),
			h(
				'p',
				{},
				L([
					'The aggregator settles metered purchases and sales under its agreement. Underwrite energy arbitrage after charging cost, applicable loss factors, network charges and the aggregation fee. Add contingency FCAS only when the plant has AEMO ancillary service unit approval and reserved headroom.',
					'聚合商按协议结算计量购电和售电。电能套利须扣除充电成本、适用线损、配网费和聚合费。设备取得 AEMO 辅助服务单元资格并预留功率后，才计入事故备用类调频服务。',
				]),
			),
			h(
				'p',
				{},
				L([
					'Confirm the AEMO standing exemption criteria or obtain applicable registration or exemption, then confirm connection-point classification, metering and who buys and sells power. The reference uses equal charge and discharge capability. Confirm import and export separately at the meter, including any time-varying limit.',
					'核实 AEMO 常设豁免条件，或取得适用的注册或豁免，再确认接入点分类、计量和购售电责任。参考原型按对称充放电功率测算，项目须分别核验计量点进出功率及分时限额。',
				]),
			),
			h(
				'p',
				{ class: 'ix-caption' },
				source(SA_SOURCES.prices, ['AEMO price data', 'AEMO 电价数据']),
				' · ',
				source(SA_SOURCES.exemption, ['AEMO registration exemption', 'AEMO 注册豁免']),
				' · ',
				source(SA_SOURCES.aggregation, ['AEMO small resource aggregation', 'AEMO 小资源聚合']),
			),
			sa1CycleReplay({ importMW: powerMW, exportMW: powerMW, energyMWh: powerMW * hours }),
			h(
				'details',
				{ class: 'ix-details' },
				h('summary', {}, L(['Explore SAPN network tariffs', '展开 SAPN 配网费率'])),
				networkReplay(null, { distributor: 'sapn' }),
			),
			link(
				`/investment-lab?market=${row.id}&opportunity=${row.play.id}#special-opportunity`,
				['Open the generic Sub-5 investment comparison ↗', '打开通用 Sub-5 投资比较 ↗'],
				'ix-text-link',
			),
		),
		h(
			'section',
			{ id: 'downside', class: 'ix-section' },
			sectionTitle(['REGIONAL RISK', '地区风险'], ['What limits the South Australia case?', '南澳方案的约束在哪里？']),
			h(
				'p',
				{},
				L([
					'SA1 offers spread between low-price renewable hours and evening scarcity. More battery discharge can compress evening prices. Import limits can prevent charging when energy is cheap, and export limits can cut sales in high-price intervals. Demand charges can absorb part of the remaining spread.',
					'SA1 新能源富余时段的低价与晚间紧缺高价形成价差。更多储能放电可能压低晚间价格。进线限额会少充低价电，出线限额会少卖高价电，需量费还会侵蚀剩余价差。',
				]),
			),
			h(
				'p',
				{},
				L([
					'At 33 kV, local netting, dispatch priority and exposure to upstream constraints still depend on the connection, settlement and operating arrangements. Confirm feeder, transformer and upstream limits, contractual curtailment and applicable loss factors separately.',
					'33 kV 接入下，本地抵销、出清顺序和上游约束仍由接入、结算和运行安排决定。须分别核验馈线、变压器及上游限额、合同限运条款和适用线损系数。',
				]),
			),
			h(
				'p',
				{ class: 'ix-caption' },
				source(SA_SOURCES.market, ['AEMO quarterly market dynamics', 'AEMO 季度市场动态']),
				' · ',
				source(SA_SOURCES.constraints, ['SAPN connection constraints', 'SAPN 接入约束']),
			),
		),
	);
}
