export default {
  "marketId": "nem",
  "asOf": "2026-12-02",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Merchant spreads have narrowed as winter delivery risk has risen",
    "电池套利价差收窄，冬季保供更依赖项目按期交付"
  ],
  "headline": [
    "Winter supply in NSW and Victoria could tighten in 2029 if replacement projects run late",
    "替代电源若延期，新州和维州 2029 年冬季可能出现保供缺口"
  ],
  "summary": [
    "South Australian rooftop solar cuts daytime grid demand, then batteries discharge after sunset. Across the NEM, battery spreads fell from A$123/MWh in Q3 2025 to A$59/MWh in Q3 2026. The SA–NSW interconnector is commissioning. Even as cross-border capability grows, a distribution-connected South Australian sub-5 MW site’s evening sales depend on permitted distribution exports.",
    "南澳屋顶光伏压低了白天从电网购电的需求，日落后电池集中放电。整个 NEM 的电池平均充放电价差，从 2025 年第三季度的 123 降至 2026 年同期的 59 澳元/兆瓦时。南澳与新州的联络线已进入分阶段调试。即使州际输电能力提高，南澳接入配网的小于 5 MW 电站在晚峰能卖多少电，仍取决于本地配网允许的送出功率。"
  ],
  "demandOutlook": [
    "NSW and Victoria face winter reliability risk. Snowy 2.0 now plans staged commissioning from March to September 2029. AEMO projects potential winter 2029 gaps if projects slip, while on-time government-backed supply and transmission keep reliability within standard. Sustained winter delivery matters more here than a single summer evening price.",
    "新州和维州面对的是冬季保供。Snowy 2.0 抽蓄机组现计划在 2029 年 3 至 9 月分批调试。AEMO 预计，若替代电源和输电工程延期，两州在 2029 年冬季可能出现缺口。若政府支持的项目按期投运，仍可满足可靠性标准。对储能而言，能否在冬季连续供电，比某个夏日晚峰的价格更重要。"
  ],
  "investmentMeaning": [
    "Price the winter service a buyer will contract. Use local dispatch, usable MWh and grid access to test how much of it the battery can actually supply.",
    "先确定买方愿意采购的冬季保供服务，再用本地调度、可用电量和接网条件验证项目能交付多少。"
  ],
  "whatWouldChange": [
    "Faster transmission or pumped-hydro commissioning, new batteries reaching full output, or slower load growth would reduce the remaining need. Further delays would extend it.",
    "输电、抽蓄和其他电池提前投运，或负荷增长放缓，都会缩小剩余需求。持续延误则会延长窗口。"
  ],
  "watch": [
    {
      "indicator": [
        "Winter commissioning dates in NSW and Victoria",
        "新南威尔士与维多利亚的冬季投运进度"
      ],
      "why": [
        "Track usable MW and MWh before the winter peak.",
        "核实冬季高峰前真正可用的功率和电量。"
      ]
    },
    {
      "indicator": [
        "Discharge and recharge windows at the connection point",
        "接网点的放电和补电窗口"
      ],
      "why": [
        "A long shortage can leave a short-duration asset empty before the peak ends.",
        "紧张时段持续过长，电池可能在高峰结束前耗尽电量。"
      ]
    }
  ],
  "facts": [
    {
      "id": "spread",
      "kind": "observed",
      "text": [
        "Fleet-average battery spread fell from A$123/MWh to A$59/MWh year on year.",
        "电池整体平均充放电价差从123澳元/兆瓦时降至59澳元/兆瓦时。"
      ],
      "period": [
        "Q3 2025 to Q3 2026, NEM-wide",
        "2025年第三季度至2026年第三季度，全市场"
      ],
      "sourceIds": [
        "qed"
      ]
    },
    {
      "id": "queue",
      "kind": "pipeline",
      "text": [
        "AEMO counted 44.7 GW of storage classified in its battery connection pipeline. Projects were at different stages.",
        "AEMO归入电池并网管线的项目共44.7吉瓦，仍处于不同开发阶段。"
      ],
      "period": [
        "September 2026, NEM connections in progress",
        "2026年9月，全市场推进中的并网项目"
      ],
      "sourceIds": [
        "qed"
      ]
    },
    {
      "id": "hydro",
      "kind": "pipeline",
      "text": [
        "The developer now expects six Snowy 2.0 units to commission progressively from March to September 2029.",
        "发起方现计划Snowy 2.0六台机组于2029年3至9月分批调试。"
      ],
      "period": [
        "Schedule reported 1 December 2026, six pumped-hydro units",
        "2026年12月1日报告，六台抽蓄机组"
      ],
      "sourceIds": [
        "decEso"
      ]
    },
    {
      "id": "adequacy",
      "kind": "forecast",
      "text": [
        "With historical delivery delays, AEMO forecasts NSW and Victorian gaps in winters 2029 and 2030. With government-backed developments on time, every region meets the standard in 2028/29 and 2029/30.",
        "按历史延误推算，新南威尔士和维多利亚在2029、2030年冬季有缺口；按政府支持项目准时交付推算，2028/29和2029/30两个年度各区域均达标。"
      ],
      "period": [
        "December 2026 update, two planning assessments",
        "2026年12月更新，两种规划情景"
      ],
      "sourceIds": [
        "decEso"
      ]
    }
  ],
  "logics": [
    {
      "id": "L1",
      "status": "proxy",
      "reading": [
        "NSW and Victoria could need winter cover in 2029 if replacement supply is late. The length of a low-wind, low-solar period matters as much as peak MW.",
        "替代电源若延期，新州和维州 2029 年冬季可能缺电。除了峰值功率，还要看低风低光会持续多久。"
      ],
      "metric": [
        "Regional winter unserved energy and consecutive shortage hours",
        "分区冬季未满足电量及连续短缺小时"
      ],
      "sourceIds": [
        "decEso"
      ]
    },
    {
      "id": "L2",
      "status": "proxy",
      "reading": [
        "Only batteries ready in the same region and hours compete for the same revenue. Separate operating projects from the connection queue.",
        "同一区域、同一时段能出力的电站才会争夺同一笔收入。近期竞争先看已投运电站和在建项目。"
      ],
      "metric": [
        "Qualified offers divided by required MW for each frequency service",
        "各调频品种合格报价容量与采购量之比"
      ],
      "sourceIds": [
        "qed"
      ]
    },
    {
      "id": "L3",
      "status": "proxy",
      "reading": [
        "Test trading and frequency services on one dispatch schedule. Connection limits and opportunities to recharge cap what the site can sell.",
        "把套利和调频放进同一套调度计划。接网功率和两次放电之间能否补电，决定两项收入能赚多少。"
      ],
      "metric": [
        "Delivered MWh by site, duration and state of charge",
        "按站点、时长和荷电状态核算交付电量"
      ],
      "sourceIds": [
        "qed",
        "decEso"
      ]
    },
    {
      "id": "L4",
      "status": "gap",
      "reading": [
        "Price the site on achievable spreads after losses and cycling costs. Include grid works and augmentation before setting the purchase price.",
        "用本站实际能取得的价差扣除损耗和循环成本，再把接网工程、后续补容计入买入价测算。"
      ],
      "metric": [
        "Cash retained after charging, fees, full entry cost and replacement",
        "扣除购电、费用、全部进入成本及更换成本后的留存现金"
      ],
      "sourceIds": [
        "qed",
        "gencost"
      ]
    },
    {
      "id": "L5",
      "status": "observed",
      "reading": [
        "Snowy 2.0’s full commissioning moved from December 2028 to September 2029. That changes the timing of competing supply in winter.",
        "Snowy 2.0 全量调试由 2028 年 12 月推迟至 2029 年 9 月，改变了冬季替代供给到位的时点。"
      ],
      "metric": [
        "Firm connection milestones, retirements and competing commissioning dates",
        "确认的并网节点、退役与竞争项目投运日期"
      ],
      "sourceIds": [
        "decEso"
      ]
    },
    {
      "id": "L6",
      "status": "gap",
      "reading": [
        "A winter shortage becomes contracted income only when a buyer pays for deliverable cover. Match the payment to the site’s obligation.",
        "冬季保供要变成合同收入，需要有买方为约定时段的可交付容量付款。估值时对齐付款条件和交付义务。"
      ],
      "metric": [
        "Executed toll or service contract, availability penalties and debt coverage",
        "已签包销或服务合同、可用率扣罚及偿债覆盖"
      ],
      "sourceIds": [
        "decEso"
      ]
    },
    {
      "id": "L7",
      "status": "proxy",
      "reading": [
        "Pumped hydro, interconnectors and demand response can cover part of a winter shortfall. Compare what reaches the region for the full event.",
        "抽蓄、跨区输电和需求响应都能缓解冬季缺口。比较它们在整个紧张时段能送到该地区多少电。"
      ],
      "metric": [
        "Cost per firm MW delivered through the same winter event",
        "同一次冬季紧张事件下每兆瓦可靠出力成本"
      ],
      "sourceIds": [
        "decEso",
        "gencost"
      ]
    }
  ],
  "sources": {
    "qed": {
      "publisher": "AEMO",
      "title": "Quarterly Energy Dynamics Q3 2026, revised edition",
      "url": "https://www.aemo.com.au/-/media/files/major-publications/qed/2026/qed-q3-2026.pdf?hash=03B291B360CA7AD9F7443A500E440D70&rev=7c3f63fb169b4f8fb54384ee30563016&sc_lang=en",
      "publishedOn": "2026-11-06",
      "checkedOn": "2026-12-01",
      "locator": "Figures 56 and 107 and the commentary on battery revenue and ancillary services",
      "access": "full-text",
      "scope": [
        "Fleet-level market outcomes in the NEM and WEM, July to September 2026",
        "2026年7至9月澳洲国家电力市场及西澳批发市场的电池整体交易表现"
      ]
    },
    "decEso": {
      "publisher": "AEMO",
      "title": "December update to the 2026 National Electricity Market Electricity Statement of Opportunities",
      "url": "https://www.aemo.com.au/-/media/files/electricity/nem/planning_and_forecasting/nem_esoo/2026/december-2026-update-to-the-2026-esoo.pdf?rev=e56d03c6bde745d1be67356936ed81f8&sc_lang=en",
      "publishedOn": "2026-12-01",
      "checkedOn": "2026-12-01",
      "locator": "Executive summary, sections 1.2, 2.1–2.4 and Table 1",
      "access": "full-text",
      "scope": [
        "Two reliability assessments with different project sets and delivery dates",
        "项目覆盖范围与交付日期不同的两种可靠性情景"
      ]
    },
    "gencost": {
      "publisher": "CSIRO and AEMO",
      "title": "GenCost 2025–26 final report",
      "url": "https://www.csiro.au/-/media/Energy/GenCost-2025-26-Final/GenCost_2025-26_Final_Report_20260715.pdf",
      "publishedOn": "2026-07-15",
      "checkedOn": "2026-12-01",
      "locator": "Technology capital costs and assumptions for generation and storage",
      "access": "full-text",
      "scope": [
        "Australian technology cost benchmarks",
        "澳洲发电与储能技术成本基准"
      ]
    }
  }
};
