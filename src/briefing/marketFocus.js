// Analyst-approved research priorities, 22 December 2026. Never derive a capital decision from these.
export const interestLevels = {
  priority: ['Priority research', '重点跟踪'],
  conditional: ['Conditional interest', '有条件跟踪'],
  event: ['Event watch', '事件跟踪'],
};
export const marketFocus = {
  it: {
    level: 'priority',
    driver: ["Zonal demand, limited awards","分区采购明确，授标有限"],
    design: ["Transferable legacy capacity award only · 4h","仅限可承接的早期容量授标 · 4小时"],
  },
  wa: {
    level: 'priority',
    driver: ["Capacity pays for peak delivery","晚峰保供有容量付费"],
    design: ["Verify credits and fixed-price eligibility · 8h","核实容量额度与固定价资格 · 8小时"],
  },
  fi: {
    level: 'priority',
    driver: ["Hourly reserves and trading","逐时备用与交易并行"],
    design: ["Verify the seven-year floor and hourly reserves · 2h","核实七年保底与逐时备用 · 2小时"],
  },
  de: {
    level: 'priority',
    driver: ["Scarce two-way connections","双向并网权稀缺"],
    design: ["Five-year toll below target · Verify connection date · 4h","五年租赁未达标，核实并网日期 · 4小时"],
  },
  ro: {
    level: 'conditional',
    driver: ["Balancing revenue faces competition","平衡收入面临竞争"],
    design: ["Assumed capital grant · Unhedged trading · 2h","假设建设补助，交易无保底 · 2小时"],
  },
  nem: {
    level: 'conditional',
    driver: ["Winter reliability needs vary by state","各州冬季保供需求分化"],
    design: ["Illustrative CIS support terms · 4h","按假设支持条款测算 · 4小时"],
  },
  nl: {
    level: 'conditional',
    driver: ["Grid access can limit dispatch","限时接网影响调度"],
    design: ["Seven-year lease below target · Test a longer term · 4h","七年租约未达标，核实长租 · 4小时"],
  },
  gb: {
    level: 'conditional',
    driver: ["Location and connection rights matter","站点与并网批次影响交付"],
    design: ["Assumed toll and capacity fees below target · 4h","租赁及容量费假设未达标 · 4小时"],
  },
  gr: {
    level: 'conditional',
    driver: ["Award settlements can reverse","中标支持存在返还风险"],
    design: ["Unsubsidised build · Price operating assets separately · 4h","无补助新建，另看在运收购 · 4小时"],
  },
  caiso: {
    level: 'conditional',
    driver: ["Local capacity needs deliverability","本地容量须满足交付要求"],
    design: ["Check deliverable MW and net RA receipts · 4h","核实可交付容量与合同净收入 · 4小时"],
  },
  jp_kyushu: {
    level: 'conditional',
    driver: ["Solar surplus meets charging limits","光伏富余，需检查充电窗口"],
    design: ["Check curtailment and access · 9h installed / 6h delivery","核对限发时段与接入权 · 9小时装机／6小时义务"],
  },
  jp_tokyo: {
    level: 'conditional',
    driver: ["New load is location specific","新增负荷取决于接入点"],
    design: ["Verify demand and delivery · 9h installed / 6h delivery","核实负荷与站点交付 · 9小时装机／6小时义务"],
  },
  jp_hokkaido: {
    level: 'conditional',
    driver: ["Charging limits affect delivery","充电限制影响交付"],
    design: ["Verify charging limits · 9h installed / 6h delivery","核实限充与工程进度 · 9小时装机／6小时义务"],
  },
  pl: {
    level: 'conditional',
    driver: ["Grant and capacity terms vary by round","补助与容量资格按批次核定"],
    design: ["Grant assumed · Capacity award priced separately · 4h","建设补助待核，容量合同另算 · 4小时"],
  },
  cl: {
    level: 'conditional',
    driver: ["Solar spreads depend on the node","光伏价差取决于节点"],
    design: ["Northern node with variable power income · 4h","北部节点与浮动功率收入 · 4小时"],
  },
  ie: {
    level: 'conditional',
    driver: ["Duration and services pay separately","长时采购与系统服务分列"],
    design: ["Separate capacity awards and service income · 6h","容量授标与服务收入分列 · 6小时"],
  },
  pt: {
    level: 'event',
    driver: ["Scarce access carries no floor","接入稀缺，收入无保底"],
    design: ["Standalone trading with restricted access · 4h","受限接网的独立储能交易 · 4小时"],
  },
  pjm: {
    level: 'event',
    driver: ["Accreditation sets payable MW","认证系数决定计费容量"],
    design: ["Verify accredited MW and annual price · 4h","逐年核实认证容量及成交价 · 4小时"],
  },
  ercot: {
    level: 'event',
    driver: ["Growing supply pressures margins","新增供给挤压交易收益"],
    design: ["Seven-year toll · Negative levered and exit returns · 2h","七年租约下杠杆与出售均为负 · 2小时"],
  },
  ca_on: {
    level: 'conditional',
    driver: ["Contract rights vary by round","长期容量合同分轮采购"],
    design: ["Research case · First-round capacity terms · 8h","研究测算 · 首轮容量合同参照 · 8小时"],
  },
  sa: {
    level: 'event',
    driver: ["Long-term service fees undisclosed","长期服务费仍待披露"],
    design: ["Service fee and deductions pending · Unpriced","待核服务费与可用率扣款 · 暂不测算"],
  },
  es: {
    level: 'event',
    driver: ["Solar spreads face new competition","光伏价差面临新增竞争"],
    design: ["Research case · Unsubsidised trading · 4h","研究测算 · 无补助交易 · 4小时"],
  },
};
