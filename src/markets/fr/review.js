export default {
	currency: 'EUR',
	project: ['Saleux, Somme · cost reference', '索姆省 Saleux 项目成本参照'],
	mw: 120,
	mwh: 240,
	capex: 100_000_000,
	opex: null,
	years: 14,
	product: ['France · symmetric FCR capacity', '法国双向一次调频容量费（FCR）'],
	price: 42 / 4,
	checks: [
		{ label: ['2024 FCR price', '2024 年 FCR 均价'], values: { price: 21 / 4 }, source: 'monitor' },
		{ label: ['All blocks awarded · upper bound', '全时段中标上限'], values: { volume: 8760 }, source: 'reserveRules' },
	],
	kind: 'fr-fcr',
	basis: [
		'Kallista reports about €100m invested in 120 MW / 240 MWh at Saleux and plans 14 operating years. The screen treats nameplate energy as initially usable. CRE reports a French FCR average of €42/MW per four-hour block in 2025, or €10.50/MW/h. Only awarded capacity earns this fee. Activation, trading and winter capacity payments are excluded.',
		'Kallista 披露 Saleux 项目规模为 120 MW / 240 MWh，总投资约 1 亿欧元，计划运营 14 年。初始可用电量暂按铭牌值计。法国能源监管委员会（CRE）公布的 2025 年法国 FCR 均价为每四小时每 MW 42 欧元，折合 10.50 欧元/MW/小时。仅中标容量计费，未计调用电量、交易和冬季容量收入。',
	],
	refs: ['saleux', 'monitor', 'reserveRules'],
	sources: {
		saleux: {
			publisher: 'Kallista Energy',
			title: ['Saleux investment, operating life and optimisation contract', 'Saleux 投资额、运营期与交易优化合同'],
			date: ['18 Sep 2026', '2026 年 9 月 18 日'],
			url: 'https://www.kallistaenergy.com/stockage-delectricite-par-batteries-inauguration-saleux/',
		},
		monitor: {
			publisher: 'CRE',
			title: ['2025 wholesale market monitoring, pp. 100–104', '2025 年批发市场监管报告，第 100 至 104 页'],
			date: ['17 Jun 2026', '2026 年 6 月 17 日'],
			url: 'https://www.cre.fr/fileadmin/Documents/Rapports_et_etudes/2026/Rapport_de_surveillance_2025.pdf#page=100',
		},
		reserveRules: {
			publisher: 'RTE',
			title: ['Frequency rules §4.H.3.2 and Annex 12, pp. 9–14 (ZIP)', '调频规则第 4.H.3.2 节及附录 12 第 9 至 14 页（ZIP）'],
			date: ['Effective 1 Jan 2026', '2026 年 1 月 1 日生效'],
			url: 'https://www.services-rte.com/files/live/sites/services-rte/files/documentsLibrary/RM-4-SERVICES_SYSTEME_FREQUENCE-V02-20260101_6833_fr.zip',
		},
		auction: {
			publisher: 'RTE',
			title: ['Winter 2026/27 capacity auction, pp. 10–13', '2026/27 冬季容量拍卖结果，第 10 至 13 页'],
			date: ['17 Jul 2026', '2026 年 7 月 17 日'],
			url: 'https://services-rte.fr/files/live/sites/services-rte/files/rapport-enchere-public-pl-26-27.pdf#page=10',
		},
		fcrDemand: {
			publisher: 'ENTSO-E',
			title: ['2027 FCR procurement by control block', '2027 年各控制区一次调频采购需求'],
			date: ['11 Nov 2026', '2026 年 11 月 11 日'],
			url: 'https://www.entsoe.eu/documents/nc/NC%20EB/2026/Announcement_Demand_per_LFC_block_in_2027.pdf',
		},
		gridOffer: {
			publisher: 'RTE',
			title: ['Transmission connection offer and queue entry', '输电接网要约及排队条件'],
			date: ['Checked 28 Dec 2026', '2026 年 12 月 28 日核验'],
			url: 'https://www.services-rte.com/fr/decouvrez-nos-offres-de-service/raccorder-une-installation-au-RPT.html',
		},
		gridMap: {
			publisher: 'RTE',
			title: ['Storage headroom by substation', '各变电站储能接入余量'],
			date: ['Checked 28 Dec 2026', '2026 年 12 月 28 日核验'],
			url: 'https://www.services-rte.com/fr/decouvrez-nos-offres-de-service/consulter-les-capacites-daccueil-pour-les-installations-de-stockage.html',
		},
	},
	insights: [
		{
			title: ['How much of 120 MW can bid?', '120 MW 中最多能申报多少？'],
			body: [
				'For a standalone inverter battery, maximum power must exceed 110% of FCR capacity and usable energy must exceed 0.5 MWh per MW of reserve. With a 1 MW minimum and step, the example allows up to 109 MW in divisible bids. Test 15 minutes of full response each way at the operating state of charge before relying on that limit.',
				'独立非同步电池的最大功率须大于 FCR 容量的 110%，每 MW 备用须有超过 0.5 MWh 可用电量。最小申报量和步长均为 1 MW，示例按可拆分报价最多申报 109 MW。还须在实际荷电状态下验证上下调各满功率响应 15 分钟的能力。',
			],
			sources: ['reserveRules', 'saleux'],
		},
		{
			title: ['Which prices can the operator capture?', '哪些价格能兑现为项目收入？'],
			body: [
				'French FCR averaged €21/MW per block in 2024, half the 2025 price. Secondary reserve (aFRR) capacity reached a monthly average of €95.52/MW/h in July 2025. Reprice each block against actual awards and charge limits before switching products. Extrapolating July or selling the same MW twice overstates revenue.',
				'2024 年法国 FCR 每个区段均价为 21 欧元/MW，仅为 2025 年的一半。二次调频（aFRR）容量费在 2025 年 7 月的月均价达 95.52 欧元/MW/小时。切换产品前应按中标记录和充电限制逐段比价，将高价月外推全年或重复出售同一 MW 都会高估收益。',
			],
			sources: ['monitor', 'access'],
		},
		{
			title: ['What did the first winter auction pay?', '首轮冬季容量拍卖按什么价格结算？'],
			body: [
				'For winter 2026/27, RTE contracted 577 MW of certified battery capacity. Excluding legacy long-term awards, it provisionally priced 317.6 MW at €28,182.99/MW and 200.2 MW at the €15,000/MW cap for that winter. Verify the project’s contracted MW, cap and availability adjustments before recognising any payment.',
				'2026/27 冬季，RTE 签约电池认证容量 577 MW。剔除旧长期合同后，317.6 MW 暂按每 MW 28,182.99 欧元计，另有 200.2 MW 适用每 MW 15,000 欧元的限价，均对应这一个冬季。计入收入前须核对项目签约容量、适用限价及可用率调整。',
			],
			sources: ['auction'],
		},
	],
	ratings: {
		revenueCertainty: {
			grade: 2,
			reason: [
				'RTE has awarded battery capacity contracts. The screen assumes no secured revenue because the Saleux disclosure gives a seven-year optimisation term without a guaranteed amount.',
				'法国已有电池容量合同中标。Saleux 只披露了七年优化服务期限，未公布保底金额，测算暂按零锁定收入处理。',
			],
			sources: ['auction', 'saleux'],
		},
		approvalTransparency: {
			grade: 4,
			reason: [
				'RTE publishes queue rules, bidirectional capacity by substation and a standard three-month offer period after a complete filing. Complex cases can take longer and competing offers may lapse.',
				'RTE 公布排队规则和各变电站的双向余量，材料齐备后通常三个月出具接网要约。复杂项目可延期，竞争项目先接受要约也可能使本项目要约失效。',
			],
			sources: ['gridOffer', 'gridMap'],
		},
		policyStability: {
			grade: 3,
			reason: [
				'France reopened aFRR capacity auctions in June 2024 and joined the PICASSO activation platform in April 2025. The new winter capacity mechanism preserves existing long-term awards.',
				'法国在 2024 年 6 月重启 aFRR 容量拍卖，2025 年 4 月接入 PICASSO 调用平台。冬季容量新机制保留了仍有效的旧长期合同。',
			],
			sources: ['monitor', 'auction'],
		},
		saturation: {
			grade: 2,
			reason: [
				'About 2 GW of operating batteries already exceed twice the 610 MW French FCR requirement for 2027. This compares fleet size with domestic demand. Only certified MW compete and exports are capped at 183 MW.',
				'在运电池约 2 GW，已超过 2027 年法国本国 FCR 需求（610 MW）的两倍。这是装机与国内需求的对比，实际竞争限于认证容量，另有 183 MW 的出口上限。',
			],
			sources: ['outlook', 'fcrDemand'],
		},
	},
	verdict: 'opportunistic',
	thesis: [
		'Screen operating sites with firm two-way access and auditable aFRR settlements. High summer prices merit diligence, but FCR alone falls short of the target return at the Saleux cost.',
		'优先筛选已取得双向固定接网容量、能核验 aFRR 结算单的在运项目。夏季高价值得尽调，但按 Saleux 成本，仅靠 FCR 难以达到回报门槛。',
	],
	upgrade: [
		'Replay a year of settlements without double counting. Apply any binding floor only to shortfalls during its term. Advance if net cash covers the hurdle after charging, network, degradation and optimiser costs.',
		'按时段复算一年结算记录，剔除重复收入。有效保底只在合同期内补差。扣除充电、网费、衰减和优化商费用后，净现金流达到回报门槛再推进。',
	],
	stop: [
		'Stop if the site cannot sustain symmetric delivery or the valuation assumes winter payments on all nameplate MW without an award.',
		'若站点无法持续双向交付，或估值在没有中标凭证时按全部铭牌容量计入冬季收入，则停止推进。',
	],
};
