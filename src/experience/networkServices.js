// Market context and settlement mechanics only. No project award is inferred
// from these sources. The examples do not enter the investment engine.
export const networkServices = {
	gb: {
		context: [
			'At Blackhillock in Scotland, grid-forming (GFM) inverters establish a voltage reference. NESO bought inertia to slow changes in frequency and short-circuit support to keep the grid stable during faults. Restoring a dead network requires a separate agreement.',
			'在苏格兰 Blackhillock，构网型（GFM）逆变器能建立电压基准。英国电网运营商 NESO 采购惯量来减缓频率突变，也购买短路支撑来帮助电网承受故障。全网失电后从零恢复供电的黑启动服务另行签约。',
		],
		detail: [
			'Blackhillock’s accepted bid under the ten-year Pathfinder 2 programme was £59.93 for the whole service per half-hour in the first contract year. At full delivery, 48 periods a day for 365 days give about £1.05m gross. Availability deductions, equipment upgrades, testing and lost trading margin all reduce the gain. Existing capacity payments belong in both cases.',
			'Blackhillock 在十年期第二轮稳定服务招标中的首年中标报价为整项服务每半小时 £59.93。按全年 365 天、每天 48 段全部交付，毛额约 £105 万。可用率扣款、设备升级、测试和让出的交易利润都会压低净增益。普通储能也能拿到的容量费在两种方案中都保留。',
		],
		settlement: [
			'For October 2027 to September 2028, five GFM battery contracts secured 4.8 GVA·s in the Y−1 auction. A site can bid only additional inertia above its existing obligation. Keep enough response for simultaneous trading, balancing and reserve. The one-year availability fee for an inverter has no separate activation fee or automatic renewal.',
			'2027 年 10 月至 2028 年 9 月的提前一年采购中，五份构网电池合同合计提供 4.8 GVA·s。已签长期合同的场站只能再卖超出原承诺的惯量。现货、平衡机制、调频和备用并行时要留足履约能力。该轮逆变器只按可用性付费，调用不另收费，一年期满不自动续签。',
		],
		sources: [
			['NESO · Blackhillock', 'https://www.neso.energy/news/great-britains-first-grid-forming-battery-connects-scotland'],
			['NESO · Pathfinder 2 · Main Table 180 (XLSX)', 'https://www.neso.energy/document/248466/download'],
			['NESO · Y−1 §10', 'https://www.neso.energy/document/390696/download#page=22'],
			['NESO · Round 3 · p.11', 'https://www.neso.energy/document/391701/download#page=11'],
			['NESO · Y−1 FAQ', 'https://www.neso.energy/document/390711/download'],
			['NESO · Restoration', 'https://www.neso.energy/industry-information/balancing-services/system-security-services/restoration-services'],
		],
	},
	de: {
		context: [
			'As synchronous generators retire, grid-forming (GFM) batteries can slow a sudden frequency change. Germany’s four transmission operators pay for verified inertia under Momentanreserve. They procure black start separately for recovery after a blackout.',
			'同步机组退役后，构网型（GFM）电池可在频率突变时立即出力，减缓变化速度。德国四家输电商通过 Momentanreserve 购买核定惯量。停电后自主启动、恢复供电的黑启动能力另行采购。',
		],
		detail: [
			'The operators’ 100 MW example uses a 25-second starting time and a 30% share. Half their product gives 375 MW·s per direction. At 90% availability, Premium pays €805 per MW·s a year. Both directions would have to qualify and deliver independently to earn €6,037.50 per installed MW a year before costs.',
			'输电商示例采用 100 MW 机组、25 秒启动时间常数和 30% 申报比例。三者相乘再除以二，每方向为 375 MW·s。可用率 90% 时高级档每 MW·s 年费 €805。只有两个方向分别签约并达标，每 MW 装机的年毛收入才有 €6,037.50。',
		],
		settlement: [
			'Compare each 15-minute interval with the charging and discharging limits after reserve activation. If trading uses the required margin, the interval can fail. At 89% availability the Premium payment is lost, with no fallback to Basic. Frequency trading is already in the benchmark. With no verified site contract or replay, additional inertia income is zero.',
			'把调频调用后的充放电功率逐个 15 分钟同设备限值对照。交易占用所需余量，就可能失去该时段的可用资格。可用率降至 89% 时高级档收入归零，不自动转入基础档。交易基准已含调频，参考项目缺少可核验的合同与回放记录，惯量增收取零。',
		],
		sources: [
			['ÜNB · Momentanreserve', 'https://www.netztransparenz.de/en/Ancillary-Services/Frequency-stability/Market-based-procurement-of-inertia-of-local-grid-stability'],
			['ÜNB · Verfügbarkeit · pp.7–14', 'https://www.netztransparenz.de/xspproxy/api/staticfiles/ntp-relaunch/dokumente/systemdienstleistungen/frequenzhaltung/marktgest%C3%BCtzte%20beschaffung%20von%20momentanreserve/weitergehende%20informationen%20dokumente/2_verfu%CC%88gbarkeitsbestimmung.pdf#page=7'],
			['ÜNB · Anbieterleitfaden §4', 'https://www.netztransparenz.de/cdn/files/c354fa41-a13d-40c6-89a3-08dec0878454/anbieterleitfaden_momentanreserve_datenaustausch_vergu%CC%88tung%20v1.03.pdf'],
			['ÜNB · Schwarzstart', 'https://www.netztransparenz.de/en/Ancillary-Services/Emergency-restoration/Market-based-procurement-of-black-start-capability'],
		],
	},
	nem: {
		context: [
			'At Koorangie in Victoria, grid-forming inverters stabilise voltage so the local network can host more renewable generation. AEMO contracted 125 MW of system support for 20 years. Shell Energy has a 15-year offtake covering the same 185 MW / 370 MWh battery.',
			'维州 Koorangie 的构网型（GFM）逆变器帮助稳定电压，让当地电网能接入更多风光。AEMO 签了 20 年、125 MW 的系统支撑协议，Shell Energy 又承购同一座 185 MW / 370 MWh 电站的全部容量，期限 15 年。',
		],
		detail: [
			'The two contracts cover different obligations on one battery. Check dispatch priority, who receives the support payment, and who bears performance deductions. The public terms do not reveal the split. Apply one set of power and state-of-charge limits to both agreements.',
			'两份合同约定的义务不同，共用一套电池。先核对谁能优先调度、谁收支撑费、谁承担违约扣款。公开条款未披露分成，两笔收入共用同一组功率和电量限制。',
		],
		settlement: [
			'Transgrid’s separate NSW example leaves 80 MW for energy and frequency services (FCAS) if a 100 MW battery must hold back 20 MW. Some designs need less headroom. Test full charge and discharge, price the lost trades, and keep system restart (SRAS) outside the case unless separately awarded.',
			'另看新州 Transgrid 的算例。100 MW 电站若需留出 20 MW，现货和调频辅助服务（FCAS）合计只剩 80 MW。部分设计能减少预留，需在满功率充、放电下验证并重算少赚的交易利润。系统重启服务（SRAS）另行签约后才计费。',
		],
		sources: [
			['Edify · Koorangie', 'https://edifyenergy.com/project/koorangie-energy-storage-system/'],
			['Transgrid · §10.4.2', 'https://www.transgrid.com.au/media/j1bjstkc/2406-transgrid_information-for-system-strength-non-network-option-proponents.pdf#page=29'],
			['AEMO · SRAS', 'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/system-operations/ancillary-services'],
		],
	},
	caiso: {
		context: [
			'Marsh Landing uses a dedicated 7 MW battery to restart a gas turbine after a blackout. A grid-forming inverter can establish voltage, but black start also requires a tested path for bringing generators and lines back into service.',
			'加州 Marsh Landing 用一套 7 MW 的专用电池，在停电后重新启动燃气轮机。构网型逆变器可以建立电压，黑启动还要验证如何带起机组、逐段恢复线路供电。',
		],
		detail: [
			'The five-year fixed annual fee requires the battery to stay charged for at least three start attempts. This unit does not trade energy or ancillary services. Compare the fee with the margin lost on those dedicated MW and the cost of maintaining readiness. Other sites need their own restoration terms.',
			'该项目按五年合同收取固定年费，电池保持满电，至少能连续尝试三次启动。这套电池不参与现货和辅助服务。应把年费与专用容量放弃的交易毛利、维持待命的费用比较，其他项目需核对自己的恢复协议。',
		],
		sources: [
			['CAISO / FERC · ER20-1074-001', 'https://www.caiso.com/documents/apr28-2020-order-marshlandingblackstartagreement-er20-1074-001.pdf#page=3'],
			['Clearway · 2025 · leases', 'https://www.sec.gov/Archives/edgar/data/1567683/000110465926034006/tm268772d2_ars.pdf#page=137'],
		],
	},
	ie: {
		context: [
			'On the all-island system, the second low-carbon inertia procurement (LCIS) bundles synchronous inertia, reactive power and short-circuit contribution. Its eligibility rules exclude grid-forming batteries.',
			'爱尔兰全岛第二轮低碳惯量服务（LCIS）同时采购同步惯量、无功支撑和短路贡献。该轮资格规则明确排除了构网型（GFM）电池。',
		],
		detail: [
			'EirGrid and SONI are developing a separate grid-forming strategy. Track its tests and future products independently of the existing balancing arrangements. Applying a synchronous condenser’s award to a battery would overstate cash flow.',
			'EirGrid 和 SONI 在另行推进构网技术路线。要分别跟踪构网测试、新产品和既有平衡服务的准入条件。直接套用同步调相机的中标费率会高估电池现金流。',
		],
		sources: [
			['SEM-26-011 · §4.1', 'https://www.semcommittee.com/files/semcommittee/2026-03/sem-26-011-lcis-procurement-phase-2-decision-paper.pdf'],
			['EirGrid / SONI · 2026', 'https://cms.eirgrid.ie/sites/default/files/publications/Grid-Forming-Strategy-February-2026.pdf'],
		],
	},
	wa: {
		context: [
			'Western Australia buys control of the rate of change of frequency (RoCoF). The December 2026 review still calls for trials of synthetic inertia from inverters. A grid-forming specification alone earns no credit here.',
			'西澳采购频率变化率控制（RoCoF）服务。2026 年 12 月的市场评议材料仍建议试验逆变器提供的合成惯量，仅凭构网型（GFM）设备规格无法确定可收取的费用。',
		],
		detail: [
			'Check local accreditation, enabled quantities and dispatch limits before valuing inertia alongside contingency reserve. A system-strength contract in the eastern states cannot establish a WEM price.',
			'同时提供惯量和事故备用前，要先核实西澳本地认证、获准启用的数量及调度限制。东部电网的系统强度合同无法给西澳市场定价。',
		],
		sources: [['WA · MAC · pp.18–22', 'https://www.wa.gov.au/system/files/2026-12/mac_3_december_2026_meeting_papers.pdf#page=18']],
	},
	fi: {
		context: [
			'Fingrid’s SJV2024 code requires continuous grid-forming operation for covered type C and D storage. Check the connection date, classification and any provisions for integrated sites before pricing equipment.',
			'芬兰 Fingrid 的 SJV2024 规范要求适用的 C、D 类储能持续运行在构网模式。选型报价前，要核对接入日期、设备类别及一体化场站的适用条款。',
		],
		detail: [
			'Allow for controls, simulation and acceptance tests in connection costs. Verify that rapid voltage and frequency responses coexist with active-power commands. Reserve revenue still depends on the qualification and awards for each reserve product.',
			'并网成本需覆盖控制、仿真和验收，还要证明快速电压与频率响应能和有功指令协调运行。备用收入仍按各产品的资格和实际获配量测算。',
		],
		sources: [['Fingrid · SJV2024 §§10.4.3, 10.5', 'https://www.fingrid.fi/globalassets/dokumentit/fi/palvelut/kulutuksen-ja-tuotannon-liittaminen-kantaverkkoon/sjv2024---unofficial-english-translation.pdf#page=49']],
	},
	ercot: {
		context: [
			'ERCOT requires covered transmission-connected storage to demonstrate voltage support and synchronism in models. Original interconnection agreements signed before April 2026 have an exemption, with a separate test for new capacity.',
			'得州 ERCOT 要求适用的输电网侧储能用模型证明电压支撑和保持同步的能力。2026 年 4 月前签署原始并网协议的存量容量享有豁免，之后新增的容量要单独核对。',
		],
		detail: [
			'Budget inverter controls and compliance studies at entry. ERCOT issued a separate black start tender for 2027–29. Before assigning cash to the owner, check selection, required energy reserves and the dispatch rights transferred under any toll.',
			'逆变器控制和合规研究应列入初始成本。ERCOT 为 2027 至 2029 年另行招标采购黑启动。要先看是否中标、需保留多少电量，以及包租合同转走了哪些调度权，才能确认归属业主的现金流。',
		],
		sources: [
			['ERCOT · Operating Guide §2.14', 'https://www.ercot.com/files/docs/2026/11/29/December-1-2026-Nodal-Operating-Guide.pdf#page=112'],
			['ERCOT · M-B111425-01', 'https://www.ercot.com/services/comm/mkt_notices/M-B111425-01'],
		],
	},
	pjm: {
		context: [
			'PJM selects black start units to re-energise particular restoration paths. The interconnection point and the equipment the battery must restart matter as much as installed MW.',
			'PJM 围绕具体的电网恢复路径选择黑启动机组。除了装机功率，还要看接入节点以及电池能带起哪些设备。',
		],
		detail: [
			'Tariff Schedule 6A sets out compensation for selected units. Verify eligible costs and test obligations, then subtract lost regulation and energy margin for the capacity held ready. A capacity auction award alone does not establish black start revenue.',
			'费率表附表 6A 规定了入选机组的补偿方式。先核对可回收成本与测试义务，再扣掉待命容量少赚的调频和电能利润。仅凭容量拍卖中标无法确认黑启动收入。',
		],
		sources: [
			['PJM · Schedule 6A', 'https://agreements.pjm.com/eTariff/transformedTariffs/oatt/Sections/4406.html'],
			['PJM · Black Start RFP', 'https://www.pjm.com/-/media/DotCom/markets-ops/ancillary/black-start-service/2023-rto-wide-five-year-selection-process-request-for-proposal-for-black-start-service-and-black-start-fuel-assurance.pdf'],
		],
	},
	ca_on: {
		context: [
			'Ontario’s IESO contracts separately with certified black start facilities. A suitable site can energise transmission and help other generators start without external power.',
			'安大略 IESO 与通过认证的黑启动设施单独签约。合格场站需要能在没有外部电源时给输电线路送电，并帮助其他机组启动。',
		],
		detail: [
			'Test how long the battery can sustain both real and reactive power along its restoration path. Reconcile that reserve with the hours already promised under resource adequacy and the energy left for trading.',
			'沿指定恢复路径验证电池能持续提供多久的有功与无功。把待命电量与已承诺的容量保障时段对照，再确定还剩多少电量可以交易。',
		],
		sources: [
			['IESO · Ancillary Services', 'https://www.ieso.ca/ancillary-services'],
			['IESO · Restoration Plan §11', 'https://www.ieso.ca/-/media/Files/IESO/Document-Library/Market-Rules-and-Manuals-Library/market-manuals/system-operations/so-OntPowerSysRestorePlan.ashx#page=40'],
		],
	},
	es: {
		context: [
			'Spain’s operator published ET-GFM to describe how grid-forming resources can support voltage and frequency. It describes recommended performance and verification.',
			'西班牙电网运营商发布了 ET-GFM 技术建议，说明构网资源如何支撑电压和频率，以及如何验证性能。',
		],
		detail: [
			'Check the binding connection conditions for the particular site. The recommendations by themselves establish neither a compulsory retrofit nor an availability fee. Price any separate restoration obligations against the trading schedule.',
			'以场站实际生效的接入条款核对改造范围。技术建议本身没有规定必须改造或承诺支付可用费。若另负恢复供电义务，还需对照交易计划评估成本。',
		],
		sources: [['REE · ET-GFM', 'https://www.ree.es/es/clientes/generador/puesta-en-servicio-de-nuevas-instalaciones/normativa-guias-y-otra-documentacion']],
	},
	cl: {
		context: [
			'Chile’s system coordinator put a grid-forming battery verification procedure out for comment in December 2026. Lab simulations and site tests can show what a battery actually delivers at a weak node.',
			'智利国家电力协调机构在 2026 年 12 月就构网型电池验证程序征求意见。实验室仿真与现场试验有助于核实电池在弱电网节点实际能提供的支撑。',
		],
		detail: [
			'Keep test costs and connection timing in the project review. A proposed test protocol supplies no settlement price. Check service procurement separately from energy spreads and capacity accreditation.',
			'项目评估要保留测试成本和并网时间风险。征求意见的测试程序没有给出结算价格，需把服务采购、电能价差和容量认定分别核算。',
		],
		sources: [['CEN · 04 Dec 2026', 'https://www.coordinador.cl/novedades/coordinador-electrico-presenta-procedimiento-para-verificar-capacidades-de-nuevas-tecnologias-que-contribuiran-a-la-seguridad-del-sistema-electrico/']],
	},
	it: {
		context: ['Terna’s restoration plan can include storage capable of starting without external power or operating an island. Where a site is assigned matters for the energy it must keep available.', '意大利 Terna 的恢复计划可以纳入能自主启动或孤岛运行的储能。场站被分配到哪条恢复路径，会影响它需要留存的电量。'],
		detail: ['Check the restart group, the assigned line and minimum energy obligations with the service provider. Reconcile these with dispatch rights under MACSE or a toll before counting any extra payment.', '向服务商核实重启分组、指定线路和最低留电要求，再对照 MACSE 或包租合同的调度权，确认是否有额外款项归业主。'],
		sources: [['Terna · §4.6.2.6', 'https://download.terna.it/terna/03.06.26_Capitolo_4_8dec164bd0407ac.pdf#page=94']],
	},
	pt: {
		context: ['In the Iberian blackout, REN used the Tapada do Outeiro gas plant to restore supply around Porto. A battery seeking this role must be able to energise its assigned restoration path.', '伊比利亚大停电后，葡萄牙 REN 利用 Tapada do Outeiro 燃气电站黑启动，逐步恢复波尔图周边供电。电池若要承担这项任务，需要能为指定路径送电。'],
		detail: ['Check station power, voltage control and the sequence of load pickup. A restart at an existing gas plant does not establish a battery tariff. Only a site agreement can establish the fee and the energy to reserve.', '要测试站用电、调压和分批带负荷。燃气电站恢复供电的记录无法给电池定价，费用和需保留的电量要看场站协议。'],
		sources: [['REN · 28 Apr 2025', 'https://www.ren.pt/en-gb/repository/noticias/news/power-supply-restored-in-northern-greater-porto-and-santarem-region']],
	},
	pl: {
		context: ['PSE’s restoration agreement with Nowa Sarzyna illustrates how the operator secures restart capability at a specific location. The capacity market pays for a different obligation.', '波兰 PSE 与 Nowa Sarzyna 的电网恢复服务合同说明，黑启动需要在特定位置落实。容量市场另有自己的交付要求。'],
		detail: ['For a battery, obtain its restoration instructions and compare standby energy with capacity delivery and balancing commitments. Do not extrapolate a thermal plant’s agreement to a storage project.', '电池项目需先拿到恢复指令，对照待命电量、容量交付和调频承诺。火电厂的合同不能直接外推到储能。'],
		sources: [['PSE · Nowa Sarzyna · 2016', 'https://www.pse.pl/biuro-prasowe/aktualnosci/-/asset_publisher/fwWgbbtxcZUt/content/podpisanie-umowy-o-swiadczenie-uslugi-odbudowy-krajowego-systemu-elektroenergetycznego-z-polenergia-elektrocieplownia-nowa-sarzyna-sp-z-o-o-/exclusive']],
	},
	nl: {
		context: ['TenneT’s Dutch black start specification ties the service to a designated network section and an agreed minimum output. Check which section a battery could actually energise.', '荷兰 TenneT 的黑启动技术文件将服务与指定电网区段、约定最低功率相连。要先看电池能给哪一段线路恢复送电。'],
		detail: ['Use the historical specification to identify tests. Confirm current obligations, payment and dispatch priority in the site contract before combining restoration with trading under a restricted connection.', '历史规范可用于列出测试项目。若场站有接入限制，需用当前合同确认恢复供电义务、费用和调度优先级，再判断能与哪些交易共存。'],
		sources: [['TenneT · Blackstartvoorziening · 2016', 'https://netztransparenz.tennet.eu/fileadmin/user_upload/Productspecificatie_Blackstartvoorziening_070416.pdf']],
	},
	gr: {
		context: ['In Greece, check whether a site has a defined role in restoring a de-energised network. A grant or a balancing award alone gives no evidence of a black start fee.', '在希腊，先确认项目是否承担失电后的电网恢复任务。仅有投资补助或平衡服务中标记录，无法证明能收取黑启动费。'],
		detail: ['EU restoration rules require participating generating modules to test black start at least every three years. Confirm whether the site is covered and which energy reserve the local operator requires before valuing it.', '欧盟恢复规则要求提供黑启动的适用发电模块至少每三年做一次测试。需先确认当地项目适用范围和运营商要求的留电量，才有条件估值。'],
		sources: [['EU 2017/2196 · Art.44', 'https://eur-lex.europa.eu/eli/reg/2017/2196/oj/eng']],
	},
	ro: {
		context: ['For a Romanian battery, check the local restoration plan separately from balancing prequalification. Restoring voltage without an external supply imposes additional controls and testing duties.', '罗马尼亚储能取得平衡服务资格后，还需另查电网恢复计划。在外部电源中断时建立电压，对控制和测试有额外要求。'],
		detail: ['Confirm whether the site is designated for black start, the applicable test regime and the party paying for standby. Leave incremental income out until the agreement allocates costs, payment and dispatch rights.', '先确认场站是否获指定提供黑启动、适用哪些测试以及谁为待命付费。协议明确费用、收款和调度权后，才能核算增收。'],
		sources: [['Transelectrica · Servicii', 'https://www.transelectrica.ro/web/tel/servicii-sts'], ['EU 2017/2196 · Art.44', 'https://eur-lex.europa.eu/eli/reg/2017/2196/oj/eng']],
	},
	sa: {
		context: ['Saudi Arabia’s grid code calls for designated stations to restart without outside power and control voltage and frequency as load returns. A storage procurement alone does not establish this duty.', '沙特电网规范要求指定黑启动电站在外部失电时自主启动，并在恢复负荷时控制电压与频率。储能采购本身不能证明项目承担了该项任务。'],
		detail: ['Check independent communications, auxiliary power and test costs. Read the storage agreement for inclusion in the existing availability payment before recognising any additional fee.', '需核实独立通信、站用电和测试成本。先查储能协议的可用费是否已经涵盖这项服务，再判断能否另收费用。'],
		sources: [['National Grid SA · §4.4.7', 'https://www.se.com.sa/-/media/sec/About-Us/National-Grid-SA/Saudi-Arabian-Grid-Code-Guide/English/SAGC-3rd-Published-Version-December-2021.ashx#page=105']],
	},
	jp_tokyo: {
		context: ['TEPCO Power Grid ran a dedicated FY2029 black start procurement for Tokyo. A capacity market award does not give a battery the right to collect this separate payment.', '东京电力电网公司为 2029 财年单独采购黑启动服务。储能拿到容量市场合同后，仍需独立核对黑启动收款权。'],
		detail: ['Check the technical review and result for the relevant restoration path. Reconcile any payment with the project’s long-term auction revenue-sharing terms.', '查验对应恢复路径的技术评审和中标结果。如项目参加长期脱碳电源拍卖，还要核对其他市场收入返还条款。'],
		sources: [['TEPCO PG · FY2029', 'https://www.tepco.co.jp/pg/consignment/reserve/bs2029/guidelines-j.html']],
	},
	jp_kyushu: {
		context: ['Kyushu’s operator tenders separately for black start. The ability to charge during solar curtailment says little about whether a site can restart a local network without external power.', '九州电力送配电公司单独招标采购黑启动。在光伏限发时能充电的电站，还要验证能否在失电后自主恢复局部供电。'],
		detail: ['Use the regional technical review and contract. Deduct the margin on energy held back for restart before assessing any fee retained by the owner.', '以九州地区技术审查和合同为准。计算业主留存费用时，扣除为重启预留电量所放弃的交易毛利。'],
		sources: [['Kyushu · FY2029', 'https://www.kyuden.co.jp/td/renewable-energy/black-start/2029.html']],
	},
	jp_hokkaido: {
		context: ['Hokkaido Network issued its own FY2029 black start specification and contract. Restart capability must work on the assigned path even when grid power is absent.', '北海道电力网络公司为 2029 财年单独发布黑启动要求和合同。场站要在外部电源中断时，仍能沿指定路径恢复供电。'],
		detail: ['Verify testing and availability against the Hokkaido contract. Apply the local standby requirements to the trading schedule and check which payments the owner retains.', '按北海道合同核验测试和可用率，把本地待命要求放进交易计划，再确认哪些费用最终归业主。'],
		sources: [['HEPCO Network · FY2029', 'https://www.hepco.co.jp/network/con_service/adjusting_power/pubprocured/past_bs_2024.html']],
	},
};
