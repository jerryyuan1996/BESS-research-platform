export default {
  "marketId": "jp_hokkaido",
  "asOf": "2026-12-02",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Local charging rights determine access to surplus power",
    "接网点的充电权限决定能否消纳富余电量"
  ],
  "headline": [
    "Hokkaido batteries can have permission to discharge while facing limits on charging",
    "北海道站点即使获准放电，也要单独核实充电限制"
  ],
  "summary": [
    "Hokkaido peaks in winter and has surplus renewables in other hours. Wind and solar curtailment reached 2.79% in April–July 2026. Some substations can accept exports from a battery yet have less room for charging. In October 2026, 28 grid areas qualified for earlier connection subject to charging controls. An export approval alone does not establish whether a battery can fill during cheap or windy hours.",
    "北海道冬季用电高，其他时段也会出现风光富余。2026 年 4—7 月，全区风光限发率达 2.79%。部分变电站有余量让电池放电，却没有同等余量让它从电网充电。2026 年 10 月，可在接受限充条件后争取提前接入的范围扩大到 28 个电网区域。一个站点即使获准送电，也要核对能否在低价或大风时段把电充满。"
  ],
  "demandOutlook": [
    "The Honshu link is planned to rise from 900 to 1,200 MW in March 2028. Greater exports during surplus and imports during scarcity can compress both ends of the spread. Sites need charging access ahead of winter peaks or reserve calls.",
    "北海道与本州的跨海联络线计划在 2028 年 3 月从 900 MW 扩至 1,200 MW。富余时可多外送，紧张时也可多进口，原有的充放电价差可能两头收窄。能消纳本地富余电、又能在冬季高峰或备用调用前充足电的站点，更有机会维持收入。"
  ],
  "investmentMeaning": [
    "Obtain the site’s import restrictions, timing of grid works and export rights in writing. Simulate dispatch across restricted hours before valuing a regional price spread.",
    "书面确认限充安排、电网工程时点和放电权限，再将受限时段带入调度测算，判断区域价差中有多少可以取得。"
  ],
  "whatWouldChange": [
    "Earlier interconnector expansion, slower factory load ramp or tighter charge controls can reduce capture. Delayed transmission or firmer local charging rights can improve it.",
    "对外通道提前增容、工业负荷爬坡偏慢或限充加严，均可能压低可得收益。输电延误或本地充电权限改善则可能提高收益。"
  ],
  "watch": [
    {
      "indicator": [
        "Charging MW available by half-hour and substation",
        "各变电站每半小时可用充电功率"
      ],
      "why": [
        "The ability to charge during the cheap hours sets the energy available for sale.",
        "能否在低价时段充电，决定高价时段有多少电可卖。"
      ]
    },
    {
      "indicator": [
        "Actual transfer capability and industrial load ramp",
        "联络线实际可用能力及工业负荷爬坡"
      ],
      "why": [
        "Either change can shift local purchase and sale prices.",
        "两者都会改变当地的买电和卖电价格。"
      ]
    }
  ],
  "facts": [
    {
      "id": "curtailment",
      "kind": "observed",
      "text": [
        "Renewable curtailment across all solar and wind facilities was 64.9 GWh, or 2.79% of potential generation.",
        "区域内全体风光机组限发64.9吉瓦时，占潜在发电量的2.79%。"
      ],
      "period": [
        "April–July 2026 actual, Hokkaido area",
        "2026年4至7月实绩，北海道区域"
      ],
      "sourceIds": [
        "hokcurt"
      ]
    },
    {
      "id": "annual",
      "kind": "forecast",
      "text": [
        "The October revision put full-year FY2026 curtailment at 1.44%, or 94.7 GWh.",
        "10月修订预计2026财年全年限发率为1.44%，限发电量94.7吉瓦时。"
      ],
      "period": [
        "FY ending March 2027, all Hokkaido wind and solar",
        "截至2027年3月的财年，北海道全区域风光"
      ],
      "sourceIds": [
        "hokcurt"
      ]
    },
    {
      "id": "controlled-systems",
      "kind": "rule",
      "text": [
        "The scope of early connections with charging control expanded from 27 to 28 grid systems. Entries include systems due to energise in future years.",
        "限充条件下可提前接网的范围从27个增至28个电网区域，其中包括未来才投运的区域。"
      ],
      "period": [
        "23 October 2026, grid areas eligible for the scheme",
        "2026年10月23日，适用该机制的电网区域"
      ],
      "sourceIds": [
        "hokcharge"
      ]
    },
    {
      "id": "interconnector",
      "kind": "pipeline",
      "text": [
        "The Hokkaido–Honshu interconnector is planned to rise from 900 MW to 1,200 MW by the end of FY2027.",
        "北海道—本州联络线计划在2027财年末由900兆瓦增至1,200兆瓦。"
      ],
      "period": [
        "26 November 2026 plan, target March 2028",
        "2026年11月26日计划，目标2028年3月"
      ],
      "sourceIds": [
        "jpgrid",
        "hoksupply"
      ]
    },
    {
      "id": "balancing-cap",
      "kind": "rule",
      "text": [
        "The settlement cap for primary, secondary-1 and composite balancing fell from ¥15 to ¥10 per ΔkW per 30 minutes. Other products have separate rules.",
        "一次、二次①及复合调节品种的结算上限由每半小时每ΔkW 15日元降至10日元，其他品种另有规定。"
      ],
      "period": [
        "From 1 September 2026, three EPRX products nationwide",
        "2026年9月1日起，日本全国三个EPRX品种"
      ],
      "sourceIds": [
        "eprx"
      ]
    }
  ],
  "logics": [
    {
      "id": "L1",
      "status": "observed",
      "reading": [
        "The Iwamatsu 66 kV line caused local curtailment every day in September. A battery helps only if its connection can charge on the constrained side.",
        "岩松 66 千伏线路在 9 月每天都曾因局部拥塞限发。电池要接在合适一侧，并能在限发时充电，才帮得上忙。"
      ],
      "metric": [
        "Substation import headroom, local net load and consecutive surplus hours",
        "站点充电余量、当地净负荷及连续富余时长"
      ],
      "sourceIds": [
        "hokcurt",
        "hokcharge",
        "hoklocal"
      ]
    },
    {
      "id": "L2",
      "status": "proxy",
      "reading": [
        "The 28 early-connection areas identify grid access options. Competition comes from stations that actually connect and qualify for the same service.",
        "28 个可提前接入区域代表并网机会。实际竞争来自已经接网、能参与同一服务的电站。"
      ],
      "metric": [
        "Accredited local offers versus purchased MW by product and half-hour",
        "各半小时、各品种的本地合格报价与采购量"
      ],
      "sourceIds": [
        "hokcharge",
        "eprxdata",
        "eprx"
      ]
    },
    {
      "id": "L3",
      "status": "proxy",
      "reading": [
        "Charging restrictions can leave the battery short of energy at the evening peak even when export rights are available.",
        "即使获准向电网放电，低价时段限充也可能让电站到晚高峰时无电可卖。"
      ],
      "metric": [
        "Hokkaido half-hour prices filtered by permitted import and usable MWh",
        "按允许充电功率及可用电量筛选北海道半小时价格"
      ],
      "sourceIds": [
        "jepx",
        "hokcharge"
      ]
    },
    {
      "id": "L4",
      "status": "gap",
      "reading": [
        "Test revenue after missed charging hours, connection costs and battery replacement. Use financing terms to calculate the shareholder return separately.",
        "先扣掉限充损失、接网费和电芯更换成本，再单独带入融资条件，算股东能分回多少。"
      ],
      "metric": [
        "Cash after charging restrictions, fees, purchase price and augmentation",
        "扣除限充损失、费用、项目买价与补容后的现金"
      ],
      "sourceIds": [
        "hokcharge",
        "jepx",
        "jprefund"
      ]
    },
    {
      "id": "L5",
      "status": "proxy",
      "reading": [
        "Some early-connection areas still depend on new grid works. Their energisation dates determine how long an early entrant can trade ahead of rivals.",
        "部分提前接网区域还要等电网工程送电。工程日期决定本站能否先投运，以及能领先对手多久。"
      ],
      "metric": [
        "Energisation of the receiving substation and interconnector versus project start",
        "接入变电站、联络线的投运时间与项目商运日对照"
      ],
      "sourceIds": [
        "hokcharge",
        "jpgrid"
      ]
    },
    {
      "id": "L6",
      "status": "observed",
      "reading": [
        "Long-term auction awards limit retained merchant earnings through the return of roughly 90% of eligible net revenue from other markets.",
        "长期拍卖中标后，其他市场符合条件的净收益约九成要返还。应按可留存份额估算市场化收入。"
      ],
      "metric": [
        "Eligible income less allowable costs, refund schedule and signed capacity payment",
        "合资格收入减允许成本、各档返还比例及合同容量费"
      ],
      "sourceIds": [
        "jprefund",
        "jpterms",
        "ltdanov"
      ]
    },
    {
      "id": "L7",
      "status": "proxy",
      "reading": [
        "More interconnection with Honshu can export surplus power and import electricity at peak. Compare the transfer capacity available during the same hours.",
        "对本州联络线扩容后，既能外送富余电，也能在紧张时输入电。替代作用取决于同一时段可用的输电功率。"
      ],
      "metric": [
        "Cost per local MWh from transfers, flexible industrial load or a charged battery",
        "跨区输电、可调工业负荷和已充电电池交付同地电量的单位成本"
      ],
      "sourceIds": [
        "jpgrid",
        "hokcurt",
        "hoksupply"
      ]
    }
  ],
  "sources": {
    "hokcurt": {
      "publisher": "Hokkaido Electric Power Network",
      "title": "Revised FY2026 renewable output-control outlook",
      "url": "https://www.hepco.co.jp/network/renewable_energy/output_control/constraints/pdf/calculation_result_short2026.pdf",
      "publishedOn": "2026-10-06",
      "checkedOn": "2026-12-01",
      "locator": "Pages 3 and 5, all-facilities column",
      "access": "full-text",
      "scope": [
        "Hokkaido area solar and wind, April–July actual and full-year forecast",
        "北海道全区域风光，4至7月实绩及全年预测"
      ]
    },
    "hokcharge": {
      "publisher": "Hokkaido Electric Power Network",
      "title": "Expansion of the charge-controlled battery connection scheme",
      "url": "https://www.hepco.co.jp/network/info/info2026/1253223_2078.html",
      "publishedOn": "2026-10-23",
      "checkedOn": "2026-12-01",
      "locator": "Notice and attached list of eligible systems",
      "access": "full-text",
      "scope": [
        "Grid areas where an early battery connection may require charging control",
        "可在限制充电条件下提前接入储能的电网区域"
      ]
    },
    "jpgrid": {
      "publisher": "OCCTO",
      "title": "106th Wide-Area Grid Development Committee, progress of transmission plans",
      "url": "https://www.occto.or.jp/assets/iinkai/kouikikeitouseibi/106/seibi_106_04_01.pdf.pdf",
      "publishedOn": "2026-11-26",
      "checkedOn": "2026-12-01",
      "locator": "Executive summary and regional project sheets, pages 1–7. Tokyo–Chubu, Hokkaido–Honshu and Chugoku–Kyushu progress through September 2026",
      "access": "full-text",
      "scope": [
        "Planned interconnector expansion, dates are project targets",
        "区域联络线增容计划及目标工期"
      ]
    },
    "hoksupply": {
      "publisher": "Hokkaido Electric Power Network",
      "title": "Outline of the FY2026 supply plan",
      "url": "https://www.hepco.co.jp/network/info/2025/__icsFiles/afieldfile/2026/03/30/260330_3.pdf",
      "publishedOn": "2026-03-30",
      "checkedOn": "2026-12-01",
      "locator": "Tables for area demand and major grid works, Hokkaido–Honshu converters",
      "access": "full-text",
      "scope": [
        "Area load forecast and planned transfer expansion",
        "区域负荷预测与计划中的对外输电扩容"
      ]
    },
    "eprx": {
      "publisher": "EPRX",
      "title": "Balancing market settlement caps for ΔkW",
      "url": "https://www.eprx.or.jp/information/docs/14b85fbe8942da7d3bdddda80243e7e170f64d9e.pdf",
      "publishedOn": "2026-07-30",
      "checkedOn": "2026-12-01",
      "locator": "Single-page product and effective-date table, notes 2–6",
      "access": "full-text",
      "scope": [
        "Japan-wide balancing products and half-hour settlement caps",
        "日本全国各调节品种及其半小时结算上限"
      ]
    },
    "eprxdata": {
      "publisher": "EPRX",
      "title": "Trading results for the balancing market",
      "url": "https://www.eprx.or.jp/information/agree_results.php",
      "publishedOn": null,
      "checkedOn": "2026-12-01",
      "locator": "Trading results, clearing quantities and prices",
      "access": "official-index",
      "scope": [
        "Area and product results for each procurement period",
        "分区域、品种和交易时段的成交结果"
      ]
    },
    "jepx": {
      "publisher": "Japan Electric Power Exchange",
      "title": "Day-ahead market trading data",
      "url": "https://www.jepx.jp/en/electricpower/market-data/spot/",
      "publishedOn": null,
      "checkedOn": "2026-12-01",
      "locator": "Data table, area price columns for Tokyo, Kyushu and Hokkaido",
      "access": "official-index",
      "scope": [
        "Area-specific half-hour prices, before individual project constraints",
        "分区半小时价格，尚未考虑单个项目约束"
      ]
    },
    "jprefund": {
      "publisher": "OCCTO",
      "title": "Settlement for resources awarded under the Long-Term Decarbonisation Auction",
      "url": "https://www.occto.or.jp/assets/iinkai/youryou_kentoukai/78/youryou_kentoukai_78_05.pdf",
      "publishedOn": "2026-11-25",
      "checkedOn": "2026-12-01",
      "locator": "Capacity Market Committee 78, settlement mechanics and reference slide on other-market income",
      "access": "full-text",
      "scope": [
        "Annual settlement and return of other-market earnings for awarded resources",
        "中标资源的年度结算和其他市场收益返还"
      ]
    },
    "jpterms": {
      "publisher": "OCCTO",
      "title": "FY2026 Long-Term Decarbonisation Auction bidding terms",
      "url": "https://www.occto.or.jp/assets/260902_boshuyoukou_long_2026.pdf",
      "publishedOn": "2026-09-02",
      "checkedOn": "2026-12-01",
      "locator": "Procurement caps, chapter 2. Refund of other-market earnings, chapter 7",
      "access": "full-text",
      "scope": [
        "National auction, effective September terms read alongside November consultation",
        "全国招标，9月公布的规则须结合11月修订征询进展阅读"
      ]
    },
    "ltdanov": {
      "publisher": "OCCTO",
      "title": "Consultation on revisions to the FY2026 Long-Term Decarbonisation Auction terms",
      "url": "https://www.occto.or.jp/iken/000798.html",
      "publishedOn": "2026-11-25",
      "checkedOn": "2026-12-01",
      "locator": "Sections 1–3, published September terms and proposed November amendments",
      "access": "full-text",
      "scope": [
        "Consultation runs through 8 December 2026",
        "修订意见征集至2026年12月8日"
      ]
    },
    "hoklocal": {
      "publisher": "OCCTO",
      "title": "Verification of September 2026 renewable curtailment due to network congestion in Hokkaido",
      "url": "https://www.occto.or.jp/news/oshirase_shutsuryokuyokusei_2026_261126_shutsuryokuyokusei2_hokkaido.html",
      "publishedOn": "2026-11-26",
      "checkedOn": "2026-12-01",
      "locator": "Sections 1 and 3, daily network list and verification result",
      "access": "full-text",
      "scope": [
        "Line-specific renewable-generation curtailment arising from local network congestion",
        "因局部网络拥塞引发的线路级风光限发"
      ]
    }
  }
};
