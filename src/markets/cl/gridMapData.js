import { researchGrid } from '../researchGrid.js';
import boundary from './cl-boundary.json' with { type: 'json' };

export const CL_GRID_MAP = researchGrid('cl', boundary, {
  title: ["Which bus settles the trade?","按哪条母线结算？"],
  thesis: ["Match charging and discharge to one connection point in the national system.","充放电要对应国家电力系统中的同一接入点。"],
  implication: ["Replay the settlement when north–central constraints ease.","模拟南北通道约束缓解后结算价差如何变化。"],
  references: [
    ["Coordinador Eléctrico Nacional","SEN · Diagnóstico zonal","https://www.coordinador.cl/wp-content/uploads/2026/11/Anexo-III-Analisis-del-Diagnostico-Zonal-PET-2027.pdf#page=7"],
    ["CEN","Marginal costs by bus","https://www.coordinador.cl/costos-marginales/"],
  ],
  locations: [
    ["antofagasta",["Antofagasta","安托法加斯塔"],[-70.4,-23.65],["Northern solar output can depress local daytime prices.","北部光伏发电可压低当地日间电价。"],["Check whether the battery can charge in those intervals.","核对低价时段能否充电。"]],
    ["calama",["Calama","卡拉马"],[-68.93,-22.46],["Check the exact northern bus and voltage.","确认北部母线名称和电压等级。"],["Avoid mixing different bus series.","避免混用不同母线序列。"]],
    ["quillota",["Quillota","基约塔"],[-71.25,-32.88],["Use the central price series as a comparison only.","中部电价序列仅供对照。"],["A northern asset cannot book this price by default.","北部项目不能直接按此价收款。"]],
    ["santiago",["Santiago","圣地亚哥"],[-70.67,-33.45],["Central load does not set every northern price.","中部负荷无法决定每个北部节点的价格。"],["Stress the basis against local settlements.","按当地结算记录压力测试节点价差。"]],
    ["concepcion",["Concepción","康塞普西翁"],[-73.05,-36.83],["The southern network has a distinct generation mix.","南部电网有不同的电源结构。"],["Repeat the test at the local bus.","在当地母线重复核验。"]],
  ],
});

export default CL_GRID_MAP;
