export default {
  "marketId": "nl",
  "asOf": "2026-12-21",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Large batteries are signing leases on a constrained transmission grid",
    "输电受限的地区已有大型电池签订租赁合同"
  ],
  "headline": [
    "Who loses the rent when a Dutch grid restriction hits the most valuable hour?",
    "荷兰电网在最有价值的时段限制充放电，业主还能收足租金吗？"
  ],
  "summary": [
    "At Meeden, the developer of a 200 MW, four-hour battery has agreed to give a counterparty access to its storage capacity for a fixed fee. The grid agreement guarantees full transport rights for at least 85% of the time. To estimate what the owner keeps, match the restricted intervals to the contract’s availability tests.",
    "接入梅登变电站的一座 200 MW 四小时电站已签订协议，承租方支付固定费用以使用电池。该类接网协议保证每年至少 85% 的时间享有完整输电权。要估算业主实收租金，需把受限时段与合同的可用率考核逐一对照。"
  ],
  "demandOutlook": [
    "A congested substation can need charging on sunny afternoons and relief from demand later. Check the direction of each local request. Flexible loads, competing batteries and a network upgrade could meet those needs before a new site opens.",
    "同一变电站在晴天午后可能需要吸收电量，晚间则可能需要减轻供电压力。逐次核对当地需要哪个方向的调节。投运前，灵活负荷、竞争电站或电网扩容都可能先满足这部分需求。"
  ],
  "investmentMeaning": [
    "Compare a firm connection with a time-limited right at the same node. Accept a lower tariff only if the savings exceed lost rent and extra delivery costs. Under a full lease, assign the trading margin to the party that controls dispatch.",
    "同一节点分别计算完整和受限输电权的成本。网费节约现值要超过少收租金与额外履约成本，受限方案才划算。整站出租时，按调度权和合同归属划分交易收益。"
  ],
  "whatWouldChange": [
    "An enforceable exemption for grid restrictions protects rent. Repeated restrictions during required hours, an uncapped deduction or a weak rent guarantee would lower the purchase ceiling.",
    "若合同明确豁免电网限制造成的不可用时段，租金更有保障。若经常在履约时段被限、扣款无上限或租金担保不足，应下调最高买价。"
  ],
  "facts": [
    {
      "id": "stock",
      "kind": "observed",
      "text": [
        "The Dutch survey of batteries above 1 MWh recorded 286 systems, 753 MW and 1,575 MWh, up from 350 MW and 620 MWh in 2024.",
        "荷兰统计的单体容量大于 1 MWh 的电池共 286 套，合计 753 MW、1,575 MWh。2024 年为 350 MW、620 MWh。"
      ],
      "period": [
        "End 2025, provisional",
        "2025 年末初值"
      ],
      "sourceIds": [
        "stock"
      ]
    },
    {
      "id": "right",
      "kind": "rule",
      "text": [
        "Under the updated time-limited transport rules, full transport is available at least 85% of the time on TenneT’s network. The revised notification time is 07:00.",
        "修订后的时长受限输电权规则适用于 TenneT 输电网，保证至少 85% 的时间享有完整输电权，相关通知时间调整为 07:00。"
      ],
      "period": [
        "From 8 May 2026",
        "2026 年 5 月 8 日起"
      ],
      "sourceIds": [
        "rights",
        "timing"
      ]
    },
    {
      "id": "rent",
      "kind": "observed",
      "text": [
        "The sponsor reported a fixed-fee agreement for a 200 MW, 800 MWh site at Meeden. The announcement does not disclose the rent or exact term.",
        "开发方宣布接入梅登变电站的 200 MW、800 MWh 电站已签固定费用协议，未披露具体租金和期限。"
      ],
      "period": [
        "31 August 2026 announcement",
        "2026 年 8 月 31 日公告"
      ],
      "sourceIds": [
        "lease"
      ]
    },
    {
      "id": "opening",
      "kind": "forecast",
      "text": [
        "The sponsor targets first commercial operation in late 2027. Keep this capacity in the project pipeline pending confirmation.",
        "开发方预计 2027 年底前投入商业运营，证实投运前仍列为储备项目。"
      ],
      "period": [
        "Fourth quarter of 2027",
        "2027 年第四季度"
      ],
      "sourceIds": [
        "lease"
      ]
    },
    {
      "id": "fees",
      "kind": "rule",
      "text": [
        "At 220/380 kV, the contracted kW tariff rises 16% while the weighted peak kW tariff falls 28%. The mix determines the change in a site’s bill.",
        "在 220/380 千伏电压等级，签约容量费率上调 16%，加权峰值费率下调 28%。项目实际网费变化取决于各费项占比。"
      ],
      "period": [
        "Tariffs from 1 January 2027",
        "2027 年 1 月 1 日起适用"
      ],
      "sourceIds": [
        "fees"
      ]
    }
  ],
  "logics": [
    {
      "id": "L1",
      "status": "proxy",
      "reading": [
        "Check when and in which direction the grid operator calls for flexibility at the station. Regional congestion alone cannot show whether a battery can help.",
        "先查本站调节需求的时段和方向。区域拥堵数据无法单独判断电池能否提供所需服务。"
      ],
      "metric": [
        "Station, flow direction and activated MWh by hour",
        "变电站、潮流方向与逐时调用电量"
      ],
      "sourceIds": [
        "calls"
      ]
    },
    {
      "id": "L2",
      "status": "proxy",
      "reading": [
        "Installed large-battery MW more than doubled in 2025. Count competing sites only where they can answer the same local call.",
        "2025 年大型电池装机功率增至上年的两倍以上。核算竞争时，只计能响应同一地区调节需求的电站。"
      ],
      "metric": [
        "Operational MW serving the same constraint",
        "可缓解同一处瓶颈的在运功率"
      ],
      "sourceIds": [
        "stock",
        "calls"
      ]
    },
    {
      "id": "L3",
      "status": "observed",
      "reading": [
        "In a 365-day year, the 85% rule allows up to 1,314 hours without full rights. Model partial restrictions separately for imports and exports. The hours can cluster at price peaks.",
        "平年按 85% 规则计算，最多有 1,314 小时可能无法行使完整输电权。限充和限放要分开测算，受限时段也可能集中在电价尖峰。"
      ],
      "metric": [
        "Usable MW by direction during required hours",
        "各履约时段可充和可放功率"
      ],
      "sourceIds": [
        "rights",
        "timing"
      ]
    },
    {
      "id": "L4",
      "status": "gap",
      "reading": [
        "Rebuild the bill at the correct voltage and replay dispatch with grid limits. If the lessee bears lost trading gains, deduct only contractual rent penalties from the owner’s cash.",
        "按适用电压等级重算网费，并在受限条件下回放调度。若承租方承担少赚的交易收益，业主现金流只扣合同约定的租金罚款。"
      ],
      "metric": [
        "Annual grid charges, penalties and retained rent per MW",
        "每兆瓦年度网费、扣款与实收租金"
      ],
      "sourceIds": [
        "fees",
        "lease"
      ]
    },
    {
      "id": "L5",
      "status": "proxy",
      "reading": [
        "Compare the planned Meeden opening with the grid works serving each candidate site. If new connections arrive first, retest local demand for flexibility.",
        "将梅登项目计划投运日与候选站点的扩网工期对照。若其他电站先接入，重新评估当地调节需求。"
      ],
      "metric": [
        "Scheduled and actual grid access by station",
        "各站计划与实际接入日期"
      ],
      "sourceIds": [
        "lease",
        "calls"
      ]
    },
    {
      "id": "L6",
      "status": "gap",
      "reading": [
        "Request the lessee’s fee schedule, credit support and availability deductions. Verify who can use each MW before adding any separate market income.",
        "查验承租方的租金表、信用增级和可用率扣款条款。叠加其他市场收入前，核实每兆瓦由谁调度和收款。"
      ],
      "metric": [
        "Net guaranteed rent and years left after acquisition",
        "收购后有保障的净租金与剩余合同年限"
      ],
      "sourceIds": [
        "lease"
      ]
    },
    {
      "id": "L7",
      "status": "proxy",
      "reading": [
        "Compare storage with flexible demand or a substation upgrade for the same location, direction and delivery hours. A cheaper alternative must be ready when the constraint binds.",
        "在同一地点、调节方向和交付时段，比较电池、灵活负荷和变电站扩容。成本更低的替代方案还须在拥堵时可用。"
      ],
      "metric": [
        "Cost per MWh of relief and earliest delivery",
        "每缓解 1 MWh 拥堵的成本及最早交付日"
      ],
      "sourceIds": [
        "calls"
      ]
    }
  ],
  "watch": [
    {
      "indicator": [
        "Constrained hours overlapping the most profitable 10% of intervals",
        "限电时段与毛利最高的 10% 时段的重合率"
      ],
      "why": [
        "Run the dispatch again to measure how much lost trading can be recovered later.",
        "重新安排调度，测算有多少交易损失可由后续时段弥补。"
      ]
    },
    {
      "indicator": [
        "Grid exemptions, caps on penalties and tariff class",
        "电网限制免责条款、扣款上限与网费类别"
      ],
      "why": [
        "These decide whether the fixed fee survives a restriction.",
        "决定受限时业主还能否收足固定费用。"
      ]
    }
  ],
  "sources": {
    "rights": {
      "publisher": "ACM",
      "title": "Codebesluit operationalisering TDTR",
      "url": "https://www.acm.nl/nl/publicaties/codebesluit-operationalisering-tdtr-tijdsduurgebonden-transportrecht",
      "publishedOn": "2026-05-07",
      "checkedOn": "2026-12-21",
      "locator": "Opening paragraph, minimum full transport time",
      "access": "full-text",
      "scope": [
        "Time-limited rights on the Dutch transmission system.",
        "荷兰输电网时长受限输电权。"
      ]
    },
    "timing": {
      "publisher": "Staatscourant",
      "title": "Codebesluit 2026, 17010",
      "url": "https://zoek.officielebekendmakingen.nl/stcrt-2026-17010.html",
      "publishedOn": "2026-05-07",
      "checkedOn": "2026-12-21",
      "locator": "Articles I and II, 07:00 amendments and commencement",
      "access": "full-text",
      "scope": [
        "Notification times and effective date.",
        "通知时间与生效日期。"
      ]
    },
    "stock": {
      "publisher": "CBS",
      "title": "Grote batterijen voor opslag van elektriciteit",
      "url": "https://www.cbs.nl/nl-nl/cijfers/detail/85929NED",
      "publishedOn": "2026-10-08",
      "checkedOn": "2026-12-21",
      "locator": "85929NED, all sizes, 2024 and provisional 2025 rows",
      "access": "full-text",
      "scope": [
        "Systems larger than 1 MWh in the Dutch statistics.",
        "荷兰统计口径下大于 1 MWh 的电池系统。"
      ]
    },
    "fees": {
      "publisher": "ACM",
      "title": "Tarievenbesluit TenneT 2027",
      "url": "https://www.acm.nl/nl/publicaties/tarievenbesluit-tennet-2027",
      "publishedOn": "2026-11-27",
      "checkedOn": "2026-12-21",
      "locator": "EHS tariff drivers, kW gecontracteerd and kW max gewogen",
      "access": "full-text",
      "scope": [
        "Applies to 220/380 kV in this comparison. Reprice other voltage levels separately.",
        "此处对比限于 220/380 千伏，其他电压等级另核。"
      ]
    },
    "lease": {
      "publisher": "Return",
      "title": "Sirius financing and fixed-fee agreement",
      "url": "https://return.energy/news/return-and-vattenfall-sign-long-term-agreement-for-sirius-as-project-reaches-financial-close",
      "publishedOn": "2026-08-31",
      "checkedOn": "2026-12-21",
      "locator": "Opening paragraphs on fees, Meeden transport rights and timing",
      "access": "full-text",
      "scope": [
        "Sponsor disclosure of signed terms and planned start. Price remains undisclosed.",
        "开发方披露签约和预期投运时间，价格未公开。"
      ]
    },
    "calls": {
      "publisher": "GOPACS",
      "title": "Dataportaal voor de congestiemarkt",
      "url": "https://www.gopacs.eu/data/",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "Monthly CSC activations, day-ahead requests and redispatch",
      "access": "official-index",
      "scope": [
        "Public call locations and volumes. Project restrictions require separate records.",
        "公开的调用位置与电量，项目限电记录需另查。"
      ]
    }
  }
};
