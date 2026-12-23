export default {
  "marketId": "cl",
  "asOf": "2026-12-22",
  "horizon": [
    "2027–2029",
    "2027—2029年"
  ],
  "confidence": "fair",
  "stage": [
    "Mainland grid with heavy renewable curtailment and rising battery output",
    "智利国家电网风光限发量大，电池放电量快速增长"
  ],
  "headline": [
    "Check net energy and capacity receipts at the same node before comparing long-term offtake with a fifth hour.",
    "先核对同一母线的交易和功率净收，再比较长期承购与增加第五小时。"
  ],
  "summary": [
    "On Chile’s national grid, wind and solar curtailment reached 5,283 GWh through November 2026. Batteries supplied 616 GWh in November alone, up from 216 GWh a year earlier. A surplus in the north only helps a battery that can charge in those intervals and discharge later through its own connection.",
    "2026 年前 11 个月，智利国家电网累计弃风弃光约 5,283 GWh。仅 11 月，电池放电量就从上年同期的 216 GWh 升至 616 GWh。北部风光富余时，电站必须能在当地充电，并能在晚间通过自己的接入点放电，才能赚到价差。"
  ],
  "demandOutlook": [
    "Additional batteries and the planned 3,000 MW north–central line could both absorb surplus power. Compare evening prices at each candidate bus before and after more exports become possible.",
    "新增电池和规划中的 3,000 MW 北部至中部输电线路都可能消化富余电量。应逐个接入点比较外送能力提升前后的晚间电价。"
  ],
  "investmentMeaning": [
    "Price four hours first. Add the fifth only if extra trading cash and verified capacity payments cover the added cells, losses and replacements. Check which party keeps the payments under any supply contract.",
    "先测四小时方案。第五小时多赚的交易净额和经核实的容量费能覆盖新增电芯、损耗与更换成本时，再考虑加长时长。另查供电合同约定由谁保留这两笔收入。"
  ],
  "whatWouldChange": [
    "Repeated profitable fifth-hour dispatch at the same bus supports more duration. A new line opening first, lower final capacity or frequent limits on charging would weaken the case.",
    "若同一节点多次在第五小时仍可获利，可考虑加长时长。若输电先扩容、最终核定功率下降或经常限充，则应下调预期。"
  ],
  "facts": [
    {
      "id": "supply",
      "kind": "observed",
      "text": [
        "The operator reported 5.1 GW of installed batteries in the national system.",
        "运营方披露国家电网已装电池功率为 5.1 GW。"
      ],
      "period": [
        "September 2026",
        "2026 年 9 月"
      ],
      "sourceIds": [
        "fleet"
      ]
    },
    {
      "id": "cuts",
      "kind": "observed",
      "text": [
        "Wind and solar reductions reached 1,652.53 and 3,630.23 GWh respectively, up 0.25% in total year on year.",
        "弃风 1,652.53 GWh，弃光 3,630.23 GWh，合计同比增加 0.25%。"
      ],
      "period": [
        "January–November 2026",
        "2026 年 1–11 月"
      ],
      "sourceIds": [
        "operation"
      ]
    },
    {
      "id": "energy",
      "kind": "observed",
      "text": [
        "Battery generation rose to 616.26 GWh from 215.91 GWh in November 2025.",
        "电池发电量从 2025 年 11 月的 215.91 GWh 升至 616.26 GWh。"
      ],
      "period": [
        "November 2026",
        "2026 年 11 月"
      ],
      "sourceIds": [
        "operation"
      ]
    },
    {
      "id": "nodes",
      "kind": "observed",
      "text": [
        "Monthly marginal costs averaged US$16.4/MWh at Quillota and US$16.8/MWh at Crucero. The national mean market price was a separate US$98.5/MWh series.",
        "Quillota 与 Crucero 母线的月平均边际成本分别为 16.4 和 16.8 美元/MWh。全国市场均价 98.5 美元/MWh 属于另一统计口径。"
      ],
      "period": [
        "October 2026",
        "2026 年 10 月"
      ],
      "sourceIds": [
        "buses"
      ]
    },
    {
      "id": "initial",
      "kind": "rule",
      "text": [
        "Initial capacity equals maximum power times 65% at two hours, 98% at four and 100% at five or more. The ten-year window starts on the same date for all projects.",
        "初始认定功率按最大功率乘以相应比例计算。两小时为 65%，四小时为 98%，五小时及以上为 100%。十年过渡期对所有项目统一起算。"
      ],
      "period": [
        "July 2024–June 2034 under Decree 70",
        "第 70 号法令规定的 2024 年 7 月至 2034 年 6 月过渡期"
      ],
      "sourceIds": [
        "law"
      ]
    },
    {
      "id": "line",
      "kind": "pipeline",
      "text": [
        "The operator verified procurement of key equipment for a proposed 3,000 MW north–central link. Its capacity still requires energisation.",
        "运营方核实了北部至中部 3,000 MW 输电工程的主要设备采购订单。线路送电后才能提供外送能力。"
      ],
      "period": [
        "2 April 2026",
        "2026 年 4 月 2 日"
      ],
      "sourceIds": [
        "line"
      ]
    }
  ],
  "logics": [
    {
      "id": "L1",
      "status": "proxy",
      "reading": [
        "National curtailment points to a need for shifting energy. Match each curtailment interval to spare import capacity at the proposed bus.",
        "全国弃电量提示有移峰需求。逐个限发时段核对拟接入母线还有多少充电余量。"
      ],
      "metric": [
        "Curtailed MWh that coincide with available charging rights",
        "限发时段内按可用充电权可吸收的电量"
      ],
      "sourceIds": [
        "operation",
        "cost"
      ]
    },
    {
      "id": "L2",
      "status": "observed",
      "reading": [
        "Battery generation more than doubled in November year on year. Compare actual injections around sunset to see how much demand rivals already serve.",
        "11 月电池发电量超过去年同期两倍。对比日落前后的实际注入量，判断同行已满足多少晚峰需求。"
      ],
      "metric": [
        "Evening battery injections by bus and date",
        "各母线逐日晚间电池注入量"
      ],
      "sourceIds": [
        "fleet",
        "operation"
      ]
    },
    {
      "id": "L3",
      "status": "observed",
      "reading": [
        "For 50 MW at full rated output, the fifth hour adds 50 MWh but only 1 MW of initial capacity credit, from 49 to 50 MW. Check final accredited MW separately.",
        "以最大功率 50 MW 为例，第五小时增加 50 MWh 电量，初始认定功率仅由 49 MW 升至 50 MW。最终核定功率另查。"
      ],
      "metric": [
        "Initial versus final accredited capacity in MW",
        "初始与最终核定功率之差（MW）"
      ],
      "sourceIds": [
        "law",
        "capacity"
      ]
    },
    {
      "id": "L4",
      "status": "gap",
      "reading": [
        "Use the same bus for purchases and sales. Deduct charging outlays, losses, grid charges and degradation before valuing an extra hour.",
        "在同一母线计算买卖电费，扣除购电、损耗、网费和衰减成本后，再评估多一小时的价值。"
      ],
      "metric": [
        "Retained cash per extra MWh at the connection point",
        "接入点每增加 1 MWh 容量可留存的现金"
      ],
      "sourceIds": [
        "buses",
        "cost"
      ]
    },
    {
      "id": "L5",
      "status": "proxy",
      "reading": [
        "Compare the battery’s first dispatch with the opening of the north–central line. If the line opens first, rerun spreads with less trapped power.",
        "比较电站首次调度和北部至中部输电线路投运日期。若线路先投运，按当地滞留电量减少重算价差。"
      ],
      "metric": [
        "Verified energisation dates and export limits",
        "经核实的送电日期和外送上限"
      ],
      "sourceIds": [
        "line"
      ]
    },
    {
      "id": "L6",
      "status": "gap",
      "reading": [
        "Obtain the operator’s final capacity settlement and any supply contract. Check deductions and the seller’s retained share before sizing debt.",
        "取得运营方最终容量结算单及供电合同，核清扣款和售电方保留的份额后再测算可借金额。"
      ],
      "metric": [
        "Final paid MW, deductions and remaining contract years",
        "最终付费功率、扣款和剩余合同年限"
      ],
      "sourceIds": [
        "law",
        "capacity"
      ]
    },
    {
      "id": "L7",
      "status": "proxy",
      "reading": [
        "An export line can move surplus electricity to users immediately. Check which evening hours still require local storage after transfers increase.",
        "跨区线路可把富余电量即时送往负荷中心。外送增加后，再查哪些晚峰时段仍需本地储能。"
      ],
      "metric": [
        "Cost per delivered MWh and residual evening demand",
        "单位交付成本与剩余晚峰需求"
      ],
      "sourceIds": [
        "line",
        "operation"
      ]
    }
  ],
  "watch": [
    {
      "indicator": [
        "Fifth-hour dispatch margin at each bus",
        "各母线第五小时的放电净收益"
      ],
      "why": [
        "The current capacity rule adds only two percentage points from four to five hours.",
        "现行规则下，由四小时增至五小时的初始认定比例仅提高两个百分点。"
      ]
    },
    {
      "indicator": [
        "Final capacity settlement and first power on the new link",
        "最终容量结算与新线路首次送电时间"
      ],
      "why": [
        "Both affect cash available before a buyer’s exit.",
        "两者都会影响买方退出前可以收回的现金。"
      ]
    }
  ],
  "sources": {
    "fleet": {
      "publisher": "Coordinador Eléctrico Nacional",
      "title": "Fortaleza de la red",
      "url": "https://www.coordinador.cl/wp-content/uploads/2026/11/2026-11-24-PPT-FORTALEZA-DE-LA-RED-SEMINARIO-UTFSM-GUACOLDA_rev2-3.pdf#page=4",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "Capacidad instalada del SEN, September 2026 battery note",
      "access": "full-text",
      "scope": [
        "Installed battery power in the national system.",
        "国家电网已安装电池功率。"
      ]
    },
    "operation": {
      "publisher": "Coordinador Eléctrico Nacional",
      "title": "Resumen Ejecutivo de Operación, 30 Nov 2026 V1",
      "url": "https://www.coordinador.cl/wp-content/uploads/2026/12/Resumen-Ejecutivo-de-Operacion-30-11-2026-V1.pdf",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "Generación por Fuente Total del SEN and section 6, Reducción Acumulada, note 1",
      "access": "full-text",
      "scope": [
        "System battery output and real-time reductions, comparable periods.",
        "国家电网电池放电量和实时限发量，按同期对照。"
      ]
    },
    "buses": {
      "publisher": "Comisión Nacional de Energía",
      "title": "Reporte Mensual del Sector Energético, noviembre 2026",
      "url": "https://www.cne.cl/wp-content/uploads/2026/11/RMensual_v202611.pdf",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "Opening summary, October tariffs and mean market price",
      "access": "full-text",
      "scope": [
        "Monthly means cannot establish a tradable spread.",
        "月均价无法确定可交易价差。"
      ]
    },
    "cost": {
      "publisher": "Coordinador Eléctrico Nacional",
      "title": "Costos marginales",
      "url": "https://www.coordinador.cl/costos-marginales/",
      "publishedOn": null,
      "checkedOn": "2026-12-21",
      "locator": "Costo Marginal en Línea, 15 July 2024 valuation notice",
      "access": "full-text",
      "scope": [
        "Online marginal costs in US$/MWh by 15-minute interval.",
        "每 15 分钟的在线边际成本，以美元/MWh 表示。"
      ]
    },
    "law": {
      "publisher": "Ministerio de Energía",
      "title": "Decreto 70, disposiciones transitorias",
      "url": "https://nuevo.leychile.cl/servicios/Consulta/Exportar?exportar_con_notas_al_pie=False&exportar_con_notas_bcn=False&exportar_con_notas_originales=False&exportar_formato=pdf&hddResultadoExportar=1204012.2024-06-05.0.0%23&nombrearchivo=Decreto-70_05-JUN-2024&radioExportar=Normas",
      "publishedOn": "2024-06-05",
      "checkedOn": "2026-12-21",
      "locator": "Artículo primero transitorio, recognition table and final paragraph",
      "access": "full-text",
      "scope": [
        "Standalone storage and the storage component of renewable plants. The final adequacy calculation is separate.",
        "适用于独立储能和可再生能源电站的储能部分，最终充裕度功率另算。"
      ]
    },
    "capacity": {
      "publisher": "Coordinador Eléctrico Nacional",
      "title": "Potencia de suficiencia, cálculo preliminar mensual 2026",
      "url": "https://www.coordinador.cl/mercados/documentos/potencia-de-suficiencia/calculo-preliminar-de-potencia-de-suficiencia/2026-calculo-preliminar-de-potencia-de-suficiencia/",
      "publishedOn": "2026-12-14",
      "checkedOn": "2026-12-21",
      "locator": "November V1 and October V2 files",
      "access": "official-index",
      "scope": [
        "Preliminary monthly releases only. Obtain the settlement statement.",
        "仅为月度初算文件，仍需核验结算单。"
      ]
    },
    "line": {
      "publisher": "Coordinador Eléctrico Nacional",
      "title": "Hito relevante del proyecto Kimal – Lo Aguirre",
      "url": "https://www.coordinador.cl/novedades/coordinador-electrico-verifica-cumplimiento-de-hito-relevante-del-desarrollo-del-proyecto-kimal-lo-aguirre/",
      "publishedOn": "2026-04-02",
      "checkedOn": "2026-12-21",
      "locator": "Milestone 5, purchase orders and planned transfer capacity",
      "access": "full-text",
      "scope": [
        "Equipment procurement and planned line rating.",
        "设备采购与规划输送功率。"
      ]
    }
  }
};
