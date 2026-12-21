import { SRC } from './sources.js';

export const ENTRY_LEDGER = {
  marketId: 'pt',
  basis: { powerMW: 50, durationHours: 4 },
  summary: ["The provisional security is fixed for each application. It is returned within five working days of exclusion, no award or posting the definitive security after award.","每份申请的临时担保额固定。申请被排除、未获配或中标后交妥正式担保，均应在相应事件发生后五个工作日内退还。"],
  limit: ["Price the winning payment, replacement security, shared works and financing charges separately. The winning lot and offer determine the cash requirement.","中标价款、正式担保、共用工程和融资费用需另计。资金需求取决于获配标段和报价。"],
  items: [{
    id: 'application-security', kind: 'security',
    label: ['Provisional security per application', '每份申请的临时担保'],
    amount: { fixed: 500000, currency: 'EUR' },
    postedAt: 'application', releasedAt: 'application',
    beforeFid: true, beforeConsent: null, refundable: true,
    form: ['Bank deposit, bank guarantee or surety insurance. Minimum 18 months, renewable until return.', '银行存款、银行保函或保证保险。有效期至少18个月，持续续期至退还。'],
    lostIf: ['Forfeiture after a hearing for attributable non-compliance, including failure to post definitive security after award.', '若因申请人原因违约，包括中标后未提交正式担保，可经听证后没收。'],
    evidence: [{ publisher: 'OMIP · Art. 14, pp.16–17', url: SRC.procedure.url, access: 'opened' }],
    status: 'verified',
  }],
};
