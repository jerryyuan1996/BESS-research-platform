// Mean November 2026 final prices from scripts/research/nz-energy-sample.mjs.
const buy = 43.56986666666665;
const sell = 105.43266666666665;

export default {
	currency: 'NZD',
	project: ['Glenbrook Ohurua 2 · cost reference', 'Glenbrook Ohurua 二期成本参照'],
	mw: 200,
	mwh: 400,
	capex: 235_000_000,
	opex: 7_000_000,
	years: 15,
	product: ['GLN0332 · energy arbitrage', 'GLN0332 节点电能量套利'],
	kind: 'nz-energy',
	buy, sell,
	price: sell - buy / 0.85,
	checks: [
		{ label: ['12-month fixed hours', '近 12 个月固定时段'], values: { price: 41.07 }, source: 'nodal' },
		{ label: ['July fixed hours', '7 月固定时段'], values: { price: 87.52 }, source: 'nodal' },
		{ label: ['Full contingency spent', '用尽预备费'], values: { capex: 243_000_000 }, source: 'budget' },
	],
	basis: [
		'Contact budgets NZD 235m for 200 MW / 400 MWh at Glenbrook 2. The test holds its first full year of operating costs at NZD 7m, assumes 15 years and uses all 400 MWh initially. November 2026 was the first full month under the charging rule. At GLN0332, buying at 43.57 and selling at 105.43 NZD/MWh leaves 54.17 per MWh delivered at an assumed 85% efficiency. Confirm the second unit’s settlement node before using these prices.',
		'Contact 披露 Glenbrook 二期 200 MW / 400 MWh 预算为 2.35 亿新西兰元。首个完整年度运营费约 700 万，测算按此金额固定，假设运营 15 年，首年可用 400 MWh。2026 年 11 月是充电新规实施后首个完整月。GLN0332 节点购、售电均价分别为 43.57、105.43 新西兰元/MWh，按 85% 往返效率假设，每放电 MWh 净价差 54.17 新西兰元。二期实际结算节点仍需确认。',
	],
	refs: ['budget', 'notice', 'code', 'nodal'],
	sources: {
		budget: {
			publisher: 'Contact Energy',
			title: ['Glenbrook 2 investment assumptions, p. 16', 'Glenbrook 二期投资假设，第 16 页'],
			date: ['16 Feb 2026', '2026 年 2 月 16 日'],
			url: 'https://contact.co.nz/getContentAsset/1957ac1f-3f3e-421a-b8bf-b134e2615f3b/a677e4b4-b3c2-492c-ae74-9399720288b8/Accelerating-Contact-31-and-equity-raise.pdf?language=en#page=16',
		},
		opening: {
			publisher: 'Contact Energy',
			title: ['Glenbrook 1 investment and adjacent expansion', 'Glenbrook 一期投运与相邻扩建项目'],
			date: ['21 May 2026', '2026 年 5 月 21 日'],
			url: 'https://contact.co.nz/investor-centre/news/2026/glenbrook-ohurua-battery',
		},
		huntly: {
			publisher: 'Genesis Energy',
			title: ['Huntly 2 investment decision and shared infrastructure', 'Huntly 二期投资决策与共用设施'],
			date: ['20 Apr 2026', '2026 年 4 月 20 日'],
			url: 'https://www.genesisenergy.co.nz/about/news/genesis-reaches-final-investment-decision-on-second-stage-huntly-bess',
		},
		nodal: {
			publisher: 'Electricity Authority · EMI',
			title: ['Glenbrook GLN0332 final half-hour prices (CSV)', 'Glenbrook GLN0332 半小时最终电价（CSV）'],
			date: ['1 Dec 2025 – 30 Nov 2026', '2025 年 12 月 1 日至 2026 年 11 月 30 日'],
			url: 'https://www.emi.ea.govt.nz/Wholesale/Download/DataReport/CSV/CLA3WR?DateFrom=20251201&DateTo=20261130&POC=GLN0332',
		},
		offers: {
			publisher: 'Electricity Authority · EMI',
			title: ['Cleared offers at GLN0332, CTCT / GLB99 (CSV)', 'GLN0332 节点 CTCT / GLB99 出清记录（CSV）'],
			date: ['11 Nov 2026', '2026 年 11 月 11 日'],
			url: 'https://www.emi.ea.govt.nz/Wholesale/Datasets/DispatchAndPricing/ClearedOffers/2026/20261111_ClearedOffers.csv',
		},
		gridProcess: {
			publisher: 'Transpower',
			title: ['Connection criteria and concept assessment', '接网条件与初步评估时限'],
			date: ['Checked 28 Dec 2026', '2026 年 12 月 28 日核验'],
			url: 'https://www.transpower.co.nz/connections/information-connection-project-owners/connecting-grid',
		},
		gridMap: {
			publisher: 'Transpower',
			title: ['Envision network capacity maps', 'Envision 电网可用容量地图'],
			date: ['Checked 28 Dec 2026', '2026 年 12 月 28 日核验'],
			url: 'https://www.transpower.co.nz/connections/information-connection-project-owners/plan-using-our-network-capacity-maps',
		},
		pipeline: {
			publisher: 'Transpower',
			title: ['Connection projects and operating restrictions', '接网项目与运行限制'],
			date: ['8 Dec 2026', '2026 年 12 月 8 日'],
			url: 'https://www.transpower.co.nz/connections/future-connection-projects',
		},
	},
	insights: [
		{
			title: ['How sensitive is the spread to timing?', '换个交易时段，收益相差多少？'],
			body: [
				'Across 17,520 final prices, charge at 01:00 for 2.5 hours at 94.12% power and discharge at 17:00 for two hours at full power, local time. November averaged 54.17 NZD/MWh with 6 losing days out of 30. July averaged 87.52 and the full year 41.07 with 72 losing days. With perfect foresight, choosing five consecutive half-hours to charge and four later to discharge, or skipping the day, lifts those averages to 102.95, 127.91 and 97.03 respectively. All days count. The longer sample spans two rule periods.',
				'用 17,520 个半小时最终价回放，每天当地时间 01:00 起以 94.12% 功率充电 2.5 小时，17:00 起满功率放电 2 小时。11 月净价差为 54.17 新西兰元/MWh，30 天中亏损 6 天。7 月为 87.52，全年为 41.07，全年亏损 72 天。若事后每天选最优的连续 5 段充电、随后连续 4 段放电，也可跳过交易，按全部天数计算的上限依次为 102.95、127.91、97.03。全年样本横跨两套调度规则。',
			],
			sources: ['nodal', 'code'],
		},
		{
			title: ['Can a new site match expansion costs?', '新场址能否做到扩建项目的造价？'],
			body: [
				'Glenbrook 1 cost NZD 1.51m/MW. The adjacent second unit is budgeted at 1.175m/MW, rising to 1.215m/MW if the full contingency is spent. Huntly 2 targets 1.06m/MW by reusing land, grid access and equipment. All three store two hours of energy. Price grid works and land separately for a new site.',
				'Glenbrook 一期投资为每 MW 151 万新西兰元，相邻二期预算为 117.5 万，用尽额外预备费后升至 121.5 万。Huntly 二期复用土地、接网和设备，预计约 106 万。三者均为两小时电池。新建站点应单独核实土地与电网工程报价。',
			],
			sources: ['opening', 'budget', 'huntly', 'notice'],
		},
		{
			title: ['What else would a buyer need to earn?', '独立业主还需要哪些收入？'],
			body: [
				'At 02:05 on 11 November, GLB99 at GLN0332 cleared 13.395 MW of fast and 39.758 MW of sustained instantaneous reserve on the offtake side. One dispatch interval gives no annual payment guarantee. Contact’s FY2031 earnings estimate also includes fuel savings and third-party sales. Reconcile reserve settlements, energy schedules and charges before crediting any of these benefits.',
				'11 月 11 日 02:05，GLN0332 节点 GLB99 在用电侧出清快速瞬时备用 13.395 MW、持续瞬时备用 39.758 MW。单次出清无法锁定全年收入。Contact 的 2031 财年盈利预期还含燃料节约和第三方销售。计入增量收益前，须核对备用结算、充放电计划与费用。',
			],
			sources: ['offers', 'reserve', 'budget'],
		},
	],
	ratings: {
		capitalAtRisk: {
			grade: 3,
			reason: [
				'Glenbrook 2 disclosed NZD 5.4m of sunk costs in a NZD 235m budget, or 2.30%. This provisional grade uses the known minimum. Verify any additional pre-decision security and forfeiture terms.',
				'Glenbrook 二期 2.35 亿新西兰元预算含 540 万沉没成本，占 2.30%。暂按已知下限评级，待核实决策前另行提交的保证金与没收条款。',
			],
			sources: ['budget'],
		},
		approvalTransparency: {
			grade: 4,
			reason: [
				'Transpower publishes readiness tests, a standard concept assessment of up to 45 working days and maps of potential generation capacity. The project schedule and charging limits still need study.',
				'Transpower 公布项目成熟度要求、通常不超过 45 个工作日的初步评估时限及发电接入容量地图。具体工期与充电限制仍需专项评估。',
			],
			sources: ['gridProcess', 'gridMap'],
		},
		gridScarcity: {
			grade: 2,
			reason: [
				'Open access allows a connection application. Transpower offers no right to reserve transmission capacity and may restrict usage at certain times. Check both directions during the trading windows.',
				'开放接入允许提交并网申请，但输电容量无法预订，部分时段还可能限制使用。需核对交易窗口内双向可用功率。',
			],
			sources: ['gridProcess', 'pipeline'],
		},
		policyStability: {
			grade: 2,
			reason: [
				'The charging dispatch amendment took effect on 30 October 2026, only one month after formal notification on 30 September. The second phase is scheduled for 31 March 2028.',
				'充电调度修订于 2026 年 9 月 30 日正式通知，仅一个月后即于 10 月 30 日生效。第二阶段计划于 2028 年 3 月 31 日实施。',
			],
			sources: ['code'],
		},
	},
	verdict: 'wait',
	thesis: [
		'Hold off on an energy-only project. At 300 cycles, November’s spread yields NZD 6.50m before fees in year one, below NZD 7m of operating costs. Even the full-year hindsight spread falls short of the return hurdle.',
		'暂缓只靠电价差的项目。按 300 次循环和 11 月价差，首年扣除购电后、未扣其他费用的毛收益约 650 万新西兰元，低于 700 万运营费。即使用全年事后择时价差，也达不到目标回报。',
	],
	upgrade: [
		'Review a site with confirmed import and export limits if a signed toll or verified incremental reserve margin covers the annual shortfall after lost trading hours and fees.',
		'若已确认双向接入功率，且已签容量租赁或经核实的备用增量收益扣除少做套利的损失和费用后能覆盖等额年缺口，再推进尽调。',
	],
	stop: [
		'Stop if dispatch prevents overnight charging or the case depends on an integrated utility’s fuel savings that the buyer cannot capture.',
		'若调度限制导致夜间无法充电，或回报依赖独立买方无法取得的发电集团燃料节约，暂停推进。',
	],
};
