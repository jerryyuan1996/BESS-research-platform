const source = (en, zh, url) => ({ label: [en, zh], url });
const network =
	'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/participate-in-the-market/network-connections';
const sapn = 'https://www.sapowernetworks.com.au/connections/connect-solar-and-ev-chargers/large-embedded-generation/';
const enquiry = source(
	'AEMO · Connection enquiry',
	'AEMO · 并网询问',
	network + '/transmission-and-distribution-in-the-nem/enquiry',
);
const application = source(
	'AEMO · Connection application',
	'AEMO · 并网申请',
	network + '/transmission-and-distribution-in-the-nem/application',
);
const rules = source('AEMC · NER rule 5.3', 'AEMC ·《国家电力规则》第5.3条', 'https://energy-rules.aemc.gov.au/ner/743/756887');
const fees = source('AEMO · Connection and registration fees', 'AEMO · 并网及注册费用', network + '/fees-and-charges');
const contracts = source(
	'AEMO · Connection contracts',
	'AEMO · 并网合同',
	network + '/transmission-and-distribution-in-the-nem/contracts',
);
const cisTender = source(
	'DCCEEW · CIS Tender 3 Performance Security',
	'DCCEEW · CIS第三轮招标履约保函',
	'https://aemoservices.com.au/-/media/services/files/cis/cis-t3-nem/250509-qa-responses-cis-t3-stage-b13.pdf?la=en',
);
const leg = source('SAPN · Large embedded generation process and FAQs', 'SAPN · 大型嵌入式发电流程及常见问题', sapn);
const nicc = source(
	'SAPN · NICC270 connection requirements',
	'SAPN · NICC270接入要求',
	'https://www.sapowernetworks.com.au/public/download.jsp?id=9685',
);
const sapnWorks = source(
	'SAPN · Construction terms, clauses 3–4 and 19',
	'SAPN · 并网工程条款第3至4及19条',
	'https://www.sapowernetworks.com.au/public/download.jsp?id=9603',
);
const constraints = source(
	'AEMO · Dispatch constraints',
	'AEMO · 调度约束方程',
	'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/system-operations/congestion-information-resource/constraint-faq',
);
const qed = source(
	'AEMO · Quarterly Energy Dynamics and workbook',
	'AEMO · 季度能源动态及工作簿',
	'https://www.aemo.com.au/energy-systems/major-publications/quarterly-energy-dynamics-qed',
);
const isp = source(
	'AEMO · Integrated System Plan',
	'AEMO · 综合系统规划',
	'https://www.aemo.com.au/energy-systems/major-publications/integrated-system-plan-isp',
);
const pec = source(
	'AEMO · Project EnergyConnect market integration',
	'AEMO · Project EnergyConnect市场接入',
	'https://www.aemo.com.au/initiatives/major-programs/nem-reform-program/nem-reform-program-initiatives/project-energyconnect-market-integration-project',
);
const rez = source(
	'EnergyCo · Central-West Orana REZ access scheme',
	'EnergyCo · 中西部奥拉纳REZ接入机制',
	'https://www.energyco.nsw.gov.au/industry/access-schemes/central-west-orana-renewable-energy-zone-access-scheme',
);
const loss = source(
	'AEMO · Loss factors and regional boundaries',
	'AEMO · 损耗系数与区域边界',
	'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/market-operations/loss-factors-and-regional-boundaries',
);
const dispatch = source(
	'AEMO · Five-minute dispatch data',
	'AEMO · 五分钟调度数据',
	'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/data-nem/market-management-system-mms-data/dispatch',
);

const saRegion = {
	name: ['South Australia · SA1', '南澳 · SA1'],
	opportunity: [
		'Screen solar-rich periods for lower charging costs and test whether evening discharge can capture higher prices. For a distribution site, test the feeder and tariff together with SA1 prices.',
		'筛选光伏丰富时段的低成本充电机会，并检验傍晚放电能否捕获较高价格。配网场址应将馈线工况、费率和SA1价格一并核算。',
	],
	limits: [
		'A network export cap during peak prices removes high-value sales. An import cap during cheap hours forces later, costlier charging or leaves less energy for the evening. Stage 2 of Project EnergyConnect releases transfer capacity progressively, subject to tests. This can change the regional spread while local constraints still bind.',
		'高价时段的限放会挤掉高价值售电。低价时段的限充会迫使项目在稍后高价充电，或减少傍晚可放电量。Project EnergyConnect二期按测试进度逐步释放跨区输送能力，可能改变区域价差，本地约束仍会生效。',
	],
	sources: [qed, nicc, pec],
};

export const NEM_GRID = {
	steps: [
		{
			title: ['Submit a connection enquiry', '提交并网询问'],
			text: [
				'The connecting network service provider identifies the application information, technical standards and relevant studies. The enquiry is the first formal stage under NER 5.3 or 5.3A as applicable.',
				'由接入电网商明确申请资料、技术标准与必要研究。并网询问为《国家电力规则》第5.3或5.3A条下的首个正式阶段，视适用路径而定。',
			],
			sources: [enquiry, rules],
		},
		{
			title: ['Apply and pay the assessment fee', '正式申请并支付评估费'],
			text: [
				'Submit models, technical data and proposed performance standards with the applicable application fee. NER 5.3.4 provides for assessment costs. The network’s written terms specify fee scope and any refund or credit. AEMO registration fees are separate.',
				'随正式申请交付模型、技术数据和拟定性能标准，并缴纳适用申请费。第5.3.4条规定了评估费用。费用范围和退款或抵扣以电网商书面条款为准。AEMO注册费另计。',
			],
			sources: [application, rules, fees],
		},
		{
			title: ['Execute the network agreement', '签署并网协议'],
			text: [
				'The network issues an offer after a complete application and agreement on applicable performance standards. The executed agreement governs the connection services. Import and export limits are specified for the connection point, and scheduled dispatch remains subject to NEM constraints.',
				'在申请完整且适用性能标准达成一致后，由电网商发出要约。正式签署的协议约定并网服务。并网点分别约定进电和送出上限，集中调度仍受NEM约束。',
			],
			sources: [contracts, rules, constraints],
		},
	],
	entry: [
		'For the operating tender-backed route, enter at acquisition once the live network agreement covers the contracted operating envelope and its continuation or transfer is binding at closing.',
		'在营长期招标合同路径，在收购交割时入场，前提是有效并网协议已覆盖合同要求的运行范围，且其延续或转让在交割时具有约束力。',
	],
	conditions: [
		'Confirm transfer consent, any augmentation and registration conditions, and metered import and export limits. A designated REZ can require a separate access right. Tender performance security belongs to the tender agreement and does not pay the network assessment or secure connection capacity.',
		'核实转让同意、任何增容及注册条件，以及计量点双向功率上限。指定REZ可能另需取得准入权。招标履约保函归招标合同管理，与电网评估付款和接入容量分配无关。',
	],
	entrySources: [contracts, rez, cisTender],
	regions: [
		saRegion,
		{
			name: ['Inland NSW · renewable energy zones', '新南威尔士州内陆 · 可再生能源区'],
			opportunity: [
				'Screen low-price charging near large renewable build-out. The Central-West Orana access scheme identifies the rights required for its network.',
				'在可再生能源集中开发地区筛选低价充电机会。中西部奥拉纳准入机制列明接入其电网所需的权利。',
			],
			limits: [
				'Test both directions at the nominated node. Export congestion can strand energy already charged. An earlier or larger network expansion can also narrow the charging-price advantage.',
				'核查拟定节点双向约束。外送拥塞可能使已充电量无法变现。更早或更大规模的扩网也可能缩小充电价格优势。',
			],
			sources: [rez, isp, constraints],
		},
		{
			name: ['Western Victoria · renewable corridors', '维多利亚州西部 · 可再生能源走廊'],
			opportunity: [
				'Test flexibility against low-price hours and access to the Victorian evening peak.',
				'检验低价时段充电及向维州晚峰售电的收益空间。',
			],
			limits: [
				'Check thermal and stability limits in both directions. Export derating can remove the highest-price sales first. New links and competing batteries can narrow the price spread.',
				'核查双向热稳及稳定性约束。限放可能首先挤掉最高价售电，新的输电线路和其他储能也可能缩小价差。',
			],
			sources: [isp, qed, constraints],
		},
	],
};

export const SA_DISTRIBUTION_GRID = {
	steps: [
		{
			title: ['File the SAPN application and obtain engineering terms', '提交SAPN表格并取得工程条件'],
			text: [
				'SAPN uses its large embedded generation process for inverter systems above 500 kVA. The application asks for import, export and operating philosophy. SAPN issues an Engineering Report below 5 MVA or a Detailed Response from 5 MVA. At that point the technical solution is tentative.',
				'超过500 kVA的逆变器系统适用SAPN大型嵌入式发电流程。申请须填报进电、送出和运行方式。低于5 MVA出具工程报告，达到5 MVA出具详细回复，此时技术方案为暂定方案。',
			],
			sources: [
				leg,
				source('SAPN · Application information and forms', 'SAPN · 申请资料及表格', sapn + 'information-you-will-need/'),
			],
		},
		{
			title: ['Pay the applicable studies and obtain the offer', '支付适用的研究费用并取得要约'],
			text: [
				'In FY2026–27 Manual 18, quoted services list A$5,150 for a BESS indicative estimate, A$13,340 for a BESS engineering report above 1.5 MVA and below 5 MVA, and A$4,240 for the offer above 500 kVA and below 5 MVA, excluding GST. The schedule distinguishes the services. Check payment triggers, credits or refunds in the quote and offer.',
				'FY2026–27《手册18》的报价服务列明，储能初步估算为A$5,150，超过1.5 MVA并低于5 MVA的储能工程报告为A$13,340，超过500 kVA并低于5 MVA的要约为A$4,240，均不含GST。各项为独立服务，付款触发条件及抵扣或退还安排以报价和要约为准。',
			],
			sources: [
				source(
					'SAPN · Manual 18, quoted connection services',
					'SAPN ·《手册18》并网报价服务',
					'https://www.sapowernetworks.com.au/public/download.jsp?id=337829',
				),
				nicc,
			],
		},
		{
			title: ['Sign, pay the full connection fee and confirm allocation', '签约、付清连接费并确认容量分配'],
			text: [
				'SAPN requires the signed offer and ongoing connection and supply contract with the required payment. It formally allocates generating capacity on receipt of 100% of the connection fees, while the relevant documents remain valid. Request written allocation and check it against the signed agreement and payment receipt. Under SAPN’s construction terms, qualifying cleared payments may be returned after termination or cancellation less applicable costs. The terms exclude pre-offer payments.',
				'SAPN要求交回已签署的要约和持续连接及供电合同，并按要求付款。收到全额连接费后，SAPN正式分配发电容量，分配在相关文件有效期内持续。应另取容量分配书面凭证，并与签约文件和付款凭证核对。按SAPN并网工程条款，终止或取消时，符合条件的已到账款项按约扣除相关费用后退还，要约前付款不在该退款范围内。',
			],
			sources: [leg, nicc, sapnWorks],
		},
		{
			title: ['Verify the import and export limits', '核实双向功率'],
			text: [
				'SAPN offers firm capacity for load only. Flexible import or export may be reduced to zero during wholesale or ancillary services operation.',
				'SAPN仅对负荷提供固定容量。在参与批发市场或辅助服务时，灵活进电或送出可降至零。',
			],
			sources: [nicc],
		},
		{
			title: ['Confirm AEMO exemption and aggregator eligibility', '核实AEMO豁免及聚合资格'],
			text: [
				'AEMO’s standing exemption requires total system nameplate capacity below 5 MW. The system must be unable to synchronise or unable to export above 5 MW. If the system can export, one market participant buys all sent-out energy and is financially responsible for generation and consumption at that point, or a registered IRP–SRA classifies the point as its market connection point. AEMO’s standalone examples require combined production-unit nameplate below 5 MW at the point and compliant metering. An IRP–SRA can aggregate multiple eligible points. Contingency FCAS requires ancillary service unit approval.',
				'AEMO常设豁免要求系统总铭牌容量低于5 MW。系统还须无法同步并网，或最大送出能力不超过5 MW。若可送出，由一家市场参与方购买全部送出电量，并对该接入点发电和用电承担财务责任，或由注册为综合资源提供商的小资源聚合商（IRP–SRA）将该点分类为其市场接入点。按AEMO独立储能示例，同一接入点的生产单元合计铭牌容量须低于5 MW，并满足计量要求。IRP–SRA可聚合多个合资格接入点。提供事故备用FCAS须取得辅助服务单元批准。',
			],
			sources: [
				source(
					'AEMO · Registration exemptions and production unit classification, section 3.2',
					'AEMO · 注册豁免与生产单元分类指南第3.2节',
					'https://www.aemo.com.au/-/media/files/stakeholder_consultation/consultations/nem-consultations/2022/guide-to-generator-exemption-and-classification-of-generating-units-consultation/final-documents/guide-to-registration-exemptions-and-production-unit-classification1.pdf',
				),
				source(
					'AEMO · Battery registration examples',
					'AEMO · 储能注册示例',
					'https://www.aemo.com.au/-/media/files/electricity/nem/participant_information/registration/2024/registration-fact-sheet-nem-battery-systems.pdf',
				),
				source(
					'AEMO · Register as a small resource aggregator',
					'AEMO · 小资源聚合商注册',
					'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/participate-in-the-market/registration/register-as-a-small-generation-aggregator-sga-in-the-nem',
				),
			],
		},
	],
	entry: [
		'Commit once the signed SAPN agreement is effective and SAPN has confirmed the paid capacity allocation in writing, with contractual import and export limits and defined grounds for any suspension or withdrawal.',
		'在SAPN协议已生效且SAPN已书面确认付清费用后分配的容量时入场，并以合同约定的双向上限及明确的暂停或撤回条件为依据。',
	],
	conditions: [
		'Check expiry, commissioning, network envelope and upstream limits. Confirm registration or exemption and the signed aggregation route. The 33 kV connection class alone confers no local netting, dispatch priority or exemption from upstream constraints.',
		'核实有效期、调试、运行限额和上游约束，并确认注册或豁免及已签署的聚合安排。33 kV电压等级本身不赋予本地轧差、优先出清或上游约束豁免。',
	],
	entrySources: [leg, nicc],
	regions: [saRegion],
};

export const NEM_SETTLEMENT = [
	{
		title: ['Regional prices and interconnector flows', '区域价格与跨区潮流'],
		text: [
			'NEM energy settles against each region’s reference price, adjusted for the connection point’s applicable loss factors. Interconnector limits can split prices between regions. A battery buys and sells through its own metering and market arrangements.',
			'NEM电能量按各区参考价结算，并按并网点适用的损耗系数调整。跨区联络线受限时，各区价格可能分化。储能通过自身的计量和市场安排购售电。',
		],
		sources: [loss, dispatch, pec],
	},
	{
		title: ['Inter-regional settlement residue (IRSR)', '跨区结算剩余（IRSR）'],
		text: [
			'Regional price differences, metered flows and losses give rise to inter-regional residue. Eligible participants can bid separately for entitlements to positive residue in Settlement Residue Auctions. The entitlement is distinct from a battery’s energy revenue and physical dispatch. The AEMO allocation and recovery methodology for the NSW–VIC–SA loop took effect on 1 November 2026.',
			'区域价差、计量潮流及损耗产生跨区结算剩余。符合条件的参与方可在结算剩余拍卖中另行竞购正剩余收益权。该项权利独立于储能电能收入与实际调度。AEMO适用于新州、维州及南澳环路的分配与回收方法自2026年11月1日起生效。',
		],
		sources: [
			source(
				'AEMO · Settlement residue auction',
				'AEMO · 结算剩余拍卖',
				'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/market-operations/settlements-and-payments/settlements/settlements-residue-auction',
			),
			source(
				'AEMO · Allocation and recovery methodology',
				'AEMO · 分配与回收方法',
				'https://www.aemo.com.au/consultations/current-and-closed-consultations/methodology-for-the-allocation-distribution-and-recovery-of-settlements-residue',
			),
		],
	},
	{
		title: ['Transmission and distribution losses', '输电与配电损耗'],
		text: [
			'Use the published annual factors and the metering boundary. Apply any separately published generation and consumption marginal loss factors and the applicable distribution factor. The import and export adjustments belong on their respective settlement legs.',
			'按年度公布系数及计量边界处理线损。若有分别公布的发电、用电边际损耗系数，还应采用适用的配电损耗系数。进电与送出分别调整各自的结算。',
		],
		sources: [
			loss,
			source(
				'AEMO · FY2026–27 marginal loss factors',
				'AEMO · FY2026–27年度边际损耗系数',
				'https://www.aemo.com.au/-/media/files/electricity/nem/security_and_reliability/loss_factors_and_regional_boundaries/2026-27/marginal-loss-factors-for-the-2026-27-financial-year.pdf',
			),
		],
	},
	{
		title: ['Supply, demand and network assumptions', '供需和电网预测口径'],
		text: [
			'Use the ESOO for demand and reliability scenarios, the ISP for network and generation pathways, and QED and five-minute data for observed prices and dispatch. Check project status, retirements, demand scenario and study vintage before using a projected spread.',
			'用ESOO核对需求和可靠性情景，用ISP核对网源路径，用QED及五分钟数据核对实际价格和调度。采用预测价差前核对工程状态、退役、需求情景及资料版本。',
		],
		sources: [
			source(
				'AEMO · Electricity Statement of Opportunities',
				'AEMO · 电力机会声明',
				'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/nem-forecasting-and-planning/forecasting-and-reliability/nem-electricity-statement-of-opportunities-esoo',
			),
			isp,
			qed,
			dispatch,
		],
	},
	{
		title: ['When a capture rate is comparable', '捕获率何时可比较'],
		text: [
			'For discharge, divide price-weighted metered export by exported MWh, then compare that capture price with the stated regional benchmark over the same intervals. Treat charging cost separately. A spread capture ratio needs a matched feasible spread benchmark and a meaningful, non-zero denominator. Regional RRP, threshold counts and simulated schedules alone cannot establish a site’s realised revenue.',
			'放电捕获价以计量送出电量加权电价计算，再与同一时段明确的区域基准相比。充电成本单独核算。价差捕获率需要匹配的可实现价差基准，且分母有意义并非零。仅凭区域参考价、阈值次数或模拟调度，无法确定单站实际收入。',
		],
		sources: [dispatch, loss],
	},
];
