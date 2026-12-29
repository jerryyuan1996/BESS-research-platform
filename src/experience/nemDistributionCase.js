import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { NEM_SUB5_REFERENCE } from '../opportunities/nemDistributionReference.js';
import { networkReplay, sa1CycleReplay } from '../opportunities/nemNetworkReplay.js';
import { link, sectionTitle } from './chrome.js';
import { marketResearchLink } from './marketResearchLink.js';
import { tradingExercise } from './marketStrategy.js';
import { offtakePanel, unpricedReview } from './offtake/panel.js';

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
	return h(
		'div',
		{ id: 'overview' },
		marketResearchLink(row.id, 'grid'),
		h(
			'section',
			{ id: 'tariff-replay', class: 'ix-section' },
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
			tradingExercise(row.market),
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
			offtakePanel('nem-sub5', ['Distribution study · unpriced', '配网研究 · 暂不定价']),
		),
		unpricedReview('nem-sub5'),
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
					'Feeder and transformer constraints can limit dispatch, even when the site has a connection agreement.',
					'即使已签接入协议，馈线及变压器容量仍可能限制调度。',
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
