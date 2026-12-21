import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';

// Qualitative reading of the commercial and grid risks already identified in
// the market files. Do not turn them into odds or simulated price changes.
const risks = {
	it: [
		['A capacity award may cover less power than the plant can deliver.', '容量合同认可的功率可能低于电站实际可交付功率。'],
		['A delayed grid connection can put the contracted delivery date at risk.', '并网推迟可能导致项目错过合同交付期。'],
		[
			'Transferring dispatch rights can limit the trading income retained by the owner.',
			'让渡调度权会限制业主可保留的交易收益。',
		],
	],
	gb: [
		[
			'A weaker toll offer at renewal could leave more income exposed to trading.',
			'租赁合同续签价格走低，项目会更依赖交易收益。',
		],
		['Changes to the connection queue can delay energisation.', '并网排位调整可能推迟送电。'],
		['New batteries competing for frequency response can drive down fees.', '新增储能争夺调频服务订单，可能压低服务费。'],
	],
	fi: [
		['More supply in reserve auctions can depress clearing prices.', '备用市场供给增加，可能压低出清价格。'],
		[
			'A floor may exclude hours when the battery fails an availability test.',
			'电站未达到可用率要求时，保底条款可能不覆盖相应时段。',
		],
		['Grid priority can change before the connection date is secured.', '并网日期落实前，接入优先顺序可能调整。'],
	],
	de: [
		['Connection works and network charges can exceed the initial quote.', '接入工程和电网费用可能超出初始报价。'],
		['A narrower intraday spread leaves less margin after losses.', '日内价差收窄后，扣除充放电损耗的利润空间会缩小。'],
		['The owner may retain little upside under the dispatch contract.', '调度合同可能限制业主分享额外交易收益。'],
	],
	pl: [
		['A change of control may require consent to keep the grant.', '控制权变更可能需要另行批准才能保留补助。'],
		['A capacity obligation can constrain trading during stressed periods.', '用电紧张时，容量履约要求可能限制自主交易。'],
		['Grid delays can jeopardise delivery or grant milestones.', '并网延误可能影响交付或补助拨付节点。'],
	],
	ro: [
		['A grant may not transfer with the project.', '项目转让时，补助资格可能无法一并转移。'],
		['Connection delays may prolong the guarantee or put it at risk.', '并网延误可能延长保函占用期，甚至触发索赔。'],
		[
			'Without a binding floor, narrower day-ahead spreads hit income directly.',
			'缺少有效保底合同时，日前价差收窄会直接影响收入。',
		],
	],
	ie: [
		['Accredited capacity may fall short of nameplate power.', '经认可的容量可能低于铭牌功率。'],
		['A long dispatch call can exhaust stored energy before the obligation ends.', '连续调度可能在履约结束前耗尽可用电量。'],
		['Competition for system services can reduce clearing prices.', '系统服务市场竞争加剧，可能压低出清价格。'],
	],
	es: [
		[
			'More batteries charging together can narrow the midday-to-evening spread.',
			'更多储能集中充电，可能压缩午间至晚间的价差。',
		],
		['Grid access may limit charging during periods of abundant solar power.', '光伏出力充足时，并网条件可能限制充电。'],
		['Late commissioning can delay or jeopardise grant payments.', '投运延误可能导致补助延期拨付或失去资格。'],
	],
	wa: [
		['Fewer capacity credits would reduce payments for peak availability.', '获分配的容量额度减少，会降低高峰可用容量收入。'],
		['A local export constraint can prevent delivery at the peak.', '当地送出受限，可能影响高峰履约。'],
		['A minority stake can limit control over distributions and exit.', '少数股权可能限制对分红和退出安排的控制。'],
	],
	nem: [
		['The support contract may exclude part of the project’s market losses.', '支持合同可能无法覆盖全部市场收入缺口。'],
		['Congestion can restrict discharge at the hours of highest value.', '网络拥堵可能限制高价时段放电。'],
		['More storage competing in evening peaks can compress trading margins.', '储能集中在晚高峰放电，可能压缩交易利润。'],
	],
	nl: [
		["The network can restrict charging in the cheapest hours.","最便宜的充电时段可能恰好受电网限制。"],
		["A toller may pass availability deductions to the owner.","包租方可能将可用率扣款转给业主。"],
		["Peak charges can absorb the benefit of a lower network tariff.","实测峰值费用可能抵消较低网费的好处。"],
	],
	gr: [
		["A ranking can expire before a firm grid offer arrives.","排队名次可能在取得正式接网要约前失效。"],
		["High reference earnings can trigger repayment.","参考收入上升可能触发返还。"],
		["A plant can earn less than the group used for settlement.","本项目实收可能低于结算采用的同组参考收入。"],
	],
	pt: [
		["Winning access creates a payment obligation for the bidder.","中标后，竞买人要承担接入价款。"],
		["A short restriction during the evening peak can erase most of a day’s margin.","晚高峰短时限用就可能抹去当天大部分毛利。"],
		["Portuguese prices can separate from Spanish prices in critical hours.","关键时段葡萄牙电价可能与西班牙分离。"],
	],
	cl: [
		["Northern charging prices and central sales prices may belong to different buses.","北部充电价与中部售电价可能来自不同结算母线。"],
		["New transmission can narrow the daily spread.","输电扩容可能压缩日内价差。"],
		["The initial duration factor does not fix the final capacity payment.","初始时长系数无法锁定最终容量收入。"],
	],
	sa: [
		['Service payments depend on the availability tests in the contract.', '未达到合同可用率要求时，服务费可能被扣减。'],
		['Frequent dispatch can increase battery wear and replacement costs.', '频繁调度可能加快电池衰减并增加更换成本。'],
		[
			'Weak indexation can leave the owner exposed to higher operating costs.',
			'服务费调价幅度不足时，运营成本上涨将由业主承担。',
		],
	],
	ca_on: [
		['Procurement delays can postpone the start of contracted payments.', '招标延后可能推迟合同收入起算。'],
		['A sustained delivery test can reduce the capacity eligible for payment.', '持续放电测试可能降低合格计费容量。'],
		['Connection limits may restrict recharging between dispatch calls.', '接入限额可能影响两次调度之间的补能。'],
	],
	jp_tokyo: [
		[
			'Limited charging access can leave the plant short of energy at the evening peak.',
			'充电受限可能导致晚高峰可用电量不足。',
		],
		['Auction performance requirements may reduce the hours available for trading.', '拍卖履约要求可能压缩自主交易时段。'],
	],
	jp_hokkaido: [
		[
			'Local congestion can limit charging when renewable generation is high.',
			'可再生能源出力高时，当地电网拥堵可能限制充电。',
		],
		[
			'Interconnector limits can separate local prices from those on the main island.',
			'联络线受限可能导致当地电价与本州走势分化。',
		],
	],
	jp_kyushu: [
		['Cheap solar hours may coincide with a binding charging limit.', '光伏低价时段可能恰逢充电受限。'],
		['Lower evening prices can erode the margin after storage losses.', '晚间电价回落可能侵蚀扣除储能损耗后的利润。'],
	],
	caiso: [
		[
			'Deliverability constraints can reduce the capacity eligible for a resource adequacy contract.',
			'送出能力受限可能降低资源充裕度合同认可的容量。',
		],
		['Selling early can leave too little energy for the evening delivery window.', '提前售电可能导致晚间履约窗口电量不足。'],
	],
	pjm: [
		['Accreditation changes can reduce paid capacity.', '容量认证规则变化可能减少计费容量。'],
		['Auction prices can fall when the current award expires.', '现有合约到期后，新一轮拍卖价格可能下降。'],
		['Long peak events can expose the plant to performance penalties.', '持续高峰可能使电站面临履约罚款。'],
	],
	ercot: [
		['Local congestion can separate the site price from the hub price.', '局部拥堵可能使节点电价偏离交易枢纽价格。'],
		['Greater competition for reserves can erode service revenues.', '备用服务竞争加剧可能压低收入。'],
		['Fewer scarcity events can reduce the value of merchant trading.', '紧缺时段减少可能削弱市场化交易收益。'],
	],
};
export function marketRisks(id) {
	const points = risks[id];
	if (!points) return null;
	return h(
		'section',
		{ class: 'ix-section market-risks', id: 'downside' },
		h('h2', {}, L(['Downside risks', '下行风险'])),
		h(
			'ul',
			{},
			points.map((point) => h('li', {}, L(point))),
		),
	);
}
