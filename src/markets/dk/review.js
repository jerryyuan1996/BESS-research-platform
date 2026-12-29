// AF23 table 1 prices the power component per MW, the other two per MWh.
const mw = 10;
const mwh = 20;

export default {
	currency: 'DKK',
	project: ['DK1 standalone battery · conditional on new grid rights', 'DK1 新建独立储能 · 以取得新增接网权为前提'],
	mw,
	mwh,
	capex: 1_400_000 * mw + (500_000 + 700_000) * mwh,
	opex: 5_000 * mw,
	years: 15,
	product: ['DK1 symmetric FCR capacity', 'DK1 双向 FCR 容量费'],
	kind: 'dk-fcr',
	price: 71.25,
	checks: [
		{ label: ['12-month price · 8 MW bid', '近 12 个月均价 · 申报 8 MW'], values: { price: 127.1 }, source: 'settlement' },
		{ label: ['12-month price · test 8.75 MW grid / 7 MW bid', '近 12 个月均价 · 假设并网 8.75 MW、申报 7 MW'], values: { price: 127.1, power: 8.75 }, source: 'settlement' },
	],
	basis: [
		'Test a 10 MW / 20 MWh plant over 15 years. AF23 uses DKK 1.4m/MW plus 0.5m and 0.7m/MWh, with DKK 5,000/MW/year fixed O&M. Replace this planning budget with a site quote. The model keeps 80% of rated power in whole MW and allows 24 minutes each way. Use Energinet’s November 2026 domestic hourly mean once per awarded hour. Exclude spot trades, activation imbalances and DKK 17/MWh variable O&M pending throughput records.',
		'假设 10 MW / 20 MWh，测算 15 年。AF23 规划造价为每兆瓦 140 万丹麦克朗，另加每兆瓦时 50 万及 70 万克朗，固定运维每兆瓦每年 5,000 克朗，需用站点报价替换。按额定功率的 80% 向下取整至整兆瓦，双向各留 24 分钟电量。每个中标小时计一次 2026 年 11 月丹麦区小时均价。暂不计现货、调用偏差及每兆瓦时 17 克朗的变动运维费，待取得实际吞吐记录复算。',
	],
	refs: ['planning', 'terms', 'settlement', 'fields'],
	insights: [
		{
			title: ['New import rights are the first hurdle', '先查能否新增取电容量'],
			body: [
				'Energinet found no spare capacity for new category 3 and 4 projects on 30 November 2026. Fifteen renewable projects with batteries obtained access in an earlier round. A co-located battery can stay within existing export rights and forgo grid charging. This would require a different operating model.',
				'2026 年 11 月 30 日，Energinet 确认第 3、4 类新项目没有剩余容量可分配。此前有 15 个带储能的可再生能源项目获配容量。共址电池可在原有送出额度内运行并放弃从电网充电，这种方案须单独重算运行约束。',
			],
			sources: ['allocation'],
		},
		{
			title: ['Test the price and the volume together', '高价与高中标率能否同时实现？'],
			body: [
				'In November 2026 local time, FCRdk_DKK totalled DKK 51,298.88 per MW across 720 hours, averaging 71.25 per hour. Domestic awards averaged 10.28 MW and imports 18.72 MW. From December 2025 through November 2026, the 8,759 available hours averaged DKK 127.10 but only 7.01 MW of domestic awards. One missing hour was omitted. Test whether an 8 MW offer could actually clear in the high-priced blocks.',
				'按丹麦当地月份，2026 年 11 月 FCRdk_DKK 每兆瓦合计 51,298.88 克朗，720 小时均价为 71.25 克朗。国内平均中标 10.28 MW，境外供应 18.72 MW。拉长至 2025 年 12 月至 2026 年 11 月，剔除缺失的 1 小时后，8,759 小时均价达 127.10 克朗，国内平均中标却只有 7.01 MW。需逐段核实 8 MW 申报能否在高价时段成交。',
			],
			sources: ['settlement', 'fields', 'terms'],
		},
		{
			title: ['Financing follows the rights already secured', '对照已获接网权及融资的项目'],
			body: [
				'ENKA acquired Grenaa with permits and a grid connection secured. Separately, NIB lent DKK 261m for ten years to a four-site standalone portfolio spanning both zones. Neither the sale nor the loan establishes a build price or a loan commitment for a new DK1 site.',
				'ENKA 收购 Grenaa 项目时，该项目已取得许可和接网权。另一笔交易中，北欧投资银行为横跨两区的四座独立储能提供 10 年期、2.61 亿克朗贷款。两笔交易均无法证明新建 DK1 单站的造价或可获授信额度。',
			],
			sources: ['grenaa', 'portfolio'],
		},
	],
	ratings: {
		approvalTransparency: {
			grade: 2,
			reason: [
				'After the March 2026 pause, Energinet changed to coordinated allocation rounds with four priority categories. It published the order but was still seeking approval for flexible access when it announced the November result.',
				'2026 年 3 月暂停签署大型项目接网协议后，Energinet 改为按四类优先顺序集中分批分配。优先顺序已公开，11 月公布分配结果时，灵活接入方案仍待批准。',
			],
			sources: ['priority', 'allocation'],
		},
		gridScarcity: {
			grade: 1,
			reason: [
				'The November allocation offered no new capacity for this standalone, grid-charging case. Existing agreements and co-location have different rights.',
				'11 月这轮分配中，需从电网充电的新建独立储能无法取得新增容量。已有协议及共址项目须按各自权利另审。',
			],
			sources: ['allocation'],
		},
		timeToRevenue: {
			grade: 1,
			reason: [
				'First revenue depends on grid expansion or approval of a new access route. The developer cannot set that date.',
				'首笔收入取决于电网扩建或新的接入机制获批，开发方无法控制日期。',
			],
			sources: ['allocation'],
		},
		saturation: {
			grade: 2,
			reason: [
				'Two operating Jutland batteries alone total 81 MW, Kvosted at 50 MW and Holmen II at 31 MW. That exceeds twice November’s average 29 MW DK1 procurement. Both share solar connections. Their nameplates measure potential competition, not qualified FCR bids.',
				'仅日德兰的 Kvosted 和 Holmen II 两座在运电池就有 50 和 31 MW，合计 81 MW，已超过 11 月 DK1 平均采购量 29 MW 的两倍。两站均与光伏共用接网点，装机仅衡量潜在竞争，实际合格申报量须另查。',
			],
			sources: ['operating', 'settlement', 'fields'],
		},
	},
	verdict: 'wait',
	thesis: [
		'Defer new standalone development in DK1. Price only sites that can document both grid directions. The cash flows assume access has been granted and start at operation.',
		'暂缓 DK1 新建独立储能开发，仅对可出示双向接网文件的场址估值。测算以接网权已落实为前提，现金流从投运起算。',
	],
	upgrade: [
		'Reopen after a binding offer confirms both limits and a connection date. Require qualified MW and a full year of comparable block awards to clear the required price after imbalance costs.',
		'取得载明双向功率上限和接入日期的约束性要约后再评估。按核准功率及可比站全年分段成交记录复算，扣除偏差费用后须达到模型要求的价格。',
	],
	stop: [
		'Reject a standalone valuation if the agreement permits only solar charging or assumes DK2 reserve payments in DK1.',
		'若协议只允许光伏充电，或把 DK2 备用收入计入 DK1，放弃该独立站估值。',
	],
	sources: {
		planning: {
			publisher: 'Energistyrelsen',
			title: ['Battery economics, AF23 table 1 · lithium-ion costs', '电池经济性分析 AF23 表 1 · 锂电成本'],
			date: ['AF23 planning assumptions', 'AF23 规划假设'],
			url: 'https://ens.dk/media/4394/download#page=1',
		},
		settlement: {
			publisher: 'Energinet',
			title: ['FcrDK1 · domestic price and awards by hour', 'FcrDK1 · 逐小时丹麦区结算价与采购量'],
			date: ['Nov 2025 – Nov 2026', '2025 年 11 月至 2026 年 11 月'],
			url: 'https://api.energidataservice.dk/dataset/FcrDK1?start=2025-11-01&end=2026-12-01&limit=0',
		},
		fields: {
			publisher: 'Energinet',
			title: ['FcrDK1 · hourly series definitions and units', 'FcrDK1 · 小时数据定义和单位'],
			date: ['Checked 28 Dec 2026', '2026 年 12 月 28 日核验'],
			url: 'https://api.energidataservice.dk/meta/dataset/FcrDK1',
		},
		allocation: {
			publisher: 'Energinet',
			title: ['No spare capacity in categories 3 and 4', '第 3、4 类接网项目无剩余容量可分配'],
			date: ['30 Nov 2026', '2026 年 11 月 30 日'],
			url: 'https://api.via.ritzau.dk/pressemeddelelse/15320214/ingen-kapacitet-til-fordeling-i-kategori-3-og-4-alle-veje-skal-afsoges-for-at-batterier-kan-tilsluttes-og-datacentre-fa-strom?lang=da&publisherId=10304728',
		},
		priority: {
			publisher: 'Energinet',
			title: ['New coordinated capacity allocation and priority rules', '集中分批分配与接网优先顺序新规'],
			date: ['21 Oct 2026', '2026 年 10 月 21 日'],
			url: 'https://via.ritzau.dk/pressemeddelelse/15237969/energinet-gor-klar-til-prioriteret-kapacitetstildeling-og-tager-nye-virkemidler-i-brug',
		},
		operating: {
			publisher: 'European Energy',
			title: ['Holmen II commissioning and Danish battery fleet', 'Holmen II 投运与丹麦储能组合'],
			date: ['14 Dec 2026', '2026 年 12 月 14 日'],
			url: 'https://europeanenergy.com/2026/12/14/european-energy-completes-fifth-danish-battery-project-in-12-months/',
		},
		grenaa: {
			publisher: 'ENKA Energy Transition',
			title: ['Grenaa 50 MW / 150 MWh acquisition', 'Grenaa 50 MW / 150 MWh 收购'],
			date: ['11 May 2026', '2026 年 5 月 11 日'],
			url: 'https://enka-energy.com/enka-acquires-grenaa-denmark-battery-storage-project-battman-energy',
		},
		portfolio: {
			publisher: 'Nordic Investment Bank',
			title: ['BMEDF · 178 MW / 549 MWh portfolio loan', 'BMEDF · 178 MW / 549 MWh 组合贷款'],
			date: ['11 Dec 2026', '2026 年 12 月 11 日'],
			url: 'https://www.nib.int/loan/bmedf-aps-86829',
		},
	},
};
