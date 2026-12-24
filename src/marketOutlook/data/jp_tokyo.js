export default {
  "marketId": "jp_tokyo",
  "asOf": "2026-12-23",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Daytime surplus and gradual load growth coexist",
    "白天已有富余，新负荷分期接入"
  ],
  "headline": [
    "Tokyo’s new data centres will raise charging costs before they lift long-duration storage margins",
    "东京数据中心扩张会先抬高充电成本，长时储能的利润增长要晚一步"
  ],
  "summary": [
    "Even Tokyo has surplus power on low-demand spring days. Wind and solar curtailment reached 2.27% in April–July 2026, against TEPCO’s revised full-year forecast of 0.90%. Surplus is concentrated in particular seasons and hours. At the same time, data centres are clustering in Inzai, Chiba, where TEPCO has built a substation and plans further expansion. Regional midday surplus can coexist with local connection delays.",
    "东京虽是大用电区，春季低负荷日仍会出现白天电量过剩。2026 年 4—7 月，全区风光限发率为 2.27%，东京电力据此更新的全年预测为 0.90%。这类富余主要集中在特定季节和时段。另一端，千叶县印西的数据中心集中接入，东京电力已新建变电站并计划继续扩建。因此，即便全区中午有富余电量，特定园区依然可能要等线路扩容才用得上电。"
  ],
  "demandOutlook": [
    "I expect steady data centre demand to absorb cheap daytime power in Inzai as new substations enter service. Maintaining six hours through year 20 matters more than chasing a brief spike. In the week to 23 December the median daily range rose 35.5%. The median spread for consecutive buy and sell blocks rose 6.8% at six hours but fell 17.3% at nine hours.",
    "随着印西变电站扩建、数据中心分批接电，稳定的日间负荷会先吸收午间低价电。截至 12 月 23 日的一周，东京日内高低差中位数环比扩大 35.5%。按同日连续先充后放测算，六小时价差中位数仅增 6.8%，九小时反而收窄 17.3%。短时尖峰给长时电池带来的增收有限。"
  ],
  "ownerCase": [
    "New demand may push up midday prices as well as the evening peak. I would compare metered load with six- and nine-hour margins after contractual refunds. A higher bid needs sustained evening gains while recharge hours remain cheap.",
    "新增用电会推高晚高峰价格，也可能先抬升午间电价。我会对照实测负荷，比较扣除合同返还后的六小时和九小时利润。只有晚间收益持续增长、补电仍然便宜，我才会提高出价。"
  ],
  "investmentMeaning": [
    "The nine-hour design preserves a six-hour obligation through year 20 without augmentation. Value the low-cost hours available to recharge and the trading cash retained after the contractual refund.",
    "九小时装机是为了让电站在不补容的情况下，到第 20 年仍能履行六小时义务。收购价取决于能用多少低价电补足电量，以及合同返还后还剩多少交易收入。"
  ],
  "whatWouldChange": [
    "I would raise the long-duration outlook if six-hour margins rise for several months after new loads connect and midday charging remains cheap.",
    "若新增负荷接电后，午间仍能低价充足电量，且六小时价差连续数月扩大，我会调高长时电站的收入预期。"
  ],
  "watch": [
    {
      "indicator": [
        "Metered load at newly connected large users",
        "新接入大型用户的实际负荷"
      ],
      "why": [
        "Compare the customer ramp with the battery’s proposed start date.",
        "将用电爬坡时点与电池计划投运日对齐。"
      ]
    },
    {
      "indicator": [
        "Midday charging prices and six- versus nine-hour spreads",
        "午间充电成本、六小时和九小时先充后放价差"
      ],
      "why": [
        "Test whether sustained margins grow when new loads energise.",
        "观察新负荷接入后，能持续数小时的价差是否扩大。"
      ]
    }
  ],
  "facts": [
    {
      "id": "duration-test",
      "kind": "observed",
      "period": [
        "10–23 December 2026",
        "2026 年 12 月 10 至 23 日"
      ],
      "text": [
        "Weekly median daily range rose 35.5%. Gross spreads for same-day charging followed by discharge rose 15.5% for four hours and 6.8% for six, and fell 17.3% for nine.",
        "日内极差周中位数环比扩大 35.5%。同日先充后放、各连续四小时和六小时的最大毛价差中位数分别扩大 15.5% 和 6.8%，九小时收窄 17.3%。"
      ],
      "sourceIds": [
        "tokyoWindow"
      ]
    },
    {
      "id": "curtailment",
      "kind": "observed",
      "text": [
        "Tokyo curtailed 226.19 GWh, or 2.27% of potential wind and solar generation across all facilities.",
        "东京全区域风光限发226.19吉瓦时，占潜在发电量的2.27%。"
      ],
      "period": [
        "April–July 2026 actual, TEPCO Power Grid area",
        "2026年4至7月实绩，东京电力管区"
      ],
      "sourceIds": [
        "tokcurt"
      ]
    },
    {
      "id": "annual",
      "kind": "forecast",
      "text": [
        "TEPCO revised its FY2026 full-year curtailment outlook to 0.90%, including actuals through July.",
        "东京电力将2026财年全年的风光限发率预测调整至0.90%，其中含截至7月的实绩。"
      ],
      "period": [
        "6 October 2026 assessment, FY ending March 2027",
        "2026年10月6日测算，截至2027年3月的财年"
      ],
      "sourceIds": [
        "tokcurt"
      ]
    },
    {
      "id": "load",
      "kind": "forecast",
      "text": [
        "Data centres and semiconductor projects could add about 4 GW to peak demand by FY2035 as their loads ramp.",
        "按大型用户分期用电的假设，数据中心和半导体项目到2035财年可能增加约4吉瓦峰值需求。"
      ],
      "period": [
        "January 2026 forecast, TEPCO service area to FY2035",
        "2026年1月预测，东京电力管区至2035财年"
      ],
      "sourceIds": [
        "tokload"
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
    },
    {
      "id": "converter",
      "kind": "forecast",
      "text": [
        "OCCTO targets November 2031 for all works on the Tokyo–Chubu project adding 900 MW of converter nameplate to the existing 2,100 MW. Equipment enters service in stages.",
        "东京—中部换流装置规划在现有2,100兆瓦基础上新增900兆瓦。广域机构所列整体工程目标为2031年11月，部分设备将分期投入使用。"
      ],
      "period": [
        "26 November 2026 project report, progress through September",
        "2026年11月26日工程进展报告，截至9月底"
      ],
      "sourceIds": [
        "jpgrid"
      ]
    }
  ],
  "logics": [
    {
      "id": "L1",
      "takeaway": ["Low-demand days already see curtailment.","低负荷日已出现限发。"],
      "status": "proxy",
      "reading": [
        "Tokyo already curtails renewables on some low-demand days. The value of storing that power depends on evening use near the site.",
        "东京部分低负荷日已出现弃风弃光。把电留到晚上值多少钱，要看站点附近届时的实际用电。"
      ],
      "metric": [
        "Curtailment MWh and length of evening net-load peaks",
        "限发电量及傍晚净负荷高峰的持续时长"
      ],
      "sourceIds": [
        "tokcurt",
        "tokload"
      ]
    },
    {
      "id": "L2",
      "takeaway": ["Local awards face national price caps.","本地中标受全国限价约束。"],
      "status": "proxy",
      "reading": [
        "Tokyo reserve revenues depend on local awards under national price caps. Compare bids and procurement for the particular service.",
        "东京调节服务的收入既受全国限价约束，也看本地中标。应按具体品种比较采购量和实际报价。"
      ],
      "metric": [
        "Qualified offer MW, procurement MW and cleared price by product",
        "各品种合格报价容量、采购容量与成交价"
      ],
      "sourceIds": [
        "eprx",
        "eprxdata"
      ]
    },
    {
      "id": "L3",
      "takeaway": ["Six- and nine-hour spreads can diverge.","六小时和九小时价差可能分化。"],
      "status": "proxy",
      "reading": [
        "In the week to 23 December the six-hour spread gained 6.8% while the nine-hour spread lost 17.3%. For the reference contract, six hours sets delivery and nine hours covers degradation.",
        "截至 12 月 23 日当周，连续六小时先充后放价差上涨 6.8%，九小时下降 17.3%。参考合同要求交付六小时，九小时装机用来覆盖衰减。"
      ],
      "metric": [
        "Realised spread after losses, connection limits and reserve headroom",
        "扣除损耗、接网约束与调节预留后的可实现价差"
      ],
      "sourceIds": [
        "jepx",
        "jpterms",
        "tokyoWindow"
      ]
    },
    {
      "id": "L4",
      "takeaway": ["Allow for grid costs and augmentation.","计入接网和增容成本。"],
      "status": "gap",
      "reading": [
        "Work back from achievable trading and auction income to a site price after grid contributions, operating costs and augmentation.",
        "从可实现的交易和拍卖收入倒推站点价格，计入接网分摊、运维和后续补容。"
      ],
      "metric": [
        "Project cash after revenue refunds, entry costs and cell replacement",
        "扣除收益返还、总进入成本与电芯更换后的项目现金"
      ],
      "sourceIds": [
        "jepx",
        "jprefund"
      ]
    },
    {
      "id": "L5",
      "takeaway": ["Large users connect in stages.","大用户分阶段接入。"],
      "status": "proxy",
      "reading": [
        "Large users are connecting in stages. The Tokyo–Chubu network works target November 2031, so nearer-term value depends on existing transfer limits.",
        "大型用户分批接电。东京至中部整体输电工程目标是 2031 年 11 月，近期估值要按现有输电能力计算。"
      ],
      "metric": [
        "Actual energisation dates for large loads and competing assets",
        "大用户与竞争电源的实际投运日期"
      ],
      "sourceIds": [
        "tokload",
        "tokcurt",
        "jpgrid"
      ]
    },
    {
      "id": "L6",
      "takeaway": ["Auction refunds reduce retained upside.","拍卖返还减少留存收益。"],
      "status": "observed",
      "reading": [
        "In the long-term decarbonisation auction, roughly 90% of eligible net earnings from other markets is returned. Price the share the owner keeps.",
        "长期脱碳拍卖下，其他市场符合条件的净收益约九成须返还。估值时只计归业主的部分。"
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
      "takeaway": ["Hydro and imports can change the evening gap.","水电和进口改变晚间缺口。"],
      "status": "proxy",
      "reading": [
        "Pumped hydro, nuclear output, flexible demand and imports can change the size of the evening gap. Compare their availability at the site’s peak.",
        "抽蓄、核电出力、可调负荷和外来电都会改变晚峰缺口。应比较它们在本站目标高峰的可用量。"
      ],
      "metric": [
        "Cost per usable evening MWh from storage, imports or demand response",
        "储能、外来电及需求响应在同一晚峰的每可用兆瓦时成本"
      ],
      "sourceIds": [
        "tokcurt",
        "jpgrid"
      ]
    }
  ],
  "sources": {
    "tokyoWindow": {
      "publisher": "JEPX",
      "title": "Tokyo area spot prices, 10–23 December 2026",
      "url": "https://www.jepx.jp/en/electricpower/market-data/spot/",
      "publishedOn": null,
      "checkedOn": "2026-12-23",
      "locator": "Tokyo, half-hourly, Japan time",
      "access": "full-text",
      "scope": [
        "Weekly median of the best same-day spread from buying then selling in continuous equal-duration blocks, before costs and losses",
        "同日等长连续先充后放的最大毛价差，按相邻两周的日值中位数比较"
      ]
    },
    "tokcurt": {
      "publisher": "TEPCO Power Grid",
      "title": "Revised FY2026 renewable output-control outlook for Tokyo",
      "url": "https://www.tepco.co.jp/pg/consignment/access/pdf/smitoshi_2026.pdf",
      "publishedOn": "2026-10-06",
      "checkedOn": "2026-12-01",
      "locator": "Pages 3 and 5, all-facilities column and assumption revisions",
      "access": "full-text",
      "scope": [
        "Tokyo area, wind and solar, April–July actual and full-year estimate",
        "东京区域全体风光机组，4至7月实绩与全年估计"
      ]
    },
    "tokload": {
      "publisher": "TEPCO Holdings",
      "title": "FY2025 third-quarter financial results",
      "url": "https://www.tepco.co.jp/en/hd/about/ir/library/presentations/pdf/260129_01-e.pdf",
      "publishedOn": "2026-01-29",
      "checkedOn": "2026-12-01",
      "locator": "Page 45, data centre and semiconductor plant additions",
      "access": "full-text",
      "scope": [
        "TEPCO Power Grid area, ten-year forecast for additional peak demand",
        "东京电力管区数据中心和半导体等大型负荷的十年最大需求增量预测"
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
    }
  }
};
