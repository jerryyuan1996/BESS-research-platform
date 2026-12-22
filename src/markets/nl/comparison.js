import { fourHourScreen, euroService } from '../_shared/fourHourScreen.js';

// Time-limited EHS access waives the reserved kW charge. Monthly measured peaks remain.
const network = 12478.96 / 50 + 4.44 * 12000 * .90;
export const comparison = fourHourScreen({
  economics: {
    ...euroService, capexPerMW: 900000, screenedBuildCost: true, vatPct: 21, gridContributionPerMW: 0,
    opexPerMW: euroService.opexPerMW - 3000 + 10000,
    unleasedGridDeltaPerMW: network - 10000,
    toll: 170000, tollYears: 7, tollRevertsToMerchant: true,
    merchGross: 120977.43 * .97 * .75,
  },
  pathway: ['Indexed lease and merchant tail', '指数化租赁与到期交易'],
  thesis: ['Seek a longer lease that assigns charging and network costs to the tenant. Reprice unrestricted trading and the owner’s peak charges at expiry.', '优先谈由承租方承担充电和主要网费的长租。租约到期后，重新核算交易和业主需付的峰值网费。'],
  basis: ['Use the Dutch scheduling assumption only after the seven-year lease. Allow 97% availability and retain 75% before trading fees.', '七年租约到期后才计荷兰排程收入。假设可用率97%，交易费前保留75%。'],
  source: 'https://www.acm.nl/system/files/documents/tarievenbesluit-tennet.pdf#page=24',
});
export default comparison;
