import { manifest } from './manifest.js';

export const HISTORY_DATA = {
  asOf: manifest.asOf,
  dataDate: manifest.dataDate,
  modelVersion: manifest.modelVersion,
  timeline: [
    { y: '2023', t: ["Large batteries reach 229 MW","大型电池装机达229兆瓦"],
      p: ["CBS counts 40 systems above 1 MWh with 343 MWh in total. The installed fleet has about 1.5 hours of energy per MW.","CBS统计超过1兆瓦时的系统共40套，合计343兆瓦时。全样本电量除以功率约为1.5小时。"],
      i: ["Compare projects by both MW and MWh to avoid mixing short reserve batteries with longer trading assets.","同时比较功率和电量，区分短时备用电池和长时交易资产。"] },
    { y: '2025', t: ["Fleet duration moves above two hours","全样本时长升至两小时以上"],
      p: ["Provisional data show 286 systems with 753 MW and 1,575 MWh. Growth in energy outpaces power.","初值显示286套系统合计753兆瓦、1,575兆瓦时。电量增长快于功率增长。"],
      i: ["Inspect the operating fleet at the same substation before extrapolating rental demand.","先看同一变电站的在运供给，再判断租赁需求。"] },
    { y: 'May 2026', t: ["Grid notices become a trading input","电网通知影响交易"],
      p: ["The revised TDTR code takes effect on 8 May. A trader needs the daily limits before committing charging and discharge.","修订后的TDTR规则于5月8日生效。交易方需先核对每日限制再承诺充放电。"],
      i: ["Align restriction notices with the lease’s availability calculation.","把受限通知与租约的可用率算法对齐。"] },
    { y: 'Aug 2026', t: ["A four-hour lease reaches financial close","四小时租赁项目完成融资"],
      p: ["The 200 MW / 800 MWh project near Meeden pairs conditional access with a fixed fee. The parties expect operation in late 2027.","梅登附近200兆瓦、800兆瓦时项目将有条件输电权与固定租金结合。双方预计2027年末投运。"],
      i: ["Request the rent and deductions before using this project as a lease comparable.","取得租金和扣减细则后再作为可比租赁案例。"] },
    { y: 'Jan 2027', t: ["New tariff schedule applies","新网费表生效"],
      p: ["The EHS tariff moves contracted power and weighted peak charges in opposite directions. Reprice each site from its metered profile.","超高压网费的合同功率项与加权峰值项反向调整。需按本站实测负荷曲线重算。"],
      i: ["A lower peak tariff helps sites with a high weighted peak bill.","加权峰值费用占比较高的项目，更能受益于峰值费率下降。"] },
  ],
};
