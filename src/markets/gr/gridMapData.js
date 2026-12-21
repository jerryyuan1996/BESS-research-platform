import { researchGrid } from '../researchGrid.js';
import boundary from './gr-boundary.json' with { type: 'json' };

export const GR_GRID_MAP = researchGrid('gr', boundary, {
  title: ["Who holds a connection offer?","谁已拿到接入要约？"],
  thesis: ["Separate mainland awards, ranked applications and operating assets.","区分大陆中标项目、排序申请和已投运资产。"],
  implication: ["Check whether a replacement owner retains the same obligations.","核查更换股东后哪些履约义务随项目转移。"],
  references: [
    ["IPTO","IPTO · Transmission assets","https://www.admie.gr/en/grid/description/asset-management-data"],
    ["YPEN","Standalone storage connection process","https://ypen.gov.gr/epitachynetai-i-anaptyxi-tis-apothikefsis-energeias-anoigei-o-dromos-gia-erga-ischyos-4-700-mw/"],
  ],
  locations: [
    ["ptolemaida",["Ptolemaida","托勒迈达"],[21.68,40.51],["Use western Macedonia as a duration comparison area.","以西马其顿作为时长对照区。"],["Match each station to its own tender round.","逐站匹配中标轮次。"]],
    ["thessaloniki",["Thessaloniki","塞萨洛尼基"],[22.94,40.64],["Northern grid access needs a specific offer.","北部接网须取得具体要约。"],["Verify works and energisation dates.","核实工程和送电日期。"]],
    ["larissa",["Larissa","拉里萨"],[22.42,39.64],["The mainland corridor can constrain charging.","大陆通道可能制约充电。"],["Request the restricted hours at the connection point.","核对接入点受限时段。"]],
    ["athens",["Athens","雅典"],[23.73,37.98],["A demand centre is a reference for evening delivery.","用负荷中心定位晚间交付需求。"],["Check whether evening delivery is feasible.","核实晚间是否能实际放电。"]],
  ],
});

export default GR_GRID_MAP;
