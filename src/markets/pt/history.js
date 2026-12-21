export function researchHistory({ M, SRC }) {
  return {
    head: ["Portugal market history","葡萄牙市场演进"],
    cards: [{
      t: 'card', mt: false, title: ['How the market got here', '市场如何演变至此'], badges: ['official'],
      blocks: [
        { t: 'timeline', items: M.timeline },
        { t: 'why', text: ["Check amendments, the final award and connection contract, including responsibility for shared works.","核对最新修订、最终分配和接网合同，查清共用工程分摊。"] },
        { t: 'src', src: SRC.market, use: SRC.market.use },
        { t: 'src', src: SRC.procedure, use: SRC.procedure.use },
        { t: 'src', src: SRC.correction, use: SRC.correction.use },
        { t: 'src', src: SRC.capacity, use: SRC.capacity.use },
        { t: 'src', src: SRC.faq, use: SRC.faq.use },
      ],
    }],
  };
}
