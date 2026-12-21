import { researchGrid } from '../researchGrid.js';
import boundary from './nl-boundary.json' with { type: 'json' };

export const NL_GRID_MAP = researchGrid('nl', boundary, {
  title: ["When can the site import?","哪几个时段能充电？"],
  thesis: ["Compare the site notice with dispatch instructions, separately for imports and exports.","把场站限用通知与调度指令逐时对齐，充放两侧分开核对。"],
  implication: ["Test the loss of the cheapest charging window.","移除最便宜的充电窗口再重算。"],
  references: [
    ["TenneT","ACM · Transport tariffs","https://www.acm.nl/nl/publicaties/tarievenbesluit-tennet-2027"],
    ["ACM","Time-limited transmission rights","https://www.acm.nl/nl/publicaties/codebesluit-operationalisering-tdtr-tijdsduurgebonden-transportrecht"],
  ],
  locations: [
    ["meeden",["Meeden","梅登"],[6.9,53.14],["Read the local access annex alongside the lease.","接网附件和包租合同一起看。"],["Check who pays for grid-related downtime.","核对电网限用损失由谁承担。"]],
    ["rotterdam",["Rotterdam","鹿特丹"],[4.48,51.92],["Test a port-area import request against local capacity.","按港区当地容量复核用电申请。"],["Obtain the import queue position.","取得用电侧排队位置。"]],
    ["amsterdam",["Amsterdam","阿姆斯特丹"],[4.9,52.37],["Review constraints on both sides of the meter.","分别核实电表两侧的约束。"],["Reconcile the metered peak with the tariff.","核对计费峰值与费率。"]],
    ["groningen",["Groningen","格罗宁根"],[6.57,53.22],["A regional reference cannot prove rights at another station.","同区参考点不能证明另一站有接入权。"],["Request the signed capacity limit.","调取签署版容量上限。"]],
  ],
});

export default NL_GRID_MAP;
