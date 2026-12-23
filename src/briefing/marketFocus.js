// Analyst-approved research priorities, 22 December 2026. Never derive a capital decision from these.
export const interestLevels = {
  priority: ['Priority research', '重点跟踪'],
  conditional: ['Conditional interest', '有条件跟踪'],
  event: ['Event watch', '事件跟踪'],
};
export const marketFocus = {
  it: {
    level: 'priority',
    driver: ["Sicily’s MACSE premium has vanished","西西里 MACSE 溢价已消失"],
    design: ["Transferable legacy capacity award only · 4h","仅限可承接的早期容量授标 · 4小时"],
  },
  wa: {
    level: 'priority',
    driver: ["Long peaks reward usable energy","晚峰拉长，持续出力更值钱"],
    design: ["Eight hours to protect peak credits · 8h","八小时装机，留足衰减余量"],
  },
  fi: {
    level: 'priority',
    driver: ["Growth shifts to upward reserves","新增需求转向向上恢复备用"],
    design: ["Seven-year floor and hourly reserve bids · 2h","七年保底叠加逐时备用 · 2小时"],
  },
  de: {
    level: 'priority',
    driver: ["Early grid access with fee protection gains value","提前并网且享受网费保护的项目将更值钱"],
    design: ["A five-year toll falls short · 4h","五年租赁回报低于门槛 · 4小时"],
  },
  ro: {
    level: 'conditional',
    driver: ["Competition will squeeze balancing income","备用竞价加剧将压低单站收入"],
    design: ["Two-hour merchant case with a capital grant · 2h","两小时交易项目，计入建设补助"],
  },
  nem: {
    level: 'conditional',
    driver: ["Solar developers are turning to batteries","光伏开发商正加快配储"],
    design: ["Modelled CIS support falls short · 4h","按 CIS 支持假设仍低于门槛 · 4小时"],
  },
  nl: {
    level: 'conditional',
    driver: ["The timing of restrictions sets lease value","限用时段决定租约价值"],
    design: ["Seven-year lease falls short · 4h","四小时电站，七年租约回报低于门槛"],
  },
  gb: {
    level: 'conditional',
    driver: ["A firm connection date gains value","锁定送电日期的项目更值钱"],
    design: ["Assumed toll and capacity fees below target · 4h","租赁及容量费假设未达标 · 4小时"],
  },
  gr: {
    level: 'conditional',
    driver: ["Verified support receipts will command a premium","已兑现的净补差更值钱"],
    design: ["Unsubsidised four-hour build · Operating acquisitions preferred","四小时无补助新建，优先看在运收购"],
  },
  caiso: {
    level: 'conditional',
    driver: ["Local delivery will command a premium","受限地区的交付能力将获得溢价"],
    design: ["Four-hour build backed by capacity payments · 4h","容量合同支撑的四小时电站"],
  },
  jp_kyushu: {
    level: 'conditional',
    driver: ["Early access to surplus solar will earn a premium","先接网、能吃下午间光伏的电站更值钱"],
    design: ["Nine hours installed for six hours of delivery through year 20","九小时装机，保障第 20 年六小时履约"],
  },
  jp_tokyo: {
    level: 'conditional',
    driver: ["New load can raise charging costs first","新增负荷会先推高充电成本"],
    design: ["9h installed for 6h through year 20","九小时装机，保障第 20 年六小时履约"],
  },
  jp_hokkaido: {
    level: 'conditional',
    driver: ["Winter charging access will set the premium","冬季能否充足电决定溢价"],
    design: ["Nine hours installed to meet a six-hour obligation","九小时装机，承担六小时交付义务"],
  },
  pl: {
    level: 'conditional',
    driver: ["Grants and capacity awards widen the gap","补助与容量合同将拉大估值差距"],
    design: ["Grant case, capacity award separate · 4h","建设补助情景，容量合同单列 · 4小时"],
  },
  cl: {
    level: 'conditional',
    driver: ["The fifth hour must pay through energy sales","第五小时要靠卖电赚钱"],
    design: ["Four-hour northern site with variable capacity revenue","北部四小时电站，功率收入随核定结果变化"],
  },
  ie: {
    level: 'conditional',
    driver: ["Wind curtailment will shape long-duration awards","减少弃风的能力决定长时项目竞争力"],
    design: ["Six-hour build below target · 6h","六小时新建回报低于门槛"],
  },
  pt: {
    level: 'event',
    driver: ["Shared works can justify higher bids","共用工程让接网竞价更有余地"],
    design: ["Standalone battery with restricted access · 4h","四小时独立储能，接网受限"],
  },
  pjm: {
    level: 'event',
    driver: ["Supply gap widens, four-hour pay stays flat","供给缺口扩大，四小时容量收入近乎持平"],
    design: ["57% class credit in 2029/30 · 4h","2029/30 年度类别认定率 57% · 4小时"],
  },
  ercot: {
    level: 'event',
    driver: ["Winter morning peaks gain importance","冬季早峰将拉开站点收益差距"],
    design: ["Seven-year toll · Negative levered and exit returns · 2h","七年租约下杠杆与出售均为负 · 2小时"],
  },
  ca_on: {
    level: 'conditional',
    driver: ["Sites that defer transmission have an edge","能替代输电扩建的站点更有竞争力"],
    design: ["LT2 first-round capacity contract · 8h","首轮八小时容量合同参照"],
  },
  sa: {
    level: 'event',
    driver: ["Reliable summer delivery will decide margins","夏季可用率决定合同利润"],
    design: ["Four-hour storage service contracts","四小时储能服务合同"],
  },
  es: {
    level: 'event',
    driver: ["New storage will compete for cheap solar hours","新增储能将争抢午间低价电"],
    design: ["Four-hour trading case without grants · 4h","四小时纯交易参照，不计补助"],
  },
};
