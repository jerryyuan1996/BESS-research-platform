import { ESR_REQUIREMENT } from '../markets/wa/data/esrRequirement.js';
import { refs } from './sources.js';

// Each source documents the local product. The dispatch exercises are examples,
// not a plant's award, metered performance or investment model assumptions.
const wa2026 = ESR_REQUIREMENT.find((row) => row.cyc[0].startsWith('2026 '));
const areaPrices = ['JEPX', refs.jdata[1]];

export const mandates = {
	wa: {
		mode: 'duration',
		product: ['Peak Capacity Credits', '尖峰容量额度'],
		thesis: [
			`For 2028–29, batteries first awarded Peak Capacity Credits in the 2026 cycle must sustain output for ${wa2026.h} hours.`,
			`西澳在 2026 批次首次获得尖峰容量额度的电池，须在 2028–29 容量年度持续出力 ${wa2026.h} 小时。`,
		],
		test: [
			'Check the first award cycle and the site’s network access limit before sizing the offer.',
			'估算可报容量前，先核实首次获配批次和站点允许送出的功率。',
		],
		source: [
			'AEMO · WEM',
			'https://www.aemo.com.au/-/media/files/electricity/wem/planning_and_forecasting/esoo/2026/2026-reserve-capacity-information-pack.pdf?hash=CF8DB6C153458B48FF86E30FC0BFDF20&rev=7594332c11784e4f94e4534b2ea8433e&sc_lang=en#page=6',
		],
	},
	nem: {
		mode: 'spread',
		product: ['South Australia spot market', '南澳现货交易'],
		thesis: [
			'A midday charge and an evening sale can lose money if the price gap is too small to cover losses.',
			'午间充电、晚间卖电，价差太小就无法弥补充放电损耗。',
		],
		test: ['Change the date and compare the same two trading intervals in SA1.', '切换日期，比较南澳 SA1 相同买卖时段的毛差。'],
		source: ['AEMO · NEM', refs.aemo[1]],
	},
	gb: {
		mode: 'reserve',
		product: ['Dynamic Containment Low', '低频快速响应 DCL'],
		thesis: [
			'The battery holds power in reserve so it can respond quickly if a fault causes frequency to fall.',
			'电池预留放电能力，在故障导致频率下跌时迅速增加出力。',
		],
		test: [
			'Change the delivery block and compare the fee for the same available MW.',
			'切换中标时段，比较相同可用功率对应的待命费。',
		],
		source: ['NESO · DC', refs.gb[1]],
	},
	de: {
		mode: 'spread',
		product: ['Intraday trading', '日内补电交易'],
		thesis: [
			'If wind output falls short of a day-ahead sale, the seller can buy replacement power from a battery before delivery.',
			'风电出力低于日前售电计划时，卖方可在交付前通过日内市场向电池买电补足缺口。',
		],
		test: [
			'Change the accepted battery offer and check the wind seller’s remaining shortfall.',
			'改变电池的成交功率，查看风电卖方还有多少缺口。',
		],
		source: ['Nord Pool', refs.id[1]],
	},
	it: {
		mode: 'duration',
		product: ['Capacity market', '容量市场'],
		thesis: [
			'Italy applies different capacity ratings by storage duration. The battery’s sustained output is the starting point.',
			'意大利容量市场按储能时长分档认定容量。先算电池能持续输出多少功率。',
		],
		test: [
			'Compare sustained MW, then check the delivery year’s rating. Table 11 covers delivery in 2027.',
			'对比可持续出力，再按交付年度查对应系数。来源表 11 列明 2027 交付年度的分档。',
		],
		source: [
			'Terna · 2027 · Tab. 11',
			'https://download.terna.it/terna/Allegato_3_alla_DTF2_Anno_di_consegna_2027_8dd20da26b4b11d.pdf#page=32',
		],
	},
	ie: {
		mode: 'reserve',
		product: ['DS3 frequency response', 'DS3 快速调频'],
		thesis: [
			'To respond to a frequency drop, a discharging battery needs room to increase exports at its connection point.',
			'频率下跌时，正在放电的电池要增加出力，并网点就得留有送出余量。',
		],
		test: [
			'Check the export limit and the response test. How many extra MW can the site deliver fast enough?',
			'核对并网送出上限和响应测试结果。站点能在规定时间内多送出多少功率？',
		],
		source: [
			'EirGrid · DS3 §3.4',
			'https://www.eirgrid.ie/sites/default/files/publications/DS3-SS-Protocol-v4.1-October-2024.pdf#page=12',
		],
	},
	ro: {
		mode: 'spread',
		product: ['Day-ahead trading', '日前电能交易'],
		thesis: [
			'A daily average masks the price gap between the intervals when the battery buys and sells power.',
			'罗马尼亚日前均价看不出电池买电和卖电两个时段之间的价差。',
		],
		test: [
			'Compare the break-even sale price with achievable bids in Romania, allowing for losses and fees.',
			'把损耗和费用计入保本卖价，再与罗马尼亚市场可成交的卖价对比。',
		],
		source: ['OPCOM · PZU', 'https://opcom.ro/grafice-ip-raportPIP-si-volumTranzactionat/en'],
	},
	pl: {
		mode: 'reserve',
		product: ['Upward aFRR', '向上自动恢复备用'],
		thesis: [
			'Poland buys upward and downward reserves separately. An upward call asks the battery to increase net output.',
			'波兰分开采购向上和向下备用。收到向上调节指令时，电池要提高净出力。',
		],
		test: [
			'Compare unused export capacity with the MW that passed the grid operator’s response test.',
			'对比并网送出余量和通过电网响应测试的功率，看哪一项限制了可报容量。',
		],
		source: [
			'PSE · MAPRE',
			'https://www.pse.pl/documents/20182/51490/MAPRE.pdf/50b71108-7bd0-4c4e-8596-61dc3eb3028c?safeargs=76657273696f6e3d312e31#page=36',
		],
	},
	jp_tokyo: {
		mode: 'spread',
		product: ['Tokyo day-ahead auction', '东京日前竞价'],
		thesis: [
			'A day-ahead sale commits energy to a delivery period. The battery must charge enough to cover the sale and its losses.',
			'日前卖电成交后，电池要在约定时段交付。提前充入的电量须覆盖售电量和损耗。',
		],
		test: [
			'Change the date and compare the same trade at Tokyo area prices.',
			'切换日期，按东京区价格比较同一充放电计划的毛差。',
		],
		source: areaPrices,
	},
	jp_kyushu: {
		mode: 'spread',
		product: ['Kyushu day-ahead auction', '九州日前竞价'],
		thesis: [
			'Cheap midday power in Kyushu can lower charging costs. An evening sale still has to cover the energy lost in storage.',
			'九州午间低价电能降低充电成本。晚间售电还要覆盖储能损耗。',
		],
		test: [
			'Lower the evening sale price. Is cheap charging power available at the site when the trade needs it?',
			'先调低晚间卖价，再核对站点能否在低价时段按计划充电。',
		],
		source: areaPrices,
	},
	jp_hokkaido: {
		mode: 'spread',
		product: ['Hokkaido day-ahead auction', '北海道日前竞价'],
		thesis: [
			'Use Hokkaido’s area price for the sale. A price rise in Tokyo may leave the Hokkaido price unchanged.',
			'北海道交易按本地分区电价测算。东京电价上涨，北海道的卖价未必同步上涨。',
		],
		test: [
			'Compare local sale prices, then check whether the site can export during those delivery periods.',
			'对比本地不同卖价，再核实站点能否在对应时段送电。',
		],
		source: areaPrices,
	},
	pjm: {
		mode: 'duration',
		product: ['Capacity accreditation', '容量认定'],
		thesis: [
			'PJM assigns different reliability ratings to storage duration classes. A higher class rating can apply to fewer sustained MW.',
			'PJM 按储能时长分档评估可靠容量贡献。时长增加，认定比例可能提高，但电池能持续送出的功率可能下降。',
		],
		test: [
			'Compare physical output across durations. Use PJM’s ELCC table separately for accreditation.',
			'先对比不同时长的物理出力，再查 PJM 的有效负荷承载能力（ELCC）分档表核对容量认定。',
		],
		source: [
			'PJM · ELCC 2028/29',
			'https://www.pjm.com/-/media/DotCom/planning/res-adeq/elcc/28-29-bra-elcc-class-ratings.pdf',
		],
	},
	ercot: {
		mode: 'reserve',
		product: ['Real-time co-optimization', '实时联合优化'],
		thesis: [
			'ERCOT considers stored energy when scheduling power and ancillary services together. Selling more power leaves less room for reserves.',
			'得州在联合安排电能与辅助服务时考虑电池剩余电量。售电计划越大，可用于备用的空间就越小。',
		],
		test: [
			'Check both spare MW and stored MWh before committing the same battery to reserves.',
			'同一电池承诺备用前，须同时核对送出功率余量和剩余电量。',
		],
		source: [
			'ERCOT · RTC+B',
			'https://www.ercot.com/files/docs/2026/11/11/ERCOT-2026-Biennial-Report-on-ORDC-and-ASDC-2026.11.04-.pdf#page=13',
		],
	},
	caiso: {
		mode: 'contract',
		product: ['Evening peak delivery', '晚高峰交付'],
		thesis: [
			'California batteries often discharge as solar output falls. An earlier sale can leave too little energy for an evening commitment.',
			'加州电池常在光伏出力回落时放电。若提前卖电过多，晚高峰可能无法足额交付。',
		],
		test: [
			'Check who can sell early and how much energy the evening commitment requires.',
			'核对谁有权提前卖电，再算晚高峰还须保留多少电量。',
		],
		source: ['CAISO · DMM', 'https://www.caiso.com/documents/2024-special-report-on-battery-storage-may-29-2025.pdf#page=4'],
	},
	fi: {
		mode: 'reserve',
		product: ['FCR-N frequency reserve', '双向调频备用 FCR-N'],
		thesis: [
			'The battery must be ready to discharge when frequency falls and charge when it rises.',
			'电池须同时具备两个方向的调节能力。频率偏低时放电，偏高时充电。',
		],
		test: [
			'Change the frequency and compare the power response with the availability fee.',
			'改变频率，比较电池出力和待命费各自如何变化。',
		],
		source: ['Fingrid · FCR-N', refs.fcr[1]],
	},
	ca_on: {
		mode: 'duration',
		product: ['LT2 capacity contract', 'LT2 容量合同'],
		thesis: [
			'Ontario’s LT2 capacity contract records the duration offered in the bid. The battery must sustain the promised MW throughout that window.',
			'安大略省 LT2 容量合同载明投标承诺的时长。电池必须在整个时段内持续提供约定功率。',
		],
		test: [
			'Compare the 8 h and 12 h options in the first LT2 capacity round. How many MW can the same battery sustain?',
			'对比 LT2 首轮容量合同的 8 小时和 12 小时两档，看同一电池分别能持续输出多少功率。',
		],
		source: [
			'IESO · LT2(c-1)',
			'https://www.ieso.ca/-/media/Files/IESO/Document-Library/long-term-rfp/capacity/LT2c-1-20251104-Contract-Consolidated-with-Addendum-1-and-2-and-3.pdf#page=103',
		],
	},
	es: {
		mode: 'spread',
		product: ['Solar time shifting', '光伏电量移峰'],
		thesis: [
			'A battery can move midday solar power into the evening. Check Spain’s day-ahead price in both delivery periods.',
			'电池可将午间光伏电量转移到晚间。核算时，两个交付时段都要看西班牙区的日前价格。',
		],
		test: [
			'Test a lower evening price. Can the site still cover its midday purchase and trading fees?',
			'调低晚间卖价，核算项目能否收回午间购电成本和交易费。',
		],
		source: ['OMIE', 'https://www.omie.es/en/market-results/daily/daily-market/day-ahead-price'],
	},
	nl: {
		mode: 'contract',
		product: ["Toll dispatch and recharge","包租调度与补电"],
		thesis: ["An operator can call on the battery twice before its next permitted charging window.","在下次允许充电前，包租方可能连续调用两次电池。"],
		test: ["Move the first call forward and test the second one against remaining energy.","把首次调用提前，检查剩余电量能否支撑第二次交付。"],
		source: ["ACM · TDTR","https://www.acm.nl/nl/publicaties/codebesluit-operationalisering-tdtr-tijdsduurgebonden-transportrecht"],
	},
	gr: {
		mode: 'spread',
		product: ["Trading before support settlement","支持结算前的交易"],
		thesis: ["Measure the plant’s trading performance separately from its settlement group.","把本项目交易表现与结算组的参考收入分开记录。"],
		test: ["Reduce the evening price. Reconcile support separately under the award terms.","降低晚间电价，再按中标条款单独核算支持款。"],
		source: ["RAAEY · Settlement","https://www.raaey.gr/energeia/wp-content/uploads/2025/10/%CE%A8%CE%97%CE%918%CE%99%CE%94%CE%9E-989.pdf#page=16"],
	},
	pt: {
		mode: 'spread',
		product: ["Portuguese zone spread","葡萄牙报价区价差"],
		thesis: ["A spread is usable only if charging and export are both permitted.","只有充、放电均获准，分时价差才可实现。"],
		test: ["Reduce the sale price to represent a missed peak and check the trading margin.","下调卖价模拟错过高峰，观察交易毛利。"],
		source: ["OMIP · Operating restrictions","https://www.omip.pt/sites/default/files/2026-10/programa-do-procedimento_armazenamento-autonomo.pdf#page=35"],
	},
	cl: {
		mode: 'spread',
		product: ["Same-bus price spread","同一母线的分时价差"],
		thesis: ["Charge and settle delivery at the same bus and keep capacity payments separate.","按同一母线的价格充放电，容量收入另行结算。"],
		test: ["Compress the selling price as the corridor opens. Check whether the cycle still pays.","模拟通道扩容后卖价回落，检查每次循环还能否盈利。"],
		source: ["BCN · Decreto 70","https://www.bcn.cl/leychile/navegar?idNorma=1204012"],
	},
	sa: {
		mode: 'contract',
		product: ['Storage services agreement', '储能服务协议'],
		thesis: [
			'The project provides storage under an agreement with the principal buyer. Check who can call for delivery and how much energy must be held back.',
			'沙特项目按储能服务协议向统一购电方提供服务，需核实谁有权下达调度指令、应预留多少交付电量。',
		],
		test: [
			'Simulate an earlier dispatch. Does the agreement allow enough time to recharge before the next call?',
			'模拟提前调用。合同在两次调用之间是否留出足够的补电时间？',
		],
		source: ['SPA · SPPC', 'https://spa.gov.sa/en/N2568317'],
	},
};
