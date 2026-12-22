import { researchSource as ref } from '../_shared/researchMarket.js';
import { NL_CITATION as CONSTRAINT_SOURCE } from '../constraintCitations.js';

// Dates on live series are review cutoffs. The locator identifies the underlying period.
export const SRC = {
  networkRate: ref('ACM · EHS 2027', '2027-01-01', 'Tarievenblad, p.24',
    'https://www.acm.nl/system/files/documents/tarievenbesluit-tennet.pdf#page=24',
    ['Fixed and measured charges after lease expiry', '租约到期后的固定与实测峰值费用'], { format: 'PDF', checked: '2026-12-22' }),
  rentSurvey: ref('Energy Storage NL · Marktonderzoek', '2026-11', 'Tolling, p.40',
    'https://www.energystoragenl.nl/wp-content/uploads/2026/11/Marktonderzoek-2026-Energieopslag_-Energy-Storage-NL.pdf#page=40',
    ['Rent and tenor sensitivity only. Actual deductions need the lease.', '租金与期限敏感性参考，实际扣减看租约。'], { issuer: true, format: 'PDF', checked: '2026-12-22' }),
  fleet: ref("CBS 85929NED", "2026-10-08", "2023–25, >1 MWh, 2025*",
    "https://www.cbs.nl/nl-nl/cijfers/detail/85929NED",
    ["Installed batteries, MW and MWh","大型电池数量、功率及电量"]),
  right: ref(CONSTRAINT_SOURCE.file, "2026-05-07", "Codebesluit TDTR",
    CONSTRAINT_SOURCE.url,
    ["Minimum hours of full transmission access","全额输电权的最低时数"]),
  notice: ref("Staatscourant 17010", "2026-05-07", "Art. I–II",
    "https://zoek.officielebekendmakingen.nl/stcrt-2026-17010.html",
    ["Notice timing and commencement","通知时间及生效条款"]),
  tariff: ref("ACM · TenneT 2027", "2027-01-01", "EHS, HS · effective date",
    "https://www.acm.nl/nl/publicaties/tarievenbesluit-tennet-2027",
    ["Separate contracted power and weighted peak charges","合同功率与加权峰值分开计费"]),
  lease: ref("Return · Winschoten", "2026-08-31", "Financial close and offtake",
    "https://return.energy/news/return-and-vattenfall-sign-long-term-agreement-for-sirius-as-project-reaches-financial-close",
    ["Scale, lease structure and expected commissioning","项目规模、租赁结构和计划投产时间"], { issuer: true }),
  dispatch: ref("GOPACS · Data", "2026-12-21", "Redispatch, rolling",
    "https://www.gopacs.eu/data/",
    ["Local congestion orders and volumes","地方拥堵指令与调用量"]),
  reserve: ref("TenneT · API", "2026-12-21", "Specifications, rolling",
    "https://developer.tennet.eu/specs/",
    ["Balancing activation and imbalance series","平衡调用及不平衡数据口径"]),
};
export const sources = SRC;
export default SRC;
