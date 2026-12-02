export default {
  "marketId": "de",
  "asOf": "2026-12-02",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Merchant build-out and competition for grid access",
    "市场化建设加速，并网容量竞争加剧"
  ],
  "headline": [
    "A German grid connection is worth what the site can earn once competing batteries arrive",
    "给德国并网权定价，要看同批电站投运后还能赚多少"
  ],
  "summary": [
    "Northern wind serves industrial demand in southern and western Germany. Winter flows can fill the north–south lines, forcing operators to turn generation down at one end and up at the other. Germany has one wholesale price zone, so congestion creates no separate north–south spot spread. Grid operators issued 54.2 GW of battery connection offers in 2025. Commissioning determines competition.",
    "德国的风电集中在北部，工业用电集中在南部和西部。冬季北方大风、南方负荷高时，南北线路容易满载，电网需要减少一端发电、增加另一端发电。德国使用统一批发电价区，这种拥堵不会直接产生可交易的南北现货价差。2025 年电网已发出 54.2 GW 电池并网要约，实际建成多少才决定竞争强度。"
  ],
  "demandOutlook": [
    "SuedLink can carry more northern wind south once built, changing where redispatch is needed. Storage can still shift midday solar into evening demand. As batteries enter together, buying and selling in the same hours can narrow spreads. For a two-hour battery, check whether its connection allows full charging and export in those hours.",
    "SuedLink 建成后可以把更多北方风电直接送往南方，改变哪些地方还需要电网付费调整发电。中午的光伏电量仍可以留到傍晚使用。若大批电池同期投运，它们会在相同的低价时段买电、相同的晚峰卖电，价差可能收窄。即使拿到并网要约，也要看是否允许在这些时段满功率充放电，才能判断两小时电池有多少可做的交易。"
  ],
  "investmentMeaning": [
    "Stress-test the acquisition and connection price against competing commissioning dates and lower spreads. Value a capacity award only at the site’s accredited volume and contract terms.",
    "以竞争项目投运和价差下降情景检验收购及接入价格，容量收入须按本项目认证容量和合同条款计入。"
  ],
  "whatWouldChange": [
    "Firm connection agreements converting to operation more slowly, sustained multi-hour spreads or a site-specific contract with qualifying derated capacity would alter the economics.",
    "若并网协议转为投运的速度放慢、多小时价差持续，或项目取得明确的折减容量合同，应重新评估收益。"
  ],
  "watch": [
    {
      "indicator": [
        "Connections energised versus offers",
        "实际送电容量与并网要约"
      ],
      "why": [
        "Shows when competing capacity can affect trading margins.",
        "判断竞争容量何时开始影响交易收益。"
      ]
    },
    {
      "indicator": [
        "Observed multi-hour spreads and reserve awards",
        "多小时实际价差与备用中标结果"
      ],
      "why": [
        "Tests whether a specified battery can retain margin after new entry.",
        "检验新增竞争后，特定时长电池还能留住多少收益。"
      ]
    }
  ],
  "facts": [
    {
      "id": "operating",
      "kind": "observed",
      "text": [
        "The regulator reported 1,292 operating batteries connected at medium voltage and above, about 3.6 GW net and 6 GWh.",
        "监管机构统计中压及以上在运电池1,292处，合计约3.6 GW净功率、6 GWh。"
      ],
      "period": [
        "20 August 2026 publication",
        "2026年8月20日公布"
      ],
      "sourceIds": [
        "grid"
      ]
    },
    {
      "id": "offers",
      "kind": "pipeline",
      "text": [
        "Networks issued 1,937 connection offers for 54.2 GW and 142.4 GWh during 2025, including offers for older applications.",
        "2025年全网发出1,937份并网要约，共54.2 GW、142.4 GWh，包含此前年度的申请。"
      ],
      "period": [
        "Calendar 2025",
        "2025自然年"
      ],
      "sourceIds": [
        "grid"
      ]
    },
    {
      "id": "pumped",
      "kind": "observed",
      "text": [
        "The regulator counted 28 operating pumped-storage plants with about 6.2 GW of power and 147 GWh of storage.",
        "监管机构统计28座在运抽蓄电站，功率约6.2 GW、储能量约147 GWh。"
      ],
      "period": [
        "20 August 2026 publication",
        "2026年8月20日公布"
      ],
      "sourceIds": [
        "grid"
      ]
    },
    {
      "id": "capacity",
      "kind": "award",
      "text": [
        "The first long-term capacity round received about 11,958 reduced MW in bids and awarded 5,160 reduced MW at an average €155,296 per reduced MW-year.",
        "首轮长时容量拍卖收到约11,958 MW折减容量的报价，授予5,160 MW折减容量，均价155,296欧元/折减MW年。"
      ],
      "period": [
        "Bids closed 8 September, results 3 November 2026",
        "2026年9月8日截标，11月3日公布结果"
      ],
      "sourceIds": [
        "awards"
      ]
    }
  ],
  "logics": [
    {
      "id": "L1",
      "status": "proxy",
      "reading": [
        "Variable wind and solar output creates opportunities to shift power between hours. The value depends on the spreads left at the site.",
        "风光出力波动带来跨时段套利机会，项目价值取决于本站投运后仍能抓住的价差。"
      ],
      "metric": [
        "Multi-hour residual-load ramps and realised spreads",
        "多小时净负荷爬坡和实际价差"
      ],
      "sourceIds": [
        "grid",
        "sim"
      ]
    },
    {
      "id": "L2",
      "status": "observed",
      "reading": [
        "Offers in the long-duration capacity auction exceeded procurement. Frequency services and energy trading each face a different pool of competitors.",
        "长时容量拍卖的报价量已超过采购量。调频和电能交易要分别看各自的竞争者。"
      ],
      "metric": [
        "Reduced MW offered, accepted and disqualified versus tender size",
        "折减后申报、中标、剔除功率和招标量"
      ],
      "sourceIds": [
        "awards"
      ]
    },
    {
      "id": "L3",
      "status": "proxy",
      "reading": [
        "In a replay of 2025 trading, adding 20 GW of two-hour batteries cut the average daily maximum 15-minute spread from €130 to €53/MWh. Achievable revenue also depends on charging and dispatch.",
        "按 2025 年交易回放，模拟新增 20 GW 两小时电池后，日内 15 分钟最大价差的全年均值从 130 降至 53 欧元/MWh。本站能赚多少还取决于实际充放电。"
      ],
      "metric": [
        "Achievable margin per usable MWh across feasible consecutive intervals",
        "按连续可执行时段计算的单位可用电量收益"
      ],
      "sourceIds": [
        "sim"
      ]
    },
    {
      "id": "L4",
      "status": "gap",
      "reading": [
        "Test the connection premium under narrower spreads. Include the site’s grid contribution and replacement schedule in its entry cost.",
        "先用价差收窄情景检验并网溢价，再把本站分摊的接网费和后续更换成本算进投资账。"
      ],
      "metric": [
        "Net settlements versus acquisition, connection and lifecycle costs",
        "实收净额与收购、接入和全寿命成本"
      ],
      "sourceIds": [
        "sim",
        "awards"
      ]
    },
    {
      "id": "L5",
      "status": "proxy",
      "reading": [
        "Connection offers can include several applications for the same project. Signed agreements, construction and energisation give a better picture of when rivals arrive.",
        "同一项目可能取得多处并网要约。判断竞争者何时入市，要看签约、开工和实际送电日期。"
      ],
      "metric": [
        "Energised MW by node and date versus connected rights",
        "按节点、日期核对在运MW与已签接入权"
      ],
      "sourceIds": [
        "grid"
      ]
    },
    {
      "id": "L6",
      "status": "proxy",
      "reading": [
        "Long-duration capacity contracts pay on accredited MW. Revenue depends on the site’s qualification, awarded terms and performance obligations.",
        "长时容量合同按折减后的认证兆瓦计费。收入取决于本站资格、中标条款和履约要求。"
      ],
      "metric": [
        "Accredited volume and retained annual contractual cash",
        "获认证功率与每年实际留存合同现金"
      ],
      "sourceIds": [
        "awards"
      ]
    },
    {
      "id": "L7",
      "status": "proxy",
      "reading": [
        "Pumped hydro can shift energy and conventional plants can supply firm capacity. Compare alternatives at the same duration and availability.",
        "抽蓄可做移峰，常规机组也能提供长时保供。要在相同出力时长和可用率下比较成本。"
      ],
      "metric": [
        "Peak-hour deliverable MWh and annual cost per dependable MW",
        "高峰可供电量和单位可靠MW年成本"
      ],
      "sourceIds": [
        "grid",
        "awards"
      ]
    }
  ],
  "sources": {
    "grid": {
      "publisher": "Bundesnetzagentur / SMARD",
      "title": "Status of battery storage applications in 2025/2026",
      "url": "https://www.smard.de/page/en/topic-article/5892/221346/developments-at-tsos-and-dsos",
      "publishedOn": "2026-08-20",
      "checkedOn": "2026-12-01",
      "locator": "Connection offers, multiple applications, current operating facilities and pumped storage",
      "access": "full-text",
      "scope": [
        "Commercial batteries at medium voltage and above, Germany-wide grid-offer survey.",
        "德国中压及以上商业电池与全国并网要约调查。"
      ]
    },
    "sim": {
      "publisher": "Fraunhofer ISE",
      "title": "Energy-Charts Data Platform Launches Price Simulator",
      "url": "https://www.ise.fraunhofer.de/en/press-media/press-releases/2026/energy-charts-data-platform-launches-price-simulator.html",
      "publishedOn": "2026-10-01",
      "checkedOn": "2026-12-01",
      "locator": "2025 replay with block bids and without cross-border trade, 20 GW / 40 GWh case",
      "access": "full-text",
      "scope": [
        "Research counterfactual using historical day-ahead bids.",
        "采用历史日前报价构建的研究反事实情景。"
      ]
    },
    "awards": {
      "publisher": "Bundesnetzagentur",
      "title": "Electricity Supply Security and Capacity Act — results of first auction for long-term capacity",
      "url": "https://www.bundesnetzagentur.de/SharedDocs/Pressemitteilungen/EN/2026/20261103_StromVKG.html",
      "publishedOn": "2026-11-03",
      "checkedOn": "2026-12-01",
      "locator": "Auction results, reduced MW and volume-weighted award price",
      "access": "full-text",
      "scope": [
        "German long-term capacity auction across eligible technologies.",
        "德国符合条件技术的长时容量拍卖。"
      ]
    }
  }
};
