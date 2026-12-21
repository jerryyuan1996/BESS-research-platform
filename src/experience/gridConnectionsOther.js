const source = (en, zh, url) => ({ label: [en, zh], url });
const step = (title, text, ...sources) => ({ title, text, sources });
const region = (name, opportunity, limits, ...sources) => ({ name, opportunity, limits, sources });

const occto = source('OCCTO — connection procedure', 'OCCTO — 并网流程',
  'https://www.occto.or.jp/institution/access/kentou/access_process.html');
const occtoFees = source('OCCTO — battery deposit and instalments', 'OCCTO — 储能保证金及分期付款',
  'https://www.occto.or.jp/news/access_oshirase_2025_260318_1.html');
const occtoRefund = source('OCCTO — deposit refund exceptions', 'OCCTO — 保证金退还例外',
  'https://www.occto.or.jp/news/access_oshirase_2020_210224_hoshoukin_henkan.html');
const occtoLoad = source('OCCTO — demand connection procedure', 'OCCTO — 用电侧接入流程',
  'https://www.occto.or.jp/institution/access/kentou/access_juyou_process.html');
const tokyoTerms = source('TEPCO Power Grid — high- and extra-high-voltage batteries', '东京电力电网 — 高压及特高压储能',
  'https://www4.tepco.co.jp/pg/consignment/workshop/information/renewable/adjustment/20260401_02.html');
const tokyoNetwork = source('TEPCO Power Grid — network information and available capacity', '东京电力电网 — 电网信息及可用容量',
  'https://www.tepco.co.jp/pg/consignment/system/');
const tokyoOutput = source('TEPCO Power Grid — output control', '东京电力电网 — 出力控制',
  'https://www4.tepco.co.jp/pg/consignment/access/outputcontrol.html');
const chibaIndustry = source('Chiba Prefecture — Keiyō coastal industrial programme', '千叶县 — 京叶临海产业计划',
  'https://www.pref.chiba.lg.jp/sanshin/keiyo-rinkai/gx-suishinkaigi/index.html');
const kyushuFlow = source('Kyushu T&D — wheeling and connection process', '九州电力送配电 — 输配电服务及并网流程',
  'https://www.kyuden.co.jp/td/service/wheeling/outline/flow.html');
const kyushuCurtailment = source('Kyushu T&D — observed curtailment', '九州电力送配电 — 历史限发',
  'https://www.kyuden.co.jp/td_power_usages/out_ctrl_history.html');
const kyushuForecast = source('Kyushu T&D — FY2026 curtailment simulation inputs', '九州电力送配电 — 2026财年限发模拟数据',
  'https://www.kyuden.co.jp/td/renewable-energy/application/simulation-data.html');
const kumamotoIndustry = source('Kumamoto Prefecture — semiconductor industry strategy', '熊本县 — 半导体产业战略',
  'https://www.pref.kumamoto.jp/soshiki/65/168486.html');
const hokkaidoAccess = source('Hokkaido Electric Power Network — access procedures', '北海道电力网络 — 电网接入制度',
  'https://www.hepco.co.jp/network/con_service/sys_access/');
const hokkaidoControl = source('Hokkaido Electric Power Network — charging-control sites', '北海道电力网络 — 适用充电控制的电网',
  'https://www.hepco.co.jp/network/info/info2026/1253223_2078.html');
const hokkaidoDemand = source('HEPCO — FY2026 management plan and load outlook', '北海道电力 — 2026财年经营规划及负荷展望',
  'https://www.hepco.co.jp/english/ir/pdf/management_plan_fy2026.pdf');

function japanSteps(operator) {
  return [
    step(['Connection study', '并网研究'], [
      'Submit equipment data and the point of connection to the local operator for a technical study and pay its fee per site and study. Its response covers feasibility, works, an estimated contribution and indicative timing. A response is valid for one year before a new study is required.',
      '向当地运营商提交设备参数和并网点，申请技术研究并按场址及研究次数缴费。研究答复包括可行性、工程范围、预估工程负担金和参考工期。答复有效期为一年，届满后须重新研究。',
    ], operator, occto),
    step(['Deposit and works contribution', '保证金与工程负担金'], [
      'For covered battery applications received from 1 April 2026, the connection contract application carries a deposit of 10% of the estimated works contribution. Withdrawal ordinarily forfeits it, subject to OCCTO’s grounds for refund. The contribution is due before grid works start. When instalments apply, the first payment is at least 50%.',
      '自2026年4月1日起受理且适用该规则的储能项目，提交并网合同申请时须缴纳预估工程负担金的10%作为保证金。撤回一般不退，符合OCCTO规定的正当理由时可退。工程负担金在电网施工前缴付，获准分期时首期至少50%。',
    ], operator, occtoFees, occtoRefund),
    step(['Export and charging service', '送出及充电供电'], [
      'The generation-side contract follows the operator’s formal acceptance. The demand connection process separately assesses charging supply. Non-firm connection may be subject to output control.',
      '运营商正式同意后形成发电侧并网合同。充电取电通过用电侧接入程序单独评估。非固定接入可能受到出力控制。',
    ], occto, occtoLoad),
  ];
}

const wpCosts = source('Western Power — contracts, costs and timeframes', 'Western Power — 合同、费用及流程',
  'https://www.westernpower.com.au/products-services/install-something-new/connect-my-home-or-business/transmission-connected-loads-generators/contracts-costs-and-timeframes/');
const wpOffer = source('Western Power — access offer milestones and deliverables', 'Western Power — 接入要约及项目交付条件',
  'https://www.westernpower.com.au/products-services/install-something-new/connect-my-home-or-business/transmission-connected-loads-generators/customer-deliverables-and-considerations/');
const wpLink = source('Western Power — Clean Energy Link', 'Western Power — 清洁能源互联计划',
  'https://www.westernpower.com.au/resources-education/our-network-the-grid/future-of-the-grid/clean-energy-link-program/');
const waNaq = source('AEMO — Network Access Quantities', 'AEMO — 网络接入量',
  'https://www.aemo.com.au/energy-systems/electricity/wholesale-electricity-market-wem/wa-reserve-capacity-mechanism/network-access-quantities');
const waEsoo = source('AEMO — WEM forecasts and planning', 'AEMO — 西澳电力市场预测与规划',
  'https://www.aemo.com.au/energy-systems/electricity/wholesale-electricity-market-wem/wem-forecasting-and-planning');
const waCapacityBond = source('AEMO — Reserve Capacity Security', 'AEMO — 备用容量履约担保',
  'https://www.aemo.com.au/energy-systems/electricity/wholesale-electricity-market-wem/wa-reserve-capacity-mechanism/reserve-capacity-security');

const pjmApplication = source('PJM — Queue Point and applications', 'PJM — Queue Point及申请资料',
  'https://www.pjm.com/planning/service-requests/application-and-forms');
const pjmManual = source('PJM — Manual 14H, cycle process', 'PJM — 手册14H，并网周期',
  'https://www.pjm.com/-/media/DotCom/documents/manuals/m14h.ashx');
const pjmRtep = source('PJM — RTEP reliability assessment', 'PJM — 区域输电规划可靠性评估',
  'https://www.pjm.com/-/media/DotCom/committees-groups/committees/teac/2026/20260106/20260106-2025-rtep-window-1-reliability-analysis-report.pdf');
const pjmLmp = source('PJM — locational marginal prices', 'PJM — 节点边际电价',
  'https://www.pjm.com/markets-and-operations/energy/lmp-model-info');
const pjmCapacity = source('PJM — capacity market', 'PJM — 容量市场',
  'https://www.pjm.com/markets-and-operations/rpm');

const ercotProcess = source('ERCOT — Planning Guide §5', 'ERCOT — 规划指南第5节',
  'https://www.ercot.com/mktrules/guides/planning/current');
const ercotProtocols = source('ERCOT — Nodal Protocols and fee schedule', 'ERCOT — 节点协议及收费表',
  'https://www.ercot.com/mktrules/nprotocols/current');
const ercotIntegration = source('ERCOT — Resource Integration', 'ERCOT — 资源并网',
  'https://www.ercot.com/services/rq/integration');
const ercotAgreement = source('ERCOT — standard agreement, §§2.2 and 8.3', 'ERCOT — 标准并网协议第2.2及8.3节',
  'https://www.ercot.com/files/docs/2025/12/01/ERCOT-Standard-Generation-Interconnection-Agreement-Final-2025-11-06.docx');
const ercotCongestion = source('ERCOT — transmission economic study', 'ERCOT — 输电经济性研究',
  'https://www.ercot.com/files/docs/2024/09/24/2024%20RTP%20Economic%20Study%20Results_20240925.pdf');
const ercotSummer = source('ERCOT — summer operations and transmission outlook', 'ERCOT — 夏季运行与输电展望',
  'https://www.ercot.com/files/docs/2025/06/16/9.2-2025-Summer-Operations.pdf');

const caisoTariff = source('CAISO — Tariff Appendix KK, Resource Interconnection Standards', 'CAISO — 费率规则附录KK，资源并网标准',
  'https://www.caiso.com/documents/appendix-kk-resource-interconnection-standards-as-of-aug-05-2026.pdf');
const caisoStorage = source('CAISO Market Monitoring — 2025 Battery Storage Report', 'CAISO 市场监察部门 — 2025年储能报告',
  'https://www.caiso.com/documents/2025-special-report-on-battery-storage-oct-28-2026.pdf');
const caisoCurtail = source('CAISO — production and curtailment data', 'CAISO — 发电及限发数据',
  'https://www.caiso.com/library/production-curtailments-data');
const caisoPlan = source('CAISO — 2025–2026 approved transmission plan', 'CAISO — 已批准的2025–2026年输电规划',
  'https://www.caiso.com/documents/board-approved-2025-2026-transmission-plan.pdf');
const cpucRa = source('CPUC — resource adequacy', '加州公用事业委员会 — 容量充裕度',
  'https://www.cpuc.ca.gov/industries-and-topics/electrical-energy/electric-power-procurement/resource-adequacy-homepage');

const iesoApplication = source('IESO — application and joint transmitter forms', 'IESO — 申请及与输电商共用的表格',
  'https://www.ieso.ca/Sector-Participants/Connection-Process/Prepare-Application');
const iesoFees = source('IESO — conditional approval and study deposit', 'IESO — 有条件批准与研究押金',
  'https://ieso.ca/en/Sector-Participants/Connection-Process/Obtain-Approval');
const iesoManual = source('IESO — Connection Assessment and Approval, Market Manual 1.4', 'IESO — 市场手册1.4，并网评估及审批',
  'https://ieso.ca/-/media/Files/IESO/Document-Library/Market-Rules-and-Manuals-Library/market-manuals/connecting/caa.pdf');
const iesoBuild = source('IESO — design and build', 'IESO — 设计与建设',
  'https://www.ieso.ca/sector-participants/connection-process/design-and-build');
const iesoRegional = source('IESO — regional plans', 'IESO — 区域规划',
  'https://ieso.ca/Get-Involved/Regional-Planning');
const iesoPrices = source('IESO — day-ahead virtual zonal energy prices', 'IESO — 日前虚拟分区电价',
  'https://reports-public.ieso.ca/public/DAHourlyZonal/');
const iesoLt2 = source('IESO — LT2 capacity procurement', 'IESO — LT2容量采购',
  'https://www.ieso.ca/Sector-Participants/Resource-Acquisition-and-Contracts/Long-Term-RFP-and-Expedited-Process');

const saCode = source('SERA — Saudi Arabian Grid Code, Chapters 2 and 4', '沙特电力监管局 — 沙特电网规范第2和第4章',
  'https://www.sera.gov.sa/-/media/760cb4c6f4d7482fbae4325f53e035d1.ashx');
const saSites = source('Saudi Press Agency — second battery procurement group and locations', '沙特通讯社 — 第二批储能采购及场址',
  'https://spa.gov.sa/en/N2568317');


const clRef = source('CEN · Bus prices', '系统协调机构 · 母线价格', 'https://www.coordinador.cl/costos-marginales/');
const clTerms = source('Decreto 70 · Power', '第70号法令 · 功率认定', 'https://www.bcn.cl/leychile/navegar?idNorma=1204012');

export const OTHER_GRID = {

  cl: {
    entrySources: [clRef, clTerms],
    steps: [
      step(["Identify the settlement point","确定结算点"], ["Match the connection application to a bus name and voltage. Obtain withdrawal and injection limits.","按接入申请匹配母线和电压，取得取电和注入限额。"], clRef),
      step(["Replay a constrained day","重放拥堵日"], ["Use the same bus for charging and discharge. Check curtailment and dispatch instructions.","充放电采用同一母线，核查限发和调度指令。"], clRef, clTerms),
      step(["Reconcile accredited MW","核对认定功率"], ["Apply the duration rule for the relevant year and request the operator’s final capacity statement.","按适用年度套用时长规则，索取运营机构最终容量结算单。"], clTerms),
    ],
    entry: ["Check whether a local spread survives the corridor upgrade.","核实输电通道扩容后本站价差能否维持。"],
    conditions: ["Reconcile initial power, final sufficiency payments and the extra hour of trading.","将初始功率、最终充裕性结算和新增一小时交易分开核算。"],
    regions: [region(["Northern solar belt and central grid","北部光伏带与中部电网"], ["Congestion can favour storage at a particular bus while restricting dispatch at another.","拥堵可能给某条母线上的储能创造价差，同时限制另一处调度。"], ["Northern charging prices and central sales prices may belong to different buses.","北部充电价与中部售电价可能来自不同结算母线。"], clRef, clTerms)],
  },
  jp_tokyo: {
    steps: japanSteps(tokyoTerms),
    entrySources: [occto, occtoLoad],
    entry: [
      'Enter at the effective connection and charging arrangements with binding capacities and a documented energisation date, subject to the written termination terms.',
      '在并网及充电供电安排均已生效、双向容量具有约束力且送电日期有书面依据时入场，并核查合同约定的解约条件。',
    ],
    conditions: [
      'Check acceptance and payment deadlines, site and permits, applicable non-firm export clauses and whether the charge-side facility requires separate works.',
      '核查承诺及缴费期限、场址和许可、适用的非固定送出条款，以及充电侧设施是否需要独立工程。',
    ],
    regions: [
      region(['Tokyo load area', '东京负荷区'], [
        'Screen sites near demand for peak discharge and balancing. Use published network capacity to narrow down substations before commissioning a study.',
        '靠近负荷的场址可筛查高峰放电和平衡服务机会。委托研究前，用公布的电网容量缩小变电站候选范围。',
      ], [
        'A tight demand-side transformer can cut charging ahead of a peak. Non-firm export control can also cut dispatch in the hours that supply the margin.',
        '用电侧变压器余量不足会压缩高峰前充电，非固定送出控制也可能压缩高利润时段的放电。',
      ], tokyoNetwork, tokyoOutput),
      region(['Keiyō coast, Chiba', '千叶京叶临海地区'], [
        'The concentration of industrial load makes it worth screening for contracted flexibility and peak support. Compare published headroom against the proposed point.',
        '工业负荷集中，值得筛查合同化调节与高峰支撑机会。按拟议接入点核对公布的电网余量。',
      ], [
        'If the project shares a circuit with high industrial demand, limited import headroom can force charging into fewer or more expensive hours.',
        '若项目与大工业负荷共用回路，取电余量受限可能迫使项目减少充电时段或在更高价时充电。',
      ], chibaIndustry, tokyoNetwork),
    ],
  },
  jp_kyushu: {
    steps: japanSteps(kyushuFlow),
    entrySources: [kyushuFlow, occtoLoad],
    entry: [
      'Enter at the effective connection and charging arrangements with binding capacity at the chosen point, including the written limits on flexible operation.',
      '在选定节点已取得生效的并网及充电供电安排、容量具有约束力且灵活运行限额有书面约定时入场。',
    ],
    conditions: [
      'Check validity, payment milestones, works dependencies, local charge ramp settings and how output-control instructions are enforced.',
      '核查有效期、付款里程碑、工程依赖、本地充电爬坡设定及出力控制指令的执行方式。',
    ],
    regions: [
      region(['Mainland Kyushu solar area', '九州本土光伏区'], [
        'Kyushu publishes solar-output control and system balance. Look for cheap charging when solar is surplus and a permitted export window later in the day.',
        '九州公开光伏限发与供需平衡数据。筛查光伏过剩时低价充电且当天稍后允许送出的并网点。',
      ], [
        'If the local circuit limits charging during the surplus or permits too little export during the evening peak, the published area spread overstates the battery’s margin.',
        '若本地回路在过剩时段限充，或在晚峰允许送出的功率不足，区域价差会高估该电池可实现的毛利。',
      ], kyushuCurtailment, kyushuForecast),
      region(['Kumamoto industrial demand', '熊本工业负荷区'], [
        'The semiconductor cluster is a reason to screen for load-side peak support or a contracted flexibility buyer.',
        '半导体产业集聚使当地值得筛查负荷侧高峰支撑机会或合同化灵活性买方。',
      ], [
        'A shared transformer can limit charging during industrial peaks. Early recharging assumptions need the operator’s local envelope as well as the region’s solar profile.',
        '共用变压器可能在工业负荷峰段限充。预计可提前补电时，除了区域光伏曲线，还须核对运营商规定的本地运行限额。',
      ], kumamotoIndustry, kyushuFlow),
    ],
  },
  jp_hokkaido: {
    steps: japanSteps(hokkaidoAccess),
    entrySources: [hokkaidoAccess, hokkaidoControl, occtoLoad],
    entry: [
      'Enter at an effective bilateral connection with a binding energisation date and written charge-control limits if the operator’s early connection route applies.',
      '取得生效的双向接入安排及具约束力的送电日期后入场。若采用运营商的提前并网路径，还须取得书面充电控制限额。',
    ],
    conditions: [
      'Check the current eligible network, required charge-control equipment, communications, applicable works contribution, and separate export terms.',
      '核查最新的适用电网范围、充电控制与通信设备、适用工程负担金及独立的送出条款。',
    ],
    regions: [
      region(['Eligible charging-control systems', '适用充电控制的电网'], [
        'On designated systems, an earlier connection can bring energy and balancing revenue forward where the charging windows support the strategy.',
        '在指定系统，早并网可提前取得电能与平衡收入，前提是可用充电时段适合所选策略。',
      ], [
        'The operator identifies charging-side headroom shortages even at some sites with export headroom. A charging restriction can leave the battery short of energy ahead of a discharge or balancing commitment.',
        '运营商指出，部分有送出余量的场址仍缺少充电侧余量。充电受限会使电池在放电或履行平衡承诺之前缺少电量。',
      ], hokkaidoControl),
      region(['Central Hokkaido industrial load', '北海道中部工业负荷区'], [
        'The utility projects load growth from digital industries. Screen demand-side sites for peak support and verify the commissioning dates of the relevant substations.',
        '电力公司预计数字产业将带动负荷增长。筛查负荷侧高峰支撑场址，并核实相关变电站投运日期。',
      ], [
        'If that demand uses the same transformer, charging headroom at peak can shrink. Test the capacity to recharge before each committed delivery window.',
        '若新增负荷占用同一变压器，高峰充电余量可能减少。核查每个承诺交付窗口前的补电能力。',
      ], hokkaidoDemand, hokkaidoControl),
    ],
  },
  wa: {
    entrySources: [wpOffer, waNaq],
    steps: [
      step(['Application and options assessment', '申请与方案评估'], [
        'Western Power’s indicative transmission schedule lists A$5,000 for the application and A$25,000 for an options assessment when required, excluding GST. It uses the Processing Proposal Contract for development work before the access offer.',
        'Western Power输电流程参考费用为申请5,000澳元、按需开展的方案评估25,000澳元，均不含商品及服务税。接入要约前的开发工作按方案处理合同执行。',
      ], wpCosts),
      step(['Study, cost and security', '研究、费用与担保'], [
        'Western Power reconciles study costs to its actual time on completion. The access offer sets works costs, payments and securities. Check cancellation and recovery terms in the contracts. AEMO Reserve Capacity Security relates to capacity certification and is separate from network charges.',
        'Western Power在完成研究后按实际工时结算。接入要约列明工程费用及所需付款、担保。取消费用和可退金额以合同为准。AEMO备用容量担保适用于容量认证，与电网收费独立。',
      ], wpCosts, wpOffer, waCapacityBond),
      step(['Execute network access and works contracts', '签署网络接入与工程合同'], [
        'The access offer stage calls for execution of the Electricity Transfer Access Contract and Interconnection Works Contract, as well as receipt of the applicable payments or securities. Design, performance standards and commissioning follow.',
        '接入要约阶段要求签署电力输送接入合同和并网工程合同，并由运营商收取所需的款项或担保。之后完成设计、性能标准及投运程序。',
      ], wpOffer),
    ],
    entry: [
      'Enter at an effective access contract and binding works schedule that establish usable charging and discharge capacity at the point of connection.',
      '在接入合同已生效且工程进度有约束力，并网点可用充放电容量有书面约定时入场。',
    ],
    conditions: [
      'Check works contribution and security, performance standards, registration and commissioning. Confirm Network Access Quantity and Capacity Credits separately if the case relies on capacity revenue.',
      '核查工程负担金、担保、性能要求、注册和投运条件。若依赖容量收入，须另行确认网络接入量和容量信用。',
    ],
    regions: [
      region(['Collie and the southern SWIS corridor', '科利与西南互联电网南部走廊'], [
        'Existing industrial grid infrastructure and retiring coal create sites to screen for firm capacity and peak energy sales.',
        '现有工业电网设施与煤电退出为筛查固定容量和高峰售电提供了候选场址。',
      ], [
        'AEMO can reduce capacity credits where peak export is constrained. Scarce import headroom can leave the battery short of charge before peak or capacity performance hours.',
        '高峰送出受限会减少AEMO分配的容量信用。取电余量不足会降低高峰或容量履约时段的荷电水平。',
      ], waNaq, waEsoo, wpLink),
      region(['Perth and northern SWIS', '珀斯及西南互联电网北部'], [
        'Compare load-side substations and the staged northern upgrades for peak delivery and the potential to recharge during low-price periods.',
        '比较负荷侧变电站及分阶段实施的北部电网升级，筛查高峰供电和低价补电机会。',
      ], [
        'Treat upgraded network limits as dependent on actual commissioning. If connection or dispatch limits bind at peak, the operator can reduce discharge and the realised merchant margin falls.',
        '升级后的电网限额取决于工程实际投运。若高峰时接入或调度限额生效，放电减少，实际交易毛利随之下降。',
      ], wpLink, waEsoo),
    ],
  },
  pjm: {
    entrySources: [pjmManual],
    steps: [
      step(['Submit a cycle request', '提交周期并网申请'], [
        'Submit a New Service Request through Queue Point with project and site-control information. PJM requires a study deposit and the first readiness deposit at application for the standard cycle.',
        '在Queue Point提交新服务申请和项目、场址控制资料。标准并网周期要求申请时提交研究押金和第一笔成熟度保证金。',
      ], pjmApplication, pjmManual),
      step(['Study charges and readiness deposits', '研究费用与成熟度保证金'], [
        'PJM applies the study deposit to costs and returns an eligible balance after costs and other amounts owed. Later readiness deposits are due at decision points and follow separate withdrawal rules. For instance, a qualifying adverse study impact may allow a readiness deposit refund. Agreement security for works follows its own terms.',
        'PJM以研究押金抵付研究成本及其他应付款，退还符合条件的余额。后续成熟度保证金在各决策节点缴纳，适用独立的退出规定。例如，符合标准的不利研究结果可能允许退还保证金。工程履约担保按协议另行处理。',
      ], pjmManual),
      step(['Interconnection agreement and service rights', '并网协议与接入权'], [
        'The Generator Interconnection Agreement records interconnection facilities, network upgrades and milestones. Energy injection and any Capacity Interconnection Rights follow the service granted. Grid charging uses the charging arrangement assessed for the project.',
        '发电并网协议载明接入设施、电网升级和里程碑。送出及任何容量并网权以实际授予的服务为准。充电取电按项目经评估的安排执行。',
      ], pjmManual),
    ],
    entry: [
      'Enter at an effective Generator Interconnection Agreement with enforceable milestones and the injection and charging rights the project needs.',
      '在发电并网协议已生效、里程碑具有约束力并取得项目所需送出和充电权利时入场。',
    ],
    conditions: [
      'Verify capacity rights for the capacity case, upgrade cost allocation, milestone and withdrawal clauses, construction security and affected-system conditions.',
      '核查容量方案所需容量权利、电网升级成本分摊、里程碑和退出条款、工程担保及相邻电网条件。',
    ],
    regions: [
      region(['Northern Virginia and eastern Maryland', '弗吉尼亚北部与马里兰东部'], [
        'Growing load makes these areas worth screening for peak discharge and capacity deliverability. Compare the specific node with the applicable capacity area.',
        '负荷增长使这些地区值得筛查高峰放电和容量可交付性。比较具体节点与相应的容量分区。',
      ], [
        'Import-side congestion can make charging expensive, and upgrade or deliverability requirements can reduce the usable capacity and margin.',
        '受入侧拥塞会抬高充电成本，升级或可交付性要求也可能降低可用容量及收益。',
      ], pjmRtep, pjmLmp, pjmCapacity),
      region(['Eastern Mid-Atlantic load pockets', '大西洋中部东部负荷区'], [
        'Screen for capacity eligibility and an executable interconnection. Use nodal price series before assuming a strong energy spread.',
        '筛查容量参与资格及可执行的并网条件。在假设电能价差较强前，先核查节点价格序列。',
      ], [
        'The capacity area does not establish dispatch value at the connection point. Network limits and the hours when charging is economical can restrict captured spreads.',
        '容量分区无法直接确定并网点调度收益。电网限额和可经济充电的时段可能减少实际捕获价差。',
      ], pjmRtep, pjmLmp, pjmCapacity),
    ],
  },
  ercot: {
    entrySources: [ercotAgreement, ercotIntegration],
    steps: [
      step(['Submit a generator interconnection request', '提交发电并网申请'], [
        'Use ERCOT’s Resource Integration and Ongoing Operations system. The generation interconnection fee is due with the request and remains non-refundable if screening is waived or the request is cancelled for incomplete data.',
        '使用ERCOT的资源整合与持续运行系统提交申请。随申请缴纳发电并网费。研究筛查获豁免或资料不完整导致申请取消时，该费用仍不退还。',
      ], ercotProcess, ercotProtocols),
      step(['Full interconnection study and security', '完整并网研究及担保'], [
        'The full interconnection study application has a separate ERCOT fee. The transmission provider’s study costs are separate. Under the standard agreement, any works security is defined in Exhibit E. The provider returns it within five business days of commercial operation for the applicable phase, subject to allowed cost retention. It may retain specified costs on termination or specified delay.',
        '完整并网研究申请另向ERCOT缴费。输电服务商的研究费用单列。标准协议附表E列明工程担保。相应阶段商业投运后五个工作日内退回担保，但可按约扣留部分成本。终止或发生约定延误时，输电商可扣留规定成本。',
      ], ercotProcess, ercotProtocols, ercotAgreement),
      step(['Interconnection agreement and commissioning', '并网协议与投运'], [
        'The transmission service provider and project execute the Standard Generation Interconnection Agreement. Resource integration covers modelling, registration, energisation and commissioning. Charging and export are assessed for the proposed resource and connection point.',
        '输电服务商与项目方签署标准发电并网协议。资源并网流程包括建模、注册、送电和试运行。充电与送出按拟议资源和并网点评估。',
      ], ercotProcess, ercotIntegration),
    ],
    entry: [
      'Enter at an effective interconnection agreement with a binding connection milestone and documented charging and export limits at the resource node.',
      '在并网协议已生效、并网里程碑具有约束力且资源节点充放电限额有书面约定时入场。',
    ],
    conditions: [
      'Verify network works and security, conditions to energise, ERCOT registration and the treatment of a change in equipment or capacity. Economic dispatch remains subject to constraints.',
      '核查电网工程及担保、送电条件、ERCOT注册，以及设备或容量变更的处理方式。经济调度仍受电网约束。',
    ],
    regions: [
      region(['West and Far West Texas', '西德州与远西德州'], [
        'Screen renewable-heavy nodes for low-cost charging and compare summer import-constrained hours for potential discharge value.',
        '筛查可再生能源集中的节点以寻找低价充电机会，比较夏季受入受限时段的潜在放电价值。',
      ], [
        'Flow can reverse across constraints. Cheap charging at an export-constrained node can coincide with low discharge prices, and an import constraint can raise the cost of replenishing energy.',
        '约束断面的潮流可反转。送出受限节点的低价充电机会可能伴随较低的放电价格，受入约束也可能抬高补电成本。',
      ], ercotCongestion, ercotSummer),
      region(['Houston load pocket', '休斯顿负荷区'], [
        'Compare resource nodes serving the coastal load area for peak discharge and ancillary-service capability.',
        '比较服务沿海负荷的资源节点，筛查高峰放电和辅助服务能力。',
      ], [
        'Congestion and outages can raise charging prices as well as discharge prices. Use the node’s prices and the project’s physical limits for the margin.',
        '拥塞和停运可能同时抬高充放电价格。结合节点电价和项目实际功率限额测算毛利。',
      ], ercotCongestion, ercotSummer),
    ],
  },
  caiso: {
    entrySources: [caisoTariff, cpucRa],
    steps: [
      step(['Cluster application and study deposit', '集群申请与研究押金'], [
        'Under Appendix KK, the cluster request includes a non-refundable US$5,000 fee and a study deposit scaled by MW. The deposit is applied to actual study costs. The difference is generally refunded or invoiced, and incurred costs remain due on withdrawal.',
        '按附录KK，集群申请须缴纳5,000美元不可退申请费及按兆瓦档位确定的研究押金。押金抵扣实际研究费用，差额通常退回或补缴。撤回时仍须承担已发生的费用。',
      ], caisoTariff),
      step(['Readiness deposit and withdrawal', '成熟度保证金与退出'], [
        'After meeting the cluster criteria, the applicant posts commercial readiness security equal to twice the study deposit before the Customer Engagement Window closes. Later requirements and withdrawals follow the applicable tariff stage. Applicable withdrawal penalties can be deducted from the security.',
        '满足集群标准后，申请方须在客户沟通窗口关闭前提交相当于研究押金两倍的商业成熟度担保。后续担保要求和退出按费率规则对应阶段执行。适用的退出罚金可从担保中扣除。',
      ], caisoTariff),
      step(['Generation interconnection agreement and deliverability', '发电并网协议与可交付性'], [
        'The Generator Interconnection Agreement states the interconnection service, works and milestone schedule. Deliverability is separately assessed under the tariff and matters for capacity qualification. Charging follows the assessed configuration and operating conditions.',
        '发电并网协议载明并网服务、工程和里程碑。可交付性按费率规则单独评估，影响容量资格。充电须遵守经评估的配置和运行条件。',
      ], caisoTariff, cpucRa),
    ],
    entry: [
      'Keep full-merchant development on hold. Enter only at an effective interconnection agreement with enforceable energisation and sufficient bidirectional capacity for the case.',
      '全商用开发维持等待。仅在并网协议已生效、送电安排可执行且双向容量满足方案要求时入场。',
    ],
    conditions: [
      'Verify charging and export restrictions, upgrade funding and milestones. Confirm qualifying capacity and deliverability separately where Resource Adequacy is underwritten.',
      '核查充放电约束、升级工程出资和里程碑。若计入容量充裕度收入，须单独确认合格容量和可交付性。',
    ],
    regions: [
      region(['Solar-rich inland nodes', '内陆光伏集中节点'], [
        'Use the ISO’s curtailment and battery-dispatch data to screen for low-price midday charging and evening discharge at the resource node.',
        '用ISO限发与储能调度数据，筛查资源节点午间低价充电及晚间放电机会。',
      ], [
        'If the local connection caps charging or evening export, the spread is only partly captured. Consecutive tight hours can also deplete energy before the peak ends.',
        '本地接入若限制午间充电或晚峰送出，项目只能捕获一部分价差。连续紧张时段也可能在峰段结束前耗尽电量。',
      ], caisoStorage, caisoCurtail),
      region(['Local capacity areas', '本地容量区'], [
        'Screen for deliverability and a credible Resource Adequacy contract near reliability requirements. Use the transmission plan to identify relevant upgrades.',
        '围绕本地可靠性需求筛查可交付性和可信的容量充裕度合同，并用输电规划识别相关电网升级。',
      ], [
        'Constrained export can reduce deliverable MW, while charge limits can reduce peak availability. Energy prices alone cannot establish a project’s contracted payment.',
        '送出受限会减少可交付功率，充电限额会降低高峰可用率。仅凭电能价格无法确定项目的合同收入。',
      ], caisoPlan, cpucRa, caisoStorage),
    ],
  },
  ca_on: {
    entrySources: [iesoManual, iesoBuild],
    steps: [
      step(['Submit transmission connection application', '提交输电并网申请'], [
        'Contact the transmitter. IESO and Hydro One share forms covering generation including storage. Transmission connections require the IESO system impact assessment and the transmitter customer impact assessment where applicable.',
        '先联系输电商。IESO与Hydro One为发电及储能提供共用表格。输电接入须按适用条件完成IESO系统影响评估及输电商客户影响评估。',
      ], iesoApplication, iesoManual),
      step(['Study deposit and reconciliation', '研究押金与结算'], [
        'Pay the applicable system study deposit with the application and execute the study agreement. The manual lists C$30,000 for storage connecting to the IESO-controlled grid unless approved otherwise. IESO reconciles actual costs and refunds the unused balance. Transmitter charges and LT2 bid or completion security follow their own terms.',
        '随申请提交适用的系统研究押金，并签署研究协议。接入IESO控制电网的储能按手册缴纳30,000加元，另获批准的除外。IESO按实际成本结算并退还未用余额。输电商收费及LT2投标或完工担保分别按各自条款执行。',
      ], iesoFees, iesoManual, iesoLt2),
      step(['Conditional approval and connection agreement', '有条件批准与并网协议'], [
        'IESO issues conditional approval if its assessment succeeds. The applicant and transmitter complete the design, build and connection arrangements. Market registration verifies the applicable conditions before operation.',
        '评估通过后，IESO出具有条件批准。项目方与输电商完成设计、建设和并网安排。投运前，市场注册流程核查适用条件。',
      ], iesoManual, iesoBuild),
    ],
    entry: [
      'Enter at an effective transmitter agreement with a binding in-service milestone and written import and export capacity that satisfy IESO approval conditions.',
      '在输电商协议已生效、投运里程碑具有约束力且书面进出口容量满足IESO审批条件时入场。',
    ],
    conditions: [
      'Confirm the system and customer impact conditions, connection works and security, dispatch registration and any IESO procurement milestones separately.',
      '分别确认系统和客户影响评估条件、电网工程及担保、调度注册，以及任何IESO采购里程碑。',
    ],
    regions: [
      region(['East and Greater Toronto', '东部及大多伦多地区'], [
        'Compare Eastern energy-spread signals and Greater Toronto’s local capacity needs. They support different business cases, so assess the node and any procurement obligations.',
        '将东部电能价差信号与大多伦多地区的本地容量需求对照。两者对应不同商业方案，须核查具体节点及采购义务。',
      ], [
        'A virtual zonal price does not measure a station’s margin. Charging before peak and exporting during delivery hours depend on the point’s assessed capacity.',
        '虚拟分区电价无法衡量单站毛利。峰前充电和交付时段送出由接入点经评估的容量决定。',
      ], iesoPrices, iesoRegional),
      region(['Northwest', '西北区'], [
        'Screen capacity opportunities against local needs and interconnection terms. Use the regional prices as an initial energy comparison.',
        '按本地需求及并网条款筛查容量机会，并用分区电价初步比较电能收益。',
      ], [
        'Limited charging power or a thin spread can leave little merchant margin after losses and network charges. Check the project’s pricing and connection point.',
        '充电功率受限或价差偏窄时，扣除损耗及网费后的市场化毛利可能很低。须核查项目结算口径及并网点。',
      ], iesoPrices, iesoRegional),
    ],
  },
  sa: {
    entrySources: [saCode, saSites],
    steps: [
      step(['Apply to the transmission service provider', '向输电服务商提出申请'], [
        'For a transmission connection, send the provider the required application and planning data. The Grid Code starts its 30-day processing period upon receipt of the complete form and payment of applicable fees.',
        '输电接入须向服务商提交申请和规划资料。按电网规范，服务商收到完整申请及适用费用后开始计算30天办理期。',
      ], saCode),
      step(['Connection offer, charges and security', '并网要约、费用与担保'], [
        'The offer identifies connection works, estimated charges and indicative connection and operating dates. The public code does not provide a programme-wide BESS study deposit or refund schedule. Project payment and recovery terms need the applicable offer and agreement. Any procurement bond applies under separate tender terms.',
        '并网要约列明接入工程、预估费用和参考接入及运行日期。公开规范未列出适用于全部储能项目的研究押金或退还表。项目付款及退还按适用要约与协议核实。招标保函单独按招标条款执行。',
      ], saCode, saSites),
      step(['Execute the connection agreement', '签署并网协议'], [
        'Acceptance of the offer leads to a connection agreement. The Grid Code sets technical, data and operational requirements for connected battery systems. Actual charge and discharge capability follows the agreement and dispatch conditions.',
        '接受要约后签署并网协议。电网规范规定并网储能的技术、数据和运行要求。实际充放电能力以协议及调度条件为准。',
      ], saCode),
    ],
    entry: [
      'Enter at an effective transmission connection agreement with binding energisation and documented two-way operating rights for the tender site.',
      '在招标场址的输电并网协议已生效、送电安排具有约束力且双向运行权有书面约定时入场。',
    ],
    conditions: [
      'Confirm the award and payment agreement, works obligations, technical acceptance and treatment of grid-directed restrictions under the project contract.',
      '核查采购授标和付款合同、工程义务、技术验收及项目合同对电网调度限制的处理。',
    ],
    regions: [
      region(['Procured sites in the announced second group', '已公布第二批采购场址'], [
        'Compare sites specified by the procurer, including Qassim, using the connection offer and service agreement. The contracted battery service is the revenue basis.',
        '以并网要约和服务合同对照采购方指定的场址，包括卡西姆。储能服务合同是收入依据。',
      ], [
        'Charging restrictions can leave insufficient stored energy for a call, and export restrictions can reduce delivered service. Any effect on contract payments depends on how the contract allocates that risk.',
        '限充可能导致调度调用时电量不足，限放则可能减少服务交付。对合同付款的影响取决于合同如何分配该风险。',
      ], saSites, saCode),
    ],
  },
};
