export function researchHistory({ M, SRC }) {
  return {
    head: ["Netherlands market history","荷兰市场演进"],
    cards: [{
      t: 'card', mt: false, title: ['How the market got here', '市场如何演变至此'], badges: ['official'],
      blocks: [
        { t: 'timeline', items: M.timeline },
        { t: 'why', text: ["Request the signed fee schedule, grid notices and a statement reconciling deductions with the meter.","取得租金附表、限电通知及表计与扣款对账单。"] },
        { t: 'src', src: SRC.fleet, use: SRC.fleet.use },
        { t: 'src', src: SRC.notice, use: SRC.notice.use },
        { t: 'src', src: SRC.lease, use: SRC.lease.use },
        { t: 'src', src: SRC.tariff, use: SRC.tariff.use },
      ],
    }],
  };
}
