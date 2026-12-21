export default {
  "marketId": "pt",
  "asOf": "2026-12-21",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Standalone storage projects are applying to bid for grid access",
    "独立储能项目正申请接入权竞拍资格"
  ],
  "headline": [
    "Portugal’s auction asks what a grid connection is worth to the battery owner",
    "葡萄牙的竞拍，先算储能业主最多能为接入权付多少"
  ],
  "summary": [
    "The winner pays for the right to inject power. Set the bid ceiling by replaying Portuguese prices with both charging and export limits. A separate proposal for reliable capacity has yet to secure an income stream for this plant.",
    "中标方为注入电网的权利付费。用葡萄牙本区价格逐时段重算充放电受限后的净收入，倒推报价上限。另行筹备的容量机制尚未给项目带来合同收入。"
  ],
  "demandOutlook": [
    "Pumped storage already moves large volumes across the day. A battery needs a delivery window that remains valuable after the pumps, Spanish trade and new entrants respond. The timing of congestion can determine whether the plant can recharge before that window.",
    "抽蓄已经在日内搬移大量电量。抽蓄、西葡跨境交易和新增储能响应之后，电池还要找到有价值的供电时段。拥塞发生在何时，决定它能否提前充足电。"
  ],
  "investmentMeaning": [
    "Compare Rio Maior with Tavira on the same delivery date, then price the delay and any shared works separately. Divide the value left after construction, connection, guarantees, operating costs, tax and the required return by the awarded MVA. Pass if that ceiling is below the cost of access.",
    "先按同一交付日期比较里奥马约尔与塔维拉，再分别计入延期和共用工程费用。扣除建设、并网、担保成本、运营、税费及要求回报后，将剩余现值除以获配 MVA。若上限低于接入权成本，就退出竞拍。"
  ],
  "whatWouldChange": [
    "Revisit the bid when a signed connection schedule, an operator restriction log and a binding payment contract show how much revenue survives in the most valuable hours.",
    "取得签署的并网排期、电网限电记录和有约束力的付款合同，验证关键时段能保留多少收入后，再调整报价。"
  ],
  "facts": [
    {
      "id": "lots",
      "kind": "rule",
      "text": [
        "The nine lot ceilings add to 1,800 MVA (2 × 100 + 6 × 200 + 400). The entire procedure can allocate at most 750 MVA. The successful bidder pays the award amount where due.",
        "九个标包的上限相加为 1,800 MVA（2 × 100 + 6 × 200 + 400），全场最多分配 750 MVA。产生中标价款时由中标方支付。"
      ],
      "period": [
        "October 2026 auction terms",
        "2026年10月竞拍条款"
      ],
      "sourceIds": [
        "auction"
      ]
    },
    {
      "id": "duration",
      "kind": "rule",
      "text": [
        "Standalone plants must sustain at least four hours at awarded maximum active injection power. Confirm the MW in the right before sizing usable MWh. The lot table lists apparent power in MVA.",
        "独立储能须按获配的最大注入有功功率持续放电至少四小时。标包表列的是视在功率 MVA，核实权证上的 MW 后才能确定所需可用 MWh。"
      ],
      "period": [
        "27 Nov 2026 correction",
        "2026年11月27日勘误"
      ],
      "sourceIds": [
        "correction",
        "auction"
      ]
    },
    {
      "id": "congestion",
      "kind": "rule",
      "text": [
        "For eligible units, qualifying congestion instructions issued after day-ahead closure on the preceding day share a 500-equivalent-hour annual limit across both directions. Prorate it in the connection year.",
        "仅计入前一日的日前市场关闸后，针对合资格机组下达且符合规则的拥塞指令。充放电两个方向合用每年 500 等效小时的限额，并网首年按比例折算。"
      ],
      "period": [
        "October 2026, Annex I, point 5",
        "2026年10月附件一第5款"
      ],
      "sourceIds": [
        "auction"
      ]
    },
    {
      "id": "calendar",
      "kind": "pipeline",
      "text": [
        "The indicative application deadline is 22 December 2026. Submitting the form accepts the grid restrictions in Annex I. Actual bidding follows a separate timetable.",
        "参考日程将申请截止日列为 2026 年 12 月 22 日。提交申请表即代表接受附件一的电网限制，实际竞价另行安排。"
      ],
      "period": [
        "November schedule and 14 December 2026 clarification",
        "2026 年 11 月日程和 12 月 14 日澄清"
      ],
      "sourceIds": [
        "calendar",
        "acceptance"
      ]
    },
    {
      "id": "spreads",
      "kind": "observed",
      "text": [
        "Spain and Portugal were less than €1/MWh apart in 93.3% of periods. Recheck Portuguese intervals in the remaining 6.7%, especially those around a charge or sale.",
        "西葡两区价格在 93.3% 的时段相差不足 1 欧元/MWh。其余 6.7% 要逐段核对葡萄牙价格，尤其是电池准备买卖电的时段。"
      ],
      "period": [
        "2025 day-ahead market",
        "2025年日前市场"
      ],
      "sourceIds": [
        "prices"
      ]
    },
    {
      "id": "fleet",
      "kind": "observed",
      "text": [
        "REN listed 109 MW of batteries connected to the public grid. Its peak column shows 70 MW. Pumping capacity of 3,585 MW appears separately.",
        "REN 列出公共电网电池接入功率 109 MW，峰值一栏为 70 MW。抽水功率 3,585 MW 另列。"
      ],
      "period": [
        "November 2026",
        "2026 年 11 月"
      ],
      "sourceIds": [
        "fleet"
      ]
    },
    {
      "id": "pumps",
      "kind": "observed",
      "text": [
        "Pumped storage consumed 5,117 GWh for pumping and generated 4,081 GWh. Both volumes matter when estimating residual demand for batteries.",
        "抽蓄耗电 5,117 GWh、发电 4,081 GWh。测算留给电池的需求时，买卖两端都要考虑抽蓄。"
      ],
      "period": [
        "2025, mainland Portugal",
        "2025年葡萄牙大陆"
      ],
      "sourceIds": [
        "system"
      ]
    },
    {
      "id": "capacity",
      "kind": "pipeline",
      "text": [
        "Portugal submitted its proposed capacity mechanism to the European Commission for pre-notification on 30 November. The government aims to hold a first auction by the end of 2027.",
        "葡萄牙于 11 月 30 日向欧委会预申报容量机制，政府目标是在 2027 年底前举办首次拍卖。"
      ],
      "period": [
        "2 Dec 2026 government update",
        "2026年12月2日政府公告"
      ],
      "sourceIds": [
        "proposal"
      ]
    }
  ],
  "logics": [
    {
      "id": "L1",
      "status": "proxy",
      "reading": [
        "Trace the midday purchase and evening sale in the Portuguese zone. In hours of market separation the Spanish price can misstate both sides of a cycle.",
        "在葡萄牙价区分别追踪午间购电与晚间售电。西葡分区定价时，套用西班牙电价会同时影响买入与卖出测算。"
      ],
      "metric": [
        "Portuguese net spread by interval and season",
        "分时段、分季节的葡萄牙净价差"
      ],
      "sourceIds": [
        "prices",
        "system"
      ]
    },
    {
      "id": "L2",
      "status": "proxy",
      "reading": [
        "Count bids, awarded access, signed connections and working batteries separately. Several alternatives in the same lot compete for one limit.",
        "分别统计竞价、获配接入权、签约并网和实际投运。一个标包里的多个备选站点共用同一上限。"
      ],
      "metric": [
        "Awarded MVA and operating MW by lot",
        "各标包获配 MVA 与投运 MW"
      ],
      "sourceIds": [
        "auction",
        "calendar"
      ]
    },
    {
      "id": "L3",
      "status": "observed",
      "reading": [
        "Add the eligible MWh restricted on both sides and divide by awarded maximum MW. Replay each instruction in sequence. A blocked charge can eliminate the evening sale too.",
        "两侧符合条件的受限 MWh 相加，除以获配最大 MW 得到等效小时。按指令顺序重算，充电受阻还可能令当晚无法售电。"
      ],
      "metric": [
        "Usable four-hour energy and margin lost per restricted MWh",
        "四小时可用电量与每受限 MWh 的毛利损失"
      ],
      "sourceIds": [
        "auction",
        "correction"
      ]
    },
    {
      "id": "L4",
      "status": "proxy",
      "reading": [
        "Separate the €500,000 provisional guarantee per application from the award payment. Deduct the cost of tying up collateral and stress forfeiture separately, alongside losses and battery replacement.",
        "每份申请需提供 50 万欧元临时担保，与中标价款分列。计入资金占用成本、电损和电池更换费，并单独测算担保被没收的情景。"
      ],
      "metric": [
        "Maximum bid in €/MVA after all costs",
        "扣除全部成本后的竞价上限，欧元/MVA"
      ],
      "sourceIds": [
        "auction"
      ]
    },
    {
      "id": "L5",
      "status": "proxy",
      "reading": [
        "For new grid elements the operator estimates 30 months from the connection agreement to prepare its facilities. Check additional permits at Abrantes and shared works at Tavira before committing to a first sale.",
        "涉及新增电网设施时，输电方估计从签署并网合同到其设施具备接入条件需 30 个月。承诺首次售电日期前，另查阿布兰特斯的许可和塔维拉的共用工程。"
      ],
      "metric": [
        "Months from grid signature to first paid delivery",
        "从签署并网协议到首次有偿交付的月数"
      ],
      "sourceIds": [
        "auction"
      ]
    },
    {
      "id": "L6",
      "status": "gap",
      "reading": [
        "Require a named buyer, term and deductions for any fixed income. Before the production licence, check approvals for a share pledge or sale that could change control. Keep proposed capacity payments outside debt cover.",
        "固定收入逐笔核对付款方、期限和扣款条款。生产许可下发前，核查可能改变控制权的股权质押或出售须取得哪些批准。偿债测算暂不计入拟议容量费。"
      ],
      "metric": [
        "Signed annual minimum, remaining term and transfer consent",
        "已签约年度最低付款、剩余期限与转让许可"
      ],
      "sourceIds": [
        "conditions",
        "proposal"
      ]
    },
    {
      "id": "L7",
      "status": "proxy",
      "reading": [
        "Compare a four-hour plant with a longer one, pumping and imports for the same delivery hours. Buy extra cells only if the later sales pay for them after degradation.",
        "用同一交付时段比较四小时、长时电池、抽蓄和进口电。仅在后续时段的增量收入扣除衰减后能覆盖加装成本时扩容。"
      ],
      "metric": [
        "Incremental cost and retained income per delivered MWh",
        "每交付一 MWh 的增量成本及留存收入"
      ],
      "sourceIds": [
        "system",
        "prices",
        "correction"
      ]
    }
  ],
  "watch": [
    {
      "indicator": [
        "Published awards, connection dates and common works by lot",
        "各标包中标结果、并网时间与共用工程安排"
      ],
      "why": [
        "A cheaper right can lose its advantage if shared equipment delays delivery or shifts costs to one owner.",
        "共用设备延期或费用向单一业主集中，都可能抵消接入权价格优势。"
      ]
    },
    {
      "indicator": [
        "Final capacity rules, eligibility and signed awards",
        "容量机制最终规则、入围资格与签约结果"
      ],
      "why": [
        "Only a contract compatible with dispatch and availability obligations can change the revenue available to lenders.",
        "只有合同兼容调度安排和可用率义务，才能调整可用于还债的收入。"
      ]
    }
  ],
  "sources": {
    "auction": {
      "publisher": "OMIP",
      "title": "Programa do Procedimento, armazenamento autónomo",
      "url": "https://www.omip.pt/sites/default/files/2026-10/programa-do-procedimento_armazenamento-autonomo.pdf#page=34",
      "publishedOn": "2026-10-26",
      "checkedOn": "2026-12-21",
      "locator": "Article 14, p. 26, Annex I §§1–9 and Annex II",
      "access": "full-text",
      "scope": [
        "Auction limits, guarantee, payment direction and site restrictions for this procedure.",
        "本次竞拍的额度、担保、付款方向与站点约束。"
      ]
    },
    "correction": {
      "publisher": "OMIP",
      "title": "Anexo II, lapsos e omissões",
      "url": "https://www.omip.pt/sites/default/files/editor-files/anexo-ii-lapsos-e-omissoes_autonomo.pdf#page=3",
      "publishedOn": "2026-11-27",
      "checkedOn": "2026-12-21",
      "locator": "Correction 7, clause 31(2)(b), pp. 3–4",
      "access": "full-text",
      "scope": [
        "Corrected four-hour denominator. Review the granted injection right separately.",
        "修订后的四小时计算口径，另核实际授予的注入权。"
      ]
    },
    "calendar": {
      "publisher": "OMIP",
      "title": "Anexo I, esclarecimentos",
      "url": "https://www.omip.pt/sites/default/files/editor-files/anexo-i-faq_autonomo.pdf#page=2",
      "publishedOn": "2026-11-27",
      "checkedOn": "2026-12-21",
      "locator": "AA001, indicative calendar",
      "access": "full-text",
      "scope": [
        "Reference dates for qualification. Check later notices for bidding and awards.",
        "资格审查参考时间，竞价和中标另查后续通知。"
      ]
    },
    "acceptance": {
      "publisher": "DGEG",
      "title": "Ata n.º 3, esclarecimento do júri",
      "url": "https://www.dgeg.gov.pt/media/v3wi1oxj/ata_n3_juri_armazenamentoautonomo_signed_signed_signed.pdf#page=3",
      "publishedOn": "2026-12-14",
      "checkedOn": "2026-12-21",
      "locator": "Annex, paragraphs 1–3 on article 13",
      "access": "full-text",
      "scope": [
        "Applies to submitted and future applications. No separate declaration or deadline change.",
        "适用于已提交和后续申请，无须另交声明，原有时限不变。"
      ]
    },
    "conditions": {
      "publisher": "OMIP",
      "title": "Caderno de Encargos, armazenamento autónomo",
      "url": "https://www.omip.pt/sites/default/files/2026-10/caderno-de-encargos_armazenamento-autonomo.pdf#page=8",
      "publishedOn": "2026-10-26",
      "checkedOn": "2026-12-21",
      "locator": "Clauses 6–7, pp. 8–9",
      "access": "full-text",
      "scope": [
        "Transfers, changes of control and charges over shares before licensing.",
        "许可前转让、控制权变动和股权设限。"
      ]
    },
    "prices": {
      "publisher": "OMIE",
      "title": "Resultados do mercado 2025",
      "url": "https://www.omip.pt/sites/default/files/2026-01/omie_resultados_mercado_2025_pt.pdf#page=1",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "Mercado diário, diferença de preços < 1 €/MWh",
      "access": "full-text",
      "scope": [
        "Annual comparison of Iberian price zones. Obtain interval data for dispatch.",
        "伊比利亚两价区年度对比，调度测算需另取分时价格。"
      ]
    },
    "fleet": {
      "publisher": "REN",
      "title": "Eletricidade, balanço mensal",
      "url": "https://datahub.ren.pt/pt/eletricidade/balanco-mensal",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "November 2026, Potência Instalada, Baterias and Bombagem",
      "access": "full-text",
      "scope": [
        "Power connected to the public grid. Select the reported month in the rolling table.",
        "公共电网接入功率，滚动表需选取对应月份。"
      ]
    },
    "system": {
      "publisher": "REN",
      "title": "Dados Técnicos 2025",
      "url": "https://www.ren.pt/media/2cbfm5p4/ren-dados-te-cnicos-2025.pdf#page=3",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "Electricity balance, produção e consumo para armazenamento, bombagem",
      "access": "full-text",
      "scope": [
        "Mainland pumped generation and pumping demand.",
        "葡萄牙大陆抽蓄发电量与抽水用电量。"
      ]
    },
    "proposal": {
      "publisher": "Governo de Portugal",
      "title": "Pré-notificação do mecanismo de capacidade elétrica",
      "url": "https://portugal.gov.pt/pt/gc25/comunicacao/comunicados/portugal-entrega-a-comissao-europeia-pre-notificacao-do-mecanismo-de-capacidade-eletrica-",
      "publishedOn": "2026-12-02",
      "checkedOn": "2026-12-21",
      "locator": "Opening bullets and first two paragraphs",
      "access": "full-text",
      "scope": [
        "Government timetable for a separate proposed mechanism.",
        "另一项拟议容量机制的政府目标时间表。"
      ]
    }
  }
};
