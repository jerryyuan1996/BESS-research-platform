// Local radar review notes only. No publication, source-use or investment approval.
// t is the public notice date. Dates of decisions, implementation and submissions
// stay in the text so the radar cannot silently promote them to effective dates.
const checkedAt = '2026-12-23';

export const PENDING_POLICY_EVENTS = [
  {
    id: 'policy-review-de-agnes-20261223',
    markets: ['de'],
    jurisdictions: ['DE'],
    t: '2026-12-23',
    stage: ['Decision announced', '决定公告'],
    title: ['Germany sets the AgNes timetable for storage grid charges', '德国确定 AgNes 储能电网费时间表'],
    summary: [
      'The 22 December decision bases standalone storage charges on contracted grid withdrawal capacity from 1 January 2029, subject to exemptions. For new storage seeking transitional protection, the regulator retained the 31 December 2026 cutoff for a final investment decision.',
      '德国联邦网络局于 12 月 22 日作出决定，独立接入电网的储能自 2029 年 1 月 1 日起原则上按合同约定的取电容量缴纳电网费。新项目申请过渡保护，最终投资决定（FID）的截止日仍为 2026 年 12 月 31 日。',
    ],
    watch: [
      'Verify binding component orders covering at least half of the investment and material loss on exit. A 25% loss is sufficient evidence of materiality, with smaller losses assessed individually. Under clause 17.6 submit proof of the decision to the network operator by 31 March 2027. Check other conditions and clause 10.2 for co-location.',
      '核查有约束力的设备订单是否覆盖至少一半投资额，解约是否造成重大损失。损失达到投资额的 25% 可证明其重大性，低于该比例仍可逐案举证。按第 17.6 条，最迟须于 2027 年 3 月 31 日向电网运营商证明已作出 FID。其他法定条件仍需核对，配建储能另查第 10.2 条。',
    ],
    source: 'Bundesnetzagentur',
    url: 'https://www.bundesnetzagentur.de/SharedDocs/Pressemitteilungen/DE/2026/20261223_Agnes.html',
    supporting: [{
      source: 'Bundesnetzagentur · GBK-25-01-1#3 · 2 Nr. 4, pp. 156–157',
      url: 'https://bundesnetzagentur.de/DE/Beschlusskammern/1_GZ/GBK-GZ/2025/GBK-25-01-1x3_AgNes/Downloads/FL-AgNes_DE_DL_BF.pdf?__blob=publicationFile&v=6#page=156',
    }, {
      source: 'Bundesnetzagentur · GBK-25-01-1#3 · 10.1–10.2, 17.6',
      url: 'https://bundesnetzagentur.de/DE/Beschlusskammern/1_GZ/GBK-GZ/2025/GBK-25-01-1x3_AgNes/Downloads/FL-AgNes_DE_DL_BF.pdf?__blob=publicationFile&v=6#page=29',
    }],
  },
  {
    id: 'policy-review-wa-dispatch-20261222',
    markets: ['wa'],
    jurisdictions: ['AU-WA'],
    t: '2026-12-22',
    stage: ['Consultation', '征求意见'],
    title: ['Western Australia consults on replacing affected dispatch schedules', '西澳就受影响调度时段的替代市场计划征求意见'],
    summary: [
      'AEMO proposes to align the WEM procedure with the revised priority order in force since 1 October. The draft sets out when and how to rerun the dispatch algorithm with corrected inputs.',
      '西澳 WEM 已于 10 月 1 日调整选取替代市场计划的优先顺序。AEMO 现就配套程序征求意见，拟明确何时、如何用更正后的输入重新运行调度算法。',
    ],
    watch: [
      'Comments close on 25 January 2027. Check the final procedure before treating 1 February as the start date or replacing any historical interval.',
      '意见截止日为 2027 年 1 月 25 日。2 月 1 日是拟实施日，需再查最终程序及具体受影响时段。',
    ],
    source: 'AEMO · AEPC_2026_19',
    url: 'https://www.aemo.com.au/consultations/current-and-closed-consultations/aepc_2026_19',
  },
  {
    id: 'policy-review-gb-grid-inquiry-20261217',
    markets: ['gb'],
    jurisdictions: ['GB'],
    t: '2026-12-17',
    stage: ['Inquiry scope', '调查范围'],
    title: ['Ofgem sets the scope of its grid connection delays inquiry', '英国 Ofgem 公布并网延误调查范围'],
    summary: [
      'Ofgem will first examine protected transmission projects and Phase 1 transmission projects. It will review changes in offered connection dates, their causes and possible ways to accelerate delivery.',
      'Ofgem 首先审查享有保护资格的输电接入项目和第一阶段输电接入项目，调查并网要约中的接入日期为何变动，以及能否提前交付。',
    ],
    watch: [
      'Look for initial findings in March. Verify any change to an individual connection date against the project offer.',
      '跟踪 3 月公布的初步调查结果。单个项目的并网日期仍需查阅该项目的接入要约。',
    ],
    source: 'Ofgem',
    url: 'https://www.ofgem.gov.uk/transparency-document/electricity-grid-connection-delays-inquiry-terms-reference',
  },
  {
    id: 'policy-review-nem-mvf-20261217',
    markets: ['nem'],
    jurisdictions: ['AU-NEM'],
    t: '2026-12-17',
    stage: ['Final recommendations', '最终建议'],
    title: ['AEMO proposes reporting rules for price-responsive resources in the NEM', '澳洲 NEM 拟按资源类别引入价格响应信息申报'],
    summary: [
      'AEMO’s Market Visibility Framework targets material price-responsive resources outside scheduled dispatch, including storage aggregations. Obligations would depend on an assessment of each resource class.',
      'AEMO 的市场可见性框架关注尚未纳入计划调度、但价格响应影响显著的资源，包括聚合储能。建议先分资源类别评估，再决定是否启动申报或调度义务。',
    ],
    watch: [
      'Ministers deferred consideration of the wider legislative package to February 2027. Track the implementation route and the resource classes covered.',
      '部长会议把更广泛的立法方案推迟到 2027 年 2 月再议。跟踪实施路径及纳入范围，目前仍处于建议阶段。',
    ],
    source: 'AEMO · MVF',
    url: 'https://www.aemo.com.au/consultations/current-and-closed-consultations/market-visibility-framework-consultation',
  },
  {
    id: 'policy-review-it-tide-20261203',
    markets: ['it'],
    jurisdictions: ['IT'],
    t: '2026-12-03',
    stage: ['Consultation', '征求意见'],
    title: ['Italy consults on reserve procurement and negative prices on PICASSO', '意大利就调频备用采购和 PICASSO 负价征求意见'],
    summary: [
      'ARERA’s proposed changes to TIDE cover market procurement of frequency containment reserve (FCR), negative prices on the PICASSO balancing platform and the calculation of imbalance prices.',
      'ARERA 拟修改电力调度规则 TIDE，涉及一次调频备用（FCR）的市场化采购、平衡平台 PICASSO 的负价处理及不平衡价格计算。',
    ],
    watch: [
      'Comments close on 1 February 2027. Check the final rules for each service and keep balancing prices separate from day-ahead zone prices.',
      '意见截止日为 2027 年 2 月 1 日。跟踪各项服务的最终规则，区分平衡平台价格与日前分区电价。',
    ],
    source: 'ARERA · 462/2026/R/eel',
    url: 'https://www.arera.it/atti-e-provvedimenti/dettaglio/26/462-26',
  },
  {
    id: 'policy-review-it-settlement-20261203',
    markets: ['it'],
    jurisdictions: ['IT'],
    t: '2026-12-03',
    stage: ['Deferral', '延期决定'],
    title: ['Italy defers electricity settlement and network loss reform to 2028', '意大利将电力结算和网损新规推迟至 2028 年'],
    summary: [
      'ARERA moved the start of the rules in decision 325/2024/R/eel to 1 January 2028. The existing arrangements continue through 2027.',
      'ARERA 将 325/2024/R/eel 号决定中的电力结算和网损新规推迟至 2028 年 1 月 1 日实施，2027 年继续沿用原有安排。',
    ],
    watch: [
      'Check the settlement period and metering boundary of each storage site before applying a loss factor.',
      '核对各储能站点的结算所属期与计量边界，再判断适用的网损系数。',
    ],
    source: 'ARERA · 459/2026/R/eel',
    url: 'https://www.arera.it/atti-e-provvedimenti/dettaglio/26/459-26',
  },
  {
    id: 'policy-review-gb-cmp470-20261201',
    markets: ['gb'],
    jurisdictions: ['GB'],
    t: '2026-12-01',
    stage: ['Code change', '规则修订'],
    title: ['Great Britain introduces a conditional security floor for oversubscribed technologies', '英国为并网排队超额的技术类别设定有条件的担保下限'],
    summary: [
      'Ofgem approved CMP470 on 1 December and NESO recorded implementation on 15 December. For technologies such as batteries, an excess of more than 50% over identified need allows NESO to seek Ofgem agreement to activate the commitment fee.',
      'Ofgem 于 12 月 1 日批准 CMP470，NESO 记录的实施日为 12 月 15 日。对电池等技术类别，排队容量超出认定需求逾 50% 时，NESO 可在 Ofgem 同意后启动承诺费机制。',
    ],
    watch: [
      'Check activation, security already lodged and co-location exemptions. The code change alone does not make the initial £3,000/MW floor payable by every battery project.',
      '先查启动决定、已缴担保及配建项目的豁免条件。规则实施不代表所有储能项目立即需缴纳每兆瓦 3,000 英镑的初始担保。',
    ],
    source: 'Ofgem · CMP470',
    url: 'https://www.ofgem.gov.uk/sites/default/files/2026-11/ofgem-decision-to-approve-cmp470.pdf',
    supporting: [{
      source: 'NESO · CMP470',
      url: 'https://www.neso.energy/industry-information/codes/cusc/modifications/cmp470-introducing-oversubscribed-technologies-commitment-fee',
    }],
  },
  {
    id: 'policy-review-wa-rcm-20261127',
    markets: ['wa'],
    jurisdictions: ['AU-WA'],
    t: '2026-11-27',
    stage: ['Procurement timetable', '采购时间表'],
    title: ['Western Australia sets the 2027 capacity cycle for 2029–30 delivery', '西澳公布 2027 年容量周期时间表，对应 2029–30 容量年'],
    summary: [
      'AEMO plans to invite expressions of interest on 15 January 2027 and close them on 2 March. Applications for peak and flexible reserve capacity certification are scheduled to open on 14 April.',
      'AEMO 计划于 2027 年 1 月 15 日征集意向，3 月 2 日截止。峰值和灵活备用容量的认证申请计划于 4 月 14 日开放。',
    ],
    watch: [
      'Check for timetable changes and the storage duration and obligation intervals in the WEM supply outlook scheduled for 10 June 2027.',
      '跟踪日程调整，核对计划于 2027 年 6 月 10 日发布的 WEM 供需展望中的储能时长要求和履约时段。',
    ],
    source: 'AEMO · WEM',
    url: 'https://www.aemo.com.au/energy-systems/electricity/wholesale-electricity-market-wem/wa-reserve-capacity-mechanism/reserve-capacity-timetable',
    supporting: [{
      source: 'AEMO · WEM 2027',
      url: 'https://www.aemo.com.au/-/media/files/electricity/wem/reserve_capacity_mechanism/timetable/2027/2027-reserve-capacity-cycle-timetable.pdf?rev=05387b1de19248b085d3cbef8f50ec04&sc_lang=en',
    }],
  },
  {
    id: 'policy-review-it-macse-20261126',
    markets: ['it'],
    jurisdictions: ['IT'],
    t: '2026-11-26',
    stage: ['Final awards', '最终授标'],
    title: ['Terna confirms 16 GWh of MACSE awards for delivery in 2029', '意大利 Terna 确认 2029 年交付的 MACSE 中标容量为 16 GWh'],
    summary: [
      'Terna confirmed the 24 November auction results. The weighted average award was €11,382/MWh-year. The South and Calabria area accounted for 9.6 GWh of the 16 GWh awarded.',
      'Terna 确认了 11 月 24 日的第二轮拍卖结果。中标加权均价为每兆瓦时每年 11,382 欧元，16 GWh 中有 9.6 GWh 位于南部及卡拉布里亚地区。',
    ],
    watch: [
      'Track commissioning and availability by zone. The annual service payment and the hourly wholesale price have different units.',
      '按区域跟踪投运进度和可用率。区分按年计付的服务费和现货市场的电能价格。',
    ],
    source: 'Terna · MACSE',
    url: 'https://www.terna.it/it/sistema-elettrico/pubblicazioni/news-operatori/dettaglio/pubblicazione-esiti-definitivi-asta-macse-anno-consegna-2029',
    supporting: [{
      source: 'Terna · 2026-11-24',
      url: 'https://download.terna.it/terna/Terna_second_Macse_auction_completed_8df4a51b02d63b2.pdf',
    }],
  },
].map(event => ({ ...event, checkedAt, status: 'pending_review' }));
