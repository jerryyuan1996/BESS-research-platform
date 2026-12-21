import { manifest } from './manifest.js';

export const HISTORY_DATA = {
  asOf: manifest.asOf,
  dataDate: manifest.dataDate,
  modelVersion: manifest.modelVersion,
  timeline: [
    { y: '2023', t: ["The first storage auction","首轮储能招标"],
      p: ["The first 400 MW round required at least two hours of storage. The support combines construction aid with an operating adjustment.","首轮400兆瓦要求储能至少两小时。支持包括建设补助和运营期差额调整。"],
      i: ["Match the award to the exact legal entity, site and support contract.","核对中标主体、场址及支持合同是否对应。"] },
    { y: '2024', t: ["Second round lowers capital aid","第二轮下调建设补助"],
      p: ["The 300 MW round retained two hours and reduced support from €200 to €100 per kW.","第二轮300兆瓦仍要求两小时，每千瓦建设补助由200欧元降至100欧元。"],
      i: ["Size the equity bridge to the payment date of the grant.","根据补助到账日估算过桥资金需求。"] },
    { y: '2025', t: ["The third round doubles minimum duration","第三轮最低时长翻倍"],
      p: ["At four hours, €200/kW still gives €50 per minimum kWh, the same as round two. Location and qualification also changed.","四小时项目每千瓦200欧元，按最低电量折算仍为每千瓦时50欧元，与第二轮相同。选址和资格也有变化。"],
      i: ["Compare the extra energy cost with the change in net support at the same MW.","在相同功率下比较增量电量成本和净支持变化。"] },
    { y: 'Nov 2026', t: ["Applications outrun connection offers","申请规模超过接网报价上限"],
      p: ["The ministry ranks 7,770.76 MW against up to 4,700 MW of final connection offers. The commercial question shifts to who can connect.","部委公布7,770.76兆瓦入围申请，最终接网报价上限4,700兆瓦。判断重点转向谁能接网。"],
      i: ["Value a queue position only after the technical review of the relevant network.","取得所属电网技术审核结果后，再评估排位价值。"] },
    { y: 'Dec 2026', t: ["A four-hour system starts operating","四小时项目投运"],
      p: ["An owner reports a 50 MW / 200 MWh battery at Amyntaio. Verify the award and operating licence separately for each asset.","业主披露阿明泰奥一座50兆瓦、200兆瓦时电站投运。逐站核验中标记录与运营许可。"],
      i: ["Use measured dispatch to check how competing systems overlap with the proposed plant.","用实测调度核实竞争电站与拟建项目的时段重叠。"] },
  ],
};
