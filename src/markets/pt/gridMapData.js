import { researchGrid } from '../researchGrid.js';
import boundary from './pt-boundary.json' with { type: 'json' };

export const PT_GRID_MAP = researchGrid('pt', boundary, {
  title: ["Which direction is restricted?","受限的是充电还是放电？"],
  thesis: ["Compare mainland zones against the exact lot in the access procedure.","按接入程序中的确切标段核对大陆各区。"],
  implication: ["Run the restriction schedule before bidding for the right.","先按限制时段模拟运行，再判断接网权出价。"],
  references: [
    ["REN","REN · National transmission network","https://www.ren.pt/en-gb/activity/electricity"],
    ["OMIP","Standalone storage lots and conditions","https://www.omip.pt/sites/default/files/2026-10/programa-do-procedimento_armazenamento-autonomo.pdf#page=34"],
  ],
  locations: [
    ["riomaior",["Rio Maior","里奥马约尔"],[-8.93,39.34],["Check the tender schedule at the designated substation.","查阅招标所列变电站的具体条件。"],["Separate bid capacity from injectable power.","区分竞拍容量与可注入功率。"]],
    ["porto",["Porto","波尔图"],[-8.61,41.15],["Northern demand is a reference for usage.","北部城市用于定位用电区域。"],["Verify the permitted direction of flow.","核对允许的潮流方向。"]],
    ["lisbon",["Lisbon","里斯本"],[-9.14,38.72],["Compare the local delivery point with the national price zone.","把当地交付点与全国报价区对照。"],["Export limits can remove profitable hours.","送出限制会挤掉高价放电时段。"]],
    ["sines",["Sines","锡尼什"],[-8.87,37.96],["Test coastal access against the tender lot.","按标段核对沿海接入条件。"],["Request the import and export schedules separately.","分开索取充电和放电时段表。"]],
  ],
});

export default PT_GRID_MAP;
