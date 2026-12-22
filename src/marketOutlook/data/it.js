import { macse2029FinalNotice } from '../../markets/it/data/macse2029FinalNotice.js';

export default {
  "marketId": "it",
  "asOf": "2026-12-22",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Two competitive procurement rounds entering delivery",
    "两轮竞争采购已定标，进入履约建设期"
  ],
  "headline": [
    "Price each Italian capacity award by vintage and value MACSE payments and dispatch rights separately.",
    "意大利容量合同要按授标批次定价，另算 MACSE 的调度权与付款。"
  ],
  "summary": [
    "Southern Italy, Sicily and Sardinia have growing renewable output and limited exports through interzonal lines and cables. Terna buys storage by zone to hold energy until demand rises. MACSE awarded 10 GWh for 2028. Round two drew about 43 GWh of bids and awarded 16 GWh for 2029, including 9.6 GWh in the South–Calabria area and 3 GWh in Sicily.",
    "南部、西西里和撒丁的风光发电增加，但外送受区际线路和海缆限制。Terna 按地区采购储能，让电量先留在当地，等用电上来再放出。首轮 MACSE 买下 2028 年交付的 10 GWh。第二轮为 2029 年收到约 43 GWh 报价，采购 16 GWh，其中南部及卡拉布里亚占 9.6 GWh，西西里占 3 GWh。"
  ],
  "demandOutlook": [
    "Both rounds support construction, but the second average annual fee was 12% lower. Stronger subsea links to the mainland let the islands export more surplus directly. Further local procurement depends on when renewables, transmission and awarded batteries enter service. For unawarded sites, the remaining evening spread in their own bidding zone matters.",
    "两轮合同已支撑近期建设，但第二轮平均年费比首轮低 12%，说明需求增长也会伴随价格竞争。随着连接西西里、撒丁和意大利本土的海缆扩容，更多电量可以直接外送。下一轮各区还需采购多少，要看新风光、海缆和已中标电池谁先投运。对未中标的场址，尤其要看所在电价区还能留下多少可交易的晚间价差。"
  ],
  "investmentMeaning": [
    "Assess the awarded MWh, delivery security and actual cost to meet the availability obligation. Price a merchant site separately from one already holding a MACSE contract.",
    "核实中标电量、履约担保和满足可用率义务的成本；纯市场化站点与已取得MACSE合同的项目应分别估值。"
  ],
  "whatWouldChange": [
    "Material slippage in the contracted cohorts, changed zonal quotas, movement in gas costs or a binding new auction would alter the space for later projects.",
    "若已签批次显著延期、分区配额调整、燃气成本变化或正式启动新一轮采购，后续项目机会将改变。"
  ],
  "watch": [
    {
      "indicator": [
        "Progress from award to grid energisation",
        "从中标到实际送电的进度"
      ],
      "why": [
        "Delays change the residual requirement in each zone.",
        "延误会改变各区仍需采购的资源。"
      ]
    },
    {
      "indicator": [
        "Next zonal requirement and offered-to-awarded energy",
        "下轮分区需求及实际报价相对中标电量"
      ],
      "why": [
        "Shows where a buyer exists and how hard projects compete on price.",
        "可辨别哪些区域仍有合同需求，以及报价竞争强度。"
      ]
    }
  ],
  "facts": [
    {
      "id": "first",
      "kind": "award",
      "text": [
        "The first MACSE round awarded 10 GWh of lithium-ion storage for 2028 at a weighted average €12,959/MWh-year.",
        "首轮MACSE为2028年授予10 GWh锂电储能，加权均价12,959欧元/MWh年。"
      ],
      "period": [
        "Auction 30 September 2025, reported 1 October",
        "2025年9月30日拍卖，10月1日公布"
      ],
      "sourceIds": [
        "first"
      ]
    },
    {
      "id": "second",
      "kind": "award",
      "text": [
        "The second round awarded 16 GWh for 2029 at €11,382/MWh-year on average. Around 67 GWh qualified and 43 GWh was offered.",
        "第二轮为2029年授予16 GWh，加权均价11,382欧元/MWh年；约67 GWh合格、43 GWh实际报价。"
      ],
      "period": [
        "24 November 2026 award, 2029 scheduled operation",
        "2026年11月24日中标，计划2029年投运"
      ],
      "sourceIds": [
        "second"
      ]
    },
    {
      "id": "zones",
      "kind": "award",
      "text": [
        "Terna allocated 2.8 GWh to the centre-south, 9.6 GWh to the south and Calabria, 3 GWh to Sicily and about 0.5 GWh to Sardinia. Published zonal amounts are rounded.",
        "中南部获配2.8 GWh、南部与卡拉布里亚9.6 GWh、西西里3 GWh、撒丁约0.5 GWh；分区公布值经过取整。"
      ],
      "period": [
        "24 November 2026, 2029 delivery",
        "2026年11月24日公布，2029年交付"
      ],
      "sourceIds": [
        "second"
      ]
    },
    {
      "id": "confirmed",
      "kind": "award",
      "text": [
        "Terna confirmed the second-round results after no partially accepted bidder exercised its right to decline the commitment.",
        "没有部分报价获接受的投标者行使拒绝承担义务的权利，Terna遂确认第二轮最终结果。"
      ],
      "period": [
        "26 November 2026 final confirmation",
        "2026年11月26日确认最终结果"
      ],
      "sourceIds": [
        "final"
      ]
    }
  ],
  "logics": [
    {
      "id": "L1",
      "status": "observed",
      "reading": [
        "Terna buys storage by zone to shift renewable generation and save gas-fired output. Location determines which procurement a site can serve.",
        "Terna 按区域采购储能，用富余风光电替代其他时段的燃气发电。站点位置决定能参加哪一区域的采购。"
      ],
      "metric": [
        "Awarded GWh and marginal value of reduced gas output by zone",
        "分区中标GWh及减少燃气出力的边际价值"
      ],
      "sourceIds": [
        "second"
      ]
    },
    {
      "id": "L2",
      "status": "observed",
      "reading": [
        "In the second MACSE round, 67 GWh qualified, 43 GWh was bid and 16 GWh was awarded. Qualification alone yields no contract revenue.",
        "第二轮 MACSE 约 67 GWh 通过预审、43 GWh 实际报价、16 GWh 中标。取得合同收入要靠最终中标。"
      ],
      "metric": [
        "Qualified, offered and awarded GWh for the same delivery year and zone",
        "同年同区合格、实际报价和中标GWh"
      ],
      "sourceIds": [
        "second"
      ]
    },
    {
      "id": "L3",
      "status": "observed",
      "reading": [
        "The contract reserves usable capacity for delivery. Energy and balancing trades must fit around that commitment and the battery’s charge limits.",
        "先留足 MACSE 合同要求的可用容量，剩余的功率和电量才可用于电能与平衡交易。"
      ],
      "metric": [
        "Eligible and available MWh after contracted obligations",
        "扣除合同义务后仍可调度的合格MWh"
      ],
      "sourceIds": [
        "terms"
      ]
    },
    {
      "id": "L4",
      "status": "gap",
      "reading": [
        "The awarded annual fee is a starting point. Deduct charging costs, development rights, construction, augmentation and performance deductions.",
        "中标年费是收入起点。估值还要扣除购电、开发权、建设、补容以及未达可用率的扣款。"
      ],
      "metric": [
        "Annual net contract cash versus total entry and replacement spend",
        "合同年度净现金对照入场及更换总支出"
      ],
      "sourceIds": [
        "first",
        "second",
        "terms"
      ]
    },
    {
      "id": "L5",
      "status": "proxy",
      "reading": [
        "An award fixes the planned service year. Meeting it depends on completing grid works, construction and acceptance tests in time.",
        "中标确定了起供年度。能否按期收款，还看并网、施工和验收是否赶得上。"
      ],
      "metric": [
        "Contracted versus energised and accepted GWh by zone",
        "分区已签约、已送电及已验收GWh"
      ],
      "sourceIds": [
        "first",
        "final"
      ]
    },
    {
      "id": "L6",
      "status": "observed",
      "reading": [
        "MACSE pays the awarded service fee. Model the operator’s retained share after the market revenues due back to Terna.",
        "MACSE 按中标价付服务费。测算业主收益时，要扣掉按规则返还给 Terna 的市场收入。"
      ],
      "metric": [
        "Contract premium plus permitted retained margin less penalties",
        "合同年费加允许留存的利润，再扣违约费用"
      ],
      "sourceIds": [
        "terms",
        "second"
      ]
    },
    {
      "id": "L7",
      "status": "observed",
      "reading": [
        "The procurement compares storage costs with gas-generation savings. Grid constraints determine whether another local resource can make the same saving.",
        "采购机制会比较新增储能成本与节省的燃气发电成本。当地输电限制决定其他资源能否实现同样节支。"
      ],
      "metric": [
        "Avoided gas cost per shifted MWh under the same zonal constraints",
        "相同分区约束下每搬移1 MWh可避免的燃气成本"
      ],
      "sourceIds": [
        "second"
      ]
    }
  ],
  "sources": {
    "first": {
      "publisher": "Terna",
      "title": "Terna completes first MACSE auction",
      "url": "https://download.terna.it/terna/Terna_completed_first_MACSE_auction_8de00ea13c11e89.pdf",
      "publishedOn": "2025-10-01",
      "checkedOn": "2026-12-01",
      "locator": "p. 1, auction held 30 September and expected entry in 2028",
      "access": "full-text",
      "scope": [
        "First zonal procurement for lithium-ion storage in Italy.",
        "意大利首轮分区锂电储能采购。"
      ]
    },
    "second": {
      "publisher": "Terna",
      "title": "Terna completes second MACSE auction",
      "url": "https://download.terna.it/terna/Terna_second_Macse_auction_completed_8df4a51b02d63b2.pdf",
      "publishedOn": "2026-11-24",
      "checkedOn": "2026-12-01",
      "locator": "p. 1, qualified/offered/awarded volume, zones and gas-cost test",
      "access": "full-text",
      "scope": [
        "Second MACSE procurement for lithium-ion facilities expected in 2029.",
        "第二轮MACSE锂电设施采购，预计2029年投运。"
      ]
    },
    "final": macse2029FinalNotice,
    "terms": {
      "publisher": "Terna",
      "title": "Flexibility Needs Assessment – Italia 2026",
      "url": "https://download.terna.it/terna/Flexibility_Needs_Assessment_Italia_2026_8df463dc4d18295.pdf",
      "publishedOn": null,
      "checkedOn": "2026-12-01",
      "locator": "p. 15, MACSE pay-as-bid, market participation, availability and revenue restitution",
      "access": "full-text",
      "scope": [
        "2026 national flexibility assessment, MACSE contractual mechanism.",
        "2026年国家灵活性评估中对MACSE合同机制的说明。"
      ]
    }
  }
};
