// Public rules describe the market. Each investment still needs its own documents.
export const primaryChecks = {
  'it-cap-4h': {
    note: ['Check the award and accredited MW. Does the acquisition require a contract assignment? If so, confirm prior written consent and which obligations move with it.',
      '先核对中标合同和付费容量。收购股权是否涉及合同转让？如需转让，须核实事先书面同意和一并承接的义务。'],
    sources: [
      ['https://download.terna.it/terna/Rendiconto-Esiti-Asta-Madre_2027_8dd97982c75d724.pdf#page=4', ['Auction results', '容量市场中标结果']],
      ['https://download.terna.it/terna/Allegato_3_alla_DTF2_Anno_di_consegna_2027_8dd20da26b4b11d.pdf#page=32', ['Capacity ratings · Table 11', '认可容量系数 · 表 11']],
      ['https://download.terna.it/terna/FAQ_MdC_post_2024_quarta_emissione_Clean_8df3c1345bf8114.pdf#page=9', ['Assignment · §7.1', '合同转让 · 第 7.1 节']],
    ],
  },
  'wa-cap-8h': {
    note: ['The model covers the whole site. The fund seeks a minority stake. Check grid access and the stake on offer. Required hours depend on the first credit award, while design hours describe the battery.',
      '模型按整站测算，基金只考虑参股。先查可认购股比和接入量。设计时长反映电池配置，持续出力义务要按首次获配批次核实。'],
    sources: [
      ['https://www.aemo.com.au/-/media/files/electricity/wem/planning_and_forecasting/esoo/2026/2026-reserve-capacity-information-pack.pdf?hash=CF8DB6C153458B48FF86E30FC0BFDF20&rev=7594332c11784e4f94e4534b2ea8433e&sc_lang=en#page=6', ['Duration by cohort', '各批次时长要求']],
      ['https://www.aemo.com.au/energy-systems/electricity/wholesale-electricity-market-wem/wa-reserve-capacity-mechanism/assignment-of-capacity-credits', ['Capacity credits', '容量额度分配']],
      ['https://www.planning.wa.gov.au/planning-reform/renewable-energy-planning-framework/renewable-energy-development-application-decision-making', ['Planning approvals', '规划审批路径']],
    ],
  },
  'fi-toll-2h': {
    note: ['Finland will buy domestic frequency containment reserves hourly in 2027. A revenue floor needs a separate contract. Check coverage and written confirmation of grid access.',
      '2027 年芬兰国内调频备用（FCR）按小时采购。保底收入要另签合同，需核实覆盖比例和书面并网排位。'],
    sources: [
      ['https://www.fingrid.fi/en/news/news/2026/the-procurement-of-frequency-containment-reserves-will-be-focused-to-the-hourly-market-in-2027/', ['FCR procurement in 2027', '2027 年调频采购规则']],
      ['https://data.fingrid.fi/en/datasets/285', ['FCR-N bids', 'FCR-N 投标量']],
      ['https://data.fingrid.fi/en/datasets/316', ['FCR-N purchases', 'FCR-N 采购量']],
    ],
  },
};
