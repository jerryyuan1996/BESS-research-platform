// Presentation only. Values and calls come from the selected, approved fund row.
const checks = {
  'it-cap-4h': ['Ask for the original capacity award. Verify paid MW, delivery dates and the right to transfer the contract before bidding.', '先索取早期批次的容量合同。报价前核实付费容量、交付期限和合同能否随项目转让。'],
  'it-ltda-6h': ['The second MACSE auction has closed. Check the winning site, contracted energy, dispatch rights and payment schedule. The reference case uses the earlier round.', '第二轮 MACSE 已结束。先查中标站点、签约电量、调度权和付款安排。参考测算沿用早期批次。'],
  'wa-cap-8h': ['Capacity credits have been assigned for 2028/29. Check site credits, network access and the size of the available minority stake.', '2028/29 年度容量额度已分配。先核对站点的峰值与灵活容量、接入量，再确认可跟投的股权份额。'],
  'fi-toll-2h': ['Look for contracted payments covering at least half of revenue. Confirm the floor and grid position in writing. The priority bill is still before Parliament.', '优先寻找合同收入至少占一半的项目。核实保底合同和书面并网排位。并网优先法案仍在审议中。'],
  'ro-mer-2h': ['Request a binding revenue floor for the operating asset. The trading case assumes no floor. Check grant transfer and guarantee release separately.', '只筛选能落实收入保底的在运项目。当前市场化测算未计入保底。另查补助能否转让、保函何时解除。'],
  'pl-grant-4h': ['Verify the award, payment and transfer consent. Check how the subsidy reduces other revenue before the next review.', '取得补助批文、到账记录和转让同意文件。复核前确认补助会抵减哪些收入。'],
  'pl-cap-4h': ['Check the signed capacity obligation, credited power and delivery year. Assess any grant separately.', '核实容量合同、获认可的功率和交付年份。补助另行评估。'],
  'ie-cap-6h': ['Compare the extra cost of six hours against four hours with the extra capacity payments the site can actually secure.', '比较六小时方案比四小时方案多出的成本和可锁定的容量收入。'],
  'pjm-cap-4h': ['Verify the accredited capacity and annual auction award. Check eligibility for the proposed backstop separately before assigning any revenue.', '核实可计入的容量和年度拍卖结果。另查兜底采购提案及参与资格，获批前不计入收入。'],
  'ercot-toll-2h': ['The winter adequacy report is available. Get a binding toll quote and test net trading margins at the site before reconsidering.', '冬季供需报告已公布。取得可执行的租赁报价和站点净交易收益后，再评估收购价格。'],
  'gb-toll-4h': ['Check the operating asset’s signed toll and grid rights. Verify whether the new commitment fee applies to this project.', '核对在运资产的租赁合同和并网权，查清新增承诺费是否适用。'],
  'de-toll-4h': ['Obtain the signed toll and grid cost estimate. Check eligibility and who owns capacity rights before adding auction income.', '先取得租赁合同和并网费用清单。核实投标资格与容量权益归属后，再评估拍卖收入。'],
  'nem-ltda-4h': ['Ask for the actual support contract and payment formula. Do not substitute a state tender result for federal support.', '索取该项目的支持合同和结算公式。州级招标结果与联邦支持计划须分开核实。'],
  'caiso-cap-4h': ['Verify the signed resource adequacy contract, accredited capacity and discharge test before pricing an operating asset.', '收购在运资产前，核实资源充裕度合同、合格容量和持续放电测试结果。'],
};
const research = {
  nl:['Confirm whether grid restrictions excuse a missed call and preserve the lease fee.', '核对电网限用能否免除未履约责任，包租费是否照付。'],
  gr:['Check the licence date, settlement group and repayment terms for the award.', '核实运行许可起算日、结算组别与中标返还条款。'],
  pt:['Deduct both the cost of access and the value lost in restricted hours.', '扣除接入价款以及限充限放时段损失。'],
  cl:['Reconcile one bus and compare the extra trading margin and final power payment from hour five.', '按同一母线结算，核对第五小时新增的交易毛利和最终功率付费。'],
  sa:['Obtain the storage services fee schedule, indexation and availability requirements before estimating returns.', '取得储能服务费率、调价公式和可用率要求后，才能测算回报。'],
  ca_on:['Verify the procurement window, delivery and capacity tests. This is a research case.', '核对招标批次、交付条件和容量测试要求。当前只提供研究测算。'],
  es:['Verify the named grant recipient, payment milestones and grid access for the site.', '核实补助受益人、付款节点和站点的并网权。'],
};
export function fundAction(row) {
  if (row.play?.id === 'nem-sub5') return row.play.action.text;
  if (row.call === 'reference' || row.referenceOnly)
    return ['Compare the assumptions. The fund has no separate recommendation for this option.', '可比较测算假设。基金尚未对这个备选方案给出单独建议。'];
  if (row.id?.startsWith('jp_')) return ['Check the operating site’s award, charging limits and accredited capacity. Distinguish installed duration from contracted delivery.', '核实在运站点的中标合同、充电限制和认可容量。区分装机时长与合同交付义务。'];
  return checks[row.play?.id] || research[row.id] || ['Verify the contract, grid rights and site costs before pricing.', '先核实合同、并网权和站点成本，再测算买价。'];
}
export const fundReview = (row) => row.reviewBy || row.decision?.reviewBy || null;
