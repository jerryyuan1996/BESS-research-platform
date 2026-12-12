export const readings = (t) => [
	[
		t('澳洲 · 运营方与市场观点', 'Australia · operator and market analyst'),
		t('系统需要响应，收入仍会回落', 'Response is needed even when fees fall'),
		t(
			'AEMO 估算，全 NEM 大型电池的收入中，FCAS 占比从 2025 年第三季度的 48.0% 降至 2026 年同期的 2.3%。上年南澳的跨区线路检修抬高了本地采购需求。',
			'AEMO estimates that FCAS fell from 48.0% to 2.3% of NEM grid-battery revenue between Q3 2025 and Q3 2026. Interconnector work raised South Australian procurement in the earlier period.',
		),
		t(
			'AER 的事件复盘也指向当地网络和可用机组。Modo Energy 对 2026 年 4–9 月的分析强调电池增加和高价时段减少。季度占比与半年收入是不同口径。',
			'The AER also identifies local network and generation conditions. Modo Energy highlighted battery growth and fewer high-price events in April–September 2026. The quarterly share and half-year revenues use different periods.',
		),
		'qed aer modo',
		0,
	],
	[
		t('美国 · The Energy Journal · 2026.09', 'US · The Energy Journal · Sep 2026'),
		t('一个节点的降价，不是项目的应收款', 'Local price relief is not a receivable'),
		t(
			'Kirkpatrick 研究加州 2010–2017 年投运的 126.3 MW 储能，估计安装节点每增加 1 MW 储能，晚峰价格平均下降 1.11 美元/MWh。',
			'Kirkpatrick studied 126.3 MW of California storage operating in 2010–17. The estimated evening peak price effect at the installation node was −$1.11/MWh per MW.',
		),
		t(
			'这是早期样本的计量估计。不能按今天的项目规模线性放大，也不能把用户侧供电成本下降直接计入业主收入。',
			'This is an early-sample estimate. Do not scale it linearly to new sites or treat lower load-serving costs as owner revenue.',
		),
		'p1 loc',
		7,
	],
	[
		t('芬兰 · 2027 年已公布安排', 'Finland · announced for 2027'),
		t('分清谁支付两类调频费', 'Two reserves, two cost channels'),
		t(
			'Fingrid 宣布 2027 年境内 FCR 将仅通过小时市场采购。正常调频 FCR-N 由平衡责任方服务费承担，扰动备用 FCR-D 则由主网服务费承担。',
			'Fingrid announced hourly-only domestic FCR procurement in 2027. Balance responsible parties fund FCR-N through service fees. Main grid service fees cover FCR-D.',
		),
		t(
			'采购转为小时市场改变了合同确定性。还要分清 FCR-N 双向可用、FCR-D 分方向响应和 aFRR 指令激活。',
			'Hourly procurement changes award certainty. Distinguish symmetric FCR-N, directional FCR-D and instructed aFRR.',
		),
		'yr fcr fin res',
		3,
	],
	[
		t('北欧 · IJEPES · 2026.06', 'Nordics · IJEPES · Jun 2026'),
		t('不同地区的备用竞争者不同', 'Competition for reserves varies by area'),
		t(
			'Seppälä 与 Syri 把日前承诺与风光预测误差放在同一模型中，得到北欧和波罗的海地区 2030 年情景。水电、需求响应与电池都能处理偏差。',
			'Seppälä and Syri modelled day-ahead commitments and forecast errors in a Nordic–Baltic 2030 scenario. Hydro, demand response and batteries all provided balancing.',
		),
		t(
			'在水电丰富和灵活性稀缺的地区，新增电池对平衡价格影响不同。对单个项目，应核实区域竞争和跨区通道。',
			'The price effect of storage differs between hydro-rich and scarce areas. Check local competition and cross-border transfer capability.',
		),
		'p3 arb',
		5,
	],
	[
		t('瑞典 · 2026 会议论文', 'Sweden · 2026 conference paper'),
		t('预测误差的损失集中在少数日期', 'Forecast losses cluster on a few days'),
		t(
			'一项 2026 年会议研究用瑞典 SE3 的 2025 年数据，为假设的 1 MW / 1 MWh 电池联合排程日前与 FCR。模拟中，即使平均误差成本不大，损失仍集中在少数高成本日。',
			'A conference study using 2025 SE3 data co-optimised day-ahead and FCR commitments for a hypothetical 1 MW / 1 MWh battery. Small average costs of forecast error masked a few costly days.',
		),
		t(
			'研究按实际市场数据模拟，不能代替其他地区的交易记录。审查优化商时可要求逐日损益、偏差与未成交记录。',
			'This simulation does not substitute for another market’s realised trades. Request daily P&L, imbalances and unsuccessful bids from the optimiser.',
		),
		'p5 jp',
		1,
	],
	[
		t('瑞典 · Journal of Energy Storage · 2026.01', 'Sweden · Journal of Energy Storage · Jan 2026'),
		t('同一份并网余量不能卖两遍', 'One connection limit applies across services'),
		t(
			'Shahroozi 等将工业负荷、接入容量限制、日前交易、FCR 和削峰放在同一个优化模型中。不同收入使用同一套设备。',
			'Shahroozi et al. combined industrial load, connection limits, day-ahead trades, FCR and peak shaving in one optimisation model. Each service draws on the same hardware.',
		),
		t(
			'应按每个时段校验功率和能量。若已经放电到并网上限，电池再满也不能额外向上调节。',
			'Test power and energy interval by interval. At the export limit, even a full battery cannot deliver additional upward power.',
		),
		'p4 sh',
		9,
	],
	[
		t('美国 · Energy Economics · 2026.10', 'US · Energy Economics · Oct 2026'),
		t('对用户更便宜，留给交易商的价差也可能更小', 'Lower peak prices can narrow trader margins'),
		t(
			'Li 研究 ERCOT 五个交易枢纽，发现随着储能与光伏共同扩张，峰谷价差收窄。研究中的完全预知套利毛收入从 2023 年的 213 降到 2025 年的 61 美元/kW/年。',
			'Li studied five ERCOT hubs. Spreads narrowed alongside battery and solar growth. Perfect-foresight gross arbitrage in the study fell from $213/kW-year in 2023 to $61 in 2025.',
		),
		t(
			'该序列是理论套利，储能与光伏共同变化。不能解读为电池单独导致的降幅，或直接当成真实交易商收益。',
			'This is theoretical arbitrage with simultaneous solar and battery expansion. It does not isolate a battery-only causal effect or realised trader earnings.',
		),
		'p2 bank toll',
		10,
	],
	[
		t('加州 · CAISO 市场监测 · 2026.10', 'California · CAISO DMM · Oct 2026'),
		t('同一市场，监测收入与业主回报要分开', 'Market revenue and owner returns differ'),
		t(
			'CAISO 市场监测部门估算，平衡区内电池平均净市场收入从 2024 年约 53 美元/kW/年降到 2025 年约 45 美元/kW/年，主要受高峰电价下降影响。',
			'CAISO’s market monitor estimated that average net battery market revenue fell from about $53/kW-year in 2024 to $45 in 2025, driven largely by lower peak prices.',
		),
		t(
			'这一统计没有给出某个项目的全口径股东回报。尽调还需对照容量合同、融资、运营成本和退化。',
			'This measure is not a project equity return. Reconcile capacity contracts, financing, operating costs and degradation.',
		),
		'ca iea',
		0,
	],
	[
		t('中国 · 2026 年政策与试运行', 'China · 2026 policy and pilot'),
		t('容量机制和实时交易要分别核实', 'Check capacity and real-time participation separately'),
		t(
			'全国政策规定了符合条件的独立储能容量电价折算方式。山东 11 月披露将调频基值与电能量计划衔接，并允许按新预测滚动调整，机制已启动试运行。',
			'National policy specifies how eligible independent storage may be credited for duration. A November Shandong pilot aligns the regulation baseline with energy schedules and allows updates as forecasts change.',
		),
		t(
			'前者要看地方政策、清单与考核，后者还要跟踪试运行结果。两项安排都不能替代个站结算记录。',
			'Verify local eligibility and assessment for the former and pilot outcomes for the latter. Neither establishes an individual site’s payment.',
		),
		'cn sh',
		8,
	],
	[
		t('德国 · 交易商公告及市场研究', 'Germany · trader announcement and research'),
		t('固定费可以买到多个场站的组合调度权', 'A toll can cover a portfolio'),
		t(
			'2025 年公布的一项德国合同约定自 2026 年起，将多个站点组成的 50 MW / 100 MWh 虚拟电池交给交易商优化五年，容量提供方收取固定年费。',
			'A German agreement announced in 2025 provides five years of optimisation rights from 2026 on an aggregated 50 MW / 100 MWh virtual battery in return for a fixed annual fee.',
		),
		t(
			'这是风险转移的实例。固定费需要独立定价，不能用现货波动直接推定。交易商能否用足调度权是关键。',
			'This illustrates risk transfer. The fee must be priced separately. Check how much of the dispatch right can be used in practice.',
		),
		'toll bank',
		10,
	],
];
