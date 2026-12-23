export default {
  "marketId": "ie",
  "asOf": "2026-12-22",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Capacity pressure with a new long-duration procurement route",
    "保供压力仍在，长时储能采购框架已获批"
  ],
  "headline": [
    "Value Irish capacity, long-duration procurement and system services separately under the latest transition schedule.",
    "爱尔兰容量、长时采购与系统服务分开估值，按最新过渡期复核收入。"
  ],
  "summary": [
    "The Republic’s northwest and midlands saw its highest wind dispatch-down in 2025. Local lines can limit exports in strong wind, while calm peaks require sustained supply. EirGrid expects the Republic to fall below its reliability standard in 2026–28. A battery that charges behind the constraint and discharges later can address both needs.",
    "2025 年，爱尔兰共和国西北部和中部的风电减发比例最高。大风时，当地线路送不出全部风电。风弱而用电高时，系统又需要能持续供电的资源。EirGrid 预计，共和国在 2026—2028 年仍达不到供电可靠性标准。能在弃风地点充电、随后向负荷放电的站点，既可减少弃风，也可支撑高峰。"
  ],
  "demandOutlook": [
    "The Republic approved procurement of up to 500 MW under ten-year service contracts. Sites must sustain equal import and export power for at least four hours in each direction. Location scoring considers avoided dispatch-down. Site value and bids determine the final volume. By 2029 the base case meets the reliability standard, while the tighter scenario still needs about 200 MW of reliable capacity.",
    "共和国已批准首批最多 500 MW 的长时储能服务采购，服务期十年。项目须能在输电接点以相同功率连续充电和放电各至少四小时。竞标将评估每个站点实际能减少多少限发，最终签约量取决于站点贡献和报价。到 2029 年，基础情景预计已达保供标准，较紧张情景仍需约 200 MW 可靠容量。"
  ],
  "investmentMeaning": [
    "Value each route using its own eligibility, stress hours and settlement. For long-duration storage, verify two-way transmission rights, the floor, revenue sharing and restrictions on when the site may trade.",
    "按各收入途径的资格、紧张时段及结算条款估值；长时项目重点核实双向接入、保底、超额收益分配和交易时段限制。"
  ],
  "whatWouldChange": [
    "Final tender documents, qualified bids and signed awards would clarify the payable volume. New generating capacity, interconnection or revised demand assumptions could change the separate adequacy result.",
    "最终招标书、合格报价和签约结果将明确可付费规模。新增电源、互联容量或需求假设修订则可能改变独立的保供判断。"
  ],
  "watch": [
    {
      "indicator": [
        "LDES contract consultation and tender awards",
        "长时储能合同征询及中标"
      ],
      "why": [
        "Confirms when and how much revenue a connected four-hour project can contract.",
        "决定已取得接入权的四小时项目何时能签约、能签多少。"
      ]
    },
    {
      "indicator": [
        "Updated adequacy inputs and reserve settlement rule",
        "充足性输入及备用结算规则更新"
      ],
      "why": [
        "Both affect adjacent revenue streams under different obligations.",
        "二者影响其他收入来源，各自承担的履约义务不同。"
      ]
    }
  ],
  "facts": [
    {
      "id": "dassaTiming",
      "kind": "rule",
      "text": [
        "DASSA must start by 1 May 2029. Transitional reserve tariffs end at launch or on 30 April 2029, whichever comes first.",
        "日前系统服务拍卖须最迟于 2029 年 5 月 1 日启动。相关备用产品的过渡费率适用至实际启动日或 2029 年 4 月 30 日，以较早者为准。"
      ],
      "period": [
        "10 December 2026",
        "2026 年 12 月 10 日"
      ],
      "sourceIds": [
        "dassaTiming"
      ]
    },
    {
      "id": "adequacy",
      "kind": "forecast",
      "text": [
        "For the Republic of Ireland both scenarios exceed the three-hour reliability standard in 2026–2028. In 2029 the base case meets it, while the secure case requires about 200 MW.",
        "爱尔兰共和国两个情景在2026—2028年均超过3小时可靠性标准；2029年基本情景达标，较严情景仍需约200 MW。"
      ],
      "period": [
        "2026–2035 assessment published 26 February 2026",
        "2026—2035年评估，2026年2月26日公布"
      ],
      "sourceIds": [
        "adequacy"
      ]
    },
    {
      "id": "ldes",
      "kind": "rule",
      "text": [
        "CRU approved a technology-neutral procurement of up to 500 MW with at least four hours and two-way transmission-network access.",
        "CRU批准技术中性的长时储能采购，最多500 MW，至少四小时，需具备输电网双向接入能力。"
      ],
      "period": [
        "5 November 2026 procurement decision",
        "2026年11月5日采购决议"
      ],
      "sourceIds": [
        "decision"
      ]
    },
    {
      "id": "term",
      "kind": "rule",
      "text": [
        "The decision approves a ten-year service term and calls for further consultation on the detailed contract.",
        "决议批准十年服务期，具体合同条款仍需进一步征询。"
      ],
      "period": [
        "5 November 2026 decision",
        "2026年11月5日决议"
      ],
      "sourceIds": [
        "decision"
      ]
    },
    {
      "id": "reserve",
      "kind": "rule",
      "text": [
        "The all-island operators opened consultation on reserve performance monitoring, a delivery incentive and a fallback auction price cap.",
        "全岛系统运营商就备用履约监测、交付激励和备用拍卖未能运行时的价格上限征求意见。"
      ],
      "period": [
        "16 November 2026 to 12 January 2027",
        "2026年11月16日至2027年1月12日"
      ],
      "sourceIds": [
        "reserve"
      ]
    }
  ],
  "logics": [
    {
      "id": "L1",
      "status": "proxy",
      "reading": [
        "Ireland needs firm capacity and a way to use wind and solar that the grid cannot absorb. These needs pay for different services.",
        "爱尔兰既要保供，也要消纳因电网受限而用不掉的风光电。这两种需求对应不同的服务和收入。"
      ],
      "metric": [
        "Expected shortage hours versus dispatch-down MWh by location",
        "预期短缺小时与分区弃电MWh分别衡量"
      ],
      "sourceIds": [
        "adequacy",
        "decision"
      ]
    },
    {
      "id": "L2",
      "status": "gap",
      "reading": [
        "The approved procurement is capped at 500 MW. Actual competition will depend on which qualifying projects bid for the available contracts.",
        "获批采购上限为 500 MW。实际竞争取决于有多少合格项目投标，以及最终采购多少。"
      ],
      "metric": [
        "Qualified bids versus actual tender volume and accepted MW",
        "合格投标、实际招标与中标MW"
      ],
      "sourceIds": [
        "decision"
      ]
    },
    {
      "id": "L3",
      "status": "observed",
      "reading": [
        "The long-duration service requires at least four hours and a two-way transmission connection. Trading must fit the hours allowed by the contract.",
        "长时服务要求至少连续充放电四小时，并具备双向输电接入。其他交易要排在合同允许的时段内。"
      ],
      "metric": [
        "Usable MWh in each direction after trading restrictions",
        "交易限制生效时两个方向实际可用的MWh"
      ],
      "sourceIds": [
        "decision"
      ]
    },
    {
      "id": "L4",
      "status": "gap",
      "reading": [
        "Start with the proposed floor and the owner’s share of trading cash. Deduct connection and augmentation costs before pricing the site.",
        "先算保底和交易分成后归业主的现金，再扣除接网和补容成本，倒推站点价格。"
      ],
      "metric": [
        "Net retained cash versus development, connection and lifecycle spend",
        "项目留存现金与开发、接网及全寿命支出"
      ],
      "sourceIds": [
        "decision"
      ]
    },
    {
      "id": "L5",
      "status": "proxy",
      "reading": [
        "Regulatory approval opens the procurement. A project still needs a connection offer, a contract and an achievable operating date.",
        "监管批准后可以启动采购。具体项目还要拿到接网要约、签下合同，并能如期投运。"
      ],
      "metric": [
        "Tender and service start dates versus connection milestones",
        "招标、服务启动日期与接网里程碑"
      ],
      "sourceIds": [
        "decision",
        "recommend"
      ]
    },
    {
      "id": "L6",
      "status": "observed",
      "reading": [
        "The approved service term is ten years. The floor, upside-sharing and delivery obligations determine how much lenders can rely on.",
        "获批服务期为十年。保底、超额收益分成和交付义务决定多少现金流能支撑贷款。"
      ],
      "metric": [
        "Signed floor and retained upside after settlement and penalties",
        "已签约保底及结算、罚则后的留存上行收益"
      ],
      "sourceIds": [
        "decision"
      ]
    },
    {
      "id": "L7",
      "status": "proxy",
      "reading": [
        "New generation and imports can cover peak demand. Flexible loads and grid upgrades also compete with batteries where renewables are constrained.",
        "新电源和进口电可缓解保供压力。在弃风弃光的节点，可调负荷和电网扩建也会与储能竞争。"
      ],
      "metric": [
        "Cost per avoided curtailed MWh or per firm MW for the relevant service",
        "按服务比较每减少1 MWh弃电或每可靠MW的成本"
      ],
      "sourceIds": [
        "decision",
        "adequacy"
      ]
    }
  ],
  "sources": {
    "dassaTiming": {
      "publisher": "SEM Committee",
      "title": "DASSA Go-Live and the New Gap",
      "url": "https://www.semcommittee.com/files/semcommittee/2026-12/SEM-26-080%20-%20Future%20Arrangements%20for%20System%20Services%20-%20DASSA%20Go-Live%20and%20the%20New%20Gap.pdf",
      "publishedOn": "2026-12-10",
      "checkedOn": "2026-12-22",
      "locator": "Decisions 1 and 2",
      "access": "full-text",
      "scope": [
        "DASSA must start by 1 May 2029. Transitional reserve tariffs end at launch or on 30 April 2029, whichever comes first.",
        "日前系统服务拍卖须最迟于 2029 年 5 月 1 日启动。相关备用产品的过渡费率适用至实际启动日或 2029 年 4 月 30 日，以较早者为准。"
      ]
    },
    "adequacy": {
      "publisher": "EirGrid",
      "title": "All-Island Resource Adequacy Assessment 2026–2035 — Ireland results",
      "url": "https://www.eirgrid.ie/news/new-eirgrid-analysis-examines-balance-between-electricity-demand-and-supply-ireland-over-10-0",
      "publishedOn": "2026-02-26",
      "checkedOn": "2026-12-01",
      "locator": "Adequacy section, Ireland base and secure cases",
      "access": "full-text",
      "scope": [
        "Republic of Ireland results within an all-island assessment; excludes specified emergency capacity.",
        "全岛评估中共和国区域的结果，排除了指定临时应急容量。"
      ]
    },
    "decision": {
      "publisher": "Commission for Regulation of Utilities",
      "title": "Long Duration Energy Storage Procurement Mechanism, CRU2026174",
      "url": "https://cruie-live-96ca64acab2247eca8a850a7e54b-5b34f62.divio-media.com/documents/Long_Duration_Energy_Storage_Decision_Paper_cd8mIL9.pdf",
      "publishedOn": "2026-11-05",
      "checkedOn": "2026-12-01",
      "locator": "Executive summary and decision table, in particular PDF pp. 3, 6–9",
      "access": "full-text",
      "scope": [
        "Approved Irish service procurement and next consultation on detailed contractual arrangements.",
        "爱尔兰获批的服务采购及具体合同的后续征询。"
      ]
    },
    "recommend": {
      "publisher": "EirGrid",
      "title": "EirGrid Recommendations Paper on LDES Procurement Mechanism",
      "url": "https://www.eirgrid.ie/publications/eirgrid-recommendations-paper-ldes-procurement-mechanism",
      "publishedOn": "2026-11-06",
      "checkedOn": "2026-12-01",
      "locator": "Linked recommendations paper, executive summary pp. 2–3",
      "access": "full-text",
      "scope": [
        "Operator recommendation on connection stages and tender timing, subject to CRU decisions.",
        "运营商关于接网阶段和招标时点的建议，须以监管决议为准。"
      ]
    },
    "reserve": {
      "publisher": "EirGrid and SONI",
      "title": "Performance Monitoring, RAD Delivery Incentive and DASSA Fallback Clearing Price Cap",
      "url": "https://consult.eirgrid.ie/en/node/3698",
      "publishedOn": "2026-11-16",
      "checkedOn": "2026-12-01",
      "locator": "Consultation opening and response deadline",
      "access": "official-index",
      "scope": [
        "All-island future reserve arrangements, separate from the Irish LDES procurement.",
        "全岛未来备用安排，与共和国长时储能采购分开。"
      ]
    }
  }
};
