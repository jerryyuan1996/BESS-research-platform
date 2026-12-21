import { manifest } from './manifest.js';

export const HISTORY_DATA = {
  asOf: manifest.asOf,
  dataDate: manifest.dataDate,
  modelVersion: manifest.modelVersion,
  timeline: [
    { y: '2025', t: ["Two Iberian price zones","伊比利亚两个报价区"],
      p: ["Portuguese and Spanish day-ahead prices differ by less than €1/MWh for 93.3% of the measured time. Keep both price series to test the remaining intervals.","葡西日前价差小于每兆瓦时1欧元的时间占93.3%。保留两条价格序列核验其余时段。"],
      i: ["Price the same dispatch twice to measure the cost of using the wrong area.","将同一调度分别按两地价格结算，测算误用分区价格的影响。"] },
    { y: 'Oct 2026', t: ["Nine lots open for standalone storage","独立储能开放九个标段"],
      p: ["The procedure caps allocation at 750 MVA. An award requires payment for grid access.","程序将总分配量限制在750兆伏安。中标后须支付接网对价。"],
      i: ["Check both the lot ceiling and national constraint before sizing the bid.","确定投标规模前同时核实标段和全国上限。"] },
    { y: 'Nov 2026', t: ["Discharge requirement clarified","澄清放电时长要求"],
      p: ["The correction links the four-hour energy requirement to maximum active injection power. Check the MW permitted at each site.","更正文件将四小时电量要求与最大有功注入功率挂钩。需逐站确认获准兆瓦数。"],
      i: ["Specify the energy test at the delivery point and the degradation allowance.","约定交付点电量测试及衰减余量。"] },
    { y: 'Dec 2026', t: ["A separate capacity proposal","容量机制单独推进"],
      p: ["The government pre-notifies the European Commission of a proposed capacity mechanism. The access procedure conveys no capacity payment.","政府就拟议容量机制向欧委会预通知。接网程序不授予容量收入。"],
      i: ["Leave prospective capacity payments outside the access bid.","接网报价不计拟议容量收入。"] },
    { y: 'Dec 2026', t: ['Application and qualification dates', '申请与资格审查日程'],
      p: ['The FAQ lists 22 December for applications. Indicative notices follow by 21 January and 25 February 2027 for preliminary and final admission. Bidding follows qualification.', '答疑列出12月22日为申请截止日。预计于2027年1月21日和2月25日前分别通知初步及最终准入结果。资格审查后才进入竞价。'],
      i: ["Budget for renewal of the provisional security if qualification runs late.","若资格审查延期，需为临时担保续期预留资金。"] },
  ],
};
