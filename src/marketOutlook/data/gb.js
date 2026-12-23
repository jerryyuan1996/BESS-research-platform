export default {
  "marketId": "gb",
  "asOf": "2026-12-22",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Established fleet, crowded grid queue",
    "存量电池已成规模，并网排队拥挤"
  ],
  "headline": [
    "The UK has paused Gate 2 Phase 2 offers. Distinguish existing rights from offers still to be issued.",
    "英国暂停 Gate 2 第二阶段要约，区分已有并网权和仍待发出的要约。"
  ],
  "summary": [
    "Scottish wind serves demand farther south. In windy hours the B6 boundary can limit exports into England. On 24 November 2026, constraints across Great Britain kept about 6.9 GW out of the available margin. An importing area can be short even with ample national supply. Batteries north of a bottleneck can absorb wind, while those south can support load. Ofgem counted 7 GW operating in September and 83 GW in the prioritised connection queue, much of it still to be delivered.",
    "苏格兰风电多，用电中心偏南。大风时，连接苏格兰与英格兰的 B6 输电通道容易满载。2026 年 11 月 24 日，英国全网多处线路受限，约 6.9 GW 发电容量无法计入当时的可用裕度。全国电量看似充足，受电地区仍可能缺电。这时，线路北侧的电池可以充电接住风电，南侧的电池则可以放电补足供应。Ofgem 在同年 9 月统计已有约 7 GW 电池在运，另有 83 GW 进入优先并网队列，后者仍要等项目真正建成。"
  ],
  "demandOutlook": [
    "If wind arrives before new lines, paid dispatch can grow on either side. Reinforcement or competing batteries can shorten those windows. Value a site using dispatch hours and payments on its side of the bottleneck.",
    "如果风电比输电扩建更早投产，两侧都可能增加有偿调度。反过来，新线路送电或同侧电池集中投运，窗口就会缩短。估算一个站点能赚多少，应先看瓶颈哪一侧需要它、一天中何时需要它，再看同侧电站实际获得的调度次数和收入。"
  ],
  "investmentMeaning": [
    "Value the signed import/export rights and the site’s accepted dispatch against its connection premium, charging costs and lifecycle spend. Separate contracted capacity from merchant dispatch.",
    "按已签充放电权、实际获调记录和合同容量估值，再扣并网溢价、充电及全寿命成本；容量合同与市场调度应分别核算。"
  ],
  "whatWouldChange": [
    "Sustained local dispatch after reinforcements, or a binding locational procurement rule with meaningful awards, would strengthen the case. Competitors reaching operation before the site would weaken it.",
    "扩容后当地仍持续获调，或按节点采购正式实施且有实际中标，将增强判断。若同区域竞争项目率先投运，项目吸引力会下降。"
  ],
  "watch": [
    {
      "indicator": [
        "Accepted local dispatch and constraint hours",
        "节点实际获调与受限小时"
      ],
      "why": [
        "Shows which side needs injection or charging and how often it is paid.",
        "可辨别受限线路哪一侧需要放电或充电，以及实际付费频率。"
      ]
    },
    {
      "indicator": [
        "Competitor energisation and grid reinforcement dates",
        "同区对手送电与输电扩容时间"
      ],
      "why": [
        "Changes the local competition and the duration of congestion.",
        "决定竞争何时加剧、阻塞能维持多久。"
      ]
    }
  ],
  "facts": [
    {
      "id": "gate2",
      "kind": "rule",
      "text": [
        "The UK requested a pause on preparing and issuing Gate 2 Phase 2 offers. Phase 1 offers remain unaffected, including dates after 2030.",
        "英国要求暂停编制和发出 Gate 2 第二阶段要约。第一阶段要约不受影响，包括约定在 2030 年后接网的项目。"
      ],
      "period": [
        "18 December 2026",
        "2026 年 12 月 18 日"
      ],
      "sourceIds": [
        "gate2"
      ]
    },
    {
      "id": "queue",
      "kind": "pipeline",
      "text": [
        "Ofgem reported approximately 7 GW operational and 83 GW prioritised in the reformed battery queue.",
        "Ofgem称约7 GW电池已投运，另有83 GW进入改革后的优先并网队列。"
      ],
      "period": [
        "17 September 2026 briefing",
        "2026年9月17日通报"
      ],
      "sourceIds": [
        "queue"
      ]
    },
    {
      "id": "range",
      "kind": "forecast",
      "text": [
        "Government’s 2030 ambition was 23–27 GW of grid-scale batteries.",
        "政府提出2030年电网侧电池规模目标为23—27 GW。"
      ],
      "period": [
        "2030 policy range, published 16 April 2026",
        "2030年政策区间，2026年4月16日公布"
      ],
      "sourceIds": [
        "range"
      ]
    },
    {
      "id": "constraint",
      "kind": "observed",
      "text": [
        "Transmission limits excluded about 6,900 MW of generation from the available national margin on 24 November.",
        "11月24日，受输电限制，约6,900 MW发电容量无法计入当时可用的电力裕度。"
      ],
      "period": [
        "24 November 2026, reported 30 November",
        "2026年11月24日事件，11月30日披露"
      ],
      "sourceIds": [
        "constraint"
      ]
    },
    {
      "id": "reserve",
      "kind": "rule",
      "text": [
        "NESO opened consultation on locational procurement of response and reserve on 20 November. Responses are due on 8 January 2027.",
        "NESO于11月20日就响应及备用按区位采购征求意见，截止日为2027年1月8日。"
      ],
      "period": [
        "20 November 2026–8 January 2027 consultation",
        "2026年11月20日至2027年1月8日征询期"
      ],
      "sourceIds": [
        "reserve"
      ]
    }
  ],
  "logics": [
    {
      "id": "L1",
      "status": "observed",
      "reading": [
        "Transmission constraints can leave generation on the wrong side of a bottleneck. A battery is most useful where it can charge or discharge on the side that needs it.",
        "输电受限时，有电的地方未必能送到缺电的地方。电站接在瓶颈哪一侧，决定充放电能解决什么问题。"
      ],
      "metric": [
        "Constrained generation MW, by boundary and hour",
        "分边界、分时段的受限发电功率"
      ],
      "sourceIds": [
        "constraint"
      ]
    },
    {
      "id": "L2",
      "status": "proxy",
      "reading": [
        "Reserve competition varies by product and hour. Compare bids and awards for the product the battery can actually provide.",
        "英国备用服务要分品种、分时段看竞争。比较本站能提供的产品有多少报价、多少实际中标。"
      ],
      "metric": [
        "Offered and accepted MW per reserve service and interval",
        "分备用品种和时段的申报及中标MW"
      ],
      "sourceIds": [
        "eac"
      ]
    },
    {
      "id": "L3",
      "status": "proxy",
      "reading": [
        "Charging and upward reserve can compete for the same connection and stored energy. Check both against the dispatch record.",
        "充电计划和向上备用可能争用同一接点和电量。把两者放回实际调度时段，核算能同时交付多少。"
      ],
      "metric": [
        "Simultaneous reserved MW, MWh headroom and metered dispatch",
        "同一时段承诺功率、可用电量和实测出力"
      ],
      "sourceIds": [
        "eac",
        "constraint"
      ]
    },
    {
      "id": "L4",
      "status": "gap",
      "reading": [
        "For a given connection, deduct charging bills, trading fees and replacement costs from income before pricing the grid premium.",
        "给并网权付溢价前，先从本站收入里扣掉购电账单、交易服务费和设备更换成本。"
      ],
      "metric": [
        "Metered receipts net of charging and fees versus total entry and lifecycle spend",
        "实收扣充电及费用后，对照入场与全寿命支出"
      ],
      "sourceIds": [
        "eac"
      ]
    },
    {
      "id": "L5",
      "status": "proxy",
      "reading": [
        "Priority in the connection queue still leaves construction and energisation ahead. Local transmission reinforcement could arrive first.",
        "拿到优先并网顺序后还要施工、送电。同区输电扩建若先投运，原有瓶颈收益可能缩短。"
      ],
      "metric": [
        "Signed import/export dates versus local competitor and reinforcement dates",
        "已签充放电接入日、同区竞争项目和扩容日期"
      ],
      "sourceIds": [
        "queue",
        "constraint"
      ]
    },
    {
      "id": "L6",
      "status": "proxy",
      "reading": [
        "Location-specific procurement is still under consultation. Today’s bankable income comes from the toll, floor or revenue share the site has signed.",
        "按区位采购仍在征询。近期可锁定的收入要看本站已签的包租、保底或分成条款。"
      ],
      "metric": [
        "Effective service terms and cash retained under the signed agreement",
        "已生效服务条款与已签协议下的留存现金"
      ],
      "sourceIds": [
        "reserve"
      ]
    },
    {
      "id": "L7",
      "status": "proxy",
      "reading": [
        "Transmission upgrades and redispatch can relieve the same constraint. A battery’s advantage depends on cost and how quickly it can connect.",
        "输电扩容和调整机组调度也能缓解同一瓶颈。电池能否占优，取决于成本和投运速度。"
      ],
      "metric": [
        "Cost per constrained MWh relieved and earliest delivery",
        "每缓解1 MWh受限电量的成本及最早投用日"
      ],
      "sourceIds": [
        "constraint"
      ]
    }
  ],
  "sources": {
    "gate2": {
      "publisher": "UK Government",
      "title": "Gate 2 Phase 2 reset",
      "url": "https://www.gov.uk/government/publications/open-letter-on-connections-reform-gate-2-phase-2-reset",
      "publishedOn": "2026-12-18",
      "checkedOn": "2026-12-22",
      "locator": "Details, paragraphs 1–2",
      "access": "full-text",
      "scope": [
        "The UK requested a pause on preparing and issuing Gate 2 Phase 2 offers. Phase 1 offers remain unaffected, including dates after 2030.",
        "英国要求暂停编制和发出 Gate 2 第二阶段要约。第一阶段要约不受影响，包括约定在 2030 年后接网的项目。"
      ]
    },
    "queue": {
      "publisher": "Ofgem",
      "title": "Ofgem moves to free up grid capacity by tackling excess battery projects",
      "url": "https://www.ofgem.gov.uk/press-release/ofgem-moves-free-grid-capacity-tackling-excess-battery-projects",
      "publishedOn": "2026-09-17",
      "checkedOn": "2026-12-01",
      "locator": "Notes to editors, 83 GW prioritised and 7 GW operational",
      "access": "full-text",
      "scope": [
        "GB battery status at the September briefing.",
        "英国9月通报时点的电池状态。"
      ]
    },
    "range": {
      "publisher": "DESNZ and Ofgem",
      "title": "Open letter on connections reform delivery",
      "url": "https://www.gov.uk/government/publications/connections-reform-delivery-update-and-battery-capacity/open-letter-from-desnz-and-ofgem-on-connections-reform-delivery",
      "publishedOn": "2026-04-16",
      "checkedOn": "2026-12-01",
      "locator": "Battery capacity and Clean Power 2030 range",
      "access": "full-text",
      "scope": [
        "Government ambition for grid-scale batteries in Great Britain.",
        "英国电网侧电池政策目标。"
      ]
    },
    "constraint": {
      "publisher": "NESO",
      "title": "Why have we seen more electricity notices and higher balancing costs?",
      "url": "https://www.neso.energy/news/why-have-we-seen-more-electricity-notices-and-higher-balancing-costs",
      "publishedOn": "2026-11-30",
      "checkedOn": "2026-12-01",
      "locator": "Getting electricity to where it is needed, 24 November example",
      "access": "full-text",
      "scope": [
        "GB generation excluded from a specific operational margin calculation.",
        "英国特定时点裕度测算中受限的发电功率。"
      ]
    },
    "reserve": {
      "publisher": "NESO",
      "title": "Response and Reserve — Article 18 consultation",
      "url": "https://www.neso.energy/industry-information/balancing-services/response-and-reserve",
      "publishedOn": "2026-11-20",
      "checkedOn": "2026-12-01",
      "locator": "Latest news, 20 November 2026",
      "access": "full-text",
      "scope": [
        "Proposed GB procurement and performance changes.",
        "英国有关采购及履约规则的提案。"
      ]
    },
    "eac": {
      "publisher": "NESO",
      "title": "EAC Auction Results",
      "url": "https://www.neso.energy/data-portal/eac-auction-results",
      "publishedOn": null,
      "checkedOn": "2026-12-01",
      "locator": "Daily buy orders, sell orders and results by unit",
      "access": "full-text",
      "scope": [
        "GB response and reserve auction publications, with daily files from 5 May 2026.",
        "英国响应及备用竞拍数据，2026年5月5日起增设逐日文件。"
      ]
    }
  }
};
