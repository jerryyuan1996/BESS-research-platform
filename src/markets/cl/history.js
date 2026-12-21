export function researchHistory({ M, SRC }) {
  return {
    head: ["Chile market history","智利市场演进"],
    cards: [{
      t: 'card', mt: false, title: ['How the market got here', '市场如何演变至此'], badges: ['official'],
      blocks: [
        { t: 'timeline', items: M.timeline },
        { t: 'why', text: ["Obtain final site accreditation, interval dispatch and settlement records in the contract currency.","取得最终容量核定结果、逐时段调度及原币结算单。"] },
        { t: 'src', src: SRC.rule, use: SRC.rule.use },
        { t: 'src', src: SRC.interval, use: SRC.interval.use },
        { t: 'src', src: SRC.stock, use: SRC.stock.use },
        { t: 'src', src: SRC.monthly, use: SRC.monthly.use },
        { t: 'src', src: SRC.operation, use: SRC.operation.use },
      ],
    }],
  };
}
