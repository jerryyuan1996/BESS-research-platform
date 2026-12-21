// Local rules and operator evidence for grid connection. Regional implications are screening hypotheses.
const source = (en, zh, url) => ({ label: [en, zh], url });
const step = (en, zh, text, ...sources) => ({ title: [en, zh], text, sources });
const region = (en, zh, opportunity, limits, ...sources) => ({ name: [en, zh], opportunity, limits, sources });

const GB_OFFER = source(
	'NESO · Connection offer process and FAQs',
	'NESO · 并网要约流程及常见问题',
	'https://www.neso.energy/industry-information/connections/help-and-support/faqs',
);
const GB_GATE = source(
	'Ofgem · Gate 2 criteria methodology',
	'Ofgem · Gate 2 审查方法',
	'https://www.ofgem.gov.uk/sites/default/files/2025-04/Gate-2-Criteria-Methodology-Final-Decision.pdf',
);
const GB_SECURITY = source(
	'NESO · Gate 2 offer and security refunds',
	'NESO · Gate 2 要约及担保金退还',
	'https://www.neso.energy/industry-information/connections-reform/understanding-your-offer-and-support-available-you',
);
const GB_CUSC = source(
	'NESO · CUSC Section 15, user commitment',
	'NESO · 并网和系统使用规程第15节，用户承诺',
	'https://www.neso.energy/document/91416/download',
);
const GB_PCF = source(
	'NESO · Progression commitment fee',
	'NESO · 进度承诺费',
	'https://www.neso.energy/industry-information/connections-reform/progression-commitment-fee-pcf',
);
const GB_CODE = source(
	'NESO · Grid Code compliance',
	'NESO · 电网规程合规流程',
	'https://www.neso.energy/industry-information/connections/compliance-process',
);

const DE_TSO = source(
	'50Hertz · Four TSOs’ grid connection procedure and fee terms',
	'50Hertz · 四家输电商并网程序及费用条款',
	'https://www.50hertz.com/de/Vertragspartner/Netzkunden/Netzanschluss',
);
const DE_LAW = source(
	'EnWG §17 · Grid connection and flexible agreements',
	'《能源经济法》第17条 · 并网与灵活接入协议',
	'https://www.gesetze-im-internet.de/enwg_2005/__17.html',
);
const DE_FEE = source(
	'Bundesnetzagentur · Network construction contribution',
	'德国联邦网络局 · 并网工程费分摊',
	'https://www.bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/Speicher/_faq/faq_table4.html',
);
const DE_PLAN = source(
	'German TSOs · Network development plan and scenario framework',
	'德国输电商 · 电网发展规划及情景框架',
	'https://www.netzentwicklungsplan.de/en/nep-aktuell',
);

const IT_TERNA = source(
	'Terna · Transmission connection procedure and Open Season',
	'Terna · 输电并网流程及开放申报窗口',
	'https://www.terna.it/it/sistema-elettrico/programmazione-territoriale-efficiente/connessione-rete/procedura-connessione',
);
const IT_CODE = source('Terna · Grid Code', 'Terna · 电网规程', 'https://www.terna.it/it/sistema-elettrico/codici-rete');
const IT_MACSE = source(
	'Terna · Final MACSE awards for 2029 delivery',
	'Terna · 2029 年交付 MACSE 最终结果',
	'https://www.terna.it/en/electric-system/publications/operators-news/detail/pubblicazione-esiti-definitivi-asta-macse-anno-consegna-2029',
);
const IT_PLAN = source(
	'Terna · Tyrrhenian Link',
	'Terna · 第勒尼安联络线',
	'https://www.terna.it/en/projects/public-engagement/tyrrhenian-link',
);

const IE_POLICY = source(
	'CRU · Electricity Connection Policy CRU/2024101',
	'CRU · 电网接入政策 CRU/2024101',
	'https://cruie-live-96ca64acab2247eca8a850a7e54b-5b34f62.divio-media.com/documents/CRU2024101_Electricity_Connection_Policy_Generation__System_Services_Decision_Paper.pdf',
);
const IE_TSO = source(
	'EirGrid · Generator connections and ECP batch updates',
	'EirGrid · 发电接入及 ECP 批次更新',
	'https://www.eirgrid.ie/industry/becoming-customer/generator-connections',
);
const IE_FEES = source(
	'ESB Networks · ECP fee schedule and batch terms',
	'ESB Networks · ECP 收费表及批次条款',
	'https://www.esbnetworks.ie/services/get-connected/renewable-connection/large-scale-generation',
);
const IE_SECURITY = source(
	'EirGrid · Connection charges and bonds',
	'EirGrid · 并网费及各项保函',
	'https://www.eirgrid.ie/industry/customer-information/connection-charges-and-security',
);
const IE_BOND = source(
	'EirGrid · General conditions, Clause 24 security',
	'EirGrid · 通用条款第24条，担保',
	'https://cms.eirgrid.ie/sites/default/files/2023-08/GeneralConditionsofConnectionandUseofSystem%28July-2013%29.pdf',
);
const IE_GRID = source(
	'EirGrid · Grid Code for battery operation',
	'EirGrid · 电池运行电网规程',
	'https://www.eirgrid.ie/sites/default/files/publications/Integration-of-Batteries-Implementation-Note.pdf',
);
const IE_OPS = source(
	'EirGrid · Operational constraints and dispatch',
	'EirGrid · 运行约束与调度',
	'https://www.eirgrid.ie/industry/customer-information/operational-constraints',
);

const RO_ALLOCATION = source(
	'Transelectrica · Capacity allocation procedure and contract',
	'Transelectrica · 容量分配程序和合同',
	'https://www.transelectrica.ro/procesul-de-alocare-a-capacitatii-retelei-electrice',
);
const RO_ORDER_15 = source(
	'ANRE · Order 15/2026',
	'ANRE · 第15/2026号令',
	'https://www.transelectrica.ro/documents/10179/14698239/Ordinul%2BANRE%2Bnr.%2B15%2Bdin%2B2026.pdf/e3a8e115-b441-44fa-8176-7f7c689ab5ab',
);
const RO_ORDER_53 = source(
	'ANRE · Order 53/2024 as published',
	'ANRE · 第53/2024号令原文',
	'https://licitatii.transelectrica.ro/pages/legislatie/1780468203_Ordinul_ANRE_nr._53_din_2024.pdf',
);
const RO_PLAN = source(
	'Transelectrica · Transmission development plan',
	'Transelectrica · 输电发展规划',
	'https://www.transelectrica.ro/documents/10179/18209732/Planul%2Bde%2BDezvoltare%2BRET%2B2024-2028-2033.pdf/8df19499-8c2a-43e5-9c33-5a09f8e82610',
);

const PL_LAW = source(
	'Polish Energy Law · Consolidated Article 7',
	'波兰《能源法》 · 合并文本第7条',
	'https://eli.gov.pl/api/acts/DU/1997/348/text/U/D19970348Lj.pdf',
);
const PL_RULE = source(
	'Sejm · 2026 connection reform and transition',
	'波兰众议院 · 2026 年并网改革及过渡安排',
	'https://eli.gov.pl/eli/DU/2026/516/ogl',
);
const PL_PLAN = source(
	'PSE · Transmission development plan 2025–2034',
	'PSE · 2025–2034 年输电发展规划',
	'https://www.pse.pl/documents/31287/22159050/Development_plan_2025_2034_main_document_20_12_2024.pdf/6397676d-d217-4bcb-b04c-f3fafc2dde12?version=1.1',
);

const FI_PROCESS = source(
	'Fingrid · Main grid connection agreement phases',
	'Fingrid · 主网并网协议办理阶段',
	'https://www.fingrid.fi/en/grid/grid-connection-agreement-phases/',
);
const FI_FEES = source(
	'Fingrid · 2026 main grid connection fees',
	'Fingrid · 2026 年主网并网费',
	'https://www.fingrid.fi/globalassets/dokumentit/fi/palvelut/kulutuksen-ja-tuotannon-liittaminen-kantaverkkoon/connection-fees-2026.pdf',
);
const FI_CODE = source(
	'Fingrid · Storage Grid Code SJV2024',
	'Fingrid · 储能电网规程 SJV2024',
	'https://www.fingrid.fi/en/grid/grid-connection-agreement-phases/grid-code-specifications/',
);
const FI_CAPACITY = source(
	'Fingrid · Storage capacity in southern and northern Finland',
	'Fingrid · 芬兰南北部储能并网容量',
	'https://www.fingrid.fi/en/news/news/2025/fingrid-secures-transmission-capacity-for-growth-in-electricity-consumption-and-new-industrial-investments--restrictions-on-new-energy-storage-facility-connections-continued-in-southern-finland/',
);

const ES_LAW = source(
	'BOE · RD 1183/2020, latest consolidated access and connection rules',
	'西班牙官方公报 · 第1183/2020号法令现行并网规则',
	'https://www.boe.es/buscar/act.php?id=BOE-A-2020-17278',
);
const ES_FLEX = source(
	'BOE · RDL 7/2026 and storage transition rules',
	'西班牙官方公报 · 第7/2026号法令和储能过渡规则',
	'https://www.boe.es/buscar/act.php?id=BOE-A-2026-6544',
);
const ES_GRID = source(
	'Red Eléctrica · Storage connection process',
	'Red Eléctrica · 储能并网流程',
	'https://www.ree.es/es/clientes/titular-de-almacenamiento/acceso-conexion',
);

const nlRef = source('ACM · TDTR', 'ACM · 时长型输电权', 'https://www.acm.nl/nl/publicaties/codebesluit-operationalisering-tdtr-tijdsduurgebonden-transportrecht');
const nlTerms = source('ACM · 2027 tariffs', 'ACM · 2027年费率', 'https://www.acm.nl/nl/publicaties/tarievenbesluit-tennet-2027');
const grRef = source('YPEN · Connection queue', '能源部 · 接网排序', 'https://ypen.gov.gr/epitachynetai-i-anaptyxi-tis-apothikefsis-energeias-anoigei-o-dromos-gia-erga-ischyos-4-700-mw/');
const grTerms = source('RAAEY · Auction terms', '监管机构 · 招标条款', 'https://www.ceer.eu/wp-content/uploads/2026/02/National-Report-2025_Greece.pdf#page=85');
const ptRef = source('OMIP · Tender lots', '招标平台 · 标段表', 'https://www.omip.pt/sites/default/files/2026-10/programa-do-procedimento_armazenamento-autonomo.pdf#page=34');
const ptTerms = source('OMIP · Restrictions', '招标平台 · 限用规则', 'https://www.omip.pt/sites/default/files/2026-10/programa-do-procedimento_armazenamento-autonomo.pdf#page=35');

export const EUROPE_GRID = {
  nl: {
    entrySources: [nlRef, nlTerms],
    steps: [
      step("Verify the access product","确认输电权品种", ["Compare firm access with the annual hours offered under TDTR. Obtain the actual limit on each direction.","把固定接网与时长型输电权的全年可用时数对照，索取两个方向的实际限额。"], nlRef),
      step("Match the notice to the dispatch schedule","把限用通知与调度表对齐", ["Replay the missed charging and delivery windows before accepting availability deductions.","重放受限充电和交付窗口，再检查可用率扣减。"], nlRef, nlTerms),
      step("Reconcile the network bill","复核网络账单", ["Separate contracted capacity and metered peak charges for the applicable tariff year.","按适用年度拆开合同容量费和实测峰值费。"], nlTerms),
    ],
    entry: ["Value the signed hours that overlap profitable dispatch.","按已签可用时段与有利调度窗口的重合程度评估价值。"],
    conditions: ["Match the signed import schedule to guaranteed availability and deductions.","将已签充电时段表与可用率承诺、扣费条款逐项对齐。"],
    regions: [region("Groningen and the western load centres","格罗宁根与西部负荷中心", ["Time-limited access makes otherwise comparable sites difficult to price by MW alone.","即使额定容量相同，分时输电权也会使两处场站的价值不同。"], ["The network can restrict charging in the cheapest hours.","最便宜的充电时段可能恰好受电网限制。"], nlRef, nlTerms)],
  },
  gr: {
    entrySources: [grRef, grTerms],
    steps: [
      step("Identify the route","确认接网路径", ["Match the application number to the ranking or the supported auction award. Keep the two populations separate.","按申请号匹配接网排序或获支持的中标文件，两类项目分别统计。"], grRef),
      step("Verify the grid offer","核查接网要约", ["Obtain the exact connection point, securities, construction milestones and deadlines.","取得准确的接入点、担保、施工节点及到期日。"], grRef, grTerms),
      step("Test transfer and operation","核查转让与运营条件", ["Confirm whether the licence, award and grid rights survive the proposed ownership change.","核实股权变更后许可、中标资格和接网权是否继续有效。"], grTerms),
    ],
    entry: ["A project with a binding offer can be assessed separately from queued applications.","取得约束性接网要约的项目应与排队申请分开评估。"],
    conditions: ["Match the award, licence and settlement group before estimating net support.","先匹配中标轮次、运行许可和结算组，再估算支持净额。"],
    regions: [region("Western Macedonia and mainland demand","西马其顿与大陆负荷区", ["Rankings cover more applications than the capacity available for offers.","排队申请规模高于可发要约容量。"], ["A ranking can expire before a firm grid offer arrives.","排队名次可能在取得正式接网要约前失效。"], grRef, grTerms)],
  },
  pt: {
    entrySources: [ptRef, ptTerms],
    steps: [
      step("Read the lot schedule","读取标段表", ["Locate the named substation and compare MVA with maximum injection MW.","定位指定变电站，核对兆伏安与最大注入兆瓦数。"], ptRef),
      step("Check the obligation","核查履约义务", ["Reconcile the bid amount, security release, four-hour discharge and construction deadlines.","核对报价、担保释放、四小时放电要求及建设期限。"], ptRef, ptTerms),
      step("Replay restricted hours","重放受限时段", ["Apply the combined equivalent-hour rule to both directions and rerun the local trading margin.","按合计等效小时规则在双向施加限制，重算当地交易毛利。"], ptTerms),
    ],
    entry: ["Only bid against cycles allowed at the awarded point.","只按获配接入点允许执行的循环评估出价。"],
    conditions: ["Price the bid only after simulating both directions and checking the guarantee release.","模拟双向限制、核实保函释放后再评估接网出价。"],
    regions: [region("Mainland tender substations","葡萄牙大陆招标变电站", ["The access tender prices the right to connect. A future payment for adequacy would need separate approval.","接入拍卖为接网权定价。未来如有充裕性付费，仍须单独获批。"], ["Winning access creates a payment obligation for the bidder.","中标后，竞买人要承担接入价款。"], ptRef, ptTerms)],
  },
	gb: {
		steps: [
			step(
				'Apply for the required capacity',
				'申请所需容量',
				[
					'NESO invoices the application fee. Type, size and location determine the charge, capped at £400,000 for generation. Gate 2 tests readiness and strategic alignment. The Gate 2 offer normally has a 90-day acceptance window.',
					'NESO 开具申请费账单。收费取决于类别、规模和地点，发电接入的上限为 40 万英镑。Gate 2 审核项目准备程度及战略匹配，通常须在 90 天内接受 Gate 2 要约。',
				],
				GB_OFFER,
				GB_GATE,
			),
			step(
				'Post connection security',
				'提交并网担保',
				[
					'Construction security is due under the agreement, normally one month after signing. The schedule sets cancellation liability, including on capacity reduction. For a whole-queue Gate 2 offer reverted to Gate 1, NESO processes the refund after signing the variation and receiving bank evidence. The August 2026 Progression Commitment Fee trigger was unmet. If activated, qualifying projects recover that separate security at planning submission (M1).',
					'建设担保按协议提供，通常在签署后一个月内缴纳。协议清单规定终止责任，也涵盖调减容量。全队列 Gate 2 要约转回 Gate 1 时，NESO 在变更协议签署并收到银行凭证后办理退款。2026 年 8 月进度承诺费未达到启动门槛。若启动，适用项目提交规划申请（M1）后可收回该笔独立担保。',
				],
				GB_OFFER,
				GB_CUSC,
				GB_SECURITY,
				GB_PCF,
			),
			step(
				'Confirm both directions and commissioning',
				'落实双向容量与投运',
				[
					'The transmission contracts record agreed capacities and works. Energisation and first export are separate compliance stages. First export requires the Interim Operational Notification.',
					'输电接入合同载明约定容量及工程。送电和首次送出电量分属不同合规阶段，首次送出须有临时运行通知（ION）。',
				],
				GB_OFFER,
				GB_CODE,
			),
		],
		entry: [
			'Enter at an effective signed Gate 2 agreement with a binding connection date and documented import and export capacity.',
			'以 Gate 2 协议签署且生效为入场点，协议须明确具约束力的并网日期及双向接入容量。',
		],
		conditions: [
			'Check readiness and strategic alignment, security, planning and construction milestones, network works and any non-firm periods or rights of termination. Embedded projects also require the relevant DNO agreement.',
			'核实准备程度及战略匹配、担保、规划和建设里程碑、依赖的电网工程，以及非固定接入时段或终止条款。配网嵌入式项目还须取得相应配网商协议。',
		],
		entrySources: [GB_GATE, GB_CUSC, GB_CODE],
		regions: [
			region(
				'Scotland · B6 boundary',
				'苏格兰 · B6 断面',
				[
					'Wind is concentrated north of the border. Charging during north-to-south congestion can absorb surplus where the dispatch or contract rewards it.',
					'风电集中于边境以北。南送拥塞时，若调度或合同付费，充电有望吸收当地盈余。',
				],
				[
					'Export during the same condition can add to the constraint. Check local thermal and voltage limits plus charge and discharge clearance across the price windows.',
					'同一条件下放电可能加重拥塞。核对当地热容量和电压约束，并核对有利价差时段允许的双向功率。',
				],
				source(
					'NESO · Scottish boundaries',
					'NESO · 苏格兰断面',
					'https://www.neso.energy/publications/electricity-ten-year-statement-etys/electricity-transmission-network-requirements/scottish-boundaries',
				),
			),
			region(
				'East Anglia · EC5 boundary',
				'东英格兰 · EC5 断面',
				[
					'Offshore wind creates periods when charging can relieve outward flows. The local contract or balancing instruction determines monetisation.',
					'海上风电集中出力时，储能充电可缓解向外输电。收益取决于本地合同或平衡调度指令。',
				],
				[
					'The voltage-limited boundary can cap export and make a discharge window unavailable. New interconnectors and reinforcements can change the value of constraint relief.',
					'断面电压约束可能限制放电，错过售电窗口。新增联络线及输电增强工程可能改变缓解拥塞的价值。',
				],
				source(
					'NESO · East of England boundaries',
					'NESO · 东英格兰断面',
					'https://www.neso.energy/publications/electricity-ten-year-statement-etys/electricity-transmission-network-requirements/east-england-boundaries',
				),
			),
		],
	},
	de: {
		steps: [
			step(
				'Submit a transmission application',
				'提交输电网申请',
				[
					'The first joint TSO maturity-assessment cycle requires evidence of land rights, a permitting strategy and the technical concept. The application fee is €50,000 against invoice. Half is returned when minimum criteria are not met. An admissible application without an offer can continue into the next cycle without a new fee.',
					'四家输电商首轮成熟度评估要求提供土地权利、许可策略及技术方案。按发票缴纳 5 万欧元申请费。因不符最低要求被排除时退还一半。符合受理条件但未获要约的申请可免重复缴费转入下一轮。',
				],
				DE_TSO,
			),
			step(
				'Post the deposit and pay the connection contribution',
				'缴纳保证金及并网工程费分摊',
				[
					'In the first cycle, acceptance requires a €1,500/MW realisation deposit within one month of the offer. It is credited against the connection contribution when the project is built, and can be forfeited for failure within the developer’s sphere of risk. The operator calculates the contribution (BKZ) and invoices it in stages.',
					'首轮程序要求接受要约时，在收到要约后一个月内缴纳每兆瓦 1,500 欧元实现保证金。项目建成时冲抵并网工程费分摊（BKZ），因开发方自身风险范围内的原因未实施时可能被扣留。工程费分摊由运营商核定并分阶段计收。',
				],
				DE_TSO,
				DE_FEE,
			),
			step(
				'Agree import and export limits',
				'约定充电与放电限额',
				[
					'The operator can agree a flexible connection under EnWG §17. The agreement specifies restrictions on the maximum withdrawal or injection capacity. A capacity commitment, network connection contract and network construction contract have distinct roles in the TSO process.',
					'运营商可依《能源经济法》第17条签订灵活接入协议，明确最大取电或送电容量的限制。输电商流程中，容量承诺、并网合同和并网建设合同各自承担不同作用。',
				],
				DE_LAW,
				DE_TSO,
			),
		],
		entry: [
			'Enter once the signed and effective connection contract establishes enforceable charging and discharging access at the agreed node, or binds the operator to a connection date.',
			'以生效并网合同确立指定节点可执行的充放电权利，或约定电网商须遵守的并网日期为入场点。',
		],
		conditions: [
			'Verify deposits, milestones, upgrade allocation, flexible limits and contract expiry. Extra-high-voltage TSO procedures and 110 kV DSO terms must be checked separately.',
			'核实保证金、里程碑、升级费用分摊、灵活接入约束及合同到期条件。超高压输电接入和 110 kV 配网接入须分别核对。',
		],
		entrySources: [DE_TSO, DE_LAW],
		regions: [
			region(
				'North and east · wind and solar export',
				'北部及东部 · 风光外送',
				[
					'Wind-heavy areas can benefit from charging during renewable surplus, where the node is usable and trading or a contract pays for it.',
					'风电占比较高的区域，在节点可用且交易或合同有偿的情况下，可在新能源盈余时充电。',
				],
				[
					'An export cap across the congestion window trims the usable discharge hours. North–south reinforcement can reduce the persistence of the constraint.',
					'拥塞时段的外送限额会压缩可放电时段，南北输电增强可能减少拥塞的持续时间。',
				],
				DE_PLAN,
				DE_LAW,
			),
			region(
				'South and west · demand-side nodes',
				'南部及西部 · 负荷侧节点',
				[
					'Screen industrial-load nodes for evening discharge and contracted flexibility. The German bidding-zone price is shared across these candidate regions.',
					'筛选工业负荷节点，评估晚峰放电及签约灵活性收益。这些候选区域共用德国竞价区电价。',
				],
				[
					'Transformer import headroom can limit recharge. Test the offered charge window before valuing the national spread at that site.',
					'变压器取电余量不足可能限制补电。将全国价差用于场址估值前，应按要约核对可充电窗口。',
				],
				DE_PLAN,
				DE_LAW,
			),
		],
	},
	it: {
		steps: [
			step(
				'Apply through the relevant network operator',
				'向对应电网运营商申请',
				[
					'For Terna’s national transmission network, the application includes proof of payment for the connection estimate. Its ordinary route issues the estimate and general technical solution. For Open Season cases the qualified applicant selects an STC, and Terna’s confirmation at that stage is indicative.',
					'申请接入 Terna 国家输电网时，须附并网报价编制费的付款凭证。普通流程由 Terna 出具并网报价及一般技术方案。适用开放申报窗口的项目由合格申请人选择接入技术方案（STC），Terna 在此阶段的确认仅为意向性文件。',
				],
				IT_TERNA,
				IT_CODE,
			),
			step(
				'Pay the quoted charges or Open Season deposit',
				'缴纳报价款项或开放窗口保证金',
				[
					'The ordinary quote requires the applicable portion of the connection charge on acceptance and payment for the detailed design request (STMD) where used. The Open Season route requires the STC deposit within seven working days after the session and separate design-document charges. Terna refunds the STC deposit following an adverse authorisation outcome. For no STC selection or amendment in time it returns the deposit less administrative charges.',
					'普通流程在接受报价时按适用条款缴纳部分并网费，申请详细技术方案（STMD）时另行缴费。开放窗口流程须于窗口结束后七个工作日内缴纳 STC 保证金，设计文件另收费。行政审批结果为否定时，Terna 退还 STC 保证金。未按时选择或修改 STC 时，扣除行政费用后退还。',
				],
				IT_TERNA,
				IT_CODE,
			),
			step(
				'Secure capacity and sign the bilateral agreement',
				'落实容量并签署并网合同',
				[
					'Under Open Season, after authorisation Terna reserves the point and capacity if enough remains, in order of notification. The connection agreement sets works, costs, timing and service conditions. The technical terms specify import and export and the commissioning notifications determine when energy may be exchanged.',
					'在开放窗口流程中，项目获得许可后，Terna 按通知顺序在仍有余量的前提下保留接入点和容量。并网合同载明工程、费用、工期及服务条件。技术条款分别规定取电和送出，投运通知决定何时允许电量交换。',
				],
				IT_TERNA,
				IT_CODE,
			),
		],
		entry: [
			'Enter after the connection agreement is effective and records enforceable import and export at the reserved point and the delivery timetable.',
			'在并网协议正式生效，且已明确保留接入点可执行的双向容量和交付时间表时入场。',
		],
		conditions: [
			'Verify the authorisations, remaining capacity and operator confirmation, payment and milestone obligations, commissioning and any limits in both directions. MACSE bid and performance security is governed by the procurement documents.',
			'核实许可、剩余容量及运营商确认、付款及里程碑义务、投运程序和双向限制。MACSE 投标及履约担保适用招标文件。',
		],
		entrySources: [IT_TERNA, IT_CODE],
		regions: [
			region(
				'South and Calabria · zonal procurement',
				'南部及卡拉布里亚 · 分区采购',
				[
					'Terna’s 2029 MACSE awards included Southern and Calabria zones. Screen contracted sites for the awarded availability payment and merchant sites for chargeable solar hours.',
					'Terna 的 2029 年交付 MACSE 中标范围涵盖南部和卡拉布里亚。已签约项目可核对中标后可用性收入，现货项目可筛查光伏出力时段的充电条件。',
				],
				[
					'An export cap can cut evening energy sales or contracted availability. Import caps may prevent charging during cheap periods. Awarded capacity and future new-entry terms are separate.',
					'外送上限可能减少晚峰售电或合同可用性，限充可能使项目错过低价时段。已中标容量及后续入场条款应分别核对。',
				],
				IT_MACSE,
				IT_TERNA,
			),
			region(
				'Sicily and Sardinia · island transfer limits',
				'西西里及撒丁岛 · 岛屿联络线约束',
				[
					'Separate bidding zones and constrained links make island-specific spreads and MACSE awards relevant. Assess the specific zone and delivery year.',
					'独立竞价区和受限联络线使各岛价差及 MACSE 中标条件具有差异，应按具体竞价区及交付年评估。',
				],
				[
					'An import restriction can limit midday charging. A local export ceiling can reduce response at scarcity hours. Tyrrhenian Link can narrow zonal spreads as it enters service.',
					'取电限制可能压缩午间充电，节点送出上限会削弱紧张时段的放电响应。第勒尼安联络线投运可能收窄分区价差。',
				],
				IT_MACSE,
				IT_PLAN,
			),
		],
	},
	ie: {
		steps: [
			step(
				'Apply through Electricity Connection Policy',
				'按电网接入政策申请',
				[
					'For stand-alone storage in the Republic of Ireland, the non-RED III GSS route generally requires granted planning permission before grid application. The batch notice specifies any pre-application notification. ESB Networks directs sites below 40 MW maximum export to distribution first, and sites at or above that capacity to EirGrid first.',
					'爱尔兰共和国独立储能通常走非 RED III 的 GSS 路径，递交并网申请前须取得规划许可。批次通知规定预申请通知要求。ESB Networks 指引单址最大送出容量低于 40 MW 时先向配网商申请，达到或超过 40 MW 时先向 EirGrid 申请。',
				],
				IE_POLICY,
				IE_TSO,
				IE_FEES,
			),
			step(
				'Pay application charges and secure the agreement',
				'支付申请费并提供合同担保',
				[
					'ESB Networks takes a deposit at pre-application and the balance with the application. Check the batch refund terms. The distribution offer sets the first-stage payment. Capacity bonds generally apply above 5 MW. Where EirGrid’s MEC Regime 2 applies, security is due one month before energisation or two years after the consents issue date, whichever is earlier. Its expiry must allow at least one month after operational certification and capacity tests. Failure to meet these milestones can trigger a draw. A separate charge bond covers unpaid shallow connection costs.',
					'ESB Networks 在预申请阶段收取定金，余款随正式申请缴纳。退款按批次条款核实。配网要约载明首期付款。容量保函通常适用于超过 5 MW 的项目。若适用 EirGrid 的最大送出容量担保制度 2，须在送电前一个月或许可签发后两年两者中较早的日期前提交保函。保函到期日至少在取得运行证书并通过容量试验后一个月。未达成相应里程碑可触发扣款。另有保函覆盖未付的直接接入工程费用。',
				],
				IE_FEES,
				IE_POLICY,
				IE_SECURITY,
				IE_BOND,
			),
			step(
				'Confirm import and export separately',
				'分别确认取电与送出容量',
				[
					'The agreement records maximum import capacity (MIC) and maximum export capacity (MEC) and the operator sets the operating range. Batteries follow TSO setpoints within that range and meet the pre-energisation data and commissioning requirements.',
					'协议分别载明最大取电容量（MIC）及最大送出容量（MEC），运营商确定运行范围。储能须在该范围内遵循输电系统运营商指令，并满足送电前的数据及调试要求。',
				],
				IE_GRID,
				IE_SECURITY,
				IE_OPS,
			),
		],
		entry: [
			'Enter at the effective connection agreement with enforceable MIC and MEC or a binding energisation date.',
			'以已生效的并网协议明确可执行的取电和送出容量，或具约束力的送电日期为入场点。',
		],
		conditions: [
			'Check planning, charges, bonds, works and commissioning, plus any limits on firm access or dispatch. Northern Ireland uses its own SONI and distribution process.',
			'核实规划许可、费用、保函、工程及调试，并核对固定接入或调度限制。北爱尔兰适用 SONI 和配网商各自的程序。',
		],
		entrySources: [IE_POLICY, IE_GRID, IE_BOND],
		regions: [
			region(
				'Dublin and the east · load and network security',
				'都柏林及东部 · 负荷与系统安全',
				[
					'Screen sites near demand for local flexibility and peak dispatch. EirGrid models Dublin separately in resource adequacy.',
					'在负荷附近筛查本地灵活性及尖峰调度机会。EirGrid 在充裕性评估中单独研究都柏林。',
				],
				[
					'Local system-security limits and transformer import headroom can affect the charge window or narrow peak deliverability. Confirm the actual connection terms.',
					'本地系统安全约束及变压器取电余量可能压缩充电时段或降低峰时可交付电量，须核对实际并网条款。',
				],
				source(
					'EirGrid · Ireland resource adequacy 2026–35',
					'EirGrid · 爱尔兰 2026–2035 年电力充裕性',
					'https://cms.eirgrid.ie/sites/default/files/publications/AIRAA-2026-2035_Ireland.pdf',
				),
				IE_OPS,
			),
			region(
				'West · renewable dispatch-down exposure',
				'西部 · 新能源出力削减',
				[
					'Charging during local wind surplus can create value if dispatch permits it and the trading or service terms pay for it.',
					'若调度允许且交易或服务可获得付费，储能在本地风电盈余时充电可获得收益。',
				],
				[
					'Binding local constraints can block later discharge. EirGrid’s renewable dispatch-down scenarios are a screen for affected areas. A battery’s agreement and dispatch record determine its own constraints.',
					'本地约束生效时可能无法在随后时段放电。EirGrid 的新能源出力削减情景可筛查受影响区域，电池自身限制取决于并网协议和调度记录。',
				],
				source(
					'EirGrid · ECP constraint forecast studies',
					'EirGrid · ECP 电网约束预测研究',
					'https://www.eirgrid.ie/industry/customer-information/ecp-constraint-forecast-reports',
				),
				IE_OPS,
			),
		],
	},
	ro: {
		steps: [
			step(
				'Request capacity under the applicable route',
				'按适用流程申请容量',
				[
					'The allocation process covers eligible projects of at least 5 MW, including storage. The 2026 participation guarantee is €20,000 per requested MW, filed with the allocation request. An unsuccessful bidder receives it back within two working days of the auction. The successful bidder receives it after returning the signed contract and payment guarantee on time, and can lose it by missing that deadline.',
					'容量分配流程适用于符合范围的 5 MW 及以上项目，包括储能。2026 年参与保函按每兆瓦申请容量 2 万欧元计，随分配申请提交。未中标方在拍卖后两个工作日内获退。中标方按期交回已签合同和价款支付保函后获退，逾期则可能被执行。',
				],
				RO_ALLOCATION,
				RO_ORDER_15,
			),
			step(
				'Pay for allocated capacity and submit connection security',
				'支付容量价款并提交并网保函',
				[
					'When a capacity price is due, the allocation contract calls for at least 20% within 30 days and settlement within four months. Its payment guarantee is released within two working days after full payment and can be drawn for non-payment or applicant termination. A separate network guarantee above 1 MW is 20% of the connection tariff, posted before the technical connection permit (ATR), released at final energisation and exposed to the rule’s missed milestones, non-payment and abandonment provisions.',
					'须缴容量价款时，分配合同要求 30 日内至少支付 20%，四个月内付清。价款支付保函于付清后两个工作日内解除，未付款或申请方终止时可被执行。1 MW 以上项目还须在技术并网许可（ATR）签发前提供相当于并网费 20% 的独立保函，最终送电时解除，未完成规则所列里程碑、未付款或放弃项目时可能被执行。',
				],
				RO_ALLOCATION,
				RO_ORDER_53,
				RO_ORDER_15,
			),
			step(
				'Record both power limits in the connection documents',
				'在并网文件中明确双向功率',
				[
					'The capacity allocation contract is followed by the technical connection permit and the connection agreement. The applicable operator assesses the technical point and operating conditions. The ATR and connection agreement establish the permitted import and export arrangements for commissioning.',
					'容量分配合同之后还须取得技术并网许可并签署并网合同。相应电网商评估接入点及运行条件。投运适用的取电和送出安排以技术并网许可和并网合同为准。',
				],
				RO_ALLOCATION,
				RO_ORDER_15,
			),
		],
		entry: [
			'Enter when the signed grid connection agreement is effective and secures both power directions or a binding commissioning date.',
			'以并网合同签署并生效、已落实双向接入权利或具约束力的投运日期为入场点。',
		],
		conditions: [
			'Verify the allocation vintage, payment, ATR and permits, the construction and establishment-authorisation deadlines, and whether upstream works or dispatch limits qualify the rights. Establishment-authorisation security is separate from the connection tariff guarantee.',
			'核实容量分配批次、付款、技术并网及各类许可、建设和设立许可期限，以及上游工程或调度限制是否构成权利的先决条件。设立许可保函和并网费保函是两项独立义务。',
		],
		entrySources: [RO_ALLOCATION, RO_ORDER_15],
		regions: [
			region(
				'Dobrogea · renewable export corridor',
				'多布罗加 · 新能源外送走廊',
				[
					'Local wind creates a case for charging during surplus. Screen the available node and allocation year before treating that as a dispatch opportunity.',
					'当地风电盈余为充电提供筛选依据。应先核对具体节点及分配年份，再把这种条件视为可调度机会。',
				],
				[
					'Export in congested hours can miss higher-price discharge. Reinforcement may improve access and reduce the duration of the surplus.',
					'拥塞时限放可能使项目错过高价窗口。输电加强工程可能改善接入并缩短电量盈余持续时间。',
				],
				RO_PLAN,
				RO_ALLOCATION,
			),
			region(
				'Bucharest and the south · access to load',
				'布加勒斯特及南部 · 邻近负荷',
				[
					'Screen demand-side nodes for peak delivery and balancing. The operator’s allocation table identifies which zones and vintages have published capacity.',
					'筛选靠近负荷的节点，评估尖峰交付及调节机会。电网商分配表按区域和年份列示已发布容量。',
				],
				[
					'A higher-load area can still lack charging headroom. The withdrawal limit and the relevant network works determine whether a battery can refill for peak delivery.',
					'即使在高负荷区域，仍可能缺乏充电余量。取电上限及相关电网工程决定能否补足能量以支持尖峰交付。',
				],
				RO_PLAN,
				RO_ALLOCATION,
			),
		],
	},
	pl: {
		steps: [
			step(
				'Apply and pay the fee and advance',
				'递交申请并支付申请费和预付款',
				[
					'For connections above 1 kV, Article 7 sets a non-returnable application fee of PLN 1/kW, capped at PLN 100,000. The PLN 60/kW connection advance is due within 14 days of applying. It is capped at PLN 6 million and the expected connection charge. It is credited to that charge, with the statutory return or reconciliation provisions applying on refusal or overpayment.',
					'接入电压超过 1 kV 时，《能源法》第7条规定申请费每千瓦 1 兹罗提，上限 10 万兹罗提，不退还。并网费预付款每千瓦 60 兹罗提，须在申请后 14 日内缴纳，同时受 600 万兹罗提和预计并网费约束。预付款抵扣并网费，申请被拒或超额缴费时按法定退还或结算条款执行。',
				],
				PL_LAW,
				PL_RULE,
			),
			step(
				'Sign and post the connection security',
				'签署合同并提交并网担保',
				[
					'For a new application above 1 kV, security is due within 14 days of signing or the agreement lapses. The Article 7 rate is PLN 30/kW up to 100 MW and PLN 60/kW for the excess, capped at PLN 12 million. Cash may be credited on request. On notification that connection obligations are fulfilled, release is due within 30 days. For developer withdrawal in the first 36 months, the holdback rises from 10% to 75% according to timing.',
					'新申请接入 1 kV 以上电网时，须在签约后 14 日内提供担保，逾期协议失效。《能源法》第7条规定 100 MW 及以下部分按每千瓦 30 兹罗提计，超出部分按每千瓦 60 兹罗提计，总额上限 1,200 万兹罗提。现金可申请冲抵并网费。通知电网商已履行并网义务后，担保须在 30 日内解除。开发方在前 36 个月撤回时，扣留比例随时间由 10% 增至 75%。',
				],
				PL_LAW,
				PL_RULE,
			),
			step(
				'Confirm injection and withdrawal',
				'确认送出和取电',
				[
					'The operator issues connection conditions and concludes the agreement setting the point, power, works, timing and charges. The reform includes transitional terms for older applications and agreements, including quarter-rate security for specified legacy categories.',
					'电网商出具并网条件并签署合同，确定接入点、功率、工程、时间和费用。改革法案对较早提交的申请及已签合同设有过渡条款，其中指定存量类别适用四分之一标准担保。',
				],
				PL_LAW,
				PL_RULE,
			),
		],
		entry: [
			'Enter once the connection agreement remains effective after required security and confirms enforceable charge and discharge capacity or a binding connection date.',
			'以已提交所需担保且并网协议生效、明确可执行的充放电容量或具约束力并网日期为入场点。',
		],
		conditions: [
			'Verify the project’s transitional treatment, milestones, network reinforcement, metering and separate storage registration or licensing. Shared access requires its own allocation of power and control terms.',
			'核实项目适用的过渡安排、里程碑、电网增强、计量，以及另行办理的储能登记或许可。共用接入点须另行明确功率分配和控制条款。',
		],
		entrySources: [PL_LAW, PL_RULE],
		regions: [
			region(
				'Baltic coast and northern Poland · wind connection',
				'波罗的海沿岸及波兰北部 · 风电接入',
				[
					'The PSE plan adds coastal offshore wind integration and north–south transfer. Local charging during surplus is worth screening at feasible nodes.',
					'PSE 规划包含沿海海上风电接入和南北输电增强，可筛查具备接入条件节点在电量盈余时就地充电的机会。',
				],
				[
					'An export limit can strand energy after charging. Later transfer upgrades can reduce the need for local absorption.',
					'限放可能导致已充电量无法变现。后续输电增强可能降低本地吸收电量的需求。',
				],
				PL_PLAN,
			),
			region(
				'Central and southern load corridors',
				'中部及南部负荷走廊',
				[
					'Screen near-load nodes for evening discharge, balancing and capacity delivery where qualified.',
					'筛查邻近负荷节点的晚峰放电、平衡服务及符合资格的容量交付机会。',
				],
				[
					'Firm charging headroom and local works are key. A restricted import window can reduce capacity available at a later delivery call.',
					'固定取电余量及本地工程是关键条件。限充时段可能降低随后收到交付指令时的可用容量。',
				],
				PL_PLAN,
			),
		],
	},
	fi: {
		steps: [
			step(
				'Confirm the main-grid solution with Fingrid',
				'与 Fingrid 落实主网接入方案',
				[
					'Fingrid reviews available transmission capacity, technical terms and customer plans. The 400 kV letter of intent describes the route to an agreement and reserves no capacity. A direct 110 kV line connection requires an individual capacity and technical assessment.',
					'Fingrid 核对可用输电容量、技术条款及申请方方案。400 kV 项目的意向书说明达成协议的流程，不保留容量。直接接入 110 kV 线路须逐案评估容量及技术条件。',
				],
				FI_PROCESS,
				FI_CODE,
			),
			step(
				'Sign and pay the connection fee',
				'签署协议并支付并网费',
				[
					'The agreement takes effect when both parties sign and the customer pays. Fingrid’s 2026 main-grid schedule lists €1 million for connection to an existing 110 kV substation. A new substation follows the project agreement. The published tariff and process give the connection charge. Any separate security or recovery terms depend on the agreement.',
					'双方签署且申请方付款后，协议生效。Fingrid 2026 年主网价目表规定接入既有 110 kV 变电站的并网费为 100 万欧元，新建变电站按项目协议付款。公开价目及流程明确并网费，独立担保或费用退还条件如有，以协议为准。',
				],
				FI_PROCESS,
				FI_FEES,
			),
			step(
				'Document both directions and energise',
				'确定双向容量并送电',
				[
					'The main-grid contract governs transmission and is in place before commissioning and energisation. The storage code and technical requirements apply at the connection point. Fingrid may release capacity if the connection is not commissioned as agreed.',
					'主网合同规定输电服务，须在投运及送电前落实。储能电网规程及技术要求适用于接入点。未按约定投运时，Fingrid 可释放并网容量。',
				],
				FI_PROCESS,
				FI_CODE,
			),
		],
		entry: [
			'Enter at the signed and paid connection agreement once it confirms effective access for both power directions or a binding connection date.',
			'以已签署并已缴费的并网协议确立生效双向接入权利，或具约束力的并网日期为入场点。',
		],
		conditions: [
			'Verify valid planning and building permissions, technical design and the required right-of-way applications. Check the commissioning deadline, required main-grid contract and any direction-specific limits. The customer’s high-voltage line normally has a 36-month completion requirement.',
			'核实有效的规划和建设许可、技术设计及所需线路用地申请。核对投运期限、所需主网合同及各方向约束。客户高压线路通常须在 36 个月内建成。',
		],
		entrySources: [FI_PROCESS, FI_CODE],
		regions: [
			region(
				'Ostrobothnia and the north · available headroom',
				'奥斯特罗波的尼亚及北部 · 可用接入容量',
				[
					'Fingrid identifies available storage capacity in these areas. Screen wind-led charging and reserve participation at points that qualify.',
					'Fingrid 指出这些区域有可用储能接入容量，可筛查符合条件节点的风电时段充电及备用服务机会。',
				],
				[
					'Transmission and local security limits still govern each point. An export limit lowers the energy or reserve response available to sell.',
					'各节点仍受输电和本地系统安全条件约束。限放降低可销售电量或可提供的备用响应。',
				],
				FI_CAPACITY,
				FI_PROCESS,
			),
			region(
				'Southern Finland · load growth and restricted intake',
				'芬兰南部 · 负荷增长与新增接入受限',
				[
					'Industrial and other load growth can support a flexibility case at a site with an existing usable connection.',
					'工业及其他负荷增长，可为已有可用并网接入的场址提供灵活性机会。',
				],
				[
					'Fingrid restricts new storage connections until the Hikiä–Toivila reinforcement expected in 2029. Charging or export limits can reduce the ability to deliver at peak, including at a site with an existing connection.',
					'Fingrid 限制新增储能接入，直至预计 2029 年完成的希基耶–托伊维拉输电增强工程。充电或外送限制也可能降低已并网场址的尖峰交付能力。',
				],
				FI_CAPACITY,
			),
		],
	},
	es: {
		steps: [
			step(
				'Apply to the operator for both directions',
				'向电网商申请双向接入',
				[
					'The operator evaluates generation access and the storage import case. The applicant pays applicable access and connection study charges before the procedure starts. At nodes reserved for specific access allocation the published allocation procedure applies.',
					'电网商评估发电侧送出及储能取电。适用的准入及并网研究费须在程序启动前缴纳。预留给专项准入分配的节点按公布的分配程序办理。',
				],
				ES_LAW,
				ES_GRID,
			),
			step(
				'Post the export guarantee and verify the import vintage',
				'提交送出担保并核对取电适用规则',
				[
					'Article 23 generally requires a €40/kW installed export guarantee before application. It is cancelled on request after definitive operating authorisation and can be drawn if the permits lapse. Non-attributable denial can qualify for recovery. Applying at a zero-capacity node can trigger partial forfeiture. The former Article 23 bis import guarantee was repealed in March 2026. Storage with a pre-existing demand-side guarantee can request its return under the transition rules.',
					'第23条一般要求申请送出前提交按装机每千瓦 40 欧元的担保。取得正式运行许可后可申请解除，接入许可失效可能触发担保执行。因不可归责于申请方的原因被拒可按规定退还，在零可用容量节点申请可能触发部分扣留。原第23 bis条取电担保已于 2026 年 3 月废止，已有取电担保的储能可按过渡规定申请退还。',
				],
				ES_LAW,
				ES_FLEX,
			),
			step(
				'Obtain permits and execute the technical access agreement',
				'取得许可并签署技术接入协议',
				[
					'The operators issue access and connection permits after acceptance of the technical and economic terms. Storage demand access is flexible under the 2026 decree-law. The technical access agreement (CTA) and any required network-works agreement govern the connection arrangements.',
					'接受技术及经济条款后，电网商签发准入和接入许可。根据 2026 年法令，储能取电实行灵活接入。技术接入协议（CTA）及所需的电网工程协议规范并网安排。',
				],
				ES_LAW,
				ES_FLEX,
				ES_GRID,
			),
		],
		entry: [
			'Enter once access and connection permits and the technical agreement are effective for the same point, with enforceable export and documented flexible import rights.',
			'以同一接入点的准入和接入许可及技术协议已生效、明确可执行的送出权和书面灵活取电权为入场点。',
		],
		conditions: [
			'Verify permit deadlines, network works and advanced payments where required, guarantees, technical agreement, shared infrastructure obligations and flexible import limits. Existing storage permits follow the applicable adaptation timetable.',
			'核实许可时限、所需电网工程及预付款、担保、技术协议、共同设施责任及灵活取电限额。既有储能接入许可适用相应的转换时间表。',
		],
		entrySources: [ES_LAW, ES_FLEX],
		regions: [
			region(
				'Extremadura and Castilla-La Mancha · solar surplus',
				'埃斯特雷马杜拉及卡斯蒂利亚–拉曼恰 · 光伏盈余',
				[
					'Red Eléctrica records substantial solar output. Screen solar-hour charging and merchant spread at nodes with usable import access.',
					'Red Eléctrica 记录显示当地光伏出力较高。应在具备可用取电权的节点筛查光伏时段充电和现货价差机会。',
				],
				[
					'If flexible import is restricted in the cheap hours, the battery has less energy for the evening. An export ceiling during peak hours separately reduces trade value.',
					'若低价期灵活取电受限，电池晚峰可放电量下降。高价时段外送上限也会降低交易收益。',
				],
				source(
					'Red Eléctrica · 2025 Extremadura system results',
					'Red Eléctrica · 2025 年埃斯特雷马杜拉电网数据',
					'https://www.ree.es/sites/default/files/07_SALA_PRENSA/Documentos/2026/np-extremadura.pdf',
				),
				source(
					'Red Eléctrica · 2025 Castilla-La Mancha system results',
					'Red Eléctrica · 2025 年卡斯蒂利亚–拉曼恰电网数据',
					'https://www.ree.es/sites/default/files/07_SALA_PRENSA/Documentos/2026/np-clamancha.pdf',
				),
				ES_FLEX,
			),
			region(
				'Madrid-area grid · load-side delivery',
				'马德里地区电网 · 负荷侧交付',
				[
					'Screen load-side points for peak delivery and local flexibility. Red Eléctrica identifies specific Madrid-area nodes that can be subject to demand capacity proceedings.',
					'筛查负荷侧节点的尖峰交付和本地灵活性。Red Eléctrica 列出马德里地区可能适用取电容量分配程序的具体节点。',
				],
				[
					'Confirm the current node status and import envelope. An evening value signal can survive in the market while limited recharge cuts site dispatch.',
					'核实当前节点状态及取电运行边界。市场晚峰价格信号仍可能存在，但补电限制会降低场址可调度电量。',
				],
				source(
					'Red Eléctrica · Demand access tender node register',
					'Red Eléctrica · 取电容量招标节点登记',
					'https://www.ree.es/sites/default/files/12_CLIENTES/Documentos/15-09-25_Relacion_de_nudos_susceptibles_de_convocatoria_de_concurso_de_capacidad_de_acceso_de_demanda_Octubre_2025.pdf',
				),
				ES_GRID,
			),
		],
	},
};
