// Contract mechanics only. The same examples are used in every market.
export const settlementChoices = [
	{
		label: ['Merchant', '自主交易'],
		income: ['The owner keeps the trading result after the agreed fees.', '按实际成交结算，扣除约定的费用后，交易收益归业主。'],
		risk: ['If the battery misses the best hours, nobody is obliged to make up the difference.', '电池错过高价时段，通常没有人替业主补差。'],
		proof: ['Reconcile dispatch records to cash receipts, including charging and imbalance costs.', '用调度记录核对收款，查清购电和偏差成本。'],
	},
	{
		label: ['Full toll', '整站包租'],
		income: ['The buyer gets trading rights. The owner collects rent for making the battery available.', '买方取得交易权，业主按约提供可用电池并收取租金。'],
		risk: ['The owner gives up the trading upside. Unavailability may still reduce the rent.', '业主让出交易上涨收益，电站不可用时租金仍可能被扣减。'],
		proof: ['Check availability tests, deductions, termination rights and credit support.', '查可用率考核、扣款、提前解约和付款担保。'],
	},
	{
		label: ['Floor and sharing', '实站保底加分成'],
		income: ['The buyer tops up eligible receipts to a floor. The owner shares gains above it.', '符合条件的实站收入不足时，买方按约补差。超过保底的收益由双方分配。'],
		risk: ['A top-up may arrive after a loan payment falls due. Some outages or charges may be excluded.', '补差可能晚于还款日到账。合同也可能排除部分停机或费用。'],
		proof: ['Match settlement dates to repayments. Verify reserves, credit lines and shareholder commitments.', '逐笔对照到账日与还款日，核实现金储备、备用额度和股东出资承诺。'],
	},
	{
		label: ['Index swap', '指数互换'],
		income: ['The owner trades the actual battery and exchanges the benchmark result for a fixed amount.', '业主仍经营实站，另用市场指数对应的收入交换约定的固定款。'],
		risk: ['If the benchmark captures a peak the site misses, the owner may still owe money. That mismatch is basis risk.', '指数抓住了高价、实站却没抓住时，业主仍可能要向买方付款。这种错位就是基差风险。'],
		proof: ['Verify the index formula, local constraints, collateral calls and settlement calendar.', '查指数公式、站点受限记录、追加保证金规则和结算日期。'],
	},
];
