// References establish the structure and parties, never the examples' terms.
export const deals = {
	enbw: ['EnBW · DE', 'https://www.enbw.com/energiehandel/batterievermarktung'],
	finland: [
		'Statkraft × OX2 · FI',
		'https://www.statkraft.com/newsroom/news-and-stories/2026/statkraft-signs-contract-with-OX2-to-optimize-large-scale-batteries-in-finland/',
	],
	ireland: [
		'Statkraft × RWE · IE',
		'https://www.statkraft.com/newsroom/news-and-stories/2021/statkraft-to-manage-irish-energy-storage/',
	],
	japan: ['Shizen Connect × JERA Cross · JP', 'https://www.shizenenergy.net/2025/11/11/sc_jeracross/'],
	leopard: [
		'GIGA Storage × Vattenfall · NL',
		'https://giga-storage.com/en/Giga-Storage-and-Vattenfall-sign-historic-100-MW-tolling-contract-for-Leopard-battery-project-in-the-Netherlands/',
	],
	octopus: ['Octopus × Gresham House · GB', 'https://octopus.energy/press/Octopus-energy-Gresham-House/'],
	texas: [
		'Equilibrium × Ormat · US',
		'https://www.equilibriumenergy.com/news/ormat-signs-its-first-tolling-agreements-in-texas-for-two-energy-storage-facilities',
	],
	hams: [
		'EDF × BW ESS · GB',
		'https://www.edfenergy.com/media-centre/edf-and-bw-ess-partner-350mw-hams-hall-battery-storage-project',
	],
	grid: [
		'Gresham House · GB',
		'https://greshamhouse.com/row/news-media/long-term-floor-agreements-agreed-on-789mw-of-battery-projects/',
	],
	nem: [
		'AGL × Neoen · AU',
		'https://www.agl.com.au/about-agl/news-centre/2024/august/agl-and-neoen-sign-second-virtual-battery-agreement',
	],
	thunder: ['BKW × Zelestra · DE / IT', 'https://zelestra.energy/en/news/zelestra-bkw-thunder-bess-tolling-agreement-germany'],
	index: ['Modo Energy · GB', 'https://modoenergy.com/research/English/sse-statkraft-first-battery-index-swap'],
};

// A local prompt points to a market rule in localMandates. A named contract
// appears only where the parties have disclosed a local example.
export function localChecks(t) {
	return {
		nem: [
			'virtual',
			t(
				'昆士兰 Western Downs 的虚拟调度按合同结算。核对参考区域，南澳电价无法代表昆士兰。',
				'Check the reference region. South Australian prices cannot stand in for Queensland’s Western Downs virtual dispatch.',
			),
			'nem',
		],
		wa: [
			'merchant',
			t(
				'先为尖峰容量义务留足电量，再核实交易商能使用的时段。',
				'Reserve energy for peak capacity, then identify the hours available to the trader.',
			),
		],
		gb: [
			'floor',
			t(
				'英国已有租赁、保底和指数互换案例。确认保底是否包含调频，容量款是否单列。',
				'GB has leases, floors and index swaps. Check if response counts towards the floor and whether capacity is separate.',
			),
			'hams',
			'octopus',
			'index',
		],
		de: [
			'dayAhead',
			t(
				'德国 Thunder 只将部分容量的日前收入换成固定款。向交易商核实日内和备用如何分配。',
				'Thunder swaps day-ahead income on part of its capacity. Check who retains intraday and reserve proceeds.',
			),
			'thunder',
		],
		it: [
			'dayAhead',
			t(
				'意大利北部已有金融包租。先分开核对容量义务、可调电量和合同覆盖范围。',
				'Northern Italy has a financial toll example. Reconcile capacity obligations, available energy and contracted scope separately.',
			),
			'thunder',
		],
		ie: [
			'merchant',
			t(
				'RWE 曾委托 Statkraft 优化交易。核对响应义务占用的功率和测试要求。',
				'RWE appointed Statkraft for optimisation. Check response tests and the MW reserved for system services.',
			),
			'ireland',
		],
		ro: [
			'merchant',
			t('按可成交时段核算日前交易，再明确偏差成本由谁承担。', 'Use executable day-ahead intervals and assign imbalance costs.'),
		],
		pl: [
			'merchant',
			t(
				'把通过测试的上调容量写进交易权限，另列激活电量成本。',
				'Limit upward offers to qualified capacity and account for activation energy separately.',
			),
		],
		jp_tokyo: [
			'merchant',
			t(
				'用东京区价格核算日前交付。区分聚合系统供应商和承担偏差的交易方。',
				'Use Tokyo prices. Separate the aggregation software provider from the party liable for imbalances.',
			),
			'japan',
		],
		jp_kyushu: [
			'merchant',
			t(
				'核查九州区的可充电时段。聚合商能否在受限时段撤回报价？',
				'Check Kyushu charging windows. Can the aggregator withdraw offers during restrictions?',
			),
			'japan',
		],
		jp_hokkaido: [
			'merchant',
			t(
				'合同若参照东京价格，要单测北海道与东京的价差。',
				'For a Tokyo-linked hedge, stress the spread between Hokkaido and Tokyo.',
			),
			'japan',
		],
		pjm: [
			'merchant',
			t(
				'先核实容量认定和履约责任，再把剩余调度权交给优化商。',
				'Reconcile accreditation and performance obligations before delegating residual dispatch.',
			),
		],
		ercot: [
			'toll',
			t(
				'得州已有包租案例。核实谁负责实时联合优化、荷电状态和偏差结算。',
				'Texas has signed tolls. Assign real-time co-optimisation, state of charge and settlement deviations.',
			),
			'texas',
		],
		caiso: [
			'toll',
			t(
				'谁有权在晚峰前放电？先为保供留电，再约定节点价差和未履约责任。',
				'Who may dispatch before the evening peak? Protect delivery first, then allocate nodal basis and shortfall risk.',
			),
		],
		fi: [
			'merchant',
			t(
				'Statkraft 与 OX2 已签优化协议。核对双向备用余量、回充成本和费用分摊。',
				'Statkraft and OX2 signed an optimisation deal. Check symmetric reserve headroom, recharge costs and fee allocation.',
			),
			'finland',
		],
		ca_on: [
			'merchant',
			t(
				'先履行 LT2 容量合同约定的持续时长，再划分可交易时段。',
				'Protect LT2 contracted duration before allocating trading windows.',
			),
		],
		es: [
			'dayAhead',
			t(
				'按西班牙区核实参考价，单列晚峰限发、充电损耗和偏差。',
				'Check the Spanish price zone and separate evening curtailment, charging losses and imbalance.',
			),
		],
		nl: [
			'toll',
			t(
				'Leopard 将部分容量交由 Vattenfall 优化。检查限时输电权会否阻碍两次调用之间的补电。',
				'Vattenfall optimises part of Leopard. Could time-limited grid rights block recharge between calls?',
			),
			'leopard',
		],
		gr: [
			'merchant',
			t(
				'先按中标条款核对结算组参考收入，再判断能否另签对冲。',
				'Reconcile the award against settlement group revenue before checking eligibility for a separate hedge.',
			),
		],
		pt: [
			'merchant',
			t(
				'按葡萄牙区电价和允许充放电的时段核对移峰价值。',
				'Reconcile shifting value against Portuguese prices and permitted charging and export windows.',
			),
		],
		cl: [
			'merchant',
			t(
				'在同一母线核算购售电。另核对合同交付点与该母线的价差。',
				'Compute trades at one bus and check the price difference to the delivery point.',
			),
		],
		sa: [
			'toll',
			t(
				'以储能服务协议为准。先核实统一购电方的调用权，不能假设业主还能独立交易。',
				'Read the storage services agreement first. Confirm the principal buyer’s call rights before assuming independent trading.',
			),
		],
	};
}

export function guide(t) {
	return {
		merchant: {
			name: t('委托优化', 'Optimisation'),
			label: 'Merchant',
			how: t(
				'业主设定循环和电量边界，优化商代报现货与备用。这里仅在净值为正时收取 10% 分成。',
				'The owner sets energy and cycle limits. An optimiser bids energy and reserves and takes 10% of positive net value in this example.',
			),
			risk: t(
				'业主留下大部分上涨收益，也承担亏损。先约定购电、偏差费和损耗如何扣除。',
				'The owner keeps most upside and takes the losses. Define purchases, imbalances and losses before sharing.',
			),
			bank: t(
				'没有最低回款。用低价差、备用降价和设备停机的组合情景测偿债空间。',
				'There is no minimum payment. Test debt service under tighter spreads, lower reserve prices and outages together.',
			),
			outlook: t(
				'备用竞争加剧时，能否在日前、日内和备用间及时调整，比历史最优报价更有参考价值。',
				'As reserves get crowded, compare how providers switch between markets against achievable bids.',
			),
			deal: t(
				'德国 EnBW 提供纯分成等模式。芬兰 Statkraft 与 OX2 签了七年优化合同，未在此推定其费率。',
				'EnBW offers profit sharing in Germany. Statkraft signed a seven-year optimisation deal with OX2 in Finland. Its fees are not assumed here.',
			),
			sources: ['enbw', 'finland'],
		},
		toll: {
			name: t('实物包租', 'Physical toll'),
			label: 'Tolling',
			how: t(
				'买方付固定费，取得约定容量的商业调度权和交易损益。业主按约保持设备可用，每份已签容量收 50 点。',
				'The buyer pays for dispatch rights and takes the trading result on contracted capacity. The owner earns 50 points per contracted unit if fully available.',
			),
			risk: t(
				'包租部分回款稳定，也让出了上涨空间。约定循环上限、补电责任、可用率扣款和超额衰减赔付。',
				'Covered payments are predictable. The buyer keeps upside. Set cycle limits, recharge duties, outage deductions and excess wear compensation.',
			),
			bank: t(
				'固定款便于匹配还款计划。把可用率扣款、买方违约、提前解约补偿和到期后敞口纳入压力测试。',
				'Fixed payments can match debt service. Stress availability deductions, buyer default, termination compensation and the uncontracted tail.',
			),
			outlook: t(
				'只租出部分容量可以保留交易机会，前提是两方共享同一套电量台账，避免同时调用。',
				'Partial tolls preserve trading opportunities if both parties share one energy ledger and prevent conflicting calls.',
			),
			deal: t(
				'荷兰 Leopard 将 100 MW 的优化权交给 Vattenfall，换取长期固定收入。英国 Octopus 与得州 Equilibrium 也披露过租赁或包租交易。',
				'Vattenfall obtained 100 MW of optimisation rights at Leopard for long-term fixed payments. Octopus in GB and Equilibrium in Texas have also disclosed leasing or tolling deals.',
			),
			sources: ['leopard', 'octopus', 'texas'],
		},
		floor: {
			name: t('保底分成', 'Revenue floor'),
			label: 'Floor',
			how: t(
				'本例由优化商交易并按期结算。覆盖部分不足 40 点时补足，超过 40 点时业主拿超额的 70%。',
				'The optimiser trades and settles each period. On covered capacity it tops up to 40 points and pays the owner 70% of earnings above 40.',
			),
			risk: t(
				'业主保留下行保护和部分上涨收益。分成稀释回款，跨期抵扣、保费和停机豁免也可能削弱保障。',
				'The owner keeps downside protection and some upside. Sharing, recoupment across periods, premiums and outage exclusions reduce its value.',
			),
			bank: t(
				'核实保底净额扣掉运维后能否还债。年度补差若晚于季度还款，仍需流动资金。',
				'Test the net floor after operating costs against debt payments. Annual top-ups may leave quarterly cash shortfalls.',
			),
			outlook: t(
				'若贷款人要求最低现金流，长期保底有助于再融资。比较时须统一覆盖比例和超额分成。',
				'Floors can help refinancing when lenders need minimum cash flows. Compare equivalent coverage and upside shares.',
			),
			deal: t(
				'英国 EDF 通过 PowerShift 为 BW ESS 的 Hams Hall 一期提供十年保底优化。Gresham House 另披露了与 Statkraft、Markel 的保底安排。',
				'EDF agreed a ten-year floor with BW ESS for Hams Hall phase one using PowerShift. Gresham House separately disclosed agreements with Statkraft and Markel.',
			),
			sources: ['hams', 'grid'],
		},
		virtual: {
			name: t('虚拟包租', 'Virtual toll'),
			label: 'Virtual tolling',
			floating: t('虚拟调度净值', 'Virtual dispatch value'),
			how: t(
				'买方在虚拟电池上发出充放电指令，实际电站由业主另行交易。本例中业主收固定费，向买方支付其虚拟操作的净值。',
				'The buyer nominates trades on a virtual battery. The owner separately runs the real asset, collects a fixed fee and pays the buyer’s virtual trading result.',
			),
			risk: t(
				'保留实物调度自由。若实站受限而虚拟电池抓住高价，业主可能支付超过实际所得的金额。',
				'The owner retains physical control but can owe more than it earned if constrained while the virtual battery captures a spike.',
			),
			bank: t(
				'将虚拟和实站的区域、效率、循环、电量及停机条件逐项对齐。按极端小时测补差资金需求。',
				'Align region, efficiency, cycles, stored energy and outages across both batteries. Stress cash needs in extreme hours.',
			),
			outlook: t(
				'售电商可用虚拟调度对冲客户负荷。扩张取决于指令能否审计，以及实站能否跟上。',
				'Retailers can hedge load through nominations. Growth depends on auditable instructions and physical replication.',
			),
			deal: t(
				'澳洲 NEM 的 AGL 与 Neoen 为昆士兰 Western Downs 签订十年虚拟电池协议。',
				'In the Australian NEM, AGL and Neoen agreed a ten-year virtual battery arrangement at Western Downs in Queensland.',
			),
			sources: ['nem'],
		},
		dayAhead: {
			name: t('日前互换', 'Day-ahead swap'),
			label: 'DA swap',
			floating: t('约定日前收入', 'Eligible day-ahead revenue'),
			how: t(
				'业主继续运营电站，把合同指定的日前收入交给买方，换取固定款。本例把日内和备用留给业主。',
				'The owner operates the site and exchanges specified day-ahead earnings for a fixed payment. Intraday and reserve results stay with the owner here.',
			),
			risk: t(
				'可以只锁日前部分。若改用每日最高和最低若干小时的价差结算，实站受充放电顺序与损耗限制，可能跑输参考价差。',
				'Only the day-ahead leg is locked. A variant uses the spread between the day’s highest and lowest hours. Charging order and losses can prevent replication.',
			),
			bank: t(
				'核对结算区、时长、效率和参考电量。未覆盖的交易仍按低收益压力情景测算。',
				'Check zone, duration, efficiency and reference volume. Stress any uncovered trading at low revenues.',
			),
			outlook: t(
				'当业主希望自行优化日内市场时，部分日前互换可保留操作空间。价差走弱时要另测续签价格。',
				'A partial swap leaves room for intraday optimisation. Stress the renewal price if spreads compress.',
			),
			deal: t(
				'德国 Thunder 的 BKW 与 Zelestra 签订七年金融包租，覆盖 180 MW 中的 144 MW，公告明确采用日前互换。',
				'BKW and Zelestra signed a seven-year financial toll on 144 MW of the 180 MW Thunder project in Germany. The parties describe a day-ahead swap.',
			),
			sources: ['thunder'],
		},
		index: {
			name: t('指数互换', 'Index swap'),
			label: 'Index swap',
			floating: t('同口径收入指数', 'Revenue benchmark'),
			how: t(
				'业主照常交易。对手方付固定款，业主付约定的电池收入指数，双方只结算差额。',
				'The site trades as usual. The counterparty owes a fixed amount and the owner owes the battery revenue index. They settle the difference.',
			),
			risk: t(
				'保留超越指数的收益，也承担跑输指数的损失。实站和指数之间的差额叫基差，即使全额对冲也会波动。',
				'The owner keeps outperformance and absorbs underperformance. The gap between site and index is called basis. It remains even with full coverage.',
			),
			bank: t(
				'核查指数样本、时长、服务范围、停编替代条款和保证金。用本站的历史误差测试可偿债现金流。',
				'Check sample, duration, eligible services, fallback if the index ceases and collateral calls. Stress cash flow with site-specific tracking errors.',
			),
			outlook: t(
				'英国已有成交。长期对冲能否普及还取决于基准代表性、交易深度和授信额度。',
				'GB has a disclosed trade. Longer hedges depend on representative benchmarks, market depth and credit lines.',
			),
			deal: t(
				'英国 SSE 与 Statkraft 以 Modo Energy 的电池收入指数做互换。Modo 发布基准，交易双方承担结算风险。',
				'In GB, SSE and Statkraft traded a swap referencing a Modo Energy battery benchmark. Modo publishes the index. The trading parties bear settlement risk.',
			),
			sources: ['index'],
		},
	};
}
