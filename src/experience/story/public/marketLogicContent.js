// Public explanation, approved for market-by-market rollout on 14 Nov 2026.
// These are qualitative mechanism diagrams, not dispatch or valuation inputs.
import { ROUTE_BRIEFS } from './marketRouteBriefs.js';
const step = (label, title, body, takeaway) => ({ label, title, body, takeaway });
const checkConnection = [
	'Check usable energy, both connection directions and the hours when restrictions apply.',
	'核对可用电量、双向并网能力，以及限制生效的时段。',
];
const exportLimit = {
	try: ['Try: export constrained', '试试看：送出受限'],
	restore: ['Restore export access', '恢复送出条件'],
	alert: [
		'Stored energy cannot all reach the buyer when export is restricted. A high market price does not remove the bottleneck.',
		'送出受限时，储存的电量无法全部送达买方。市场高价不会消除这道瓶颈。',
	],
	check: checkConnection,
};
const energyLimit = {
	try: ['Try: stored energy runs short', '试试看：储备电量不足'],
	restore: ['Restore energy headroom', '恢复电量储备'],
	alert: [
		'The inverter still has power capability, but the battery cannot sustain the promised delivery. Nameplate MW alone cannot demonstrate reliability.',
		'变流器仍有功率能力，但电量已不足以持续交付。仅凭铭牌 MW，无法证明可靠性。',
	],
	check: [
		'Test the full delivery window, recharge access and degradation together.',
		'将完整交付窗口、再充电条件与衰减一起测试。',
	],
};
const responseLimit = {
	try: ['Try: response headroom exhausted', '试试看：响应裕度耗尽'],
	restore: ['Restore response headroom', '恢复响应裕度'],
	alert: [
		'A connected battery cannot keep responding once its usable power or energy margin is exhausted. It must recover before promising the service again.',
		'已并网的电池也会耗尽可用功率或电量裕度。恢复能力之前，不能再次承诺这份服务。',
	],
	check: [
		'Verify product tests, telemetry, state-of-charge management and recovery time.',
		'核验品种测试、遥测、荷电状态管理与恢复时间。',
	],
};
const chargeLimit = {
	try: ['Try: charging restricted', '试试看：充电受限'],
	restore: ['Restore charging access', '恢复充电条件'],
	alert: [
		'An import restriction prevents the planned recharge. A later delivery obligation still exists, so the energy schedule must be rebuilt.',
		'充电限制阻断计划补能，但之后的交付义务依然存在，必须重新安排电量。',
	],
	check: [
		'Model the actual charging-control agreement before promising discharge hours.',
		'承诺放电时长之前，先按实际充电控制协议核验可用电量。',
	],
};
const kinds = {
	shift: {
		states: [
			['Local surplus', '当地富余'],
			['Charge now', '当前充电'],
			['Deliver later', '之后交付'],
		],
		condition: exportLimit,
	},
	adequacy: {
		states: [
			['System need', '系统需求'],
			['Hold energy ready', '保留电量待命'],
			['Sustain delivery', '持续交付'],
		],
		condition: energyLimit,
	},
	response: {
		states: [
			['Supply ≠ demand', '供需失衡'],
			['Reserve headroom', '预留响应裕度'],
			['Respond & recover', '响应并恢复'],
		],
		condition: responseLimit,
	},
	connection: {
		states: [
			['Regional constraint', '区域约束'],
			['Request charging', '安排充电'],
			['Recharge then deliver', '补能后交付'],
		],
		condition: chargeLimit,
	},
};
const system = (kind, title, sourceLabel, gridLabel, loadLabel, steps, sources, options = {}) => ({
	kind,
	title,
	sourceLabel,
	gridLabel,
	loadLabel,
	steps,
	sources,
	...kinds[kind],
	...options,
});
const shiftSteps = (a, b, c) => [
	step(['01 · Locate the mismatch', '01 · 找到错配'], ...a),
	step(['02 · Move energy', '02 · 搬移电量'], ...b),
	step(['03 · Deliver locally', '03 · 当地交付'], ...c),
];
const adequacySteps = (a, b, c) => [
	step(['01 · Identify the need', '01 · 看清缺口'], ...a),
	step(['02 · Hold energy ready', '02 · 储能待命'], ...b),
	step(['03 · Sustain delivery', '03 · 持续交付'], ...c),
];
const responseSteps = (a, b, c) => [
	step(['01 · An imbalance occurs', '01 · 出现失衡'], ...a),
	step(['02 · Reserve headroom', '02 · 预留裕度'], ...b),
	step(['03 · Respond and recover', '03 · 响应恢复'], ...c),
];
const connectionSteps = (a, b, c) => [
	step(['01 · Locate the constraint', '01 · 找到约束'], ...a),
	step(['02 · Check charging rights', '02 · 核验充电权'], ...b),
	step(['03 · Test the full cycle', '03 · 测试全循环'], ...c),
];

export const SYSTEMS = {
	nl: system(
		'connection', ["A leased battery still needs permission to charge","签了包租合同，低价时能充电吗？"],
		["Offshore wind","海上风电"], ["Timed access","分时接网"], ["Evening call","晚间调用"],
		connectionSteps(
			[
				["A windy hour can fill the local network.","大风时段也可能遇到局部拥堵。"],
				["Locate both sides of the connection before assigning a national trading spread to it.","先查清接入点的充电与放电上限，再看全国价差有多少能做。"],
				["Ask for separate import and export limits.","分别索取取电和送电限额。"],
			],
			[
				["The annual percentage hides the clock.","年度可用比例掩盖了具体时段。"],
				["A time-limited right guarantees full transport for at least 85% of the year. The curtailed hours can cluster around cheap energy.","时长型输电权保证每年至少85%的时间可用全额容量。受限时段可能集中在电价最低的时候。"],
				["Replay actual notices against the charging order.","按真实限用通知重放充电指令。"],
			],
			[
				["Trace a missed call back to the contract.","少交一次电，谁承担损失？"],
				["If recharge is blocked, check whether the toller still pays the fixed fee and whether the owner faces deductions.","一旦补电受阻，查清承租方是否照付固定费用、业主是否面临扣款。"],
				["Reconcile the metered peak and outage exclusions.","核对计费峰值及限用免责条款。"],
			],
		),
		["LOGIC-NL-ACCESS","LOGIC-NL-TOLL","LOGIC-NL-TARIFF"],
		{ condition: {
			try: ["Block the cheapest charging window","移除最低价充电时段"],
			restore: ['Restore the original schedule', '恢复原调度计划'],
			alert: ["The battery may miss a later dispatch call. The grid notice and the toll agreement determine whether the owner still earns rent.","电池可能无法在下一次调用时交足电量。业主能否照收租金，取决于电网通知及包租合同。"],
			check: ["Match the notice to the exact hours excluded from the availability test.","逐时核对限用通知和可用率测试的免责时段。"],
		} },
	),
	gr: system(
		'shift', ["Two batteries can earn the same spread and keep different amounts","两座电站赚到相同价差，最终能留下多少？"],
		["Solar surplus","光伏富余"], ["Daytime charge","日间充电"], ["Evening sales","晚间售电"],
		shiftSteps(
			[
				["Start with the actual site.","先认准场站。"],
				["Match the operating licence to its award round. A ranked application for an unsubsidised connection is a separate route.","先把运行许可与中标轮次匹配。无补贴接网排序走另一条路径。"],
				["Keep the two cases separate.","两类项目分开建账。"],
			],
			[
				["Store one afternoon’s surplus.","储存午后的富余电量。"],
				["Compare the same available MW over two and four hours. Allow for charge limits and energy held for reserves.","用同样的可用功率比较两小时和四小时，扣除充电限制及为备用保留的电量。"],
				["Use delivered MWh for the comparison.","按实际交付电量比较。"],
			],
			[
				["Reconcile earnings after discharge.","放电后再核对结算单。"],
				["An awarded site may receive a top-up or owe money back against group reference revenue. Its own earnings may differ.","获支持项目按组内参考收入结算，可能获补也可能返还。本站实收可能与参考值不同。"],
				["Test the gap to the group before financing.","融资前测试本站和组内参考值的偏差。"],
			],
		),
		["LOGIC-GR-AWARD","LOGIC-GR-SETTLE","LOGIC-GR-QUEUE"],
		{ condition: {
			try: ["Limit this plant’s evening export","限制本站晚间送出"],
			restore: ['Restore the original schedule', '恢复原调度计划'],
			alert: ["Lost sales lower this plant’s earnings. The settlement group may still have a strong evening, so support need not replace the loss.","本站受限少卖了电，同组其他电站仍可能赚到高价。支持结算未必补回本站损失。"],
			check: ["Compare the site’s actual sales with the group reference and check relief for instructed restrictions.","对照本站实收与组内参考收益，检查调度限用能否获得豁免。"],
		} },
	),
	pt: system(
		'connection', ["What did the bidder buy at the substation?","竞买人在变电站买到了什么？"],
		["Solar hours","光伏时段"], ["Access lot","接入标段"], ["Portuguese bids","葡萄牙本区报价"],
		connectionSteps(
			[
				["Locate the lot.","先找到标段。"],
				["A bidder pays for network capacity. Check the winning MVA against the permitted injection MW and the duration requirement.","竞买人支付接入价款。把中标兆伏安与允许注入的兆瓦数和时长要求逐一核对。"],
				["Do not count the bid as income.","接入出价列入成本。"],
			],
			[
				["Remove restricted intervals.","扣掉受限时段。"],
				["Combine restrictions in both directions under the tender’s equivalent-hour rule. Their timing determines the economic loss.","按招标的等效小时规则合计双向限制。限制落在哪些时段，决定实际损失。"],
				["Test the loss of a cheap charging interval.","测试错过低价充电窗口的影响。"],
			],
			[
				["Settle the remaining cycle locally.","剩余循环按本区价格结算。"],
				["Pair permitted imports and exports with the Portuguese price series. A different Spanish price can change the sign of a trade.","按葡萄牙价格序列匹配可执行的充放电时段。西班牙的分区价格差异可能让一笔交易盈亏反转。"],
				["Deduct the access price separately.","单独扣除接入价款。"],
			],
		),
		["LOGIC-PT-LOT","LOGIC-PT-LIMIT","LOGIC-PT-ZONE"],
		{ condition: {
			try: ["Lose the midday import window","午间充电受限"],
			restore: ['Restore the original schedule', '恢复原调度计划'],
			alert: ["The same number of restricted hours can cost more when they remove the cheapest charge. The access payment is still due.","相同的受限时数，若挤掉最低价充电窗口，损失会更大。接入价款仍须支付。"],
			check: ["Replay the lot’s two-way restrictions against Portuguese prices, then deduct the access cost once.","按葡萄牙本区价格重放标段双向限制，接入价款只扣一次。"],
		} },
	),
	cl: system(
		'shift', ["One battery settles at one bus","同一座电池按哪条母线的价格结算？"],
		["Northern solar","北部光伏"], ["Local bus","当地母线"], ["Evening dispatch","晚间调度"],
		shiftSteps(
			[
				["Choose the settlement bus first.","先选定结算母线。"],
				["A low northern price and a high central price at the same time describe a network constraint. A stationary battery moves energy through time.","同一时刻北低中高的价格反映输电约束。固定式电池能搬移的是同一地点不同时段的电量。"],
				["Keep the bus fixed when comparing hours.","比较不同时段时固定母线。"],
			],
			[
				["Replay the same bus after sunset.","日落后再看同一条母线。"],
				["Apply losses to the measured charging volume and check dispatch eligibility before valuing evening injection.","按计量充电量扣除损耗，确认调度资格后再计晚间注入价值。"],
				["Stress the spread after transmission expands.","测试输电扩容后的价差。"],
			],
			[
				["Separate the fifth hour from the first four.","把第五小时拆开看。"],
				["Under the transitional schedule the initial power factor rises from 98% at four hours to 100% at five. The additional energy needs its own trading case.","过渡表中，四小时到五小时的初始功率系数从98%升至100%。多出来的电量还要单独检验交易价值。"],
				["Reconcile final accredited power before pricing.","定价前核对最终认定功率。"],
			],
		),
		["LOGIC-CL-BUS","LOGIC-CL-POWER","LOGIC-CL-NODES"],
		{ condition: {
			try: ["Restrict northern discharge","限制北部放电"],
			restore: ['Restore the original schedule', '恢复原调度计划'],
			alert: ["A high price near Santiago does not pay for energy stranded in the north. The project needs a dispatch instruction and a settlement price at its own bus.","圣地亚哥附近的高价无法兑现北部受限的电量。要核对本站调度指令和当地母线结算价。"],
			check: ["Separate lost MWh from the final recognised capacity and check both statements.","将损失的电量与最终认定功率分列，分别核对结算单。"],
		} },
	),
	wa: system(
		'adequacy',
		['An island grid needs energy after the rooftop-solar peak.', '孤岛电网，需要在屋顶光伏退场后仍有电可用。'],
		['Rooftop solar', '屋顶光伏'],
		['SWIS island grid', 'SWIS 孤岛电网'],
		['Evening demand', '晚间需求'],
		adequacySteps(
			[
				['WA cannot rely on imports from the NEM.', '西澳无法向 NEM 借电应急。'],
				[
					'Rooftop solar reduces daytime grid demand. When solar fades, the isolated SWIS needs its own available supply.',
					'屋顶光伏降低白天电网负荷；光伏退场后，独立运行的 SWIS 必须依靠自身可用供给。',
				],
				[
					'Use SWIS demand and the applicable capacity-year requirements, not a national average.',
					'使用 SWIS 负荷与相应容量年度要求，不能套用全国平均。',
				],
			],
			[
				['Charge, then reserve enough energy for the obligation.', '充好电，还要为履约保留足够电量。'],
				[
					'A battery can absorb daytime energy, but committing capacity means holding usable MWh for the required window. Trading competes for that same energy.',
					'电池可吸收日间电量，但承诺容量意味着要为规定窗口保留可用 MWh；交易也会占用同一份电量。',
				],
				['Test charging access, degradation and the certified duration together.', '共同核验充电准入、衰减与认证持续时间。'],
			],
			[
				['Reliability is sustained output, not a power rating.', '可靠性来自持续出力，不能只看额定功率。'],
				[
					'The battery must meet the relevant availability and delivery obligations. Capacity Credits determine the recognised contribution.',
					'电池须满足适用的可用性与交付义务；容量信用决定可被认定的贡献。',
				],
				[
					'Check assigned credits, the capacity year and outage exposure before underwriting the payment.',
					'计入容量费之前，先核对已分配信用、容量年度与停运风险。',
				],
			],
		),
		['SRC-WA-02', 'SRC-WA-05', 'SRC-WA-08', 'SRC-WA-09'],
	),
	nem: system(
		'shift',
		['Follow the regional price; test the connection that can capture it.', '跟随区域价差，核验项目能否实际捕获。'],
		['Wind & solar', '风电与光伏'],
		['Regional grid', '区域电网'],
		['Regional demand', '区域需求'],
		shiftSteps(
			[
				['Surplus in one region need not reach another.', '一个区域的富余，不一定能送到另一区域。'],
				[
					'Renewable output and demand vary by region. Interconnector constraints can separate regional prices; a national average hides the local opportunity.',
					'风光出力与负荷因区域而异；联络线约束会分隔区域价格，全国均价掩盖了当地机会。',
				],
				[
					'Start with the project region, connection point and applicable loss factors.',
					'从项目所属区域、并网点及适用网损因子开始核验。',
				],
			],
			[
				['Charge when local value is low, within dispatch limits.', '在当地价值较低时充电，同时服从调度限制。'],
				[
					'The battery moves energy between dispatch intervals. Charging costs, losses and congestion determine the value it can retain.',
					'电池把电量移到不同调度时段；充电成本、损耗和拥塞决定可保留的价值。',
				],
				[
					'Use achievable dispatch, not the highest and lowest prices selected after the event.',
					'使用能够执行的调度，不能事后挑选最高价与最低价。',
				],
			],
			[
				['Sell energy or reserve capability without promising it twice.', '出售电量或响应能力，但同一能力不能重复承诺。'],
				[
					'Discharge can serve a tighter regional market. FCAS needs qualified headroom; reserving it changes the energy schedule.',
					'放电可服务供给趋紧的区域市场；FCAS 需要合格响应裕度，预留这部分能力会改变电能量安排。',
				],
				[
					'Reconcile energy dispatch, FCAS commitments and any CIS contract in one operating schedule.',
					'将电能量调度、FCAS 承诺与 CIS 合同放进同一运行计划核对。',
				],
			],
		),
		['SRC-NEM-03', 'SRC-NEM-05', 'SRC-NEM-19'],
	),
	gb: system(
		'response',
		['A fast battery is valuable only when it has room to respond.', '电池反应快，还要留得出响应空间。'],
		['GB imbalance', '英国供需失衡'],
		['NESO signal', 'NESO 指令'],
		['System balance', '系统平衡'],
		responseSteps(
			[
				['Energy balance and frequency need different interventions.', '电量平衡与频率稳定，需要不同的动作。'],
				[
					'GB operates its own synchronous system. NESO procures response and takes balancing actions; an interconnector is not unlimited backup.',
					'英国拥有独立同步系统。NESO 采购频率响应并采取平衡操作；跨境联络线并非无限备用。',
				],
				[
					'Identify which service the project can qualify for and actually deliver.',
					'先明确项目能通过哪类服务资格、能实际交付什么。',
				],
			],
			[
				['Reserve power and energy before accepting a service.', '接受服务之前，先预留功率与电量。'],
				[
					'A response commitment uses charging or discharging headroom. Energy trading and Balancing Mechanism bids must respect that reservation.',
					'响应承诺会占用充电或放电裕度，电量交易和平衡机制报价须服从这项预留。',
				],
				['Check state-of-charge control and compatible service stacking.', '核验荷电状态控制与服务叠加是否兼容。'],
			],
			[
				['Delivery needs access as well as speed.', '真正交付，既要速度，也要准入。'],
				[
					'The battery changes output when required and then restores its energy position. Connection conditions and dispatch selection limit what can be earned.',
					'电池按要求改变出力，再恢复电量状态。并网条件与调度选择共同限制可赚取的收入。',
				],
				[
					'Compare delivered performance, selection rates and fees with the claimed gross revenue.',
					'将实际履约、调用比例和费用与宣称的毛收入逐项核对。',
				],
			],
		),
		['SRC-GB-01', 'SRC-GB-10', 'SRC-GB-15', 'SRC-GB-16'],
	),
	de: system(
		'shift',
		['A market spread is tradable; grid congestion is a separate constraint.', '市场价差可以交易，电网拥塞则是另一道约束。'],
		['Wind & solar', '风电与光伏'],
		['Local connection', '当地并网点'],
		['Later demand', '之后的需求'],
		shiftSteps(
			[
				['Renewable timing changes the value of energy.', '风光出力时段，改变电量价值。'],
				[
					'Germany trades in the DE-LU bidding zone. Weather and demand change prices, while physical network constraints still apply at the project.',
					'德国在 DE-LU 报价区交易。天气与负荷改变价格，项目所在地的物理电网约束依然存在。',
				],
				[
					'Separate the tradable price series from the local connection assessment.',
					'把可交易电价序列与当地并网评估分开核验。',
				],
			],
			[
				['Storage buys time, with losses and network costs.', '储能争取时段选择权，也承担损耗与电网成本。'],
				[
					'The optimiser buys charging energy and sells later. Applicable charges, efficiency and degradation reduce the spread available to the owner.',
					'优化商买入充电电量并择时售出；适用费用、效率与衰减都会削减业主可得价差。',
				],
				[
					'Verify the actual network-charge treatment and charging-cost allocation.',
					'核验项目实际适用的网络费用与充电成本分担。',
				],
			],
			[
				['A constrained grid does not automatically pay a battery.', '电网拥塞，不代表电池自动获得收入。'],
				[
					'Export limits may prevent a trade. Redispatch compensation and regulated network storage are distinct from a merchant battery margin.',
					'送出限制可能阻止交易；再调度补偿和受监管的电网储能，与市场化电池利润是不同机制。',
				],
				[
					'Require a named payment route; do not convert a congestion map directly into revenue.',
					'每笔收入都应有明确付费路径，不能把拥塞地图直接转换成收益。',
				],
			],
		),
		['SRC-DE-01', 'SRC-DE-03', 'SRC-DE-05', 'SRC-DE-17'],
		{ condition: {
			try: ["Restrict discharge at the site","限制本站放电"],
			restore: ['Restore the original schedule', '恢复原调度计划'],
			alert: ["The wholesale price still rises, but the battery cannot deliver the scheduled volume. A congestion payment requires its own settlement record.","批发电价仍然上升，本站却交不出计划电量。拥堵补偿需要单独的结算记录。"],
			check: ["Compare the metered export, trading schedule and network instruction for the same interval.","将同一时段的计量送出、交易计划与电网指令逐一比对。"],
		} },
	),
	fi: system(
		'response',
		['Sell a verified response, then keep enough energy to repeat it.', '卖出经验证的响应，还要有电量继续响应。'],
		['Nordic imbalance', '北欧供需失衡'],
		['Fingrid reserves', 'Fingrid 备用'],
		['Frequency balance', '频率平衡'],
		responseSteps(
			[
				['Finland shares a synchronous system with its Nordic neighbours.', '芬兰与北欧邻国共享同步系统。'],
				[
					'Supply-demand deviations affect frequency. FFR, FCR and restoration reserves address different stages of the response.',
					'供需偏差影响频率；FFR、FCR 与频率恢复备用分别处理响应过程中的不同任务。',
				],
				[
					'Choose the product first: response speed, duration and activation rules differ.',
					'先选品种，再核验响应速度、持续时间与调用规则。',
				],
			],
			[
				['Prequalification turns capability into eligibility.', '预认证把技术能力变成参与资格。'],
				[
					'Passing the product tests and maintaining communications makes a battery eligible to bid. It still needs an accepted bid and spare power and energy.',
					'通过品种测试、维持通信，才有资格报价；之后还需要报价获接受，并留有功率和电量裕度。',
				],
				[
					'Do not equate installed batteries with qualified or awarded reserve supply.',
					'不能把已安装电池等同于已获资格或已中标备用。',
				],
			],
			[
				['Respond, restore energy, and compete again.', '完成响应、恢复电量，再参与下一轮竞争。'],
				[
					'Activation consumes headroom. Recovery and overlapping commitments constrain the next offer, while competing supply can change clearing prices.',
					'调用会消耗裕度；恢复过程与重叠义务限制下一次报价，竞争供给也会改变出清价格。',
				],
				[
					'Test accepted volumes and recovery costs instead of extrapolating a historic reserve peak.',
					'核验实际中标量与恢复成本，不能直接外推历史备用高价。',
				],
			],
		),
		['SRC-FI-01', 'SRC-FI-09', 'SRC-FI-12', 'SRC-FI-15', 'SRC-FI-28'],
	),
	ie: system(
		'adequacy',
		[
			'Fast response helps the island; sustained energy covers a different need.',
			'快速响应服务岛屿系统，持续供电解决另一类需求。',
		],
		['Island wind', '岛内风电'],
		['All-island grid', '全岛电网'],
		['Longer tight periods', '较长紧缺时段'],
		adequacySteps(
			[
				['Wind variability creates both response and energy needs.', '风电波动同时带来响应需求与电量需求。'],
				[
					'The all-island market needs to manage frequency and periods when available supply is tight. Fast response alone does not cover a prolonged shortage.',
					'全岛市场既要管理频率，也要应对供给偏紧时段；快速响应本身无法覆盖持续缺电。',
				],
				['Separate short system services from sustained capacity delivery.', '将短时系统服务与持续容量交付分别核验。'],
			],
			[
				['Duration matters only when charging and dispatch permit it.', '时长有价值，前提是能充电、能调度。'],
				[
					'Storage must enter the delivery window with enough usable energy. Capacity obligations and system-services commitments compete for the same capability.',
					'储能必须带着足够可用电量进入交付窗口；容量义务与系统服务会占用同一能力。',
				],
				[
					'Test the operating schedule against awarded capacity and service obligations.',
					'按已中标容量与服务义务检验运行计划。',
				],
			],
			[
				['A future contract needs its own evidence.', '未来合同，需要相应批次的证据。'],
				[
					'The project must deliver under its actual capacity and service arrangements. Historical DS3 payments do not establish new-entry income under the transition to FASS.',
					'项目须按实际容量和服务安排履约；历史 DS3 付款不能证明 FASS 过渡期间新进入者的收入。',
				],
				[
					'Match the procurement round, qualification and settlement rules to the project delivery date.',
					'把采购批次、资格与结算规则对应到项目交付日期。',
				],
			],
		),
		['SRC-IE-01', 'SRC-IE-03', 'SRC-IE-07', 'SRC-IE-08'],
	),
	pl: system(
		'adequacy',
		['Replace dependable output, then prove how much the auction recognises.', '补充可靠出力，再核验拍卖究竟认定多少。'],
		['Changing supply', '电源结构变化'],
		['Polish grid', '波兰电网'],
		['Stress-hour demand', '紧张时段需求'],
		adequacySteps(
			[
				['The system buys availability as its supply mix changes.', '电源结构变化时，系统采购可用性。'],
				[
					'Poland combines a capacity market with energy trading. A battery may support adequacy, but its contribution depends on how long it can deliver.',
					'波兰同时存在容量市场与电能量交易；电池可支持充足性，但贡献取决于能持续交付多久。',
				],
				['Start from the relevant delivery-year rules.', '从相应交付年度的规则开始核验。'],
			],
			[
				['Nameplate power is reduced to recognised capacity.', '铭牌功率，要折算为被认定的容量。'],
				[
					'Duration and the auction-specific correction factor affect eligible capacity. An older award cannot establish the credit for a new bid.',
					'持续时间与具体拍卖的修正系数影响合格容量；旧批次中标不能确立新投标的认定值。',
				],
				['Use the actual award and its applicable coefficient.', '使用实际中标文件及其适用系数。'],
			],
			[
				['Hold energy for the stress event.', '为系统紧张事件保留电量。'],
				[
					'The capacity agreement carries delivery obligations and penalties. Trading the stored energy too early can undermine that promise.',
					'容量协议附带交付义务与罚则；过早把电量用于交易，会削弱这项承诺。',
				],
				['Reconcile capacity delivery, cycling and the recharge window.', '协调容量交付、循环与再充电窗口。'],
			],
		),
		['SRC-PL-01', 'SRC-PL-12', 'SRC-PL-15'],
	),
	ro: system(
		'shift',
		['A coupled market still needs a locally workable storage cycle.', '市场互联之后，储能仍需在当地完成充放电循环。'],
		['Solar surplus', '光伏富余'],
		['Romanian grid', '罗马尼亚电网'],
		['Later local demand', '之后当地需求'],
		shiftSteps(
			[
				['Market coupling does not eliminate border constraints.', '市场耦合不会消除边境输电限制。'],
				[
					'Romania trades with neighbouring markets. Solar output, demand and available interconnection change the local value of electricity.',
					'罗马尼亚与邻国市场交易，光伏出力、负荷和可用跨境连接共同改变当地电量价值。',
				],
				['Use Romanian prices and connection evidence for the selected site.', '使用罗马尼亚电价与选定场址的并网证据。'],
			],
			[
				['Charge only where access and costs permit.', '只有准入和成本允许，才有可执行的充电机会。'],
				[
					'A battery can move local surplus to another hour. Charging access, applicable tariffs, losses and cycling determine the retained value.',
					'电池可把当地富余电量移到另一时段；充电准入、适用费用、损耗和循环决定可保留价值。',
				],
				['Check the actual tariff treatment and connection allocation.', '核验实际费用待遇与并网容量分配。'],
			],
			[
				['A local sale needs a local route to market.', '当地电量，需要当地可执行的出售路径。'],
				[
					'Trading and qualified balancing are distinct routes. A grant can reduce construction funding, but it does not create a buyer for future output.',
					'交易与合格平衡服务是不同路径；补贴可降低建设资金需求，但不会替未来出力创造买方。',
				],
				[
					'Require local capture evidence and an executable optimisation arrangement.',
					'要求本地收益捕获证据与可执行的优化运营安排。',
				],
			],
		),
		['SRC-RO-10', 'SRC-RO-11', 'SRC-RO-12', 'SRC-RO-13a'],
	),
	pjm: system(
		'adequacy',
		[
			'A high capacity price pays only for accredited, deliverable capability.',
			'容量价格再高，也只为获认定且可履约的能力付费。',
		],
		['Available supply', '可用供给'],
		['PJM system', 'PJM 系统'],
		['Emergency demand', '紧急时段需求'],
		adequacySteps(
			[
				['PJM procures reliability ahead of the delivery year.', 'PJM 提前采购交付年度的可靠性。'],
				[
					'Load and resource availability determine the adequacy need. A capacity auction price is a signal for one delivery period, not a lifetime tariff.',
					'负荷与资源可用性决定充足性需求；容量拍卖价格对应一个交付期，并非终身电价。',
				],
				['Match the auction and delivery year to the investment case.', '将拍卖与交付年度对应到投资方案。'],
			],
			[
				['Accreditation translates battery capability into counted MW.', '容量核定把电池能力折算成可计入的 MW。'],
				[
					'ELCC and applicable accreditation determine the capacity contribution. More installed MW does not automatically produce the same amount of capacity revenue.',
					'ELCC 与适用核定规则决定容量贡献；新增铭牌 MW 不会自动形成等额容量收入。',
				],
				['Check duration, accredited capacity and deliverability.', '核验持续时间、核定容量与可交付性。'],
			],
			[
				['The battery must perform when the system needs it.', '系统需要时，电池必须实际出力。'],
				[
					'Emergency performance depends on stored energy and access. Energy and Regulation commitments must leave enough capability for capacity obligations.',
					'紧急履约取决于储备电量与并网准入；电能量与调频承诺必须为容量义务留下足够能力。',
				],
				[
					'Test stressful hours and non-performance exposure, not only an average year.',
					'测试压力时段与未履约风险，不能只看平均年份。',
				],
			],
		),
		['SRC-PJM-01', 'SRC-PJM-06', 'SRC-PJM-21', 'SRC-PJM-24'],
	),
	ercot: system(
		'shift',
		[
			'Scarcity matters only if energy is ready at the right node and time.',
			'稀缺有价值，前提是电量在正确节点、正确时刻可用。',
		],
		['Wind & solar', '风电与光伏'],
		['ERCOT node', 'ERCOT 节点'],
		['Scarcity interval', '紧缺时段'],
		shiftSteps(
			[
				['Tight intervals can move prices sharply.', '供给偏紧的时段，价格可能剧烈变化。'],
				[
					'Energy value varies with demand, outages, renewable output and congestion. Rare scarcity events cannot be assumed to recur every year.',
					'需求、停运、风光出力与拥塞共同改变电量价值；不能假设罕见稀缺事件每年重演。',
				],
				['Separate repeatable spreads from exceptional scarcity income.', '区分可重复价差与异常稀缺收入。'],
			],
			[
				['Save usable energy for the opportunity.', '为机会时段保留可用电量。'],
				[
					'A battery needs charge, discharge headroom and a valid schedule. Ancillary-service commitments can reserve capability before an energy price spike.',
					'电池需要电量、放电裕度与有效调度安排；辅助服务可能在电价尖峰出现前已经占用能力。',
				],
				['Reconcile the energy schedule, ancillary awards and state of charge.', '核对电能量计划、辅助服务中标与荷电状态。'],
			],
			[
				['The nodal settlement decides what was captured.', '节点结算，决定实际捕获多少收入。'],
				[
					'The sale must occur at the project node and within physical limits. A private toll changes who bears that merchant risk; it is not a public capacity tariff.',
					'出售须在项目节点、物理限制之内完成；私人租赁改变市场风险承担方，并非公共容量费率。',
				],
				[
					'Check nodal basis, execution and the exact private contract before projecting cash.',
					'预测现金前，核验节点价差、交易执行与私人合同原文。',
				],
			],
		),
		['SRC-ERCOT-01', 'LOGIC-ERCOT-RULES'],
	),
	caiso: system(
		'shift',
		['Move solar energy into the evening, then prove its deliverability.', '把光伏电量移到傍晚，还要证明它能被交付。'],
		['Midday solar', '午间光伏'],
		['CAISO grid', 'CAISO 电网'],
		['Evening net load', '傍晚净负荷'],
		shiftSteps(
			[
				['The need rises as solar production falls.', '光伏出力下降时，系统需求反而上升。'],
				[
					'Solar reduces daytime net load, then fades while demand remains. The duck curve identifies a timing need, not an automatic storage payment.',
					'光伏压低白天净负荷，退场时需求仍在；鸭子曲线说明时段需求，但不会自动给储能付费。',
				],
				['Inspect the local charging and evening delivery opportunity.', '核验当地充电与傍晚交付机会。'],
			],
			[
				['Recharge before promising the evening block.', '承诺傍晚出力之前，先安排补能。'],
				[
					'The battery shifts energy through time. A Resource Adequacy commitment also requires a workable recharge plan and sufficient stored energy.',
					'电池搬移时段电量；资源充足性承诺还要求可执行的再充电计划与足够储备电量。',
				],
				['Align energy bids, state of charge and the contracted obligation.', '统一电能量报价、荷电状态与签约义务。'],
			],
			[
				['A connection is not the same as RA deliverability.', '并网连接，不等于 RA 可交付性。'],
				[
					'Selling Resource Adequacy requires the applicable deliverability and a buyer contract. Market-offer duties limit how the same capacity is used elsewhere.',
					'出售资源充足性需要适用的可交付性资格与买方合同；市场报价义务限制同一容量的其他用途。',
				],
				[
					'Check deliverability, credited capacity and the executed RA contract together.',
					'一起核验可交付性、认定容量与已签 RA 合同。',
				],
			],
		),
		['SRC-CAISO-04', 'SRC-CAISO-07', 'SRC-CAISO-11', 'SRC-CAISO-17'],
	),
	jp_tokyo: system(
		'connection',
		['Demand is concentrated in Tokyo; usable connection rights are local.', '东京负荷集中，可用并网权却要逐项目核验。'],
		['Regional supply', '区域电源'],
		['Tokyo connection', '东京并网点'],
		['Kanto demand', '关东负荷'],
		connectionSteps(
			[
				['A large demand centre does not guarantee project access.', '负荷中心大，不代表项目能顺利接入。'],
				[
					'Tokyo sits in eastern Japan, linked to the west through frequency converters. Local connection studies and queue constraints still govern a battery.',
					'东京位于日本东部，经变频站连接西部；电池仍受当地接入评估与队列约束。',
				],
				['Use the actual TEPCO-area connection response.', '以东京电力辖区的实际接入答复为准。'],
			],
			[
				['Verify import as well as export capability.', '放电能接入，充电能力也必须核验。'],
				[
					'A national capacity award does not grant physical charging access. The site must recharge within its local operating conditions.',
					'全国容量中标不授予物理充电准入；项目必须在当地运行条件内完成补能。',
				],
				checkConnection,
			],
			[
				['The full cycle must support the contracted service.', '完整循环必须支持签约服务。'],
				[
					'Test recharge and sustained discharge before relying on national capacity payments. A Tokyo price series cannot stand in for the site agreement.',
					'依赖全国容量付款之前，先测试再充电与持续放电；东京电价序列不能代替项目并网协议。',
				],
				[
					'Bring regional access and the actual auction vintage into the same assessment.',
					'将区域准入与实际拍卖批次放进同一评估。',
				],
			],
		),
		['SRC-JP-13', 'SRC-JP-14', 'SRC-JP-01'],
	),
	jp_kyushu: system(
		'shift',
		['Kyushu can have surplus solar and limited ways to export it.', '九州会有光伏富余，也会有有限的外送通道。'],
		['Kyushu solar', '九州光伏'],
		['Kanmon / local grid', '关门／当地电网'],
		['Later local demand', '之后当地需求'],
		shiftSteps(
			[
				['Surplus stays local when export is limited.', '外送受限时，富余电量留在当地。'],
				[
					'Solar curtailment and the Kanmon connection shape Kyushu’s flexibility need. Curtailment does not automatically give a standalone battery free charging energy.',
					'光伏限发与关门联络线影响九州灵活性需求；限发并不自动赋予独立电池免费充电电量。',
				],
				['Verify the actual charging arrangement and local price.', '核验实际充电安排与当地电价。'],
			],
			[
				['Connection conditions can interrupt the planned cycle.', '接入条件可能打断计划中的循环。'],
				[
					'Charging and export rights must reflect the local network and any transfer-trip arrangement that applies to the project.',
					'充电与送出权须反映当地电网条件，以及项目适用的转送切断安排。',
				],
				[
					'Read the project-specific control conditions, not just the national auction rules.',
					'阅读项目具体控制条件，不能只看全国拍卖规则。',
				],
			],
			[
				['Discharge locally when the route is available.', '在通道可用时，向当地交付。'],
				[
					'Storage can shift local energy, but it does not widen the interconnector. Capacity obligations still require a feasible charging and delivery schedule.',
					'储能能搬移当地电量，却不会拓宽联络线；容量义务依然需要可行的充电与交付计划。',
				],
				['Test regional restrictions alongside the LTDA performance obligations.', '把区域限制与 LTDA 履约义务共同测试。'],
			],
		),
		['SRC-JP-08', 'SRC-JP-10', 'SRC-JP-01'],
	),
	jp_hokkaido: system(
		'connection',
		['Hokkaido’s key question is whether the battery can recharge when needed.', '北海道的关键，是需要时能否完成补能。'],
		['Wind & local supply', '风电与当地电源'],
		['Controlled charging', '受控充电'],
		['Hokkaido demand', '北海道需求'],
		connectionSteps(
			[
				['The link to Honshu is finite.', '通往本州的联络能力有限。'],
				[
					'Hokkaido’s regional grid exchanges power through its interconnection. Local supply and charging constraints cannot be averaged away using national data.',
					'北海道区域电网通过联络线交换电力；当地供给与充电约束，不能被全国平均数据抹平。',
				],
				['Start with the Hokkaido site and its actual connection offer.', '从北海道具体场址与实际接入方案开始核验。'],
			],
			[
				['Controlled charging changes the available energy schedule.', '受控充电会改变可用电量计划。'],
				[
					'Some connection routes use charging-control equipment. Access under such a route must be modelled with its restrictions, not as unrestricted import.',
					'部分接入路径采用充电控制设备；采用这类路径时，必须按限制建模，不能视为无限制购电。',
				],
				['Check when charging may be curtailed and how much recovery time remains.', '核验充电何时会受限，以及剩余补能时间。'],
			],
			[
				['A discharge obligation survives a missed recharge.', '补能未完成，放电义务仍然存在。'],
				[
					'The battery must still meet its contracted service. A national LTDA award does not remove regional charging-control obligations.',
					'电池仍须提供签约服务；全国 LTDA 中标不会消除区域充电控制义务。',
				],
				['Test a restricted-charge day against the full contracted discharge window.', '用充电受限日测试完整签约放电窗口。'],
			],
		),
		['SRC-JP-11', 'SRC-JP-15', 'SRC-JP-01'],
	),
	es: system(
		'shift',
		['Solar timing creates a trade; an award creates a capacity payment.', '光伏时段差异创造交易机会，中标才确立容量付款。'],
		['Spanish solar', '西班牙光伏'],
		['Peninsular grid', '半岛电网'],
		['Later demand', '之后的需求'],
		shiftSteps(
			[
				['Renewable energy and demand do not always coincide.', '可再生能源出力与需求未必同步。'],
				[
					'Spanish day-ahead prices reflect changing supply and demand. A spread can indicate a storage opportunity, but perfect hindsight is not executable trading.',
					'西班牙日前电价反映供需变化；价差提示储能机会，但完全事后预见不等于可执行交易。',
				],
				[
					'Use captured spreads after losses, charging costs and operating constraints.',
					'使用扣除损耗、充电成本与运行约束后的可捕获价差。',
				],
			],
			[
				['Secure a workable bidirectional connection.', '获得能够双向运行的并网连接。'],
				[
					'The battery needs permission and capacity to charge and discharge. Balancing services also require qualification by the system operator.',
					'电池需要充放电许可与接入容量；平衡服务还须获得系统运营商资格。',
				],
				['Check connection terms and service tests separately.', '分别核验并网条款与服务测试。'],
			],
			[
				['Physical value reaches cash through the chosen route.', '物理价值，要经过所选路径才成为现金。'],
				[
					'Energy trading can settle executed output. Capacity remuneration depends on the relevant auction and award, while investment grants address eligible build costs.',
					'电能量交易结算实际成交出力；容量付款取决于相应拍卖与中标，投资补贴则针对合格建设成本。',
				],
				[
					'Do not add an unawarded capacity payment or an unapproved grant to merchant cash.',
					'不要把未中标容量费或未获批补贴加进市场化现金流。',
				],
			],
		),
		['LOGIC-ES-OMIE', 'LOGIC-ES-REE', 'LOGIC-ES-CAPACITY'],
		{ condition: {
			try: ["Miss the evening sale","错过晚间售电"],
			restore: ['Restore the original schedule', '恢复原调度计划'],
			alert: ["The battery paid for midday energy but could not export at the peak. A possible future capacity award cannot settle today’s missed sale.","电池已为午间充电付费，却未能在高峰送出。未来可能获得的容量合同无法填补当天损失。"],
			check: ["Recalculate from the next permitted Spanish sale interval and check any award separately.","从西班牙区下一个允许放电的时段重算，容量中标条件另行核对。"],
		} },
	),
	ca_on: system(
		'adequacy',
		[
			'Ontario procures sustained capacity, not just installed battery power.',
			'安大略采购的是持续供电能力，不能只看电池功率。',
		],
		['Ontario supply', '安大略电源'],
		['IESO system', 'IESO 系统'],
		['Qualifying hours', '规定交付时段'],
		adequacySteps(
			[
				['Procurement responds to a future capacity need.', '采购对应未来的容量需求。'],
				[
					'IESO separates long-term capacity and energy procurements. A storage project must match the capacity stream and the correct procurement window.',
					'IESO 区分长期容量与电能量采购；储能项目须对应容量路径及正确采购窗口。',
				],
				[
					'Identify the actual RFP and executed contract before using its terms.',
					'使用条款之前，先确认实际招标文件与已签合同。',
				],
			],
			[
				['Duration must be usable throughout the delivery window.', '持续时间必须能在整个交付窗口兑现。'],
				[
					'The LT2 capacity contract tests duration and availability. The battery needs enough energy, recharge access and operating capability to fulfil that promise.',
					'LT2 容量合同检验持续时间与可用性；电池要有足够电量、补能准入与运行能力才能履约。',
				],
				['Test contract MW against usable MWh after losses and degradation.', '按损耗与衰减后的可用 MWh 测试合同 MW。'],
			],
			[
				['Availability affects the contractual payment.', '可用性影响合同付款。'],
				[
					'Contracted capacity payments follow the signed formula and its reductions. Other market activity must remain compatible with the capacity commitment.',
					'签约容量付款遵循合同公式及扣减机制；其他市场活动须与容量承诺兼容。',
				],
				['Keep the LT2 contract settlement and market trading accounts distinct.', '将 LT2 合同结算与市场交易分别核算。'],
			],
		),
		['LOGIC-ON-PROCUREMENT', 'LOGIC-ON-CONTRACT'],
		{ condition: {
			try: ["Shorten the delivery window","缩短可持续交付时长"],
			restore: ['Restore the original schedule', '恢复原调度计划'],
			alert: ["An early energy sale depletes the battery before the contracted call ends. The last hour can determine how much power the site can promise.","提前卖电可能导致合同调用结束前电量耗尽。最后一小时能否交足，会影响整段可承诺功率。"],
			check: ["Test usable energy against the entire delivery window after losses and degradation.","扣除损耗与衰减，再按完整交付窗口核验可用电量。"],
		} },
	),
	sa: system(
		'adequacy',
		[
			'For a procured storage project, service delivery precedes the tariff.',
			'采购型储能项目，先明确服务交付，再核对付费条款。',
		],
		['Grid energy', '电网电量'],
		['Saudi grid', '沙特电网'],
		['Contracted service', '合同约定服务'],
		adequacySteps(
			[
				['The buyer procures a defined storage service.', '买方采购有明确范围的储能服务。'],
				[
					'The independent storage procurement uses project companies and Storage Services Agreements with SPPC. The procurement defines the service to be supplied.',
					'独立储能采购通过项目公司与 SPPC 的储能服务协议开展，由采购文件定义所需服务。',
				],
				['Obtain the applicable procurement and service agreement.', '取得适用采购文件与服务协议。'],
			],
			[
				['Plant capability must fit the contract and the site.', '电站能力必须匹配合同与场址。'],
				[
					'Charging access, usable energy and equipment availability determine whether a service can be delivered. Announced project size is not a payment formula.',
					'充电准入、可用电量和设备可用性决定能否交付服务；公布的项目规模不等于付款公式。',
				],
				['Test the agreed operating envelope and charging responsibility.', '核验约定运行范围与充电责任。'],
			],
			[
				['Revenue needs the actual commercial terms.', '收入需要实际商业条款支持。'],
				[
					'A signed storage service route establishes a buyer relationship. The payment basis, deductions and cost allocation still need the project agreement; a construction budget cannot reveal the tariff.',
					'储能服务签约路径确立买方关系；付款依据、扣款与成本分担仍须核验项目协议，建设预算无法反推出费率。',
				],
				['Keep the investment return unpriced until the payment terms are verified.', '付款条款核验之前，保持投资回报未定价。'],
			],
		),
		['LOGIC-SA-PROCUREMENT'],
	),
};

export const physicalState = (system, step, blocked) => (step === 2 && blocked ? 'constrained' : `${system.kind}-${step}`);

// Contract types share a visual grammar; the promises, rights and net cash below
// belong to the named market. A private contract is always conditional on execution.
const route = (kind, label, unit, counterparty, promise, right, pay, net, check, sources) => ({
	kind,
	label,
	unit,
	counterparty,
	promise,
	right,
	pay,
	net,
	check,
	sources,
});
const trading = (label, payer, right, check, sources) =>
	route(
		'market',
		label,
		'MWh',
		payer,
		['Executed energy trades', '实际成交电量'],
		right,
		['Settlement for delivered trades', '按实际成交与交付结算'],
		[
			'Settled sales − charging energy (including conversion losses), fees, degradation and operating costs',
			'已结算售电收入 − 充电电费（含转换损耗）、费用、衰减与运营成本',
		],
		check,
		sources,
	);
const reserve = (label, payer, promise, right, check, sources) =>
	route(
		'reserve',
		label,
		'MW',
		payer,
		promise,
		right,
		['Accepted service and activation settlement', '中标服务与调用结算'],
		[
			'Accepted service payments + applicable activation settlement − energy, fees and performance costs',
			'中标服务付款 + 适用调用结算 − 电量、费用与履约成本',
		],
		check,
		sources,
	);
const toll = (label, check, sources) =>
	route(
		'toll',
		label,
		'MW',
		['Contracted toller / optimiser', '签约承租方／优化商'],
		['Dispatch rights under a signed private agreement', '已签私人协议约定的调度权'],
		['The toller controls the contracted capability within agreed limits', '承租方在约定边界内使用签约能力'],
		['The counterparty pays the agreed fee during the contract term', '对手方在合同期内支付约定费用'],
		[
			'Contract fee − availability deductions and owner-retained costs; merchant exposure after expiry',
			'合同费 − 可用率扣款与业主承担的成本；到期后重新承担市场风险',
		],
		check,
		sources,
	);
const grant = (label, payer, check, sources) =>
	route(
		'grant',
		label,
		'CAPEX',
		payer,
		['Eligible investment expenditure and milestones', '合格投资支出与项目节点'],
		[
			'Funding conditions constrain the build; operating rights need separate contracts',
			'资助条件约束建设；运营权利须另行核验',
		],
		['Approved support reduces construction funding needs', '获批支持降低建设资金需求'],
		[
			'Eligible reimbursement − ineligible costs and any repayment; no recurring service payment is created',
			'合格支出报销 − 不合格成本及可能返还；不会由此产生持续服务收入',
		],
		check,
		sources,
	);
const floor = (check, sources) =>
	route(
		'floor',
		['Private revenue floor', '私人收入保底'],
		'Contract',
		['Contracted optimiser', '签约优化商'],
		['A minimum revenue promise under an executed agreement', '已签协议中的最低收入承诺'],
		['Dispatch authority and revenue sharing follow the private agreement', '调度权与收益分成依私人协议确定'],
		['The optimiser settles the agreed floor and sharing formula', '优化商按约定保底与分成公式结算'],
		[
			'Contract entitlement − fees, exclusions and performance deductions; do not add the floor twice to trading',
			'合同应得金额 − 费用、除外项与履约扣款；不能把保底重复加到交易收入上',
		],
		check,
		sources,
	);
const localTrades = [
	'Owner / optimiser trades within local connection and market rules',
	'业主／优化商按当地并网与市场规则交易',
];

export const ROUTES = {
	nl: {
		toll: toll(['Fixed toll', '固定包租'], ['Match grid restrictions to contract exclusions and metered peak charges.', '将电网限用与合同免责条款、实测峰值计费逐项对齐。'], ['LOGIC-NL-TOLL', 'LOGIC-NL-ACCESS', 'LOGIC-NL-TARIFF']),
	},
	gr: {
		support: route('clawback', ['Two-way support', '双向支持结算'], 'MW',
			['DAPEEP under the award terms', '按中标条款由 DAPEEP 结算'], ['Eligible plant operating under its licence', '按运行许可履约的获支持电站'],
			['The plant trades under its award obligations.', '电站在中标义务范围内交易。'], ['The target is reconciled with group reference earnings over the support term.', '支持期内按目标收入和组内参考收益结算。'],
			['Actual market income plus top-ups less repayments and costs', '市场实收加补足款，减返还款与成本'],
			['Check the ten-year clock from the operating licence and the exact award group.', '按运行许可核对十年起算日及具体中标组别。'], ['LOGIC-GR-AWARD', 'LOGIC-GR-SETTLE']),
		merchant: trading(['Unsubsidised trading', '无补贴交易'], ['Market counterparties', '市场交易对手方'], ['Dispatch within the grid offer', '按接网要约限制调度'], ['Verify the signed offer before assuming access.', '核实签署的接网要约后再确认接入权。'], ['LOGIC-GR-QUEUE']),
	},
	pt: {
		merchant: trading(['Portuguese zone trading', '葡萄牙分区交易'], ['Iberian market counterparties', '伊比利亚市场交易对手方'], ['Operate inside the awarded access envelope.', '在获配接入范围内运行。'], ['Pay for access separately and rerun both directional limits.', '单列接入成本，按双向限制重算。'], ['LOGIC-PT-LOT', 'LOGIC-PT-LIMIT', 'LOGIC-PT-ZONE']),
	},
	cl: {
		merchant: trading(['Local energy balance', '节点电量结算'], ['Participants in the system energy balance', '系统电量结算参与方'], ['Meter withdrawals and injections at the settlement bus.', '按结算母线计量取电与注入。'], ['Reconcile dispatch and losses interval by interval.', '逐时段核对调度和损耗。'], ['LOGIC-CL-BUS', 'LOGIC-CL-NODES']),
		capacity: route('capacity', ['Sufficiency power', '充裕性功率'], 'MW',
			['Participants in the capacity balance', '容量平衡结算参与方'], ['Accredited dependable power', '经认定的可靠功率'],
			['The published method determines the initial power input.', '按公布办法计算初始功率。'], ['Final power transfers follow the system calculation.', '按系统最终核算的功率结算。'],
			['Credited power payment less settlement adjustments', '认定功率应收款扣除结算调整'],
			['Check the applicable year, final MW and nodal price before valuing the fifth hour.', '评估第五小时之前先核对适用年度、最终兆瓦数和节点功率价格。'], ['LOGIC-CL-POWER']),
	},
	wa: {
		capacity: route(
			'capacity',
			['Reserve Capacity Mechanism', '储备容量机制'],
			'MW',
			['AEMO / capacity-market settlement', 'AEMO／容量市场结算'],
			['Certified and assigned Capacity Credits', '经认证且已分配的容量信用'],
			['Capacity obligations reserve availability for the relevant year', '容量义务要求在相应年度保持可用'],
			['Capacity settlement under the applicable price arrangements', '按适用价格安排结算容量费'],
			[
				'Capacity receipts − refunds, shortfalls and costs; permitted energy and services are assessed separately',
				'容量收入 − 退款、缺额与成本；兼容的电能量和服务另行核算',
			],
			[
				'Check assigned credits, the capacity year, price type and duration, and refund exposure. An annual price is not automatically a lifetime fixed tariff.',
				'核对已分配信用、容量年度、价格类型与期限，以及退款风险；年度价格不能自动视为终身固定费率。',
			],
			['SRC-WA-05', 'SRC-WA-09', 'SRC-WA-14'],
		),
		merchant: trading(
			['WEM energy', 'WEM 电能量'],
			['WEM market settlement', 'WEM 市场结算'],
			localTrades,
			[
				'Reserve enough energy for capacity duties before estimating the trading margin.',
				'估算交易利润之前，为容量义务保留足够电量。',
			],
			['SRC-WA-11', 'SRC-WA-09'],
		),
		services: reserve(
			['Essential System Services', '必要系统服务'],
			['AEMO / WEM settlement', 'AEMO／WEM 结算'],
			['Qualified system-service capability', '合格系统服务能力'],
			['Dispatch and service awards use available headroom', '调度与服务中标占用可用裕度'],
			[
				'Check accreditation, dispatch, service type and the compatible capacity commitment.',
				'核验认证、调度、服务类型及容量承诺兼容性。',
			],
			['SRC-WA-06', 'SRC-WA-09'],
		),
	},
	nem: {
		merchant: trading(
			['Regional energy trading', '区域电能量交易'],
			['NEM settlement', 'NEM 结算'],
			localTrades,
			[
				'Check regional capture after loss factors, congestion and charging costs.',
				'核验网损因子、拥塞及充电成本后的区域收益捕获。',
			],
			['SRC-NEM-03', 'SRC-NEM-19'],
		),
		fcas: reserve(
			['FCAS', 'FCAS 频率控制辅助服务'],
			['AEMO / NEM settlement', 'AEMO／NEM 结算'],
			['Enabled, qualified FCAS capability', '获启用的合格 FCAS 能力'],
			['Reserve the power and energy needed for the enabled service', '为获启用服务预留所需功率与电量'],
			[
				'FCAS awards and energy trades share the same battery; test both together.',
				'FCAS 中标与电量交易共用同一电池，须共同测试。',
			],
			['SRC-NEM-03', 'SRC-NEM-05'],
		),
		cis: route(
			'underwriting',
			['CIS underwriting', 'CIS 收入支持'],
			'Contract',
			['Australian Government under the CIS agreement', 'CIS 协议中的澳大利亚政府'],
			['Revenue support for an awarded, eligible project', '对已中标合格项目提供收入支持'],
			['Project operates in markets subject to the agreement commitments', '项目参与市场运营，同时履行协议承诺'],
			['Contract settlement around agreed revenue thresholds', '按约定收入门槛进行合同结算'],
			[
				'Market receipts + eligible support − required sharing, deductions and costs',
				'市场收入 + 合格支持款 − 应返还分成、扣减与成本',
			],
			[
				'Read the executed floor, ceiling, payment cap, term and delivery conditions. An application is not an award; support is not a second full revenue stream.',
				'核验已签收入下限、上限、支付限额、期限与交付条件；申请不等于中标，支持款也不是可再叠加的一整份收入。',
			],
			['SRC-NEM-08', 'SRC-NEM-10', 'SRC-NEM-13'],
		),
	},
	gb: {
		services: reserve(
			['Response & balancing', '响应与平衡'],
			['NESO / Elexon settlement', 'NESO／Elexon 结算'],
			['Accepted response or balancing delivery', '获接受的响应或平衡交付'],
			['Each service reserves capability under its own offer and performance rules', '每类服务按自身报价与履约规则占用能力'],
			[
				'Separate response procurement from Balancing Mechanism selection and imbalance settlement.',
				'区分响应采购、平衡机制调用与不平衡结算。',
			],
			['SRC-GB-10', 'SRC-GB-15', 'SRC-GB-17'],
		),
		capacity: route(
			'capacity',
			['Capacity Market', '容量市场'],
			'MW',
			['Electricity Settlements Company, funded by suppliers', '由售电商出资的电力结算公司'],
			['De-rated capacity under an awarded agreement', '中标协议认定的折减容量'],
			['Deliver during system stress while keeping other services compatible', '系统紧张时履约，同时保持其他服务兼容'],
			['Capacity payments during the agreement period', '协议期内的容量付款'],
			['Capacity receipts − applicable penalties and costs', '容量收入 − 适用罚款与成本'],
			[
				'Check de-rating, agreement term and stress-event obligations; do not use nameplate MW as paid MW.',
				'核验折减、协议期限与紧张事件义务；不要把铭牌 MW 当作付费 MW。',
			],
			['SRC-GB-19', 'SRC-GB-20', 'SRC-GB-21'],
		),
		toll: toll(
			['Private toll', '私人租赁'],
			[
				'Require the signed fee, retained costs, dispatch limits and expiry; a public market does not grant a toll to every battery.',
				'取得已签费率、保留成本、调度限制与到期条款；公共市场并不向所有电池授予租赁费。',
			],
			['SRC-GB-10', 'SRC-GB-21'],
		),
	},
	de: {
		merchant: trading(
			['Wholesale trading', '批发市场交易'],
			['Wholesale counterparties', '批发交易对手'],
			localTrades,
			[
				'Use executable DE-LU trading with project-specific network charges; redispatch is not an added arbitrage premium.',
				'按项目适用电网费用核验可执行的 DE-LU 交易；再调度不能直接加作套利溢价。',
			],
			['SRC-DE-03', 'SRC-DE-05', 'SRC-DE-17'],
		),
		balancing: reserve(
			['Qualified balancing', '合格平衡服务'],
			['German transmission system operators', '德国输电系统运营商'],
			['Prequalified and awarded reserve capability', '经预认证且中标的备用能力'],
			['Reserve the product-specific response and energy capability', '预留该品种要求的响应与电量能力'],
			['Verify the applicable prequalification, tender and activation settlement.', '核验适用预认证、采购与调用结算规则。'],
			['LOGIC-DE-RESERVES'],
		),
		toll: toll(
			['Private toll', '私人租赁'],
			[
				'Inspect charging and network costs, availability deductions and merchant exposure after expiry. Capacity-procurement eligibility needs a separate test.',
				'核对充电及电网成本、可用率扣款与到期市场风险；容量采购资格须另行测试。',
			],
			['SRC-DE-05', 'SRC-DE-06', 'SRC-DE-09'],
		),
	},
	fi: {
		reserves: reserve(
			['Fingrid reserves', 'Fingrid 备用'],
			['Fingrid', 'Fingrid'],
			['Accepted capability for the specific reserve product', '具体备用品种获接受的能力'],
			['Maintain product qualification, headroom and communications', '保持品种资格、响应裕度与通信'],
			[
				'Separate capacity and activation settlement, and test how competitive supply changes accepted volumes.',
				'分开核算备用容量与调用结算，并测试竞争供给如何改变中标量。',
			],
			['SRC-FI-07', 'SRC-FI-10', 'SRC-FI-13', 'SRC-FI-16'],
		),
		merchant: trading(
			['Energy trading', '电能量交易'],
			['Energy-market counterparties', '电能量市场对手方'],
			localTrades,
			['Do not sell energy already needed for an awarded reserve obligation.', '不能出售已经用于中标备用义务的电量。'],
			['SRC-FI-01', 'SRC-FI-12', 'SRC-FI-15'],
		),
		floor: floor(
			[
				'Obtain the executed floor, fees, duration, exclusions and counterparty evidence. A reserve auction award is not a long-term floor.',
				'取得已签保底、费用、期限、除外项与对手方证据；备用拍卖中标不等于长期保底。',
			],
			['SRC-FI-01', 'SRC-FI-22'],
		),
	},
	ie: {
		capacity: route(
			'capacity',
			['Capacity market', '容量市场'],
			'MW',
			['Suppliers via SEMO settlement', '售电商经 SEMO 结算'],
			['Awarded, de-rated capacity', '已中标的折减容量'],
			['Availability and delivery obligations include reliability-option exposure', '可用性与交付义务包含可靠性期权风险'],
			['Capacity settlement with applicable difference payments', '容量结算及适用差额返还'],
			['Capacity receipts − difference payments, penalties and costs', '容量收入 − 差额返还、罚款与成本'],
			[
				'Check the delivery year, de-rating, strike-price settlement and auction award.',
				'核验交付年度、折减、执行价格结算与拍卖中标。',
			],
			['SRC-IE-12', 'SRC-IE-16', 'SRC-IE-S1'],
		),
		services: reserve(
			['System services', '系统服务'],
			['EirGrid / SONI system operators', 'EirGrid／SONI 系统运营商'],
			['Qualified service under the applicable procurement', '适用采购下的合格服务'],
			['Meet the current service and transition arrangements', '满足现行服务与过渡安排'],
			[
				'Use the project’s applicable DS3 / FASS arrangements; do not roll historic tariffs forward as new-entry contracts.',
				'使用项目适用的 DS3／FASS 安排；不能将历史费率外推为新进入合同。',
			],
			['SRC-IE-05', 'SRC-IE-07', 'SRC-IE-08', 'SRC-IE-24'],
		),
		merchant: trading(
			['Wholesale energy', '批发电能量'],
			['All-island market settlement', '全岛市场结算'],
			localTrades,
			[
				'Reconcile trading with capacity difference payments and reserved service headroom.',
				'将交易与容量差额返还及服务预留裕度共同核验。',
			],
			['SRC-IE-01', 'SRC-IE-16'],
		),
	},
	pl: {
		capacity: route(
			'capacity',
			['Capacity agreement', '容量协议'],
			'MW',
			['Polish capacity-market settlement', '波兰容量市场结算'],
			['Capacity credited by the actual auction award', '实际拍卖中标认定的容量'],
			['Hold the awarded capability for stress-event delivery', '为紧张事件交付保留中标能力'],
			['Contracted capacity remuneration', '签约容量报酬'],
			['Capacity payments − non-delivery penalties and costs', '容量付款 − 未交付罚款与成本'],
			[
				'Read the award vintage, correction factor and duration. A previous cohort’s credit cannot be inherited by an unawarded project.',
				'阅读中标批次、修正系数与期限；未中标项目不能沿用旧批次认定值。',
			],
			['SRC-PL-01', 'SRC-PL-12', 'SRC-PL-15'],
		),
		grant: grant(
			['Construction grant', '建设补贴'],
			['NFOŚiGW / funding agreement', 'NFOŚiGW／资助协议'],
			[
				'Verify a signed grant, eligible expenditure and support-stacking conditions. A ranking-list entry is not cash received.',
				'核验已签资助、合格支出及支持叠加条件；进入排名名单不等于现金到账。',
			],
			['SRC-PL-17', 'SRC-PL-19', 'SRC-PL-21'],
		),
		merchant: trading(
			['Energy trading', '电能量交易'],
			['Market counterparties', '市场交易对手'],
			localTrades,
			['Test merchant cash after reserving energy for capacity obligations.', '为容量义务预留电量后，再测试市场化现金流。'],
			['SRC-PL-01', 'SRC-PL-15'],
		),
	},
	ro: {
		merchant: trading(
			['Energy & balancing access', '电能量与平衡准入'],
			['Market / qualified balancing counterparties', '市场／合格平衡服务对手方'],
			[
				'Trade within local rules; balancing requires separate qualification and awards',
				'按当地规则交易；平衡服务另需资格与中标',
			],
			[
				'Require local settlement and dispatch evidence. A reserve curve fitted abroad is not Romanian capture evidence.',
				'要求本地结算与调度证据；境外拟合的备用曲线并非罗马尼亚收益捕获证据。',
			],
			['SRC-RO-10', 'SRC-RO-11', 'SRC-RO-12'],
		),
		floor: floor(
			[
				'Inspect a signed floor, sharing formula, fees, availability tests and counterparty credit before reducing merchant risk.',
				'减少市场风险假设之前，核验已签保底、分成公式、费用、可用率测试与对手方信用。',
			],
			['SRC-RO-10', 'SRC-RO-12'],
		),
		grant: grant(
			['Investment grant', '投资补贴'],
			['Modernisation Fund / administering authority', '现代化基金／管理机构'],
			[
				'Confirm the project’s award, eligible cost and disbursement conditions. Scheme approval alone does not prove a project award.',
				'确认项目中标、合格成本与拨付条件；计划获批本身不能证明项目已获补贴。',
			],
			['SRC-RO-04', 'SRC-RO-05', 'SRC-RO-07'],
		),
	},
	pjm: {
		capacity: route(
			'capacity',
			['RPM capacity', 'RPM 容量'],
			'MW',
			['Load-serving entities through PJM', '售电主体经 PJM 结算'],
			['Accredited capacity that cleared the auction', '拍卖出清的核定容量'],
			['Meet Capacity Performance obligations during relevant events', '在适用事件中履行容量表现义务'],
			['Payment for the awarded delivery period', '为中标交付期付款'],
			['Capacity receipts − non-performance exposure and costs', '容量收入 − 未履约风险与成本'],
			[
				'Use awarded and accredited MW for the correct delivery year; the latest auction price does not fix future years.',
				'使用正确交付年度的中标核定 MW；最新拍卖价格不能锁定未来年度。',
			],
			['SRC-PJM-01', 'SRC-PJM-06', 'SRC-PJM-21', 'SRC-PJM-26'],
		),
		merchant: trading(
			['Energy & Regulation', '电能量与调频'],
			['PJM market settlement', 'PJM 市场结算'],
			['Energy bids and qualified Regulation share the battery’s available capability', '电能量报价与合格调频共用电池可用能力'],
			[
				'Separate energy and Regulation settlement, preserve capacity performance, and test local nodal exposure.',
				'区分电能量与调频结算，保留容量履约能力，并测试当地节点风险。',
			],
			['LOGIC-PJM-MARKETS', 'SRC-PJM-21'],
		),
	},
	ercot: {
		merchant: trading(
			['Nodal energy', '节点电能量'],
			['ERCOT via the scheduling entity', 'ERCOT 经调度主体结算'],
			localTrades,
			[
				'Stress-test scarcity frequency, nodal basis and charging costs. There is no automatic RPM-style capacity payment here.',
				'压力测试稀缺频次、节点价差与充电成本；这里没有自动取得的 RPM 式容量付款。',
			],
			['SRC-ERCOT-01', 'LOGIC-ERCOT-RULES'],
		),
		ancillary: reserve(
			['Ancillary services', '辅助服务'],
			['ERCOT / scheduling entity', 'ERCOT／调度主体'],
			['Qualified and awarded ancillary-service capability', '合格且中标的辅助服务能力'],
			['Maintain the awarded response and state-of-charge requirements', '维持中标响应与荷电状态要求'],
			[
				'Apply the current product rules and co-optimised dispatch; avoid using the same capability twice.',
				'应用现行品种规则与联合优化调度，避免重复使用同一能力。',
			],
			['LOGIC-ERCOT-RULES'],
		),
		toll: toll(
			['Private toll', '私人租赁'],
			[
				'Verify an executed fee, availability terms, costs and counterparty. A modelled toll is neither a signed deal nor a public market tariff.',
				'核验已签费率、可用率条款、成本与对手方；模型租赁费既非已签交易，也非公共市场费率。',
			],
			['SRC-ERCOT-01', 'LOGIC-ERCOT-RULES'],
		),
	},
	caiso: {
		ra: route(
			'capacity',
			['Resource Adequacy', '资源充足性 RA'],
			'MW',
			['Contracted load-serving entity', '签约售电主体'],
			['Deliverable, qualifying RA capacity', '具备可交付性的合格 RA 容量'],
			['Meet must-offer and applicable charging requirements', '履行必须报价及适用充电要求'],
			['Payment under the bilateral RA contract', '按双边 RA 合同付款'],
			['Contract receipts − availability deductions, obligations and costs', '合同收入 − 可用率扣款、履约支出与成本'],
			[
				'Verify deliverability, qualifying capacity, buyer terms and recharge obligations. Connection alone does not create RA revenue.',
				'核验可交付性、合格容量、买方条款与补能义务；仅有并网不会产生 RA 收入。',
			],
			['SRC-CAISO-03', 'SRC-CAISO-07', 'SRC-CAISO-11', 'SRC-CAISO-17'],
		),
		merchant: trading(
			['Energy & ancillary services', '电能量与辅助服务'],
			['CAISO settlement', 'CAISO 结算'],
			[
				'Dispatch respects RA must-offer obligations and qualified service commitments',
				'调度遵守 RA 必须报价义务与合格服务承诺',
			],
			[
				'Model the compatible combined schedule; do not add unrestricted merchant dispatch to sold RA capacity.',
				'模拟兼容的联合计划，不能在已出售 RA 容量上叠加无限制市场化调度。',
			],
			['SRC-CAISO-09', 'SRC-CAISO-11'],
		),
	},
	es: {
		merchant: trading(
			['OMIE energy trading', 'OMIE 电能量交易'],
			['Energy-market counterparties', '电能量市场对手方'],
			localTrades,
			[
				'Use executable trading after losses and costs. REE balancing needs separate qualification and evidence.',
				'使用扣除损耗与成本后的可执行交易；REE 平衡服务需另有资格与证据。',
			],
			['LOGIC-ES-OMIE', 'LOGIC-ES-REE'],
		),
		capacity: route(
			'capacity',
			['Capacity auction route', '容量拍卖路径'],
			'MW',
			['Capacity-market settlement under the award', '中标规则下的容量市场结算'],
			['Firm capacity recognised by the relevant auction', '相应拍卖认定的可靠容量'],
			['Meet the auction’s availability and stress-hour obligations', '满足拍卖可用性与紧张时段义务'],
			['Remuneration only after a qualifying award', '合格中标之后才取得报酬'],
			['Awarded remuneration − applicable penalties and costs', '中标报酬 − 适用罚款与成本'],
			[
				'Verify the call, firmness coefficient, award and support-stacking terms. The enacted mechanism does not itself award this project revenue.',
				'核验公告、可靠性系数、中标与支持叠加条款；制度生效本身不向本项目授予收入。',
			],
			['LOGIC-ES-CAPACITY'],
		),
		grant: grant(
			['Investment support', '投资支持'],
			['IDAE / funding agreement', 'IDAE／资助协议'],
			[
				'Identify the actual award and eligible expenditure, and reconcile it with capacity bids. A construction grant is not annual operating income.',
				'确认实际资助与合格支出，并与容量投标协调；建设补贴不是年度运营收入。',
			],
			['LOGIC-ES-CAPACITY', 'LOGIC-ES-GRANT'],
		),
	},
	ca_on: {
		capacity: route(
			'capacity',
			['LT2 capacity contract', 'LT2 容量合同'],
			'MW',
			['IESO', 'IESO'],
			['Contract capacity and duration under the signed LT2 window', '已签 LT2 批次的合同容量与时长'],
			['Maintain availability and avoid incompatible capacity commitments', '维持可用性，避免不兼容的容量承诺'],
			['Monthly settlement under the contract formula', '依合同公式进行月度结算'],
			[
				'Contract capacity payment after reductions + applicable credits − charges and owner costs',
				'扣减后的合同容量付款 + 适用抵扣 − 收费与业主成本',
			],
			[
				'Use the executed window’s business-day, indexation, availability and duration terms. Do not mix LT1 and LT2 or final contracts with later drafts.',
				'使用已签批次的营业日、指数化、可用率及时长条款；不能混用 LT1 与 LT2，也不能混用最终合同与后续草案。',
			],
			['LOGIC-ON-CONTRACT', 'LOGIC-ON-PROCUREMENT'],
		),
		merchant: trading(
			['Compatible market trading', '兼容的市场交易'],
			['IESO market settlement', 'IESO 市场结算'],
			['Other market activity must preserve the contracted capacity capability', '其他市场活动须保留签约容量能力'],
			[
				'Read the contract’s retained-product rights and settlement adjustments before adding market income.',
				'叠加市场收入之前，阅读合同保留产品权利与结算调整条款。',
			],
			['LOGIC-ON-CONTRACT'],
		),
	},
	sa: {
		ssa: route(
			'procurement',
			['Storage Services Agreement', '储能服务协议 SSA'],
			'Contract',
			['SPPC · Principal Buyer', 'SPPC · 主买方'],
			['The storage service specified in the project agreement', '项目协议约定的储能服务'],
			['Dispatch, charging and performance responsibilities follow the actual SSA', '调度、充电与履约责任依实际 SSA 确定'],
			['Project payment terms must be verified', '项目付款条款尚须核验'],
			[
				'Cash cannot be priced from announced capex or plant size; tariff, deductions and cost allocation are required',
				'不能按公布投资额或电站规模定价现金流；需要费率、扣减与成本分担条款',
			],
			[
				'Obtain the actual SSA payment schedule and obligations. Until then, keep return N/M and do not assume merchant upside.',
				'取得实际 SSA 付款表与义务；在此之前保持回报 N/M，不假设市场化交易上行。',
			],
			['LOGIC-SA-PROCUREMENT'],
		),
	},
};
const jpRoutes = {
	ltda: route(
		'clawback',
		['LTDA contract', '长期脱碳 LTDA 合同'],
		'MW',
		['OCCTO capacity settlement', 'OCCTO 容量结算'],
		['Capacity under the awarded long-term decarbonisation contract', '长期脱碳中标合同下的容量'],
		[
			'Meet discharge obligations; other-market profits are subject to the award’s return rules',
			'履行放电义务；其他市场利润遵守中标批次的返还规则',
		],
		['Capacity payment less applicable profit returns and deductions', '容量付款扣除适用利润返还与扣减'],
		[
			'Contract capacity receipts + permitted retained profit − returns, deductions and costs',
			'合同容量收入 + 允许保留利润 − 返还、扣减与成本',
		],
		[
			'Read the auction vintage, eligible duration, performance and other-market profit-return calculation. Do not add full merchant profit to LTDA payments.',
			'阅读拍卖批次、合格时长、履约与其他市场利润返还计算；不能把全部市场化利润加到 LTDA 付款上。',
		],
		['SRC-JP-01', 'SRC-JP-04', 'SRC-JP-18'],
	),
	merchant: trading(
		['Regional merchant route', '区域市场化路径'],
		['Regional energy counterparties', '区域电能量交易对手'],
		[
			'Owner / aggregator trades within regional access and any existing capacity commitments',
			'业主／聚合商按区域准入与已有容量承诺交易',
		],
		[
			'As a standalone route, test local capture. For an LTDA asset, apply its profit-return and operating rules before retaining trading income.',
			'独立市场化路径须测试本地捕获；对于 LTDA 资产，须先应用利润返还与运行规则，再计算可保留交易收入。',
		],
		['SRC-JP-01', 'SRC-JP-18'],
	),
};
for (const id of ['jp_tokyo', 'jp_kyushu', 'jp_hokkaido']) ROUTES[id] = jpRoutes;
// Each route also says what the battery does and who pays, uses and bears the cost.
for (const [id, routes] of Object.entries(ROUTES))
	for (const [key, r] of Object.entries(routes)) Object.assign(r, ROUTE_BRIEFS[id]?.[key]);

export function marketLogic(id) {
	if (!SYSTEMS[id] || !ROUTES[id]) throw new Error('Market logic unavailable: ' + id);
	return { system: SYSTEMS[id], routes: ROUTES[id] };
}
