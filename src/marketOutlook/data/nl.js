export default {
  "marketId": "nl",
  "asOf": "2026-12-23",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "A standard year leaves up to 1,314 hours outside the full-access guarantee",
    "平年最多有 1,314 小时不在完整输电权保障范围内"
  ],
  "headline": [
    "A Dutch battery can have 85% grid access and still miss its best trades. I would pay for rent that survives those restrictions.",
    "荷兰电池即使有 85% 的可用时间，也可能错过最赚钱的时段。限用时照付的租金更值钱"
  ],
  "summary": [
    "Battery power in Dutch installations above 1 MWh more than doubled from 350 MW in 2024 to 753 MW in 2025. The 2027 extra-high-voltage tariffs move in opposite directions. The charge per contracted kW rises 16% and the rate per weighted peak kW falls 28%.",
    "荷兰单体容量超过 1 MWh 的电池，装机功率从 2024 年的 350 MW 增至 2025 年的 753 MW。2027 年超高压电网的两项费率方向相反，签约容量费率上涨 16%，加权峰值费率下调 28%。"
  ],
  "demandOutlook": [
    "I expect the greatest discounts where the grid operator curtails access during the top 10% of gross-margin hours. A tenant who absorbs that loss and pays peak charges protects the owner twice. Those clauses will matter more as competing batteries crowd the same profitable hours.",
    "我预计折价最大的站点，是电网限用时间与毛利最高的 10% 时段高度重合的站点。若租约规定限用时照付租金、峰值网费也由承租方承担，业主就能同时保住收入、控制成本。接入同一片电网的电池越多，这两条约定越值钱。"
  ],
  "ownerCase": [
    "A smaller or time-limited connection can save more in network charges than it costs in lost trades. I would replay the blocked hours against the best charging windows and the rent deductions. If restrictions keep missing the most profitable hours, I would accept a smaller discount on the site.",
    "缩小接网容量或接受限时接网，节省的网费可能超过损失的交易利润。我会把受限时段和最有价值的充电窗口逐一对照，再核对租金扣减。若受限时段持续避开高收益时段，我会缩小估值折价。"
  ],
  "investmentMeaning": [
    "Compare seven and ten years of rent after deductions. In both cases price the network bill the owner inherits when the lease expires.",
    "把七年和十年租约逐年扣款后的租金放在一起比较。两种方案都要扣除租约到期后重新由业主承担的网费。"
  ],
  "whatWouldChange": [
    "If actual restrictions consistently avoid the highest-margin hours, I would narrow the discount on a time-limited connection and accept a shorter lease.",
    "若实际限用持续避开毛利最高的时段，我会缩小对限时接网的折价，也愿意接受更短的租约。"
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
      "takeaway": ["The direction of a grid call matters.","调用方向决定站点价值。"],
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
      "takeaway": ["Large battery capacity is growing quickly.","大型电池规模快速增长。"],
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
      "takeaway": ["Restricted hours can erase the best trades.","受限时段可能覆盖最优交易。"],
      "status": "observed",
      "reading": [
        "At 85% guaranteed access, up to 1,314 hours in a normal year lie outside the guarantee. Match those hours against the most profitable trades before valuing the connection.",
        "若完整输电权保障比例为 85%，平年最多有 1,314 小时落在保障之外。把这些时段与最赚钱的交易逐一对照，就能看出接网权该打多少折。"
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
      "takeaway": ["Replay the network bill at the site voltage.","按接入电压重算网费。"],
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
      "takeaway": ["Compare grid works with rival start dates.","比较扩网和对手投产时间。"],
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
      "takeaway": ["Allocate peak costs and penalties in the lease.","在租约中明确峰值费用和扣罚。"],
      "status": "gap",
      "reading": [
        "A lease is worth more when the tenant pays peak charges and network restrictions are exempt from availability penalties. Compare that protection with the extra rent on offer.",
        "承租方负担峰值网费、电网限用免扣可用率罚款的合同，能让业主多留下现金。可用这笔钱衡量为换取保护条款值得让出多少租金。"
      ],
      "metric": [
        "Net guaranteed rent and years left after acquisition",
        "收购后有保障的净租金与剩余合同年限"
      ],
      "sourceIds": [
        "lease",
        "rights",
        "fees"
      ]
    },
    {
      "id": "L7",
      "takeaway": ["Flexible demand can avoid a grid upgrade.","灵活负荷也能减少扩网需求。"],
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
        "Overlap between restrictions and the most profitable 10% of hours",
        "限用时段与毛利最高的 10% 时段的重合率"
      ],
      "why": [
        "The margin lost after rescheduling sets the value of rent protection.",
        "重新排程后仍损失的毛利，决定限用时照付租金的条款值多少钱。"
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
