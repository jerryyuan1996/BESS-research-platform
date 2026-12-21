import { manifest } from './manifest.js';

export const HISTORY_DATA = {
  asOf: manifest.asOf,
  dataDate: manifest.dataDate,
  modelVersion: manifest.modelVersion,
  timeline: [
    { y: 'Jun 2024', t: ["A duration rule for storage","储能按时长认定初始功率"],
      p: ["DS 70 publishes a common ten-year transition beginning 1 July 2024. New projects enter the remaining window.","第70号法令规定从2024年7月1日起统一计算十年过渡期。新增项目适用剩余年限。"],
      i: ["Check the years left under the rule at commissioning and again at exit.","投产和退出时分别核实规则剩余年限。"] },
    { y: 'Jul 2024', t: ["Settlement moves to online marginal costs","结算采用在线边际成本"],
      p: ["From 15 July, the operator uses the online series to value energy and ancillary services. Align quarter-hour volumes and prices at the same bus.","7月15日起，运营方采用在线序列核算电量及辅助服务价值。需对齐同一母线每十五分钟的量价。"],
      i: ["Reconcile the series against the settlement version used for invoicing.","与实际开票所用结算版本核销。"] },
    { y: 'Sep 2026', t: ["Batteries reach 5.1 GW","电池装机达5.1吉瓦"],
      p: ["The system operator reports installed battery power. To measure energy competition, collect usable duration and actual dispatch.","系统运营方公布电池装机功率。判断电量竞争还要看可用时长及实际调度。"],
      i: ["Test fewer evening sales where new batteries already discharge.","在新增电池集中放电的地区，测试晚间售电机会减少的影响。"] },
    { y: 'Oct 2026', t: ["Monthly averages nearly meet","两地月均成本接近"],
      p: ["Monthly marginal costs at Crucero and Quillota differ by US$0.4/MWh. Daily capture still depends on the charging and injection hours at each bus.","克鲁塞罗与基约塔月均边际成本相差每兆瓦时0.4美元。每日可得价差仍取决于各母线的充放电时段。"],
      i: ["Measure time spreads locally and account for any remote delivery obligation separately.","按当地时间价差估值，异地交付义务单独计量。"] },
    { y: 'Nov 2026', t: ["Dispatch grows alongside curtailment","调度量增长，弃电仍存"],
      p: ["Monthly battery output reaches 616.26 GWh. Year-to-date wind and solar curtailment reaches 5,282.76 GWh. Test how often the proposed project can actually charge.","电池当月发电量达616.26吉瓦时。年内累计弃风弃光5,282.76吉瓦时。需核验拟建项目有多少时段实际可充电。"],
      i: ["Compare the candidate bus before and after transmission reinforcement.","分别评估输电扩容前后候选母线的机会。"] },
  ],
};
