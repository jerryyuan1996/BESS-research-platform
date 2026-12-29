// The market and mechanism are part of every disclosure. A regional rule or
// a provider's general product menu alone cannot create a local simulation.
// Numeric disclosures are descriptive text only. Never parse them as inputs.
export const disclosures = [
	{
		market: 'gb',
		mode: 'floor',
		parties: 'EDF × BW ESS',
		year: 2026,
		url: 'https://www.edfenergy.com/media-centre/edf-and-bw-ess-partner-350mw-hams-hall-battery-storage-project',
		fact: [
			'Hams Hall phase one (350 MW / 1,243 MWh) has a ten-year floor agreement. EDF optimises the battery through PowerShift.',
			'Hams Hall 一期为 350 MW / 1,243 MWh。EDF 签订十年保底协议，并通过 PowerShift 优化交易。',
		],
	},
	{
		market: 'gb',
		mode: 'toll',
		parties: 'Octopus × Gresham House',
		year: 2025,
		url: 'https://greshamhouse.com/row/news-media/long-term-floor-agreements-agreed-on-789mw-of-battery-projects/',
		fact: [
			'GRID confirmed two-year tolls with Octopus covering 568 MW. Its later floor agreements are separate transactions.',
			'GRID 确认与 Octopus 的两年包租覆盖 568 MW。其后披露的保底协议是另一组交易。',
		],
	},
	{
		market: 'gb',
		mode: 'index',
		parties: 'SSE × Statkraft',
		year: 2026,
		url: 'https://www.statkraft.co.uk/newsroom/2026/statkraft-and-sse-complete-industry-first-swap/',
		fact: [
			'SSE sold the ME BESS GB (2H) Index. Statkraft pays below the strike and SSE pays above it.',
			'SSE 卖出 ME BESS GB（2H）指数。指数低于执行价时 Statkraft 补差，高于执行价时 SSE 支付差额。',
		],
	},
	{
		market: 'de',
		mode: 'dayAhead',
		parties: 'BKW × Zelestra',
		year: 2026,
		url: 'https://zelestra.energy/en/news/zelestra-bkw-thunder-bess-tolling-agreement-germany',
		fact: [
			'At Thunder, a seven-year swap exchanges day-ahead revenues for a fixed payment on 144 MW of the 180 MW site. Zelestra operates the plant.',
			'Thunder 电站总功率 180 MW，其中 144 MW 签订七年日前互换，以日前收入换固定款。Zelestra 继续运营电站。',
		],
	},
	{
		market: 'de',
		mode: 'toll',
		parties: 'Centrica Energy × Zelestra',
		year: 2026,
		url: 'https://zelestra.energy/en/news/centrica-germany-',
		fact: [
			'The physical toll covers 99 MW / 297 MWh at Hilgermissen. Centrica trades the contracted capacity and Zelestra operates the asset.',
			'Hilgermissen 实物包租覆盖 99 MW / 297 MWh。Centrica 负责签约容量的交易，Zelestra 运营设备。',
		],
	},
	{
		market: 'de',
		mode: 'virtual',
		parties: 'RWE × terralayr',
		year: 2025,
		url: 'https://www.rwe.com/-/media/RWE/documents/07-presse/rwe-supply-and-trading/2025/2025-05-28-rwe-and-terralayr-to-market-large-scale-battery.pdf#page=1',
		fact: [
			'RWE secured five years of access to a virtual 50 MW / 100 MWh battery backed by multiple sites. The provider receives a fixed annual fee.',
			'RWE 获得由多个站点组成的 50 MW / 100 MWh 虚拟电池的五年交易权，容量提供方收取固定年费。',
		],
	},
	{
		market: 'nem',
		mode: 'virtual',
		parties: 'AGL × Neoen',
		year: 2024,
		url: 'https://www.agl.com.au/about-agl/news-centre/2024/august/agl-and-neoen-sign-second-virtual-battery-agreement',
		fact: [
			'At Western Downs in Queensland, AGL secured ten years of virtual charge and discharge rights up to 200 MW / 400 MWh.',
			'在昆士兰 Western Downs，AGL 获得十年虚拟充放电权，规模上限为 200 MW / 400 MWh。',
		],
	},
	{
		market: 'fi',
		mode: 'floor',
		parties: 'Statkraft × OX2',
		year: 2026,
		url: 'https://www.statkraft.com/newsroom/news-and-stories/2026/statkraft-signs-contract-with-OX2-to-optimize-large-scale-batteries-in-finland/',
		fact: [
			'The two Finnish sites total 235 MW. The seven-year optimisation contract includes a revenue floor and starts in 2028.',
			'芬兰两站合计 235 MW。双方签订七年优化合同，含收入保底安排，约定于 2028 年开始。',
		],
	},
	{
		market: 'ie',
		mode: 'merchant',
		parties: 'Statkraft × RWE',
		year: 2021,
		url: 'https://www.statkraft.com/newsroom/news-and-stories/2021/statkraft-to-manage-irish-energy-storage/',
		fact: [
			'RWE appointed Statkraft for market access and trading optimisation at sites in Dublin and Monaghan. The example fee is hypothetical.',
			'RWE 委托 Statkraft 为都柏林和莫纳亨的项目提供市场准入和交易优化。本页费率为假设。',
		],
	},
	{
		market: 'nl',
		mode: 'toll',
		parties: 'GIGA Storage × Vattenfall',
		year: 2025,
		url: 'https://giga-storage.com/en/Giga-Storage-and-Vattenfall-sign-historic-100-MW-tolling-contract-for-Leopard-battery-project-in-the-Netherlands/',
		fact: [
			'Vattenfall receives the right to optimise 100 MW at Leopard. GIGA Storage receives long-term fixed income.',
			'Vattenfall 取得 Leopard 项目中 100 MW 的优化权，GIGA Storage 获得长期固定收入。',
		],
	},
	{
		market: 'it',
		mode: 'toll',
		parties: 'Statkraft × Zelestra',
		year: 2026,
		url: 'https://zelestra.energy/en/news/zelestra-statkraft-battery-tolling-agreement-italy',
		fact: [
			'A central Italian project contracted its entire 175 MW / 700 MWh capacity under an eight-year physical toll.',
			'意大利中部一个 175 MW / 700 MWh 项目将全部容量签入八年实物包租合同。',
		],
	},
	{
		market: 'es',
		mode: 'dayAhead',
		parties: 'Grenergy · Oviedo',
		year: 2026,
		url: 'https://grenergy.eu/wp-content/uploads/2026/02/260217-hr-financial-tolling.pdf#page=1',
		fact: [
			'The ten-year financial toll hedges the day-ahead price spread on 80% of the 600 MWh Oviedo battery from January 2028.',
			'Oviedo 储能规模 600 MWh。十年金融包租自 2028 年 1 月起对冲 80% 容量的日前价差。',
		],
	},
	{
		market: 'pl',
		mode: 'floor',
		parties: 'Axpo × EDP',
		year: 2025,
		url: 'https://www.edp.com/sites/default/files/document/2025-06/20250630_BESS%20Contract%20Poland_EN.pdf#page=1',
		fact: [
			'The 60 MW / 241 MWh Polish battery has an optimisation agreement combining a floor with revenue sharing. Capacity payments are contracted separately.',
			'波兰 60 MW / 241 MWh 项目签订保底加收入分成的优化协议，容量款另有合同。',
		],
	},
	{
		market: 'pl',
		mode: 'toll',
		parties: 'EDP × MET Group',
		year: 2026,
		url: 'https://met.com/en/media/press-releases/edp-and-met-group-sign-a-long-term-toll-agreement-for-two-battery-storage-projects-in-poland/',
		fact: [
			'MET secured commercial rights over two four-hour batteries in Poland in return for fixed payments to EDP.',
			'MET 向 EDP 支付固定款，换取波兰两个四小时储能项目的商业调度权。',
		],
	},
	{
		market: 'ercot',
		mode: 'toll',
		parties: 'Ormat × Equilibrium Energy',
		year: 2024,
		url: 'https://investor.ormat.com/news-events/news/news-details/2024/Ormat-Signs-Its-First-Tolling-Agreements-in-Texas-for-Two-60MW120MWH-Energy-Storage-Facilities/default.aspx',
		fact: [
			'Lower Rio and Bird Dog in ERCOT are each 60 MW / 120 MWh. Ormat signed seven-year tolls for fixed revenues.',
			'ERCOT 的 Lower Rio 和 Bird Dog 各为 60 MW / 120 MWh。Ormat 签订七年包租，锁定固定收入。',
		],
	},
	{
		market: 'caiso',
		mode: 'toll',
		parties: 'MN8 Energy × Sonoma Clean Power',
		year: 2026,
		url: 'https://mn8.com/mn8-energy-brings-100-mw-400-mwh-battery-storage-project-online-in-southern-california/',
		fact: [
			'The ten-year toll covers all 100 MW / 400 MWh at Pome. Sonoma Clean Power dispatches the battery into CAISO.',
			'Pome 的十年包租覆盖全部 100 MW / 400 MWh，由 Sonoma Clean Power 在 CAISO 调度。',
		],
	},
	{
		market: 'jp_hokkaido',
		mode: 'toll',
		parties: 'Tokyo Gas · Ishikari',
		year: 2025,
		url: 'https://www.tokyo-gas.co.jp/news/press/20250630-01.html',
		fact: [
			'At the 30 MW Ishikari battery in Hokkaido, Tokyo Gas agreed a fixed payment for 20 years of operating rights.',
			'北海道石狩蓄电所为 30 MW。东京燃气以固定费用换取二十年运营权。',
		],
	},
	{
		market: 'jp_kyushu',
		mode: 'toll',
		parties: 'Tokyo Gas · Ashiya',
		year: 2025,
		url: 'https://www.tokyo-gas.co.jp/news/press/20250630-01.html',
		fact: [
			'Tokyo Gas secured 20 years of operating rights at Ashiya in Fukuoka (50 MW / 201 MWh) for a fixed payment.',
			'福冈县芦屋蓄电所为 50 MW / 201 MWh。东京燃气以固定费用换取二十年运营权。',
		],
	},
	{
		market: 'pl',
		mode: 'guarantee',
		parties: 'Jodłowa · OX2 × BKW × Capalo AI',
		year: 2026,
		termSource: 'https://www.clydeco.com/en/news/2026/12/clyde-co-advises-bkw-and-capalo-ai',
		url: 'https://www.ox2.com/newsroom/press-releases-news/2026/ox2-signs-offtake-and-optimisation-agreements-with-swiss-utility-bkw-and-capalo-ai-for-410-mwh-battery-energy-storage-in-poland/',
		fact: [
			'OX2 owns the 100 MW / 410 MWh battery. BKW provides a seven-year minimum revenue guarantee from commissioning, planned for 2028. Capalo AI optimises and trades the asset. The strike, reference, capacity treatment and fees are undisclosed.',
			'OX2 持有这座 100 MW / 410 MWh 电站。BKW 自投运起提供七年收入保底，预计 2028 年投运。Capalo AI 负责优化与交易。保底金额、结算基准、容量费归属和费用均未披露。',
		],
	},
];
export const casesFor = (market) => disclosures.filter((item) => item.market === market);
