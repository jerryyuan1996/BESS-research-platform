export function researchHistory({ M, SRC }) {
  return {
    head: ["Greece market history","希腊市场演进"],
    cards: [{
      t: 'card', mt: false, title: ['How the market got here', '市场如何演变至此'], badges: ['official'],
      blocks: [
        { t: 'timeline', items: M.timeline },
        { t: 'why', text: ["Match the operating licence to the award, transfer consent and latest settlement, including repayments.","用运营许可核对中标文件、转让同意书和最新结算单，逐笔确认返还。"] },
        { t: 'src', src: SRC.rounds, use: SRC.rounds.use },
        { t: 'src', src: SRC.regulator, use: SRC.regulator.use },
        { t: 'src', src: SRC.queue, use: SRC.queue.use },
        { t: 'src', src: SRC.commissioned, use: SRC.commissioned.use },
      ],
    }],
  };
}
