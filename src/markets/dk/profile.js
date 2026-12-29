import review from './review.js';

export default {
	review,
	id: 'dk',
	name: ['Denmark', '丹麦'],
	currency: 'DKK',
	region: 'europe',
	coordinates: [9.5, 56.1],
	headline: ['Danish reserve products change across the Great Belt', '大贝尔特海峡两侧，丹麦调频产品不同'],
	summary: [
		'Western Denmark (DK1) procures a single frequency containment product. Eastern Denmark (DK2) separates normal operation from disturbances. The connection point determines which auction the battery can enter and how its energy settles.',
		'丹麦西部（DK1）统一采购一次调频备用，东部（DK2）则区分正常运行和扰动两类备用。电池接在哪一侧，会影响可参与的拍卖和调用电量的结算方式。',
	],
	metrics: [
		{
			value: ['1 MW', '1 MW'],
			label: ['Minimum DK1 FCR bid', 'DK1 一次调频最小申报量'],
			period: ['From 2 Nov 2026', '2026 年 11 月 2 日起'],
			source: 'terms',
		},
		{
			value: ['0.1 MW', '0.1 MW'],
			label: ['Minimum DK2 FCR-N bid', 'DK2 正常调频最小申报量'],
			period: ['From 2 Nov 2026', '2026 年 11 月 2 日起'],
			source: 'terms',
		},
		{
			value: ['24 min', '24 分钟'],
			label: ['Minimum energy reserve', '最低能量预留时长'],
			period: ['DK1 FCR, limited-energy units', 'DK1 一次调频，有限能量资源'],
			source: 'terms',
		},
	],
	sections: [
		{
			id: 'market',
			title: ['Two areas, two sets of auctions', '东西两区分别参与哪些拍卖？'],
			body: [
				'DK1 participates in continental European frequency containment reserve (FCR) procurement. DK2 uses Nordic products, with a symmetric normal reserve (FCR-N) and separate upward and downward disturbance reserves (FCR-D).',
				'DK1 参与欧洲大陆同步区的一次调频备用（FCR）采购。DK2 采用北欧产品，正常调频（FCR-N）要求双向对称响应，扰动调频（FCR-D）则分上调和下调采购。',
			],
			check: [
				'Match the metering point to DK1 or DK2 and check the product and direction on the qualification certificate.',
				'确认计量点属于 DK1 还是 DK2，再核对预认证文件列明的产品和调节方向。',
			],
			sources: ['products', 'terms'],
		},
		{
			id: 'revenue',
			title: ['Who settles the energy after a frequency event?', '调频调用后，电量如何结算？'],
			body: [
				'DK1 pays for available FCR capacity in four-hour blocks. Activated energy enters the balance responsible party’s imbalance settlement. In DK2, Energinet measures FCR-N activation in each direction every 15 minutes and applies the corresponding balancing price.',
				'DK1 按四小时区段采购可用调频容量，调用电量计入平衡责任方的偏差结算。DK2 的 FCR-N 则由 Energinet 每 15 分钟分方向核算调用电量，采用对应的上调或下调价格。',
			],
			check: [
				'Compare auction awards with the energy statement and identify who bears imbalance costs under the operating contract.',
				'将拍卖中标记录与电量结算单逐项对照，确认运营合同中偏差费用由谁承担。',
			],
			sources: ['terms', 'products'],
		},
		{
			id: 'grid',
			title: ['Distribution or transmission connection?', '接入配电网还是输电网？'],
			body: [
				'In the Radius Elnet service area, batteries above 3 MW require a network assessment. Radius and Energinet determine the connection point together. The meter must support both directions before the battery exports power.',
				'在 Radius Elnet 配电区，功率超过 3 MW 的电池须先做电网容量评估。Radius 与 Energinet 共同确认接入点，电池向电网送电前须完成双向计量配置。',
			],
			check: [
				'Obtain the connection decision, import and export limits, connection charge and metering approval from the operator.',
				'向运营商核实接入批复、取电和送电功率上限、接入费及计量验收结果。',
			],
			sources: ['connection'],
		},
		{
			id: 'risk',
			title: ['How much power can a DK1 battery offer?', 'DK1 电池能申报多少调频功率？'],
			body: [
				'Energinet generally approves limited-energy resources for DK1 FCR at 80% of rated power. It can waive the reduction if energy management preserves full response or the unit or portfolio can deliver in full for four consecutive hours.',
				'在 DK1 一次调频市场，Energinet 通常按有限能量资源额定功率的 80% 核准。若能量管理不影响满功率响应，或单台设备或组合可连续四小时足额交付，则可免于折减。',
			],
			check: [
				'Verify approved MW and any exemption in writing, then test whether the dispatch schedule preserves the 24-minute energy reserve.',
				'核对书面文件中的核准功率和豁免条件，再检验调度计划能否保留至少 24 分钟的能量。',
			],
			sources: ['terms'],
		},
	],
	sources: {
		...review.sources,
		terms: {
			publisher: 'Energinet',
			title: ['Danish ancillary service tender conditions, §§ 1.1–1.2', '丹麦辅助服务招标条款第 1.1 至 1.2 节'],
			url: 'https://www.energinet.dk/media/ikpjjv3b/udbudsbetingelser-for-systemydelser-til-levering-i-danmark-02-11-2026.pdf',
			date: ['Effective 2 Nov 2026', '2026 年 11 月 2 日生效'],
		},
		products: {
			publisher: 'Energinet',
			title: ['DK1 and DK2 reserve product comparison', 'DK1 与 DK2 备用产品对照表'],
			url: 'https://en.energinet.dk/media/z4ilcceo/product-overview-dk1-and-dk2.pdf',
			date: ['Checked 27 Dec 2026', '2026 年 12 月 27 日核验'],
		},
		connection: {
			publisher: 'Radius Elnet',
			title: ['Grid connection for batteries', '电池接入电网的要求'],
			url: 'https://radiuselnet.dk/ny-tilslutning/tilslutning/tilslutning-af-batterier/',
			date: ['Checked 27 Dec 2026', '2026 年 12 月 27 日核验'],
		},
	},
};
