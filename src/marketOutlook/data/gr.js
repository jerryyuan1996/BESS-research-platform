export default {
  "marketId": "gr",
  "asOf": "2026-12-21",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Storage stations are dispatching as developers compete for new grid offers",
    "储能电站已参与调度，新建项目竞争接入资格"
  ],
  "headline": [
    "In Greece, a battery with an award can still owe money at settlement",
    "希腊获支持的电站，结算时也可能需要返还资金"
  ],
  "summary": [
    "A Greek storage auction award can combine a construction grant with a two-way operating settlement. The operator compares the winning bid with a group benchmark and makes adjustments. A buyer needs the original licence date, outstanding refunds and the right to keep the remaining support.",
    "希腊储能中标项目可同时获得建设补助并参与双向运营结算。结算方对照项目中标价与同组基准收入，再按规则调整。买方要核实最初的运营许可签发日、尚未清偿的退款以及能否承接剩余支持。"
  ],
  "demandOutlook": [
    "The new connection process covers up to 4,700 MW. If many of those projects open together, they could compete away part of the evening spread and reserve revenue. Test a new standalone plant on market cash alone unless it can document separate support.",
    "新一轮可获接入条件的容量上限为 4,700 MW。若大批项目同期投运，晚间价差和备用收入都可能受挤压。新建独立储能若无单独的资助证明，应先按纯市场收入评估。"
  ],
  "investmentMeaning": [
    "For an operating purchase, reconcile actual receipts, repayments and remaining guarantees through closing. Price the same asset with and without transferable aid. A grant already collected by the seller adds no new cash for the buyer.",
    "收购在运电站时，将实际收款、返还和剩余担保逐笔核到交割日。分别按能承接和不能承接运营支持计算买价。卖方已领的建设补助不会再次给买方带来现金。"
  ],
  "whatWouldChange": [
    "A signed transfer consent and reconciled annual settlement could support a higher price. Unresolved repayments, earlier rival commissioning or faster reserve-price erosion would reduce it.",
    "正式转让同意书和已核对的年度结算单可能支持更高买价。若返还义务未清、竞争电站提前投运或备用价格更快下跌，应下调买价。"
  ],
  "facts": [
    {
      "id": "rounds",
      "kind": "award",
      "text": [
        "The second round required at least two hours and granted €100/kW. The third required at least four hours and granted €200/kW. At minimum duration both equal €50/kWh.",
        "第二轮最低两小时，建设补助 100 欧元/kW。第三轮最低四小时，补助 200 欧元/kW。按各自最低时长折算，都为 50 欧元/kWh。"
      ],
      "period": [
        "First three support auctions",
        "前三轮支持性招标"
      ],
      "sourceIds": [
        "rounds"
      ]
    },
    {
      "id": "term",
      "kind": "rule",
      "text": [
        "Ten years of operating support start with the operating licence. A DAPEEP agreement is required, and excess payments are recoverable.",
        "运营支持期自运营许可签发日起算十年，须签订 DAPEEP 协议，多付款项可被追回。"
      ],
      "period": [
        "2025 regulatory report",
        "2025 年监管年报"
      ],
      "sourceIds": [
        "term",
        "settlement"
      ]
    },
    {
      "id": "operation",
      "kind": "observed",
      "text": [
        "Storage portfolios excluding pumped hydro absorbed 45 GWh in August and 68.3 GWh in October. Injections rose from 39 to 59.6 GWh. These are monthly flows.",
        "扣除抽蓄，储能组合吸收电量从 8 月的 45 GWh 升至 10 月的 68.3 GWh，注入电量从 39 GWh 升至 59.6 GWh。这些数字反映当月电量。"
      ],
      "period": [
        "August and October 2026",
        "2026 年 8 月和 10 月"
      ],
      "sourceIds": [
        "dispatch",
        "october"
      ]
    },
    {
      "id": "queue",
      "kind": "pipeline",
      "text": [
        "The ranked list covers 7,770.76 MW. Operators can issue connection terms for up to 4,700 MW in total.",
        "排序名单合计 7,770.76 MW，运营方最多可向其中 4,700 MW 发出接入条件。"
      ],
      "period": [
        "13 November 2026",
        "2026 年 11 月 13 日"
      ],
      "sourceIds": [
        "queue"
      ]
    },
    {
      "id": "commissioning",
      "kind": "observed",
      "text": [
        "The owner reported a 50 MW, 200 MWh plant in operation at Amyntaio following a 50 MW, 100 MWh plant at Ptolemaida.",
        "业主披露，继 Ptolemaida 的 50 MW、100 MWh 电站后，Amyntaio 的 50 MW、200 MWh 电站也已投运。"
      ],
      "period": [
        "8 December 2026 report",
        "2026 年 12 月 8 日披露"
      ],
      "sourceIds": [
        "plants"
      ]
    }
  ],
  "logics": [
    {
      "id": "L1",
      "status": "proxy",
      "reading": [
        "The system already shifts electricity through batteries. Check how often local midday surplus coincides with charging access and an evening opportunity on the same day.",
        "系统已有电池参与移峰。逐日核对当地午间电力富余时是否获准充电，以及当晚是否有可用放电时段。"
      ],
      "metric": [
        "Same-day hours of surplus, charging and evening discharge",
        "同日富余电力、可充电与晚间可放电时段"
      ],
      "sourceIds": [
        "dispatch",
        "plants"
      ]
    },
    {
      "id": "L2",
      "status": "observed",
      "reading": [
        "Ranked MW equal 1.65 times the connection ceiling. Track offers, financing and first dispatch separately before counting a competitor.",
        "进入排序的容量约为接入上限的 1.65 倍。对手取得接入条件、完成融资和首次调度须分阶段核实。"
      ],
      "metric": [
        "MW at each milestone without counting the same plant twice",
        "逐阶段去重后的项目容量"
      ],
      "sourceIds": [
        "queue",
        "plants"
      ]
    },
    {
      "id": "L3",
      "status": "observed",
      "reading": [
        "At minimum duration, doubling the grant per kW left aid per kWh unchanged. The extra two hours must justify their cost through usable output or settlement value.",
        "按最低时长折算，每千瓦补助翻倍后，每千瓦时补助仍相同。多出的两小时要靠可交付电量或结算价值收回增量成本。"
      ],
      "metric": [
        "Usable MWh at warranted power and award conditions",
        "在保证功率与中标条件下的可交付电量"
      ],
      "sourceIds": [
        "rounds",
        "plants"
      ]
    },
    {
      "id": "L4",
      "status": "gap",
      "reading": [
        "Start with the plant’s own net market cash. Include the signed settlement once, deduct outstanding refunds and reserve for battery replacement. A group average cannot substitute for the plant’s bank statements.",
        "从电站自身的市场净现金出发，按正负方向计入一次支持结算，另扣未结返还款及换电池准备金。实际收款须查项目流水。"
      ],
      "metric": [
        "Net receipts after true-ups, penalties and replacements",
        "清算、扣款与电池更换后的实收金额"
      ],
      "sourceIds": [
        "term",
        "settlement"
      ]
    },
    {
      "id": "L5",
      "status": "proxy",
      "reading": [
        "Large volumes could reach the grid while a new battery is being built. Compare a delayed opening with the dates rivals can first bid for reserves.",
        "项目施工期间，其他电站可能集中并网。将延期后的投运日与对手最早可参与备用竞价的日期比较。"
      ],
      "metric": [
        "Competing MW eligible by the first settlement month",
        "首个结算月已有资格竞标的对手容量"
      ],
      "sourceIds": [
        "queue",
        "dispatch"
      ]
    },
    {
      "id": "L6",
      "status": "gap",
      "reading": [
        "Confirm the DAPEEP contract survives the sale and verify its remaining years. Model both payments and refunds, then switch to market cash at expiry.",
        "核实出售后 DAPEEP 协议能否继续生效及剩余年限。逐期测算补差与返还，到期后只计有依据的市场收入。"
      ],
      "metric": [
        "Verified transfer consent, net cash settled and years remaining",
        "转让同意、已结算净额与合同余期"
      ],
      "sourceIds": [
        "term",
        "settlement"
      ]
    },
    {
      "id": "L7",
      "status": "proxy",
      "reading": [
        "Pumped storage could also absorb midday output. Compare the planned 680 MW of generation at Amfilochia against the battery’s delivery date, location and discharge hours.",
        "抽蓄也能吸收午间富余电量。对照 Amfilochia 抽蓄规划的 680 MW 发电功率，比较两者交付时间、位置和可放电时长。"
      ],
      "metric": [
        "Cost per delivered evening MWh and commissioning date",
        "晚峰单位交付成本与投运日"
      ],
      "sourceIds": [
        "rounds"
      ]
    }
  ],
  "watch": [
    {
      "indicator": [
        "Annual settlement by auction group and project",
        "各轮次与项目的年度清算结果"
      ],
      "why": [
        "An apparent receivable can become a repayment after the group benchmark and adjustments are applied.",
        "计入同组基准和调整项后，预计应收款可能变成应返还款。"
      ]
    },
    {
      "indicator": [
        "First dispatch by newly connected plants",
        "新接入电站首次调度进度"
      ],
      "why": [
        "Track actual competition before reducing projected trading cash.",
        "在下调交易收入预测前，先核实有多少对手真正开始调度。"
      ]
    }
  ],
  "sources": {
    "rounds": {
      "publisher": "European Commission JRC",
      "title": "Implementation of Commission Recommendation on Energy Storage",
      "url": "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC148274/JRC148274_01.pdf#page=169",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "Greece, p. 169, hydro storage and three competitive tenders",
      "access": "full-text",
      "scope": [
        "Awards, minimum duration and construction grants. A plant’s own decision controls its entitlement.",
        "招标结果、最低时长及建设补助，项目资格以自身中标文件为准。"
      ]
    },
    "term": {
      "publisher": "RAAEY",
      "title": "National Report 2025, Greece",
      "url": "https://www.ceer.eu/wp-content/uploads/2026/02/National-Report-2025_Greece.pdf#page=85",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "Pages 85–86, operating aid and grouping by auction",
      "access": "full-text",
      "scope": [
        "Licence start date, DAPEEP contract and repayment mechanism.",
        "许可起算日、运营支持合同及退款规则。"
      ]
    },
    "settlement": {
      "publisher": "RAAEY",
      "title": "E-65/2025, Μεθοδολογία Ετήσιας Ενίσχυσης",
      "url": "https://www.raaey.gr/energeia/wp-content/uploads/2025/10/%CE%A8%CE%97%CE%918%CE%99%CE%94%CE%9E-989.pdf#page=16",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "Article 7, group market revenue and participating MW",
      "access": "full-text",
      "scope": [
        "Annual support calculation. Check the applicable year’s decision and final settlement.",
        "年度支持计算方法，另核适用年度决定和最终结算单。"
      ]
    },
    "dispatch": {
      "publisher": "IPTO",
      "title": "Monthly Energy Bulletin, August 2026",
      "url": "https://www.admie.gr/sites/default/files/attached-files/type-file/2026/09/Energy_Report_202608_v1_en.pdf#page=30",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "Storage, Annex 3.1.1–2, current month and note",
      "access": "full-text",
      "scope": [
        "Storage portfolio injections and withdrawals, excluding pumped storage.",
        "储能组合注入及吸收电量，不含抽蓄。"
      ]
    },
    "october": {
      "publisher": "IPTO",
      "title": "Monthly Energy Bulletin, October 2026",
      "url": "https://www.admie.gr/sites/default/files/attached-files/type-file/2026/12/Energy_Report_202610_v1.1_en.pdf#page=25",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "Page 25, storage stations by size, total row and exclusion note",
      "access": "full-text",
      "scope": [
        "Net MW and GWh flows by direction, excluding pumped storage. Battery-only stock remains unconfirmed.",
        "不含抽蓄的分方向净功率与电量，纯电池装机规模另核。"
      ]
    },
    "queue": {
      "publisher": "ΥΠΕΝ",
      "title": "Πίνακες κατάταξης και όροι σύνδεσης έως 4.700 MW",
      "url": "https://ypen.gov.gr/epitachynetai-i-anaptyxi-tis-apothikefsis-energeias-anoigei-o-dromos-gia-erga-ischyos-4-700-mw/",
      "publishedOn": "2026-11-13",
      "checkedOn": "2026-12-21",
      "locator": "Transmission and distribution rankings and connection offer ceiling",
      "access": "full-text",
      "scope": [
        "Ranked applications and limits, with offers subject to priority.",
        "申请排序与可获接入条件的上限。"
      ]
    },
    "plants": {
      "publisher": "PPC",
      "title": "First four-hour battery in operation",
      "url": "https://www.ppcgroup.com/en/investor-relations/announcements/stock-news/stock-news-2026/the-first-four-hour-battery-energy-storage-system-in-greece-enters-operation/",
      "publishedOn": "2026-12-08",
      "checkedOn": "2026-12-21",
      "locator": "Opening bullets on Amyntaio and Ptolemaida",
      "access": "full-text",
      "scope": [
        "Operator-reported status, size and duration. Support rights remain unverified.",
        "业主披露的投运状态、规模和时长，补助资格另核。"
      ]
    }
  }
};
