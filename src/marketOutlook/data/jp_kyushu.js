export default {
  "marketId": "jp_kyushu",
  "asOf": "2026-12-02",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Documented daytime surplus with substantial connection applications",
    "日间消纳矛盾已显现，接网申请规模较大"
  ],
  "headline": [
    "Kyushu needs storage for surplus power. Its battery connection queue is many times the operating fleet.",
    "九州有富余电量可供移峰，申请并网的储能规模已远超实际接入容量"
  ],
  "summary": [
    "On sunny, low-demand days Kyushu can produce more solar than pumped storage and the Kanmon link to Honshu can absorb. Renewables were curtailed on 58 days in April–June 2026. New controls introduced in April allow more exports over the existing link, changing the surplus available to local batteries even under similar sunshine.",
    "九州晴天中午光伏充足，春季低负荷时，抽蓄抽水和经关门联络线向本州送电都可能达到上限。2026 年 4—6 月，有 58 天实施风光限发。九州电网 4 月启用新的控制系统，让既有联络线在安全范围内多送出一部分电量。同样的日照条件下，留给当地电池吸收的富余电量也会随之变化。"
  ],
  "demandOutlook": [
    "Shifting daytime power into the evening still has value in 2027–29. The new cross-strait line targets 2039. Near-term demand depends on extra exports, pumped storage and competing batteries. Match each site’s usable charging hours on curtailment days to evening sales opportunities. The network reports heavy battery applications. Only connected projects able to charge in those hours compete for that surplus.",
    "2027—2029 年仍有把白天电量留到傍晚的需求，新建跨海联络线的目标投运时间远在 2039 年。眼前更重要的是既有线路多送了多少、抽蓄和新电池吸收了多少。判断单站机会，应把限发日拆成实际能充电的小时，再和当天傍晚可卖电的时段配对。电网已通报并网申请拥挤，只有真正接入并能在这些时段充电的新站，才会分走市场。"
  ],
  "investmentMeaning": [
    "Separate the site’s charge and export rights. Model a dispatch window after rivals with credible construction and commissioning dates have entered.",
    "分别核实站点的充电、放电接网权，并在有明确开工及投运节点的竞争项目进入后重算价差。"
  ],
  "whatWouldChange": [
    "Faster conversion of consented applications to dispatchable units, greater use of existing exports or a smaller afternoon surplus would reduce the remaining opportunity.",
    "已获同意的项目更快变为可调度资源、现有联络线利用率提高或午后富余减少，都会缩小新增机会。"
  ],
  "watch": [
    {
      "indicator": [
        "Connected MW versus applications reaching construction",
        "已接容量与进入建设的申请容量"
      ],
      "why": [
        "The conversion rate and delivery dates show when competition can affect prices.",
        "转化率与投运时点决定竞争何时压低价差。"
      ]
    },
    {
      "indicator": [
        "Consecutive surplus half-hours at the site",
        "站点连续可利用的富余半小时数"
      ],
      "why": [
        "Curtailment day counts alone do not size a viable battery.",
        "仅凭限发天数无法确定合适的电池规模。"
      ]
    }
  ],
  "facts": [
    {
      "id": "curtailment-days",
      "kind": "observed",
      "text": [
        "OCCTO confirmed curtailment on 58 days, including 18 in April, 26 in May and 14 in June.",
        "OCCTO确认季度内限发58天，其中4月18天、5月26天、6月14天。"
      ],
      "period": [
        "April–June 2026, Kyushu mainland",
        "2026年4至6月，九州本岛"
      ],
      "sourceIds": [
        "kycurt"
      ]
    },
    {
      "id": "connected",
      "kind": "observed",
      "text": [
        "123 standalone battery installations had connected, totalling 299.575 MW. Connection alone does not establish dispatch availability.",
        "123个独立储能项目已接网，共299.575兆瓦；可调度容量仍需另行核实。"
      ],
      "period": [
        "30 September 2026, standalone grid batteries",
        "截至2026年9月30日，独立电网侧储能"
      ],
      "sourceIds": [
        "kyconn"
      ]
    },
    {
      "id": "applications",
      "kind": "pipeline",
      "text": [
        "The separate connection-contract application category contained 2,433 applications and 8.851 GW, including consents.",
        "单列的接网合同申请共2,433件、8.851吉瓦，其中含已同意申请。"
      ],
      "period": [
        "30 September 2026, applications accepted",
        "截至2026年9月30日，已受理的合同申请"
      ],
      "sourceIds": [
        "kyconn"
      ]
    },
    {
      "id": "grid",
      "kind": "pipeline",
      "text": [
        "The additional 1,000 MW Chugoku–Kyushu interconnector targets operation in March 2039.",
        "日本中国地区与九州之间的新联络线计划增容1,000兆瓦，目标于2039年3月投运。"
      ],
      "period": [
        "November 2026 project report, planned additional transfer capacity",
        "2026年11月项目进展，计划新增输电容量"
      ],
      "sourceIds": [
        "jpgrid"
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
        "Frequent daytime curtailment creates energy to shift. The evening sales window determines how much is worth storing.",
        "九州白天频繁限发，有电可存。晚间能在高价时段卖出多少，决定实际值得存多少。"
      ],
      "metric": [
        "Curtailment MWh and duration alongside evening net demand",
        "将限发电量和持续时长与晚峰净需求配对"
      ],
      "sourceIds": [
        "kycurt"
      ]
    },
    {
      "id": "L2",
      "status": "proxy",
      "reading": [
        "About 8.85 GW had applied for connection against about 0.30 GW connected. Track which rivals secure charging rights and start construction.",
        "约 8.85 GW 已申请接网，实际接入约 0.30 GW。竞争有多快，要看哪些项目拿到充电权并开工。"
      ],
      "metric": [
        "Available eligible MW versus purchased MW per balancing product",
        "各调节品种合格可用容量与实际采购容量"
      ],
      "sourceIds": [
        "kyconn",
        "eprxdata",
        "eprx"
      ]
    },
    {
      "id": "L3",
      "status": "proxy",
      "reading": [
        "A regional surplus pays only when the site can charge. Apply the site limit to half-hourly Kyushu prices and reserve commitments.",
        "区域有富余电时，本站也得能充进去。用本站限充条件、九州半小时电价和备用义务共同排程。"
      ],
      "metric": [
        "Chargeable surplus MWh and executable discharge margin at the site",
        "站点可充的富余电量及可执行放电毛利"
      ],
      "sourceIds": [
        "jepx",
        "kycurt",
        "eprx"
      ]
    },
    {
      "id": "L4",
      "status": "gap",
      "reading": [
        "The connection queue says little about site value. Price grid works, degradation and fees against the trading revenue the owner retains.",
        "站点值多少钱，要拿归业主的交易收入与本站接网工程、衰减和费用逐项比较。"
      ],
      "metric": [
        "Retained margin after imports, refunds and full acquisition and life-cycle costs",
        "购电及返还后留存收益与收购、寿命周期全成本对照"
      ],
      "sourceIds": [
        "kyconn",
        "jprefund"
      ]
    },
    {
      "id": "L5",
      "status": "proxy",
      "reading": [
        "Consent can precede construction by years. The proposed new export link comes after this investment window, so use the existing network for near-term returns.",
        "并网同意可能比开工早数年。新外送联络线的计划时间晚于本轮投资窗口，近期收益仍按现有电网测算。"
      ],
      "metric": [
        "Connection agreements, construction starts and energised MW by quarter",
        "各季度已签接网合同、开工项目及实际送电容量"
      ],
      "sourceIds": [
        "kyconn",
        "jpgrid"
      ]
    },
    {
      "id": "L6",
      "status": "observed",
      "reading": [
        "An awarded long-term decarbonisation contract requires the return of roughly 90% of eligible net earnings from other markets.",
        "若取得长期脱碳拍卖合同，其他市场符合条件的净收益约九成须返还，不能把容量费和全部套利收入直接相加。"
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
        "Pumped hydro and exports already absorb part of Kyushu’s surplus. Check how much room each has in the same curtailed hours.",
        "抽蓄和跨区外送已在消纳九州富余电量。要看它们在同一限发时段还剩多少空间。"
      ],
      "metric": [
        "Cost per surplus MWh absorbed and delivered to the same evening demand",
        "吸收每兆瓦时富余电力并在同一晚峰交付的成本"
      ],
      "sourceIds": [
        "kycurt",
        "jpgrid"
      ]
    }
  ],
  "sources": {
    "kycurt": {
      "publisher": "OCCTO",
      "title": "Kyushu renewable curtailment review for April–June 2026",
      "url": "https://www.occto.or.jp/news/013048.html",
      "publishedOn": "2026-08-26",
      "checkedOn": "2026-12-01",
      "locator": "Sections 1–3 and attached representative-day assessment",
      "access": "full-text",
      "scope": [
        "Kyushu mainland, days with supply-demand balancing curtailment",
        "九州本岛因全区供需平衡实施限发的天数"
      ]
    },
    "kyconn": {
      "publisher": "Kyushu Electric Power Transmission and Distribution",
      "title": "Renewable and grid battery applications and connections through September 2026",
      "url": "https://www.kyuden.co.jp/var/rev0/0964/4856/td_aB9wQH3K.xlsx",
      "publishedOn": null,
      "checkedOn": "2026-12-01",
      "locator": "September workbook, first sheet. Column W, rows 123, 125, 127 and 129. Source values in 10,000 kW",
      "access": "full-text",
      "scope": [
        "Standalone grid batteries, connected and connection-contract applications including consents",
        "独立电网侧电池，已并网和已受理接网合同申请（含已同意）"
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
    }
  }
};
