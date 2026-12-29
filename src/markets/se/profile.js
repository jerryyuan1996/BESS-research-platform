import review from './review.js';

export default {
	review,
	id: 'se',
	name: ['Sweden', '瑞典'],
	currency: 'SEK',
	region: 'europe',
	coordinates: [15.5, 61.4],
	headline: ['A Swedish battery trades in one of four price areas', '瑞典有四个电价区，电池按所在区交易'],
	summary: [
		'Transmission limits can separate northern and southern prices. A battery earns the spread between trading periods in its own area, with less power available for trading when it commits to frequency reserves.',
		'南北输电受限时，瑞典各区电价可能分化。电池可以赚取本区不同时段的价差，承诺提供调频备用后，可用于交易的功率也会减少。',
	],
	metrics: [
		{
			value: ['15 min', '15 分钟'],
			label: ['Day-ahead trading interval', '日前交易时段'],
			period: ['SE1–SE4', 'SE1 至 SE4'],
			source: 'spot',
		},
		{
			value: ['0.1 MW', '0.1 MW'],
			label: ['Minimum FCR-N bid', 'FCR-N 最小申报量'],
			period: ['Reviewed April 2026', '2026 年 4 月审阅'],
			source: 'fcr',
		},
		{
			value: ['34%', '34%'],
			label: ['Extra power in each direction', '双向各需额外预留的功率占比'],
			period: ['FCR-N bid, limited-energy units', '有限能量资源，按 FCR-N 申报量计'],
			source: 'energy',
		},
	],
	sections: [
		{
			id: 'market',
			title: ['Which spread can the site capture?', '项目能赚到哪一段价差？'],
			body: [
				'The day-ahead auction clears each quarter-hour by bidding area. A battery in SE3 buys and sells at SE3 prices, even when power is cheaper in SE1 at the same time.',
				'日前市场按电价区每 15 分钟出清一次。即使同一时段 SE1 的电价更低，接在 SE3 的电池也只能按 SE3 的电价充放电。',
			],
			check: [
				'Confirm the bidding area and replay its prices against metered imports, exports and losses.',
				'确认站点所在电价区，用本区价格和实测充放电量复算价差收益，计入损耗。',
			],
			sources: ['spot'],
		},
		{
			id: 'revenue',
			title: ['Capacity and energy settle separately', '调频容量和调用电量分开结算'],
			body: [
				'Svenska kraftnät pays the auction clearing price for accepted normal frequency reserve (FCR-N) capacity. Net activation over the delivery hour determines which manual balancing price (mFRR) applies to the energy.',
				'瑞典输电运营商按拍卖出清价支付正常运行调频备用（FCR-N）的中标容量费。交付小时内的净调用方向决定电量适用手动调频（mFRR）的上调价还是下调价。',
			],
			check: [
				'Reconcile awarded MW, net MWh and the balancing service provider’s fee against settlement records.',
				'用结算单逐项核对中标功率、净调用电量和平衡服务商收费。',
			],
			sources: ['fcr'],
		},
		{
			id: 'grid',
			title: ['When does a queue position secure capacity?', '排到哪一步才算拿到并网容量？'],
			body: [
				'For storage of 300 kW or more on its network, Vattenfall Eldistribution puts a project on the waiting list after payment for the grid study. A signed feasibility study agreement gives a preliminary allocation. The connection agreement confirms it.',
				'在 Vattenfall Eldistribution 配电区，接入功率达到 300 kW 的储能项目缴纳电网研究费后进入等候名单。签署可研协议后获初步容量分配，签署接入协议后才正式确定。',
			],
			check: [
				'Ask the local operator for the signed allocation, limits in both directions and any upstream works still outstanding.',
				'向当地电网公司索取已签署的容量文件，核对双向功率上限和上级电网待完工项目。',
			],
			sources: ['connection'],
		},
		{
			id: 'risk',
			title: ['Recharging competes with reserve delivery', '回充也要占用调频功率'],
			body: [
				'Under the rules introduced in September 2023, limited-energy units offering FCR-N must sustain full activation for 60 minutes in either direction and reserve an extra 34% of bid power each way for energy management.',
				'按 2023 年 9 月实施的规则，参与 FCR-N 的有限能量资源须能在上调或下调方向满功率持续响应 60 分钟，还须在两个方向各额外预留申报功率的 34% 用于能量管理。',
			],
			check: [
				'Check the qualification date and test both directions at the lowest and highest permitted state of charge.',
				'核对预认证日期和适用规则，分别在允许的最低和最高荷电状态下测试双向响应。',
			],
			sources: ['energy'],
		},
	],
	sources: {
		...review.sources,
		spot: {
			publisher: 'Svenska kraftnät',
			title: ['Physical trading on the day-ahead market', '日前市场的实物电力交易'],
			url: 'https://www.svk.se/om-kraftsystemet/om-elmarknaden/dagen-fore-marknaden--fysisk-handel-med-el/',
			date: ['Reviewed 26 Nov 2025', '2025 年 11 月 26 日审阅'],
		},
		fcr: {
			publisher: 'Svenska kraftnät',
			title: ['FCR-N bids, pricing and settlement', 'FCR-N 申报、定价与结算'],
			url: 'https://www.svk.se/aktorsportalen/bidra-med-reserver/om-olika-reserver/fcr-n/',
			date: ['Reviewed 18 Apr 2026', '2026 年 4 月 18 日审阅'],
		},
		energy: {
			publisher: 'Svenska kraftnät',
			title: ['FCR requirements for limited-energy resources', '有限能量资源参与调频备用的要求'],
			url: 'https://www.svk.se/aktorsportalen/bidra-med-reserver/bli-leverantor-av-reserver/bidra-med-fcr-afrr-eller-mfrr/delta-pa-fcr--marknaderna-med-resurser-med-begransad-energireserv--ler/',
			date: ['Reviewed 3 Jun 2025', '2025 年 6 月 3 日审阅'],
		},
		connection: {
			publisher: 'Vattenfall Eldistribution',
			title: ['Connecting large battery systems', '大型储能系统并网流程'],
			url: 'https://www.vattenfalleldistribution.se/foretag/elnatsanslutning/anslut-elproduktion/anslut-energilager/anslut-energilager-over-300-kw/',
			date: ['Checked 27 Dec 2026', '2026 年 12 月 27 日核验'],
		},
	},
};
