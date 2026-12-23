/* ---------------------------------------------------------------------------
   THE POLICY SHIFT behind each opportunity bell.

   The bell says that an event is coming and whose call it moves. This module
   says what is actually shifting, how it reaches the investment case, what each
   outcome would mean, how well evidenced the shift is, and what would change
   that reading. Written for the analyst's review and published with his
   approval; it restates the trigger records, their notes and the market views
   (view/markets/*.json, src/markets/decisionProfiles.js) in plain words.

   Rules for an entry, the same as the rest of the site's prose:
     - conclusion first; no model figure typed into the text (published
       schedule dates, caps and clearing prices are quoted from their source);
     - one evidence marker (strong, fair, thin) plus what would change it;
     - English and Simplified Chinese with the same meaning.

   Keyed by trigger id. A bell without an entry still gets the channel through
   which its watched dimensions reach the case (CHANNEL below).
   --------------------------------------------------------------------------- */

/** What kind of shift an entry is, for the bell's overview strip. */
export const SHIFT_TYPE = {
	award: ['Auctions & awards', '拍卖与中标'],
	rule: ['Market rules', '市场规则'],
	grid: ['Grid access & charges', '并网与网费'],
	grant: ['Grants', '补助'],
	outlook: ['Adequacy outlook', '充裕度展望'],
};

/** How a watched dimension reaches the investment case. */
export const CHANNEL = {
	assetReturn: ['the return the project earns on the same build cost', '同等建设成本下的项目回报'],
	revenueCertainty: ['how much revenue is secured, and the debt it can carry', '锁定收入的比例及其可支撑的债务'],
	capitalAtRisk: ['the capital at risk before revenue starts', '收入开始前承担的风险资本'],
	approvalTransparency: ['how predictable approvals are', '审批的可预期程度'],
	timeToRevenue: ['how long until the first revenue', '距首笔收入的时间'],
	gridScarcity: ['when and where a project can connect', '项目何时、何地能够并网'],
	foreignEntry: ['whether a foreign investor can own the project', '外国投资者能否持有项目'],
	supplyChainOrigin: ['which equipment qualifies', '哪些设备符合资格'],
	policyStability: ['how much of the case rests on rules that are still moving', '方案中仍取决于未定规则的部分'],
	demandGrowth: ['the scarcity that supports prices', '支撑价格的供需紧张程度'],
	saturation: ['how many batteries compete for the same revenue', '争夺同一收入的储能规模'],
	debtAvailability: ['what lenders will finance', '贷款方愿意融资的范围'],
	exitLiquidity: ['who will buy the asset later', '日后由谁接手资产'],
	scaleRepeatability: ['whether the case repeats at scale', '方案能否规模化复制'],
};

export const WATCH_MODE = {
  "scheduled": [
    "Scheduled",
    "已定日程"
  ],
  "indicative": [
    "Expected",
    "预计时间"
  ],
  "proposed": [
    "Proposed",
    "拟议安排"
  ],
  "internal": [
    "Internal review",
    "内部复核"
  ],
  "project": [
    "Project evidence required",
    "待项目文件"
  ],
  "watch": [
    "Date unconfirmed",
    "日期待核"
  ],
  "result": [
    "Verified outcome",
    "已核实结果"
  ],
  "data": [
    "Observed series",
    "数据观察"
  ]
};

export const WATCH_SOURCES = {
  "pjResult2930": {
    "label": [
      "PJM · 2029/30 auction report",
      "PJM · 2029/30 年度拍卖报告"
    ],
    "url": "https://www.pjm.com/-/media/DotCom/markets-ops/rpm/rpm-auction-info/2029-2030/2029-2030-bra-results-report.pdf"
  },
  "ieTiming": {
    "label": [
      "SEM Committee · SEM-26-080",
      "SEM 委员会 · 备用服务过渡决定"
    ],
    "url": "https://www.semcommittee.com/files/semcommittee/2026-12/SEM-26-080%20-%20Future%20Arrangements%20for%20System%20Services%20-%20DASSA%20Go-Live%20and%20the%20New%20Gap.pdf"
  },
  "gbLive470": {
    "label": [
      "NESO · CMP470 implementation",
      "NESO · CMP470 实施状态"
    ],
    "url": "https://www.neso.energy/industry-information/codes/cusc/modifications/cmp470-introducing-oversubscribed-technologies-commitment-fee"
  },
  "it1": {
    "label": [
      "Terna · auction results",
      "Terna · 拍卖结果"
    ],
    "url": "https://download.terna.it/terna/Terna_second_Macse_auction_completed_8df4a51b02d63b2.pdf"
  },
  "it2": {
    "label": [
      "Terna · final confirmation",
      "Terna · 最终结果确认"
    ],
    "url": "https://www.terna.it/it/sistema-elettrico/pubblicazioni/news-operatori/dettaglio/pubblicazione-esiti-definitivi-asta-macse-anno-consegna-2029"
  },
  "itz": {
    "label": [
      "Terna · zonal results",
      "Terna · 分区价格及容量"
    ],
    "url": "https://download.terna.it/terna/Rendiconto_EsitiMacse2029_8df4a5ddc7bcead.pdf"
  },
  "itT": {
    "label": [
      "Contracting party · toll announcement",
      "合同方 · 实体租赁公告"
    ],
    "url": "https://zelestra.energy/en/news/zelestra-statkraft-battery-tolling-agreement-italy"
  },
  "tx": {
    "label": [
      "ERCOT · February MORA",
      "ERCOT · 2 月充裕度报告"
    ],
    "url": "https://www.ercot.com/files/docs/2026/11/06/MORA_February_2027.pdf"
  },
  "tex": {
    "label": [
      "ERCOT · adequacy releases",
      "ERCOT · 充裕度报告清单"
    ],
    "url": "https://www.ercot.com/gridinfo/resource/index"
  },
  "pjA": {
    "label": [
      "PJM · 2029/30 auction",
      "PJM · 2029/30 容量拍卖"
    ],
    "url": "https://insidelines.pjm.com/pjm-capacity-auction-for-2029-2030-delivery-year-opens/"
  },
  "pjR": {
    "label": [
      "PJM · ER27-454 filing",
      "PJM · ER27-454 申请文件"
    ],
    "url": "https://www.pjm.com/pjmfiles/directory/etariff/FercDockets/9977/20261109%20er27-454-000.pdf"
  },
  "pjT": {
    "label": [
      "PJM · proposed RBP schedule",
      "PJM · 兜底采购拟议时间表"
    ],
    "url": "https://insidelines.pjm.com/pjm-files-amended-reliability-backstop-proposal/"
  },
  "pjE": {
    "label": [
      "PJM · ELCC ratings",
      "PJM · ELCC 分类系数"
    ],
    "url": "https://www.pjm.com/planning/resource-adequacy-planning/effective-load-carrying-capability.aspx"
  },
  "pjC": {
    "label": [
      "PJM · RPM auction calendar",
      "PJM · 容量市场及拍卖日程"
    ],
    "url": "https://www.pjm.com/markets-and-operations/rpm.aspx"
  },
  "de": {
    "label": [
      "Bundesnetzagentur · procurement timetable",
      "德国联邦网络局 · 招标时间表"
    ],
    "url": "https://www.bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/Kapazitaetsmarkt/Ausschreibung/artikel.html"
  },
  "deL": {
    "label": [
      "StromVKG · §§4–6, 12 and annexes",
      "德国容量法 · 第 4–6 条、第 12 条及附录"
    ],
    "url": "https://www.gesetze-im-internet.de/stromvkg/BJNR0D2AB0026.html"
  },
  "auReg": {
    "label": [
      "AEMO · registration consultation",
      "AEMO · 注册豁免征询"
    ],
    "url": "https://www.aemo.com.au/consultations/current-and-closed-consultations/guide-to-registration-exemptions-and-production-unit-classifications"
  },
  "auTar": {
    "label": [
      "AER · distributor price lists",
      "AER · 各配网商价表"
    ],
    "url": "https://www.aer.gov.au/industry/networks/pricing-proposals"
  },
  "auCIS": {
    "label": [
      "Tender administrator · CIS 10",
      "招标管理方 · CIS 第 10 轮"
    ],
    "url": "https://asl.org.au/tenders/cis-tender-10-nem-dispatchable"
  },
  "auNext": {
    "label": [
      "Energy ministers · ESEM timetable",
      "能源部长会议 · ESEM 实施时间表"
    ],
    "url": "https://www.dcceew.gov.au/sites/default/files/documents/84172.pdf"
  },
  "waB": {
    "label": [
      "WA Coordinator of Energy · benchmark decision",
      "西澳能源协调官 · 基准技术裁定"
    ],
    "url": "https://www.wa.gov.au/system/files/2026-11/2026_benchmark_technology_review_coordinator_of_energy_determination.pdf"
  },
  "waT": {
    "label": [
      "AEMO · 2027 reserve capacity timetable",
      "AEMO · 2027 容量周期日程"
    ],
    "url": "https://www.aemo.com.au/-/media/files/electricity/wem/reserve_capacity_mechanism/timetable/2027/2027-reserve-capacity-cycle-timetable.pdf?rev=05387b1de19248b085d3cbef8f50ec04&sc_lang=en"
  },
  "waA": {
    "label": [
      "ERA · AA6 framework, pp. v–vi",
      "ERA · AA6 最终框架及时间表"
    ],
    "url": "https://www.erawa.com.au/sites/default/files/wp-aa6-review-framework-and-approach-final-decision-explanatory-statement.PDF"
  },
  "waQ": {
    "label": [
      "AEMO · assigned capacity credits",
      "AEMO · 获配容量信用登记表"
    ],
    "url": "https://www.aemo.com.au/energy-systems/electricity/wholesale-electricity-market-wem/wa-reserve-capacity-mechanism/assignment-of-capacity-credits"
  },
  "waE": {
    "label": [
      "Western Power · transmission project update",
      "西澳电网 · 输电工程进展"
    ],
    "url": "https://letstalkpower.westernpower.com.au/clean-energy-link-east/clean-energy-link-east-moves-closer-construction"
  },
  "waEst": {
    "label": [
      "AEMO · WEM planning assumptions",
      "AEMO · 西澳电网规划假设"
    ],
    "url": "https://www.aemo.com.au/-/media/files/electricity/wem/planning_and_forecasting/esoo/2026/2026-wem-electricity-statement-of-opportunities.pdf?hash=8F07B31AF06B19451ACCF1F085BB76A8&rev=80281c368251452c84bfa16ab4eb9fcd&sc_lang=en"
  },
  "jpT": {
    "label": [
      "OCCTO · round 4 dates",
      "OCCTO · 第四轮日程"
    ],
    "url": "https://www.occto.or.jp/news/013615.html"
  },
  "jpR": {
    "label": [
      "OCCTO · round 4 rules",
      "OCCTO · 第四轮招标规则"
    ],
    "url": "https://www.occto.or.jp/assets/260902_boshuyoukou_long_2026.pdf"
  },
  "jpArea": {
    "label": [
      "OCCTO · regional curtailment review",
      "OCCTO · 各区限发核查"
    ],
    "url": "https://www.occto.or.jp/institution/shutsuryokuyokusei/index.html"
  },
  "ie": {
    "label": [
      "SEM Committee · DS3 transition decision",
      "全岛单一电力市场委员会 · DS3 过渡决定"
    ],
    "url": "https://www.semcommittee.com/news/future-arrangements-system-services-gap-decision-paper"
  },
  "fi": {
    "label": [
      "Finnish Government · grid priority bill",
      "芬兰政府 · 并网优先顺序法案进度"
    ],
    "url": "https://valtioneuvosto.fi/en/-/1410877/government-proposes-priority-procedure-for-electricity-network-connections"
  },
  "fiF": {
    "label": [
      "Finnish Government · FDI proposal",
      "芬兰政府 · 外资审查草案"
    ],
    "url": "https://valtioneuvosto.fi/en/-/1410877/screening-of-foreign-investments-to-be-reformed"
  },
  "fiBill": {
    "label": [
      "Finlex · HE 271/2026",
      "Finlex · HE 271/2026 法案"
    ],
    "url": "https://www.finlex.fi/fi/hallituksen-esitykset/2026/271"
  },
  "gbG": {
    "label": [
      "DESNZ / Ofgem · connections letter",
      "英国能源部与 Ofgem · 并网公开信"
    ],
    "url": "https://www.gov.uk/government/publications/connections-reform-delivery-update-and-battery-capacity/open-letter-from-desnz-and-ofgem-on-connections-reform-delivery"
  },
  "gbF": {
    "label": [
      "Ofgem · CMP470 final decision",
      "Ofgem · CMP470 最终决定"
    ],
    "url": "https://www.ofgem.gov.uk/sites/default/files/2026-11/ofgem-decision-to-approve-cmp470.pdf"
  },
  "gbL": {
    "label": [
      "Ofgem · LDES window 1",
      "Ofgem · 长时储能首轮决定"
    ],
    "url": "https://www.ofgem.gov.uk/press-release/ofgem-gives-green-light-first-wave-long-duration-electricity-storage-projects"
  },
  "gbW": {
    "label": [
      "Ofgem · final assessment and future windows",
      "Ofgem · 最终评估及后续窗口"
    ],
    "url": "https://consult.ofgem.gov.uk/energy-generation/ldes-window-1-minded-to-decision/"
  },
  "plG": {
    "label": [
      "NFOŚiGW · grant rankings and conditions",
      "波兰环境基金 · 补助排序及条件"
    ],
    "url": "https://www.gov.pl/web/funduszmodernizacyjny/magazyny-energii-elektrycznej-i-zwiazana-z-nimi-infrastruktura-dla-poprawy-stabilnosci-polskiej-sieci-elektroenergetycznej2"
  },
  "plC": {
    "label": [
      "PSE · 2026 market roadmap",
      "PSE · 2026 电力市场路线图"
    ],
    "url": "https://www.pse.pl/documents/20182/51490/MAPRE.pdf/50b71108-7bd0-4c4e-8596-61dc3eb3028c?safeargs=646f776e6c6f61643d74727565"
  },
  "roG": {
    "label": [
      "Energy Minister · activity report, p. 5 (public copy)",
      "能源部长 · 工作报告第 5 页（公开副本）"
    ],
    "url": "https://www.g4media.ro/wp-content/uploads/2026/12/Raport-de-activitate-Ministrul-Energiei-21-oct-4-dec.pdf"
  },
  "roI": {
    "label": [
      "Energy Minister · AGERPRES interview",
      "能源部长 · 国家通讯社专访"
    ],
    "url": "https://agerpres.ro/2026/11/03/interviu-chisalita-propunerea-mea-va-fi-de-a-continua-o-schema-de-sprijin-pentru-consumatorii-casnic--1609689"
  },
  "roN": {
    "label": [
      "Transelectrica · allocation procedure",
      "罗马尼亚输电运营商 · 接入容量分配程序"
    ],
    "url": "https://www.transelectrica.ro/documents/10179/22805497/Procedur%C4%83%20privind%2Balocarea%2Bcapacit%C4%83%C5%A3ii%2Bre%C5%A3elei%2Belectrice%2Bactualizat%C4%83_iunie%2B2026.pdf/a169cf30-2534-4d75-80dd-cc52d86dc9e3"
  },
  "caQ": {
    "label": [
      "CPUC · final decision D.26-07-008",
      "加州公用事业委员会 · D.26-07-008 最终决定"
    ],
    "url": "https://docs.cpuc.ca.gov/PublishedDocs/Published/G000/M610/K575/610575803.PDF"
  },
  "caList": {
    "label": [
      "CAISO · final 2027 NQC report",
      "CAISO · 2027 年净合格容量表"
    ],
    "url": "https://www.caiso.com/generation-transmission/resource-adequacy"
  },
  "caR": {
    "label": [
      "CPUC · Rule 21 docket",
      "加州公用事业委员会 · Rule 21 案卷"
    ],
    "url": "https://www.cpuc.ca.gov/industries-and-topics/electrical-energy/infrastructure/rule-21-interconnection/rulemaking-and-regulatory-history"
  },
  "on": {
    "label": [
      "IESO · LT2 capacity documents",
      "IESO · LT2 容量标段材料"
    ],
    "url": "https://www.ieso.ca/en/Sector-Participants/Resource-Acquisition-and-Contracts/Long-Term-2-RFP"
  },
  "es": {
    "label": [
      "IDAE · 25 November grant awards",
      "IDAE · 11 月 25 日拨款决定"
    ],
    "url": "https://www.idae.es/noticias/el-idae-adjudica-56-millones-tres-nuevos-proyectos-de-almacenamiento-energetico"
  },
  "saQ": {
    "label": [
      "Principal Buyer · Group 2 qualification",
      "沙特主购电方 · 第二批资格名单"
    ],
    "url": "https://www.spb.com.sa/media-center/news/qualified-applicants-list-for-the-second-group-of-battery-energy-storage-system-projects/"
  },
  "saD": {
    "label": [
      "Saudi Press Agency · Group 2 scope",
      "沙特通讯社 · 第二批采购范围"
    ],
    "url": "https://spa.gov.sa/en/N2568317"
  },
  "waData": {
    "label": [
      "AEMO · WEM market data",
      "AEMO · 西澳市场数据"
    ],
    "url": "https://data.wa.aemo.com.au/"
  },
  "ie2": {
    "label": [
      "SEM Committee · licence consultation",
      "全岛单一电力市场委员会 · 牌照征询"
    ],
    "url": "https://www.semcommittee.com/publications/fass-eirgrid-and-soni-tso-licence-modifications-consultation-paper"
  },
  "waSnapshot": {
    "label": [
      "WEM published spread series · 9 December observation",
      "价差公开序列 · 12 月 9 日核查"
    ],
    "url": "https://globalbess.vercel.app/data/public/wa-wem-prices.summary.json"
  }
};

export const POLICY_SHIFT = {
  "it-macse-second-auction": {
    "type": "award",
    "evidence": "strong",
    "mode": "result",
    "refs": [
      "it1",
      "it2",
      "itz"
    ],
    "shift": [
      "Terna awarded 16 GWh on 24 November and confirmed the result on 26 November. The weighted premium was €11,382 per MWh of awarded storage per year, 12% below the first auction.",
      "11 月 24 日中标 16 GWh，26 日确认为最终结果。加权平均年度溢价为每中标 MWh 每年 11,382 欧元，较首轮低 12%。"
    ],
    "channel": [
      "New bids face a lower price benchmark. For an acquisition, value the awarded volume at its contract price.",
      "新投标面临更低的价格参照。收购已中标项目时，应按合同单价和中标容量估值。"
    ],
    "forStorage": [
      "An executed award supports a contracted cash flow in its zone.",
      "持有有效中标合同的项目可以确认本分区的合同收入。"
    ],
    "against": [
      "Unawarded capacity has no entitlement to the published premium. Sicily averaged €11,467/MWh-year.",
      "未中标容量不能套用该溢价。西西里本轮加权均价为每 MWh 每年 11,467 欧元。"
    ],
    "changeIt": [
      "Verify awarded MWh, premium, delivery obligations and residual dispatch rights in the contract.",
      "核对合同的中标 MWh、单价、交付义务及剩余调度权。"
    ]
  },
  "it-first-toll-price": {
    "type": "award",
    "evidence": "fair",
    "mode": "watch",
    "refs": [
      "itT"
    ],
    "shift": [
      "The 26 November announcement covers a 175 MW / 700 MWh physical toll in central Italy for eight years. The fee is undisclosed.",
      "11 月 26 日披露的意大利中部实体租赁覆盖 175 MW／700 MWh，期限八年，公告未披露租金。"
    ],
    "channel": [
      "The tenor supports buyer and lender discussions. Project pricing still requires an executable quote.",
      "期限可以作为与买家和银行谈判的参照，项目定价仍需可执行报价。"
    ],
    "forStorage": [
      "A fixed fee from a creditworthy counterparty can support debt service.",
      "信用可靠的对手方提供固定租金后，才可测算偿债能力。"
    ],
    "against": [
      "Availability deductions and retained market risk can reduce the net fee.",
      "可用率扣款及项目保留的市场风险会压低实际净租金。"
    ],
    "changeIt": [
      "Obtain the fee, indexation, cycling rights, security and termination terms.",
      "取得租金、调价、循环权、增信及提前终止条款。"
    ]
  },
  "ercot-february-2027-mora": {
    "type": "outlook",
    "evidence": "strong",
    "mode": "result",
    "refs": [
      "tx",
      "tex"
    ],
    "shift": [
      "ERCOT’s 4 December report puts February’s highest emergency-alert probability at 1.46% in the hour ending 08:00 CST, followed by 1.30% at 22:00.",
      "12 月 4 日发布的报告预计，2 月触发紧急警报概率最高的是美国中部标准时间早上 8 点结束的时段，为 1.46%；晚上 10 点结束的时段为 1.30%。"
    ],
    "channel": [
      "Stress-test morning and late-evening discharge. These system probabilities cannot establish a site’s scarcity revenue or toll price.",
      "压力测试应覆盖清晨和深夜的放电能力。系统预警概率无法直接换算为站点稀缺收益或租金。"
    ],
    "forStorage": [
      "A storage asset able to discharge into both windows can test more dispatch scenarios.",
      "两段高风险时段都能放电的项目，可进一步测算其调度价值。"
    ],
    "against": [
      "Local congestion, charging availability and weather can materially change realised revenue.",
      "节点拥塞、充电条件和天气都会改变实际收入。"
    ],
    "changeIt": [
      "Compare node-level net spreads and replenishment costs with a firm toll quote.",
      "对比节点净价差、两次放电之间的补电成本和实盘租赁报价。"
    ]
  },
  "ercot-executable-terms": {
    "type": "award",
    "evidence": "thin",
    "mode": "project",
    "refs": [
      "tx"
    ],
    "shift": [
      "The winter report measures system adequacy. No executable project terms accompany this review.",
      "冬季报告衡量系统充裕度，本轮未取得可执行的项目商务条款。"
    ],
    "channel": [
      "Keep the merchant acquisition case conditional on the site’s node and purchase price.",
      "市场化收购的可行性取决于具体节点及收购价格。"
    ],
    "forStorage": [
      "A binding toll or a lower executable purchase price can improve the downside case.",
      "有约束力的租赁合同或可成交的较低收购价，可改善下行情景。"
    ],
    "against": [
      "A regional scarcity outlook alone does not support a purchase-price premium.",
      "区域供需展望不足以支撑收购溢价。"
    ],
    "changeIt": [
      "Obtain project-specific terms, net node revenues, fees and credit support.",
      "取得项目条款、节点净收入、各项费用及对手方增信。"
    ]
  },
  "pjm-capacity-auction-2029-30": {
    "type": "award",
    "evidence": "strong",
    "mode": "result",
    "refs": [
      "pjResult2930",
      "pjA",
      "pjC"
    ],
    "shift": [
      "PJM cleared 131,466 MW at $337.83 per UCAP MW-day. Including fixed resource commitments the gap reached 16,313 MW. Four-hour credit was 57%.",
      "PJM 成交 131,466 MW，每认可 MW 日价 337.83 美元。计入固定资源承诺后仍缺 16,313 MW，四小时储能类别认定率为 57%。"
    ],
    "channel": [
      "The clearing price rose from $325 to $337.83 per accredited MW-day, while the four-hour class rating fell from 59% to 57%.",
      "每认可 MW 日价从 325 美元升至 337.83 美元，四小时类别认定率从 59% 降至 57%。"
    ],
    "forStorage": [
      "The capacity shortfall favours plants able to deliver at constrained locations.",
      "容量缺口扩大，能及时向受限地区交付的电站更有优势。"
    ],
    "against": [
      "At class ratings, daily capacity revenue per installed MW rose only 0.4% for a four-hour battery.",
      "按类别系数折算，四小时电池每装机 MW 的日容量收入只增 0.4%。"
    ],
    "changeIt": [
      "Check the cleared accredited MW, delivery rights and penalty exposure of each site before valuing its award.",
      "逐站核对实际中标的认可功率、送出权和履约罚款，再给合同定价。"
    ]
  },
  "pjm-elcc-2030-31-rating": {
    "type": "rule",
    "evidence": "fair",
    "mode": "indicative",
    "refs": [
      "pjE",
      "pjC"
    ],
    "shift": [
      "PJM publishes BRA-specific class ratings separately from forward studies. The platform’s prior 11 January date could not be reconfirmed in the current workbook.",
      "年度拍卖采用专门的分类认证系数，长期研究另行发布。本轮未从最新日程表复核平台原列的 1 月 11 日，暂按月跟踪。"
    ],
    "channel": [
      "A lower four-hour rating reduces paid MW at the same auction price. Longer-duration projects need their own class.",
      "在相同出清价下，四小时电池认证系数下降会减少可获付费的 MW。更长时长项目应使用各自类别。"
    ],
    "forStorage": [
      "A stronger official rating supports more accredited capacity, subject to the unit’s performance.",
      "正式系数提高有助于增加认证容量，仍需结合机组表现。"
    ],
    "against": [
      "Long-run study values are insufficient for a binding bid or a lender case.",
      "远期研究值不足以支持有约束力的投标或银行融资测算。"
    ],
    "changeIt": [
      "Use the 2030/31 BRA class table and unit accreditation when published.",
      "待 2030/31 拍卖专用系数表及项目认证结果发布后复算。"
    ]
  },
  "pjm-backstop-filing-suspension-ends": {
    "type": "rule",
    "evidence": "fair",
    "mode": "proposed",
    "refs": [
      "pjR",
      "pjT"
    ],
    "shift": [
      "PJM requested 28 February for most amendments in docket ER27-454. The earlier framework order and this filing concern different steps.",
      "PJM 在 ER27-454 案中申请大部分修订于 2 月 28 日生效，先前框架裁定与本次修订属于不同阶段。"
    ],
    "channel": [
      "A separate procurement could give qualifying new capacity a longer contract than the annual auction.",
      "符合资格的新增容量若获选，可取得长于年度容量拍卖的合同。"
    ],
    "forStorage": [
      "An effective tariff defining eligible storage and obligations enables credible bid preparation.",
      "正式生效的资格和履约规则，是储能准备可执行投标的基础。"
    ],
    "against": [
      "A later order or tighter eligibility can leave the project reliant on annual auctions.",
      "若审批延后或资格收紧，项目仍主要依靠年度拍卖。"
    ],
    "changeIt": [
      "Read the FERC order in ER27-454 and the effective tariff before underwriting any payment.",
      "核对该案的 FERC 裁定和生效费率规则后，再考虑计入付款。"
    ]
  },
  "pjm-rbp-participation-review": {
    "type": "rule",
    "evidence": "fair",
    "mode": "internal",
    "refs": [
      "pjR",
      "pjT"
    ],
    "shift": [
      "31 March is the analyst’s review date. The proposed bid close is earlier, on 28 March.",
      "3 月 31 日为内部复核日，拟议的投标截止日更早，为 3 月 28 日。"
    ],
    "channel": [
      "Any bidder must resolve site eligibility and submission before the external cutoff.",
      "拟投标项目须在外部截止日前落实站点资格并提交。"
    ],
    "forStorage": [
      "A documented submission and an eligible facility justify following the proposed award.",
      "已提交的合格项目可继续跟踪后续授标。"
    ],
    "against": [
      "Waiting for the internal review risks missing the bid window.",
      "等到内部复核日再行动，可能已经错过投标。"
    ],
    "changeIt": [
      "Verify the final calendar, the submitted bid and delivery obligations with the target.",
      "核对最终日程、项目投标凭证和交付义务。"
    ]
  },
  "pjm-rbp-proposed-results": {
    "type": "award",
    "evidence": "fair",
    "mode": "proposed",
    "refs": [
      "pjT",
      "pjR"
    ],
    "shift": [
      "PJM’s amended schedule proposes 10 May for results. A binding calendar, winning volumes and prices still need verification.",
      "PJM 修订方案将 5 月 10 日列为拟议结果日，最终日程、中标量和价格仍待核实。"
    ],
    "channel": [
      "Only an eligible award with a defined term supports a separate contracted revenue case.",
      "需有符合资格且期限明确的中标合同，才能单独测算锁定收入。"
    ],
    "forStorage": [
      "An enforceable award can extend revenue visibility on the awarded MW.",
      "有约束力的中标合同可延长中标容量的收入可预测期。"
    ],
    "against": [
      "Failure to clear leaves the economics exposed to other market revenues.",
      "未中标时，收益仍取决于其他市场收入。"
    ],
    "changeIt": [
      "Obtain the final order, project award, price, duration and compatibility with other payments.",
      "取得最终裁定、项目授标、单价和期限，并核对与其他收入的兼容性。"
    ]
  },
  "de-capacity-round-open-to-storage": {
    "type": "award",
    "evidence": "strong",
    "mode": "scheduled",
    "refs": [
      "de",
      "deL"
    ],
    "shift": [
      "The regulator lists 2 GW of nominal generation capacity for 18 May 2027. The ten-hour delivery test belongs to the separate long-duration tenders.",
      "监管机构公布 2027 年 5 月 18 日的发电容量招标规模为 2 GW 名义容量。十小时连续供电测试适用于另一类长时容量招标。"
    ],
    "channel": [
      "Shorter-duration batteries can screen for this round, with remuneration dependent on credited output and the award.",
      "较短时长电池可筛选本轮机会，容量收入取决于可认定出力及最终授标。"
    ],
    "forStorage": [
      "A qualified site with a workable de-rating and winning bid may add contracted revenue.",
      "站点满足资格、折减系数可接受且中标时，可能增加合同收入。"
    ],
    "against": [
      "Nameplate MW can overstate the paid quantity. A toll may already allocate the capacity rights.",
      "铭牌 MW 可能高于可获付费的容量，现有租赁合同也可能已经转让容量权益。"
    ],
    "changeIt": [
      "Check site eligibility, the technology factor, bid security and ownership of capacity rights.",
      "核查站点资格、技术折减系数、投标担保及容量权益归属。"
    ]
  },
  "fi-grid-priority-bill": {
    "type": "grid",
    "evidence": "fair",
    "mode": "result",
    "refs": [
      "fi"
    ],
    "shift": [
      "The Finnish government submitted its connection priority bill on 10 December 2026. Parliament will decide which small and co-located storage sites qualify.",
      "芬兰政府于 2026 年 12 月 10 日将并网优先法案提交议会。小型储能和共用接入点项目的最终适用范围取决于议会审议结果。"
    ],
    "channel": [
      "At congested nodes, a change in queue order could bring forward or delay first revenue.",
      "在拥塞节点，并网排序变动可能提前或推迟首次收入。"
    ],
    "forStorage": [
      "A qualifying project with a written connection offer could secure an earlier slot.",
      "满足条件并取得书面接入文件的项目，可能获得较早排期。"
    ],
    "against": [
      "A pending bill gives a standalone battery no assured priority or acceleration.",
      "审议中的法案尚不能给独立储能带来确定的优先权或工期改善。"
    ],
    "changeIt": [
      "Follow the parliamentary vote and ask the operator where the site ranks under any transition provisions.",
      "跟踪议会表决和过渡安排，核对电网运营商确认的站点排位。"
    ]
  },
  "fi-fdi-act-in-force": {
    "type": "rule",
    "evidence": "fair",
    "mode": "proposed",
    "refs": [
      "fiBill",
      "fiF"
    ],
    "shift": [
      "Government bill HE 271/2026 proposes 1 April 2027 for commencement. Its greenfield provisions cover qualifying storage from 100 MW, including functionally linked projects under the aggregation rule.",
      "政府法案 HE 271/2026 拟于 2027 年 4 月 1 日起施行。绿地条款涵盖达到 100 MW 的相关储能项目，构成功能整体的项目还需核对合并计算规则。"
    ],
    "channel": [
      "Foreign-backed developments may need a permit before implementation. Share acquisitions have a separate screening analysis.",
      "外资开发项目可能需先取得许可。收购项目公司股权应单独判断交易审查要求。"
    ],
    "forStorage": [
      "Clear scope and transitional provisions allow realistic dates for signing, closing and construction.",
      "明确适用范围及过渡条款后，才能合理安排签约、交割与建设。"
    ],
    "against": [
      "Checking one site against the MW threshold alone can miss an acquisition or linked sites.",
      "只看单站 MW 门槛，可能漏判股权收购或相互关联的项目。"
    ],
    "changeIt": [
      "Verify the enacted law, commencement and transaction structure before assigning a timetable.",
      "取得通过后的法条、生效日期和交易结构，再确认项目时间表。"
    ]
  },
  "ie-ds3-long-stop": {
    "type": "rule",
    "evidence": "strong",
    "mode": "scheduled",
    "refs": [
      "ieTiming"
    ],
    "shift": [
      "The 10 December decision covers FFR, POR, SOR, TOR1, TOR2 and RR. Tariffs end at DASSA launch or the long stop, whichever comes first. DASSA must launch by 1 May 2029.",
      "12 月 10 日决定适用于 FFR、POR、SOR、TOR1、TOR2 和 RR。过渡费率在日前拍卖启动或截止日两者较早时结束，拍卖最迟于 2029 年 5 月 1 日启动。"
    ],
    "channel": [
      "Legacy service income is time-limited. Reprice each service against auction volumes and qualification after transition.",
      "原辅助服务收入期限有限。过渡后应逐产品按获准资格、成交量及价格重估。"
    ],
    "forStorage": [
      "Qualified fast-response assets could compete in recurring daily auctions.",
      "符合条件的快速响应资产可参与按日采购。"
    ],
    "against": [
      "Daily prices and award volumes expose debt cover to volatility.",
      "每日成交价与中标量波动会影响偿债覆盖。"
    ],
    "changeIt": [
      "Check the actual auction start, each reserve qualification and the contracted service term.",
      "核对拍卖实际启动日、各项备用资格和服务合同期限。"
    ]
  },
  "gb-gate-2-battery-progression-limit": {
    "type": "grid",
    "evidence": "fair",
    "mode": "watch",
    "refs": [
      "gbG",
      "gbF"
    ],
    "shift": [
      "The joint letter considered limits for oversubscribed batteries. The separate approved CMP470 decision introduces a commitment fee mechanism.",
      "主管部门曾讨论限制过度申报的电池项目。另行批准的 CMP470 引入了承诺费用机制。"
    ],
    "channel": [
      "Value the connection offer and required security for each site. The materials reviewed do not establish a universal revenue-support requirement.",
      "接入要约及担保成本应逐站估值，本次核对的文件未确立普遍适用的收入支持准入条件。"
    ],
    "forStorage": [
      "A valid Gate 2 offer and a financeable security package preserve the development route.",
      "有效的 Gate 2 要约及可承担的担保安排可支持继续开发。"
    ],
    "against": [
      "A queue position alone can conceal material commitment or cancellation costs.",
      "单看排队位置会漏算承诺或取消成本。"
    ],
    "changeIt": [
      "Obtain the signed offer, technology designation, security notice and any applicable exemption.",
      "核对签署的要约、技术类别认定、担保通知及适用豁免。"
    ]
  },
  "gb-commitment-fee-implementation": {
    "type": "grid",
    "evidence": "strong",
    "mode": "result",
    "refs": [
      "gbLive470",
      "gbF"
    ],
    "shift": [
      "CMP470 took effect. A separate activation step determines which projects must post security.",
      "CMP470 已实施。担保义务另按启动通知和各项目适用条件确定。"
    ],
    "channel": [
      "Developers of affected projects should budget for minimum cancellation exposure and security before the deposit is called.",
      "受影响项目应在收到通知前测算最低取消责任及担保资金占用。"
    ],
    "forStorage": [
      "An applicable exemption or already sufficient security may limit incremental collateral.",
      "适用豁免或原有担保已足额时，新增抵押品需求可能较小。"
    ],
    "against": [
      "An affected speculative site can tie up capital before first revenue.",
      "受影响的早期站点可能在取得收入前占用资金。"
    ],
    "changeIt": [
      "Check the activation notice, existing security and any site exemption. Gate 2 Phase 2 is a separate pause.",
      "核对启动通知、已缴担保和项目豁免。Gate 2 第二阶段要约暂停另列。"
    ]
  },
  "gb-ldes-window-one-decisions": {
    "type": "award",
    "evidence": "strong",
    "mode": "result",
    "refs": [
      "gbL",
      "gbW"
    ],
    "shift": [
      "Ofgem selected 16 projects totalling 7.65 GW on 4 December. Future windows depend on system needs and consultation.",
      "Ofgem 于 12 月 4 日确认 16 个项目入选，合计 7.65 GW。后续轮次取决于系统需求与进一步征询。"
    ],
    "channel": [
      "Focus acquisitions and financing work on selected assets and their decision conditions. A short-duration merchant site cannot assume the same protection.",
      "收购及融资机会集中在已入选资产和对应批准条件。短时市场化项目不能据此计入相同保护。"
    ],
    "forStorage": [
      "A project that meets its conditions can progress with downside protection.",
      "项目满足批准条件后，可利用收益下限推进融资。"
    ],
    "against": [
      "The cap limits upside and later conditions can still affect cash flows.",
      "收益上限会约束上行，后续条件也会影响实际现金流。"
    ],
    "changeIt": [
      "Request the project decision, milestones and the final cap-and-floor terms.",
      "核对项目决定书、里程碑和最终上下限条款。"
    ]
  },
  "pl-grant-project-terms-review": {
    "type": "grant",
    "evidence": "thin",
    "mode": "internal",
    "refs": [
      "plG"
    ],
    "shift": [
      "The November date was an internal checkpoint. The fund’s published rankings distinguish priority within the allocation from a binding project agreement.",
      "11 月日期属于内部复核节点。基金公布的排序只说明预算内的优先次序，项目权利仍需以协议核实。"
    ],
    "channel": [
      "Recognise a capital contribution only against the target’s signed grant, disbursement terms and transfer consents.",
      "仅在核实目标的补助协议、拨款条件及转让同意后，将补助计入收购对价。"
    ],
    "forStorage": [
      "A transferable, payable grant can reduce equity needed at construction.",
      "可转让且可拨付的补助可降低建设阶段的股本需求。"
    ],
    "against": [
      "A ranking, repayable loan or conditional allocation can be worth less than its headline figure.",
      "排名、需偿还的贷款或附条件额度，经济价值可能低于表面金额。"
    ],
    "changeIt": [
      "Obtain the executed grant, payment evidence and compatibility with capacity payments for the existing 31 January internal review.",
      "按既定的 1 月 31 日内部复核安排，取得已签协议、拨款凭证及与容量费兼容性的依据。"
    ]
  },
  "pl-capacity-successor-framework": {
    "type": "award",
    "evidence": "fair",
    "mode": "watch",
    "refs": [
      "plC"
    ],
    "shift": [
      "The transmission operator’s roadmap discusses a successor framework. An investable new award needs published delivery years, auction terms and accreditation.",
      "输电运营商路线图讨论了后续容量机制。新增项目须待交付年度、拍卖条款及认证规则公布后才能定价。"
    ],
    "channel": [
      "Existing awarded rights and a new battery’s ability to bid are separate sources of value.",
      "存量项目已取得的合同权益，与新电池未来参与竞标的权利应分别估值。"
    ],
    "forStorage": [
      "New rules could make a further contracted revenue stream available.",
      "新规则落地后可能出现额外的合同收入渠道。"
    ],
    "against": [
      "A roadmap cannot establish the price, tenor or support stacking for a target.",
      "路线图无法确定目标的价格、期限或与补助叠加条件。"
    ],
    "changeIt": [
      "Look for the operative legal text and the system operator’s auction notice.",
      "等待正式法律文本及运营商的招标公告。"
    ]
  },
  "ro-grant-call-close": {
    "type": "grant",
    "evidence": "strong",
    "mode": "result",
    "refs": [
      "roG",
      "roI"
    ],
    "shift": [
      "The minister’s activity report confirms that applications for the €150 million programme were extended to 15 November 2026.",
      "能源部长工作报告确认，1.5 亿欧元独立储能补助计划的申报期限已延至 2026 年 11 月 15 日。"
    ],
    "channel": [
      "The remaining opportunity concerns submitted projects and their grant decisions. The national budget provides no entitlement to a particular site.",
      "现阶段可跟踪已申报项目及其授标结果，全国预算不构成单站的获补助权利。"
    ],
    "forStorage": [
      "A signed grant can lower the capital a successful battery must recover.",
      "正式获授的补助可降低中标电池项目需回收的资本。"
    ],
    "against": [
      "Pricing a pending application at its face value transfers award risk to the buyer.",
      "按申报额全额定价，会把落选风险转移给买方。"
    ],
    "changeIt": [
      "Match the official award and payment schedule to the project, then verify change-of-control consent.",
      "将正式授标与拨款计划对应到具体项目，并核查控制权变更同意。"
    ]
  },
  "ro-grant-status-review": {
    "type": "grant",
    "evidence": "thin",
    "mode": "internal",
    "refs": [
      "roG",
      "roI"
    ],
    "shift": [
      "The national filing deadline is now evidenced. The 30 November entry is the analyst’s project review, and this review contains no award for a specific target.",
      "全国申报截止日已有依据。11 月 30 日记录是内部项目复核，本轮未取得目标项目的授标文件。"
    ],
    "channel": [
      "Keep the grant and the no-grant acquisition cases separate until entitlement is documented.",
      "在项目权利得到书面确认前，应分别测算有补助及无补助的收购情景。"
    ],
    "forStorage": [
      "A target-specific signed award can support a lower net build cost.",
      "目标项目正式获授补助后，可以按较低净建设成本测算。"
    ],
    "against": [
      "Commissioning deadlines and clawbacks can erode the cash benefit.",
      "投运期限及追缴条款会影响补助实际价值。"
    ],
    "changeIt": [
      "Check the beneficiary, eligible spend, payment dates, clawbacks and change of control.",
      "核对受益人、合格支出、付款日期、追缴及控制权变更条款。"
    ]
  },
  "ro-project-grant-floor-terms": {
    "type": "grant",
    "evidence": "thin",
    "mode": "project",
    "refs": [
      "roG"
    ],
    "shift": [
      "The grant programme subsidises investment. A commercial revenue floor requires a separate counterparty commitment.",
      "补助针对投资支出，经营收入保底需由交易对手另行承诺。"
    ],
    "channel": [
      "Test downside cash flow using the actual floor, fees and volume obligations.",
      "按实际保底金额、费用和电量义务测算下行现金流。"
    ],
    "forStorage": [
      "A bankable floor and confirmed grant address revenue risk and construction funding separately.",
      "可融资的保底与已确认的补助可分别改善收入风险和建设资金需求。"
    ],
    "against": [
      "A grant alone cannot service debt during a prolonged period of narrow trading spreads.",
      "若交易价差长期偏低，仅有资本补助不能保障偿债。"
    ],
    "changeIt": [
      "Obtain the executed grant and offtake terms, security, performance deductions and termination rights.",
      "取得已签补助及承购条款、增信、履约扣减与解约安排。"
    ]
  },
  "ro-connection-guarantee-order": {
    "type": "grid",
    "evidence": "fair",
    "mode": "watch",
    "refs": [
      "roN"
    ],
    "shift": [
      "The transmission operator publishes an allocation procedure. The next material change is an operative order affecting a target’s allocation or guarantee.",
      "输电运营商已公布分配程序。后续应跟踪会改变站点容量或担保责任的生效指令。"
    ],
    "channel": [
      "Queue security, delivery deadlines and attainable MW affect capital at risk before construction.",
      "排队担保、交付期限及可接入 MW 影响开工前承担的风险资金。"
    ],
    "forStorage": [
      "A firm allocation with a manageable guarantee can advance a site.",
      "确定的接入容量和可承担的担保有助于站点推进。"
    ],
    "against": [
      "A new guarantee or reduced allocated MW can impair acquisition value.",
      "新增担保或获分配 MW 减少会压低收购价值。"
    ],
    "changeIt": [
      "Verify the latest operator notice, guarantee expiry and individual connection agreement.",
      "核查运营商最新通知、担保到期日及站点接入协议。"
    ]
  },
  "nem-exemption-guide-draft": {
    "type": "rule",
    "evidence": "fair",
    "mode": "result",
    "refs": [
      "auReg"
    ],
    "shift": [
      "AEMO published its exemption draft. Submissions close on 28 January 2027 and AEMO expects the final report on 8 April.",
      "AEMO 已发布注册豁免指南草案。意见征集于 2027 年 1 月 28 日截止，最终报告预计 4 月 8 日发布。"
    ],
    "channel": [
      "Potential administrative savings matter for small distribution-connected batteries. Keep the existing registration and connection pathway in the base timetable.",
      "小型配网储能可能节省注册时间和成本。基准工期仍应采用现行注册及接网流程。"
    ],
    "forStorage": [
      "A qualifying configuration may gain a simpler registration route.",
      "符合最终条件的站点可能采用简化注册流程。"
    ],
    "against": [
      "Export limits, aggregation and operator approval can still constrain a site.",
      "出口功率、聚合方式及配网审批仍可能限制站点。"
    ],
    "changeIt": [
      "Read the battery-specific thresholds and exclusions in the draft and final guide, then confirm the site with its network.",
      "核查草案和最终指南内专门适用于电池的门槛与例外，并向配网商确认站点适用性。"
    ]
  },
  "nem-storage-tariffs-fy28": {
    "type": "grid",
    "evidence": "fair",
    "mode": "indicative",
    "refs": [
      "auTar"
    ],
    "shift": [
      "The AER publishes approved schedules by distributor. The relevant 2027/28 schedule and the site’s tariff class still have to be matched.",
      "AER 按配网商发布批准价表，需匹配站点归属的 2027/28 年度价表及费率类别。"
    ],
    "channel": [
      "Charging costs, demand charges and export treatment change a battery’s net spread and site ranking.",
      "充电网络费、需量费及上网费率会改变净价差及站点优先级。"
    ],
    "forStorage": [
      "An eligible storage tariff can improve charging economics at a specific connection.",
      "站点如适用储能专属费率，可能改善充电经济性。"
    ],
    "against": [
      "A tariff observed on one network cannot price a site on another network.",
      "不能用一个配网的费率给另一配网站点定价。"
    ],
    "changeIt": [
      "Obtain the approved schedule and a written tariff classification, then rerun the site dispatch profile.",
      "取得获批价表及站点书面分类后，按项目充放电曲线复算。"
    ]
  },
  "nem-successor-scheme-first-round": {
    "type": "award",
    "evidence": "fair",
    "mode": "indicative",
    "refs": [
      "auNext"
    ],
    "shift": [
      "The ministers’ implementation timetable targets Q4 2027 for the first Electricity Services Entry Mechanism tender. December is the end of the planning quarter.",
      "部长级实施时间表将电力服务准入机制（ESEM）首轮招标列为 2027 年第四季度目标。12 月仅为该季度末。"
    ],
    "channel": [
      "Uncontracted projects can screen for future service procurement once eligibility and contract terms are published.",
      "公布服务资格及合同条款后，未签约项目可评估未来参与机会。"
    ],
    "forStorage": [
      "A suitable product could add contracted service revenue for eligible assets.",
      "产品设计若适合储能，可为合格资产增加合同收入。"
    ],
    "against": [
      "The quarter target alone establishes neither a bidding day nor a revenue floor.",
      "季度目标无法确定开标日或收入保底。"
    ],
    "changeIt": [
      "Check the enacted design, tender notice, service length and compatibility with existing support.",
      "核对正式制度、招标公告、服务期限及与既有支持机制的兼容性。"
    ],
    "period": "2027-Q4"
  },
  "nem-cis-tender-ten-results": {
    "type": "award",
    "evidence": "fair",
    "mode": "indicative",
    "refs": [
      "auCIS"
    ],
    "shift": [
      "Bids for NEM dispatchable capacity closed on 18 August. The administrator now lists February 2027 for results and targets 16 GWh, equivalent to 4 GW for four hours.",
      "NEM 可调度容量投标已于 8 月 18 日截止。管理方目前将结果列于 2027 年 2 月，采购目标为 16 GWh，相当于 4 GW 持续四小时。"
    ],
    "channel": [
      "Prioritise bidders and potential acquisitions that can demonstrate a submission. A national procurement target cannot be booked as site revenue.",
      "优先筛选有投标凭证的项目及潜在收购标的，全国采购目标不能计入单站收入。"
    ],
    "forStorage": [
      "A signed support agreement could reduce the winner’s revenue downside.",
      "中标方签署支持协议后，有望降低收入下行风险。"
    ],
    "against": [
      "Unsuccessful and non-bidding sites retain their existing merchant exposure.",
      "未中标及未投标站点仍承担原有市场化收益风险。"
    ],
    "changeIt": [
      "Check the selected projects, executed support terms, sharing thresholds and milestones.",
      "核对入选名单、已签支持条款、收益分享门槛及里程碑。"
    ]
  },
  "wa-benchmark-technology-review": {
    "type": "rule",
    "evidence": "strong",
    "mode": "result",
    "refs": [
      "waB"
    ],
    "shift": [
      "On 20 November the Coordinator selected E-class simple-cycle gas turbines for both benchmarks, using gross cost of new entry. The prior October watch can close.",
      "能源协调官于 11 月 20 日确定，峰值及灵活容量均采用 E 级简单循环燃气轮机，以新增容量总成本为基础计算。原 10 月观察项可结案。"
    ],
    "channel": [
      "This settles the reference technology used in price-setting. Battery revenue still depends on capacity-year prices and awarded credits.",
      "该决定明确了定价参照技术。电池实际收入仍取决于对应容量年的价格和获配信用。"
    ],
    "forStorage": [
      "A higher eventual reserve capacity price could support accredited projects.",
      "若最终容量价较高，持有相应信用的项目可受益。"
    ],
    "against": [
      "The reference turbine itself creates no tariff or award for a battery.",
      "确定参考机型本身不会给电池项目带来确定价格或授标。"
    ],
    "changeIt": [
      "Follow the separate 2029/30 price determination and each facility’s credited MW.",
      "跟踪独立的 2029/30 定价裁定及各站获配 MW。"
    ]
  },
  "wa-benchmark-price-2029-30": {
    "type": "rule",
    "evidence": "fair",
    "mode": "indicative",
    "refs": [
      "waT",
      "waB"
    ],
    "shift": [
      "The technology decision refers to 15 March. The published AEMO cycle timetable lists 16 March 2027. Keep month precision until the issuing authority reconciles the dates.",
      "技术裁定提及 3 月 15 日，AEMO 周期日程列为 2027 年 3 月 16 日。两份文件相差一天，日历暂按月列示。"
    ],
    "channel": [
      "The benchmark is one input to the payment for accredited MW. The final capacity price and facility allocation are separate steps.",
      "基准价是认证 MW 获付金额的一项输入。最终容量价和站点信用分配另行确定。"
    ],
    "forStorage": [
      "A supportive final price improves the capacity case on eligible credited MW.",
      "最终价格较高时，只有获认证的 MW 能相应受益。"
    ],
    "against": [
      "Applying the benchmark to nameplate capacity can overstate both price and volume.",
      "将基准价直接乘铭牌容量，可能同时高估单价和数量。"
    ],
    "changeIt": [
      "Read the final determination, cycle pricing rules and the facility’s peak and flexible assignments.",
      "核对最终裁定、该周期结算规则以及站点峰值和灵活信用分配。"
    ]
  },
  "wa-2027-cycle-access-quantities": {
    "type": "award",
    "evidence": "strong",
    "mode": "scheduled",
    "refs": [
      "waT"
    ],
    "shift": [
      "AEMO schedules peak and flexible credit assignments and facility network access notices for 30 September 2027 in the cycle serving 2029/30.",
      "AEMO 将 2029/30 容量年对应的峰值、灵活容量信用分配及站点网络接入量通知列于 2027 年 9 月 30 日。"
    ],
    "channel": [
      "Size secured cash flows on the facility’s assigned quantities and applicable price mechanics, including any flexible-price differential.",
      "容量收入应按站点获配数量和适用价格机制测算，并核实灵活容量差额。"
    ],
    "forStorage": [
      "Confirmed credits and access support underwriting of the awarded quantity.",
      "正式确认的容量信用和接入量可为相应规模的融资测算提供依据。"
    ],
    "against": [
      "A network constraint or a lower accredited duration can cut eligible MW.",
      "网络约束或较低的有效时长会减少可获付费的 MW。"
    ],
    "changeIt": [
      "Obtain peak credits, flexible credits, access notice and facility class for the correct cycle.",
      "核对同一周期的峰值信用、灵活信用、接入通知及站点类别。"
    ]
  },
  "wa-capacity-credits-assigned": {
    "type": "award",
    "evidence": "strong",
    "mode": "result",
    "refs": [
      "waQ"
    ],
    "shift": [
      "AEMO published the public capacity-credit workbook covering 2028/29 on 20 October. The publication settles the market-level watch.",
      "AEMO 于 10 月 20 日发布涵盖 2028/29 容量年的公开信用表，市场层面的公布事项可结案。"
    ],
    "channel": [
      "Acquisition diligence can now match a facility identifier to the awarded credits. A project identity is needed to establish entitlement.",
      "收购尽调可以用站点编号匹配获配信用，确认收益仍需识别具体资产。"
    ],
    "forStorage": [
      "A verified match gives a quantity for the applicable capacity year.",
      "匹配成功后，可取得本容量年对应的获配数量。"
    ],
    "against": [
      "The aggregate register cannot support a claim for an unidentified site.",
      "全市场名单不能为未指明的资产证明收益。"
    ],
    "changeIt": [
      "Reconcile the facility ID, peak and flexible quantities, access and settlement notices.",
      "核对站点编号、两类信用数量、接入及结算通知。"
    ]
  },
  "wa-access-arrangement-2027": {
    "type": "grid",
    "evidence": "strong",
    "mode": "scheduled",
    "refs": [
      "waA"
    ],
    "shift": [
      "The ERA’s final framework sets 1 February 2027 for the operator’s proposal and 1 July 2028 for revised access terms. Target revenue is measured from 1 July 2027.",
      "ERA 最终框架列明，运营商于 2027 年 2 月 1 日提交方案，修订后的接入条款于 2028 年 7 月 1 日生效。目标收入期自 2027 年 7 月 1 日起算。"
    ],
    "channel": [
      "Use the current access terms for near-term commitments. Connection contributions under AA6 need the final decision or a binding project offer.",
      "近期签约应按现行接入安排估算，AA6 下的接网分摊需以最终决定或站点约束性报价为准。"
    ],
    "forStorage": [
      "Approved cost sharing could lower an individual site’s reinforcement contribution.",
      "获批的费用共担安排可能降低单站增容支出。"
    ],
    "against": [
      "Applying the revisions one year early can understate capital at risk.",
      "提前一年套用新安排可能低估投资人需承担的资金。"
    ],
    "changeIt": [
      "Review the February proposal, final decision expected by March 2028 and the project’s connection offer.",
      "跟踪 2 月方案、预计 2028 年 3 月前后的最终决定及项目接入要约。"
    ]
  },
  "wa-access-arrangement-proposal": {
    "type": "grid",
    "evidence": "strong",
    "mode": "scheduled",
    "refs": [
      "waA"
    ],
    "shift": [
      "The ERA requires the operator’s AA6 proposal by 1 February 2027. It will be reviewed before implementation in July 2028.",
      "按 ERA 时间表，运营商应于 2027 年 2 月 1 日提交 AA6 方案，审查后计划于 2028 年 7 月实施。"
    ],
    "channel": [
      "Use the proposal to test reinforcement contributions and connection timing in acquisition scenarios.",
      "方案可用于对收购情景中的增容分摊及接入工期进行压力测试。"
    ],
    "forStorage": [
      "Proposed sharing of common works would identify sites worth rechecking.",
      "若方案拟允许共用工程分摊，可优先复核相关站点。"
    ],
    "against": [
      "Proposal terms can change before final approval.",
      "方案条款在最终批准前仍可能调整。"
    ],
    "changeIt": [
      "Compare the proposed contributions policy with the project offer and the regulator’s final determination.",
      "将拟议分摊政策与项目报价、监管最终裁定逐项对照。"
    ]
  },
  "wa-clean-energy-link-east": {
    "type": "grid",
    "evidence": "fair",
    "mode": "indicative",
    "refs": [
      "waE",
      "waEst"
    ],
    "shift": [
      "The network operator has announced delivery contracts. The December 2029 entry is a planning assumption and does not give an individual facility access.",
      "电网运营商已公布工程合同。2029 年 12 月按规划节点跟踪，不代表站点届时获分配接入容量。"
    ],
    "channel": [
      "Reinforcement can improve locational value only where the facility’s binding constraint is relieved.",
      "仅当增容工程缓解了具体站点的关键网络瓶颈，区位价值才会改善。"
    ],
    "forStorage": [
      "An updated access study may show more deliverable MW at affected nodes.",
      "若新接网研究显示相关节点可输送 MW 增加，项目可能受益。"
    ],
    "against": [
      "A system milestone alone does not remove the site’s network or commissioning risk.",
      "系统工程进度本身不能消除站点接入及投运风险。"
    ],
    "changeIt": [
      "Verify energisation stages and obtain a site-specific access study or notice.",
      "核查分段送电进度，并取得站点接入研究或正式通知。"
    ]
  },
  "wa-wem-spread-compression": {
    "type": "outlook",
    "evidence": "strong",
    "mode": "data",
    "refs": [
      "waSnapshot",
      "waData"
    ],
    "shift": [
      "In the published 9 December sample the trailing-year spread stayed above the approved downside threshold.",
      "12 月 9 日公开快照中的全年价差仍高于既有下行触发线。"
    ],
    "channel": [
      "This observation informs the merchant energy component. Capacity payments have separate drivers.",
      "该观测用于跟踪市场化交易收入，容量付费取决于其他条件。"
    ],
    "forStorage": [
      "Persistently wider realised net spreads can support a higher dispatch margin for a facility.",
      "若站点实际净价差持续较宽，调度收益可能提高。"
    ],
    "against": [
      "Gross system spreads omit round-trip loss, fees and cycling cost.",
      "系统毛价差尚未扣除往返损耗、费用及循环成本。"
    ],
    "changeIt": [
      "Follow the existing published-series rule and check node-specific realised net margins.",
      "继续跟踪既有公开序列规则，并核对站点实际净交易收益。"
    ]
  },
  "jp-tokyo-ltda-round-4-bids": {
    "type": "award",
    "evidence": "strong",
    "mode": "scheduled",
    "refs": [
      "jpT",
      "jpR",
      "jpArea"
    ],
    "shift": [
      "Round 4 bids run from 19 to 26 January. The 400 MW lithium-ion ceiling is shared nationwide. OCCTO targets results about three months after bidding.",
      "第四轮投标期为 1 月 19 至 26 日。锂离子电池 400 MW 上限由全国共用，OCCTO 预计截止后约三个月公布结果。"
    ],
    "channel": [
      "Check connection costs, permitted import power and contracted delivery in the Tokyo area.",
      "东京首先核对接网造价、获准充电功率及交付义务。"
    ],
    "forStorage": [
      "Only a selected and deliverable project can earn the contractual capacity payment.",
      "项目中标且能按期履约后，才可获得合同容量费。"
    ],
    "against": [
      "A large demand area alone does not secure connection rights or an award.",
      "负荷中心区位本身不能保证获得接入权或中标。"
    ],
    "changeIt": [
      "Obtain the Tokyo connection offer, charge/discharge limits and qualified capacity. Validate cell documentation and bidder eligibility against the current OCCTO rules.",
      "取得东京站点的接网要约、充放电限制和预期合格容量。 按 OCCTO 现行招标规则核验电芯文件及投标资格。"
    ]
  },
  "jp-tokyo-ltda-expected-capacity": {
    "type": "award",
    "evidence": "strong",
    "mode": "result",
    "refs": [
      "jpT",
      "jpR"
    ],
    "shift": [
      "The scheduled registration period ended on 15 December. Round four bids run from 19 to 26 January 2027.",
      "预期容量登记期已于 12 月 15 日结束，第四轮投标期为 2027 年 1 月 19 至 26 日。"
    ],
    "channel": [
      "Check connection costs, permitted import power and contracted delivery in the Tokyo area.",
      "东京首先核对接网造价、获准充电功率及交付义务。"
    ],
    "forStorage": [
      "An accepted registration preserves the option to bid for the eligible quantity.",
      "登记获受理后，项目可继续就合格容量准备投标。"
    ],
    "against": [
      "A missed or inconsistent filing may prevent a January bid. Registration alone gives no award.",
      "错过申报或材料不一致可能影响 1 月投标，完成登记本身不产生中标权益。"
    ],
    "changeIt": [
      "Check each site’s bid eligibility and charging limits.",
      "核对各站投标资格和取电限制。"
    ]
  },
  "jp-kyushu-ltda-round-4-bids": {
    "type": "award",
    "evidence": "strong",
    "mode": "scheduled",
    "refs": [
      "jpT",
      "jpR",
      "jpArea"
    ],
    "shift": [
      "Round 4 bids run from 19 to 26 January. The 400 MW lithium-ion ceiling is shared nationwide. OCCTO targets results about three months after bidding.",
      "第四轮投标期为 1 月 19 至 26 日。锂离子电池 400 MW 上限由全国共用，OCCTO 预计截止后约三个月公布结果。"
    ],
    "channel": [
      "Test whether the site can charge in hours of renewable curtailment and discharge in higher-value hours.",
      "九州重点核算限发时段能否实际充电，以及高价值时段能否送出。"
    ],
    "forStorage": [
      "Only a selected and deliverable project can earn the contractual capacity payment.",
      "项目中标且能按期履约后，才可获得合同容量费。"
    ],
    "against": [
      "Curtailment in the region does not guarantee a site can buy the energy or retain the trading margin.",
      "区域限发不保证单站买得到低价电，或能留存全部交易收益。"
    ],
    "changeIt": [
      "Verify local charging rights, hourly prices and the merchant-revenue sharing provisions. Validate cell documentation and bidder eligibility against the current OCCTO rules.",
      "核查当地充电权、分时电价及市场化收益分享条款。 按 OCCTO 现行招标规则核验电芯文件及投标资格。"
    ]
  },
  "jp-kyushu-ltda-expected-capacity": {
    "type": "award",
    "evidence": "strong",
    "mode": "result",
    "refs": [
      "jpT",
      "jpR"
    ],
    "shift": [
      "Registration ended on 15 December. Fourth-round bids run from 19 to 26 January 2027.",
      "预期容量登记于 12 月 15 日结束。第四轮投标期为 2027 年 1 月 19 至 26 日。"
    ],
    "channel": [
      "Test whether the site can charge in hours of renewable curtailment and discharge in higher-value hours.",
      "九州重点核算限发时段能否实际充电，以及高价值时段能否送出。"
    ],
    "forStorage": [
      "An accepted registration preserves the option to bid for the eligible quantity.",
      "登记获受理后，项目可继续就合格容量准备投标。"
    ],
    "against": [
      "A missed or inconsistent filing may prevent a January bid. Registration alone gives no award.",
      "错过申报或材料不一致可能影响 1 月投标，完成登记本身不产生中标权益。"
    ],
    "changeIt": [
      "Confirm access to charge on curtailed days before bidding.",
      "报价前核实限发时段的取电权。"
    ]
  },
  "jp-hokkaido-ltda-round-4-bids": {
    "type": "award",
    "evidence": "strong",
    "mode": "scheduled",
    "refs": [
      "jpT",
      "jpR",
      "jpArea"
    ],
    "shift": [
      "Round 4 bids run from 19 to 26 January. The 400 MW lithium-ion ceiling is shared nationwide. OCCTO targets results about three months after bidding.",
      "第四轮投标期为 1 月 19 至 26 日。锂离子电池 400 MW 上限由全国共用，OCCTO 预计截止后约三个月公布结果。"
    ],
    "channel": [
      "Test grid reinforcement, export limits and deliverable MW against the northern site’s delivery schedule.",
      "北海道优先检验电网增容、送出上限和可交付 MW 能否满足履约工期。"
    ],
    "forStorage": [
      "Only a selected and deliverable project can earn the contractual capacity payment.",
      "项目中标且能按期履约后，才可获得合同容量费。"
    ],
    "against": [
      "A national award cannot accelerate local network works or remove a site constraint.",
      "全国性中标不会自动加快当地电网工程，也不能消除站点约束。"
    ],
    "changeIt": [
      "Obtain the local operator’s delivery date and export limit before setting the bid or purchase price. Validate cell documentation and bidder eligibility against the current OCCTO rules.",
      "确定投标价或收购价前，取得本地电网的接入日期和送出上限。 按 OCCTO 现行招标规则核验电芯文件及投标资格。"
    ]
  },
  "jp-hokkaido-ltda-expected-capacity": {
    "type": "award",
    "evidence": "strong",
    "mode": "result",
    "refs": [
      "jpT",
      "jpR"
    ],
    "shift": [
      "Registration ended on 15 December. Fourth-round bids run from 19 to 26 January 2027.",
      "预期容量登记于 12 月 15 日结束。第四轮投标期为 2027 年 1 月 19 至 26 日。"
    ],
    "channel": [
      "Test grid reinforcement, export limits and deliverable MW against the northern site’s delivery schedule.",
      "北海道优先检验电网增容、送出上限和可交付 MW 能否满足履约工期。"
    ],
    "forStorage": [
      "An accepted registration preserves the option to bid for the eligible quantity.",
      "登记获受理后，项目可继续就合格容量准备投标。"
    ],
    "against": [
      "A missed or inconsistent filing may prevent a January bid. Registration alone gives no award.",
      "错过申报或材料不一致可能影响 1 月投标，完成登记本身不产生中标权益。"
    ],
    "changeIt": [
      "Test winter charging limits against the bid obligation.",
      "用冬季限充记录检验投标承诺的交付能力。"
    ]
  },
  "caiso-storage-capacity-foldback": {
    "type": "rule",
    "evidence": "strong",
    "mode": "scheduled",
    "refs": [
      "caQ",
      "caList"
    ],
    "shift": [
      "CPUC decision D.26-07-008 adopted the storage calculation for the 2027 compliance year. CAISO has published its final 2027 net qualifying capacity report.",
      "CPUC 决定 D.26-07-008 确立了 2027 合规年的储能计算规则。CAISO 已公布该年度最终净合格容量名单。"
    ],
    "channel": [
      "Use sustainable output at low state of charge and the unit’s qualifying MW when valuing resource adequacy contracts.",
      "评估容量充裕度合同时，按低荷电状态下可持续的出力和该站获认证 MW 估值。"
    ],
    "forStorage": [
      "A battery that sustains its contracted output can preserve more eligible capacity.",
      "能持续兑现合同出力的电池，可保留较多合格容量。"
    ],
    "against": [
      "Discharge derating near minimum state of charge can reduce eligible MW and contract value.",
      "接近最低荷电状态时出现出力回落，可能降低认证 MW 及合同价值。"
    ],
    "changeIt": [
      "Match the resource ID to the final NQC report, test curves and any supplier guarantee.",
      "将机组编号与最终净合格容量名单、放电测试曲线及供货保证相互核对。"
    ]
  },
  "caiso-rule21-screen-q": {
    "type": "grid",
    "evidence": "fair",
    "mode": "watch",
    "refs": [
      "caR"
    ],
    "shift": [
      "The CPUC docket records work on interconnection screens. A current site study and utility tariff are needed to establish the applicable Screen Q outcome.",
      "CPUC 案卷记录了接入筛查的修订工作，具体站点的 Screen Q 结果仍取决于适用费率规则及接网研究。"
    ],
    "channel": [
      "Scope this opportunity to eligible distribution connections and their upgrade costs.",
      "该机会仅适用于符合条件的配网接入及相应增容费用。"
    ],
    "forStorage": [
      "Passing the relevant screen can reduce the study or upgrade exposure.",
      "通过相关筛查可能减少进一步研究或增容支出。"
    ],
    "against": [
      "A failed screen may require detailed studies and additional works.",
      "未通过筛查可能需要更详细的研究和额外工程。"
    ],
    "changeIt": [
      "Read the current utility tariff and the written site study before changing the connection budget.",
      "取得现行配网规则及书面站点研究后再调整接网预算。"
    ]
  },
  "ca-on-lt2-capacity-window-two": {
    "type": "award",
    "evidence": "fair",
    "mode": "watch",
    "refs": [
      "on"
    ],
    "shift": [
      "IESO reports three executed contracts totalling 640 MW in the first capacity window and has published draft capacity documents for the second.",
      "IESO 披露第一容量窗口已签三份合同，合计 640 MW。第二容量窗口已发布招标及合同草案。"
    ],
    "channel": [
      "Screen storage sites for deliverability under the capacity stream and costs of meeting availability obligations.",
      "应按容量标段核查储能站点的可交付性及可用率履约成本。"
    ],
    "forStorage": [
      "A qualified site with an executable award could add contracted capacity revenue.",
      "合格站点获授可执行合同后，可增加合同容量收入。"
    ],
    "against": [
      "Prior-window volumes are not a second-window allocation or the price for a particular site.",
      "前一窗口的签约规模不能作为第二窗口额度或单站价格。"
    ],
    "changeIt": [
      "Check the final capacity RFP, deadline, deliverability test and binding contract terms.",
      "核对最终容量招标文件、截止日、可交付性测试及约束性合同条款。"
    ]
  },
  "es-pinalm-reserve-awards": {
    "type": "grant",
    "evidence": "strong",
    "mode": "result",
    "refs": [
      "es"
    ],
    "shift": [
      "On 25 November IDAE announced €56 million of FEDER-backed PINALM aid for three previously waitlisted storage projects in Andalusia.",
      "11 月 25 日，IDAE 宣布向安达卢西亚此前处于候补名单的三个储能项目分配 5,600 万欧元 PINALM 补助，资金由 FEDER 共同支持。"
    ],
    "channel": [
      "The published decision can reduce capital needs for the named beneficiaries. It provides no nationwide floor for merchant batteries.",
      "对具名受益项目，拨款可降低建设资金需求。西班牙其他市场化电池不能由此获得全国性保底。"
    ],
    "forStorage": [
      "Verified award rights and timely delivery can reduce equity required for the selected asset.",
      "核实补助权利并按期交付后，入选资产所需股本可能下降。"
    ],
    "against": [
      "Technology mix, eligibility and clawback terms differ by project.",
      "项目的技术类型、资格与追缴条件各不相同。"
    ],
    "changeIt": [
      "Match the project to the decision and verify payment, milestones and transferability.",
      "将标的与决定书逐一匹配，并查验付款、里程碑及可转让性。"
    ]
  },
  "sa-group-two-storage-awards": {
    "type": "award",
    "evidence": "fair",
    "mode": "watch",
    "refs": [
      "saQ",
      "saD"
    ],
    "shift": [
      "The principal buyer published a qualification list for Group 2. Six four-hour projects total 3 GW / 12 GWh. A binding award or tariff for this group was not verified.",
      "主购电方已公布第二批资格名单，六个四小时项目合计 3 GW／12 GWh。本轮未核实该批次的正式授标或服务费率。"
    ],
    "channel": [
      "The investable route is through a qualified consortium and a bankable storage services agreement.",
      "可投资路径是通过合格联合体参与，并取得可融资的储能服务协议。"
    ],
    "forStorage": [
      "A successful consortium could secure availability-based contract revenue on the awarded asset, subject to the agreement.",
      "联合体若中标，可按正式协议就获授资产取得可用性付费。"
    ],
    "against": [
      "Qualification and the portfolio’s total MWh confer no payment entitlement on a bidder.",
      "入围资格和组合总 MWh 均不产生投标人的收款权。"
    ],
    "changeIt": [
      "Obtain the buyer’s latest notice, preferred bidder or signed agreement, tariff, availability obligations and guarantees.",
      "取得买方最新公告、优先投标人通知或已签协议，并核查费率、可用率义务及担保。"
    ]
  }
};

export const EVIDENCE_LABEL = { strong: ['Strong', '充分'], fair: ['Fair', '尚可'], thin: ['Thin', '有限'] };

/** The analysis for a trigger, or null when none is written. */
export const policyShiftFor = (triggerId) => POLICY_SHIFT[triggerId] || null;
