export default {
  "marketId": "ro",
  "asOf": "2026-12-02",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Fast grid connections, with commercial qualification still catching up",
    "并网增长快，商业资格仍须逐站确认"
  ],
  "headline": [
    "Romania’s battery fleet is growing. Can balancing revenue per project hold up?",
    "罗马尼亚已有更多电池接网，单站平衡服务收入还能维持吗？"
  ],
  "summary": [
    "Wind-rich Dobrogea faces export limits. Solar lowers daytime prices, but dry, calm evenings can require costly imports. In summer 2026, constrained nuclear and hydro output pushed evening net imports briefly above 3 GW. Installed storage reached 1.16 GW and 2.31 GWh by October, increasing potential competition for balancing services.",
    "东南部多布罗加风电集中，部分线路已限制新电源外送。白天光伏能压低电价，枯水、少风的傍晚却可能要高价进口。2026 年夏季，核电和水电同时受限，最紧张的晚峰净进口一度超过 3 GW。到 10 月初，全国已装储能约 1.16 GW、2.31 GWh，更多电池也将陆续参与平衡服务竞价。"
  ],
  "demandOutlook": [
    "Batteries that can charge by day and reach load by evening can displace peak imports. A feasibility study puts the extra renewable export capability of one planned Dobrogea line at 273 MW or more. Stronger lines, recovering hydro and other batteries shorten those windows. Count evenings when both local supply and available imports are tight to judge recurring demand.",
    "能在白天充电、晚间把电送到用电区的电池，可以减少高峰进口。电网公司的可研预计，多布罗加一条新线建成后至少可多送出 273 MW 可再生电力。外送增多、水电来水恢复，或更多电池投运，都会缩短这类机会。比单次尖峰更能说明需求的，是一年里有多少个傍晚同时遇到本地供电偏紧、邻国可供电量也有限。"
  ],
  "investmentMeaning": [
    "Price an acquisition using its licensed import/export MW, reserve qualification and metered settlements. Verify the grant agreement, eligible costs and payment timing before crediting a capital subsidy.",
    "收购估值应以获许可双向功率、备用资格和实测结算为基础。将补贴计入前，应查验资助协议、合格支出及到账时点。"
  ],
  "whatWouldChange": [
    "If qualified supply grows faster than reserve purchases and the site’s net margin falls, its early scarcity value fades. Persistent evening dispatch after new batteries reach operation would support the opposite reading.",
    "若合格供给增速超过备用采购、单站净收益下降，早期稀缺价值将减弱。若大批电池投运后晚峰仍持续产生有偿调度，则需上调对该机会的判断。"
  ],
  "watch": [
    {
      "indicator": [
        "Installed, commercially licensed and reserve-qualified MW",
        "安装、商业许可及获备用资格的MW"
      ],
      "why": [
        "Only eligible sites with available energy compete for the same payment.",
        "具备资格且当时有可用电量的设施才会竞争同一笔收入。"
      ]
    },
    {
      "indicator": [
        "Evening spreads and accepted balancing bids after new connections",
        "新增接网后的晚峰价差及平衡中标"
      ],
      "why": [
        "Shows whether wholesale and reserve value survive additional supply.",
        "用于检验新增供给后现货和备用价值能否维持。"
      ]
    }
  ],
  "facts": [
    {
      "id": "installed",
      "kind": "observed",
      "text": [
        "Transelectrica reported 1,161.99 MW and 2,312.00 MWh installed in storage facilities.",
        "Transelectrica报告已安装储能设施1,161.99 MW、2,312.00 MWh。"
      ],
      "period": [
        "1 October 2026 stock, Q3 reporting package",
        "2026年10月1日存量，见三季报"
      ],
      "sourceIds": [
        "stock"
      ]
    },
    {
      "id": "connected",
      "kind": "observed",
      "text": [
        "Through 20 August, the operator recorded 2,514 MW of new generation and storage connections in 2026, including 663 MW of storage, 1,331 MW of solar and 496 MW of wind. The total includes testing and commercially licensed plants.",
        "截至8月20日，年内新增接网发电与储能共2,514 MW，其中储能663 MW、光伏1,331 MW、风电496 MW，包括测试中及已获商业许可的设施。"
      ],
      "period": [
        "2026 year to 20 August, restated in Q3 report",
        "2026年初至8月20日，三季报重述"
      ],
      "sourceIds": [
        "connections"
      ]
    },
    {
      "id": "scheme",
      "kind": "rule",
      "text": [
        "The European Commission approved €150 million of competitive investment aid for new standalone batteries. The scheme is intended to support at least 2,174 MWh.",
        "欧盟委员会批准竞争性投资补助1.5亿欧元，用于新增独立电池，计划支持至少2,174 MWh。"
      ],
      "period": [
        "State-aid decision of 6 March 2026",
        "2026年3月6日国家援助决议"
      ],
      "sourceIds": [
        "scheme"
      ]
    }
  ],
  "logics": [
    {
      "id": "L1",
      "status": "proxy",
      "reading": [
        "More wind and solar can increase balancing demand. Hydro and imports determine how much of the ramp is left for batteries.",
        "风光增加可能抬高调节需求。水电和进口电先能承担多少，决定剩下多少爬坡需求留给电池。"
      ],
      "metric": [
        "Hourly residual ramp and balancing activation by direction",
        "分时段、分方向的剩余爬坡及平衡调用"
      ],
      "sourceIds": [
        "connections",
        "stock"
      ]
    },
    {
      "id": "L2",
      "status": "gap",
      "reading": [
        "Installed batteries compete for a reserve product only when qualified, available and bidding in the same hours.",
        "已安装的电池要取得相应备用资格，并在同一时段可用、报价，才会与本站竞争。"
      ],
      "metric": [
        "Qualified and offered MW versus procured MW by reserve product",
        "按备用品种对比合格、报价与采购MW"
      ],
      "sourceIds": [
        "stock"
      ]
    },
    {
      "id": "L3",
      "status": "proxy",
      "reading": [
        "Portfolio MW and MWh hide site differences. Duration, two-way connection limits and reserve commitments set the usable trading window.",
        "全市场装机看不出单站能做什么。本站时长、双向接网功率和已承诺的备用容量决定剩余交易空间。"
      ],
      "metric": [
        "Metered charge/discharge and available MWh per committed MW",
        "实测充放电与每承诺MW可用电量"
      ],
      "sourceIds": [
        "stock"
      ]
    },
    {
      "id": "L4",
      "status": "gap",
      "reading": [
        "Deduct charging, imbalance charges, fees and degradation from settlement revenue before deciding what to pay for the project.",
        "先从电站结算收入里扣购电、偏差费用、服务费和衰减成本，再判断能付多少收购价。"
      ],
      "metric": [
        "Retained net settlements versus entry, augmentation and replacement",
        "留存结算净额与入场、补容及更换支出"
      ],
      "sourceIds": [
        "scheme",
        "stock"
      ]
    },
    {
      "id": "L5",
      "status": "observed",
      "reading": [
        "Connection statistics include batteries still in testing. Commercial authorisation and first market participation set the competitive start date.",
        "接网统计包含仍在测试的电池。取得商业许可并开始交易后，才会实际分走市场收入。"
      ],
      "metric": [
        "Grid test, commercial licence and service qualification dates",
        "并网测试、商业许可证及服务资格日期"
      ],
      "sourceIds": [
        "connections"
      ]
    },
    {
      "id": "L6",
      "status": "proxy",
      "reading": [
        "Grants support the initial investment. Model the payment timetable separately from operating income and the cash available for debt service.",
        "补贴支持初始投资。把实际到账进度与运营收入分开测算，再看项目有多少现金可还债。"
      ],
      "metric": [
        "Signed subsidy, reimbursable spend, payment dates and cash retained",
        "已签补助、可报销支出、支付日期及留存现金"
      ],
      "sourceIds": [
        "scheme"
      ]
    },
    {
      "id": "L7",
      "status": "proxy",
      "reading": [
        "Hydro, gas and imports can cover the same tight hours. Compare the MW each can sustain at the relevant location.",
        "水电、燃机和进口电都可能覆盖紧张时段。应比较各方案在目标节点能持续交付多少兆瓦。"
      ],
      "metric": [
        "Deliverable alternative MW and €/MWh in stressed hours",
        "紧张时段替代资源可交付MW及欧元/MWh成本"
      ],
      "sourceIds": [
        "stock",
        "connections"
      ]
    }
  ],
  "sources": {
    "stock": {
      "publisher": "Transelectrica",
      "title": "Quarterly report, January–September 2026",
      "url": "https://www.transelectrica.ro/documents/10179/25023482/Raport_ASF_T3_2026_RO.pdf/f0c95559-4c63-4829-af55-888e5bfe67e3",
      "publishedOn": "2026-11-13",
      "checkedOn": "2026-12-01",
      "locator": "Installed capacities, 1 October 2026, pp. 24–25",
      "access": "full-text",
      "scope": [
        "Romanian system operator’s installed-storage total, without a product-level qualification split.",
        "罗马尼亚系统运营商公布的安装储能总量，未按备用资格拆分。"
      ]
    },
    "connections": {
      "publisher": "Transelectrica",
      "title": "Raport trimestrial consolidat T3 2026",
      "url": "https://www.transelectrica.ro/documents/10179/25023482/Raport_consolidat_Transelectrica_Q3_2026.pdf/e9c77cfb-4b3b-4859-9246-feed1126c4a2",
      "publishedOn": "2026-11-13",
      "checkedOn": "2026-12-01",
      "locator": "p. 28, 20 August new-capacity announcement and operating stages",
      "access": "full-text",
      "scope": [
        "Year-to-date connections across storage and generation, also including testing.",
        "年内储能和发电新增接网，含测试阶段。"
      ]
    },
    "scheme": {
      "publisher": "European Commission",
      "title": "Commission approves €150 million Romanian State aid scheme for electricity storage",
      "url": "https://ec.europa.eu/commission/presscorner/api/files/document/print/es/ip_26_524/IP_26_524_EN.pdf",
      "publishedOn": "2026-03-06",
      "checkedOn": "2026-12-01",
      "locator": "p. 1, Romanian measure and competitive direct investment grants",
      "access": "full-text",
      "scope": [
        "Approved national aid framework and intended new standalone storage, prior to individual awards.",
        "国家援助框架及独立储能目标，早于单个项目授予。"
      ]
    }
  }
};
