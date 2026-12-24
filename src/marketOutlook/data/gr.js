export default {
  "marketId": "gr",
  "asOf": "2026-12-23",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Battery dispatch is rising as the next wave competes for connections",
    "电池调度量上升，新一批电站正在争抢接网资格"
  ],
  "headline": [
    "Greece doubled the grant per MW. The grant per MWh stayed flat. The first annual settlement will separate the best acquisitions.",
    "希腊四小时项目每 kWh 补助与两小时相同，首年清算单更能看出谁值得收购"
  ],
  "summary": [
    "At the minimum duration, the second and third tenders each provided €50 per kWh. The operating scheme settles against a group revenue benchmark and can require repayments. PPC now operates a 50 MW two-hour battery and a 50 MW four-hour battery.",
    "按最低时长折算，第二轮两小时和第三轮四小时项目的建设补助都是每 kWh 50 欧元。运营期按同组市场收入基准结算，项目可能收到补差，也可能需要返还。PPC 已有一座两小时和一座四小时电站投运，功率均为 50 MW。"
  ],
  "demandOutlook": [
    "About 7.77 GW entered the priority list for up to 4.7 GW of connection offers. I expect new entrants to depress the most popular evening prices. A battery that consistently outperforms its settlement group and retains support after a sale should fetch a premium.",
    "约 7.77 GW 的项目进入排序名单，运营方最多发出 4.7 GW 接网条件。我预计新站投产会先压低大家都在放电的晚峰价格。交易表现能持续跑赢同组基准、出售后又能保留支持资格的电站，将获得收购溢价。"
  ],
  "ownerCase": [
    "Cheap solar charging helps if the site can sell through the evening ramp. I would check the third and fourth hours as imports and nearby batteries increase, then reconcile the award’s annual adjustment once. Repeated repayments that absorb the extra trading margin would erase the acquisition premium.",
    "低价光伏电量要到晚高峰卖得出去才有价值。随着进口和周边电池增加，我会核对第三、第四小时的实际收入，再按中标批次计入一次年度结算调整。若连续退款抵消了新增交易利润，收购溢价也就消失了。"
  ],
  "investmentMeaning": [
    "Start the support clock on the licence date. Add the net annual adjustment once to actual market receipts and subtract any historic repayment still outstanding.",
    "从运营许可签发日计算剩余支持年限。把年度补差或返还计入电站实际市场净收入，再扣除交割时尚未结清的往年欠款。"
  ],
  "whatWouldChange": [
    "If repeated repayments absorb the trading advantage, I would withdraw the acquisition premium. Delays in new connections would improve the case for independent trading.",
    "若连续几轮返还吃掉交易优势，我会取消收购溢价。若新增接网普遍延期，我会转而看好独立交易项目。"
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
      "takeaway": ["Batteries are already shifting energy.","电池已在移峰。"],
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
      "takeaway": ["Ranked projects exceed the grid limit.","入围规模超过接网限额。"],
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
      "takeaway": ["The grant per unit of energy stays flat.","单位电量补助不变。"],
      "status": "observed",
      "reading": [
        "At minimum duration the grant stays at €50/kWh. The extra two hours earn their keep through dispatch and net annual settlement.",
        "按最低时长折算，两轮补助都为每 kWh 50 欧元。多装的两小时要靠额外调度和年度净结算收回成本。"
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
      "takeaway": ["Reconcile the annual adjustment once.","年度结算调整只计一次。"],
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
      "takeaway": ["Other sites can connect during construction.","施工期间对手可能率先并网。"],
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
      "takeaway": ["Support starts when the licence is issued.","支持期从取得许可起算。"],
      "status": "gap",
      "reading": [
        "The ten-year support clock starts at licensing. A buyer who takes over two years later is buying the remaining eight years, adjusted for any repayments.",
        "十年支持期从发证日开始。若买家两年后接手，能购买的就是余下八年的净支持，还要扣除尚待返还的款项。"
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
      "takeaway": ["Pumped storage also absorbs midday power.","抽蓄也能吸收午间电量。"],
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
