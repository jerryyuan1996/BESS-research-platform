// Editorial evidence only. No cash-flow model imports these records.
// Dates identify releases or service periods. Undated sources show the check date.
export const OFFTAKE_REVIEW = '2026-12-29';
export const OFFTAKES = {
	wa: {
		status: 'award',
		kind: 'service',
		title: ['Selling an evening delivery window', '卖的是晚峰交付能力'],
		deal: 'Collie Stage 2 · Neoen × AEMO',
		policy: ['pol-wa-rcm-20261127', ['Check the 2029–30 capacity timetable', '另查 2029–30 容量年时间表']],
		terms: [
			'The 341 MW battery began operating in July 2025. Its two-year NCESS award from AEMO starts in October 2025 and commits 300 MW for four hours at the evening peak.',
			'这座 341 MW 电站于 2025 年 7 月投运。AEMO 授予的两年期 NCESS 系统服务合同从当年 10 月起算，要求晚峰连续四小时提供 300 MW。',
		],
		owner: [
			'Payment is tied to the evening commitment. Reserve enough energy before the peak and trade only the flexibility left under the agreement.',
			'按约守住晚峰，业主可获得服务收入。午后要先充够电，只有合同允许的剩余部分才能另做交易。',
		],
		risk: [
			'An import limit or an early sale can leave too little energy at the peak. A short service award cannot lock in later capacity prices.',
			'低价时充不进去，或提前把电卖掉，晚峰就可能违约。短期服务到期后，容量价格仍会变。',
		],
		proof: [
			'Check first payment against the start of service. Reconcile NCESS hours, capacity credits and deductions. Obtain the site’s fixed-price election and test no renewal.',
			'先对齐服务起算日和首笔回款，再核对 NCESS 时段、容量信用与扣罚。另查本站固定价选择回执，按到期不续约复算偿债。',
		],
		sources: [
			{
				label: 'Neoen',
				date: '2024-04-29',
				url: 'https://neoen.com/en/news/2024/neoen-to-build-stage-2-of-collie-battery-after-winning-its-second-4-hour-storage-contract-in-australia/',
			},
			{
				label: 'Collie Battery',
				date: '2025-07-25',
				url: 'https://colliebattery.com.au/2025/07/25/stage-2-starts-operating/',
			},
			{
				label: 'AEMO · NCESS',
				date: '2025–27',
				url: 'https://www.aemo.com.au/consultations/tenders/expressions-of-interest-and-tender-for-ncess-reliability-services-2025-27-wa',
			},
		],
		contrast: [
			'AEMO tendered for a specific reliability need over 2025–27. The WEM’s annual capacity credits and any fixed-price election need separate evidence.',
			'AEMO 此项采购针对 2025–27 年的特定可靠性需求。西澳年度容量信用和固定价选择须另行举证。',
		],
	},
	nem: {
		status: 'operation',
		kind: 'virtual',
		title: ['A virtual battery can earn more than the real one', '虚拟电池赚钱，实站却可能跟不上'],
		deal: 'Orana · Akaysha Energy × EnergyAustralia',
		policy: ['pol-nem-fcas-v5', ['Check FCAS participation guidance', '另查 FCAS 参与指南']],
		terms: [
			'Orana began operations in 2026. The 415 MW battery supports a 200 MW virtual toll. EnergyAustralia makes virtual bids within agreed limits. Akaysha controls the actual battery.',
			'Orana 电站于 2026 年投运。415 MW 电站为 200 MW 虚拟包租提供支持。EnergyAustralia 按约定规则操作虚拟电池，实站由 Akaysha 调度。',
		],
		owner: [
			'The buyer gets an agreed battery trading payoff. The owner can earn contract fees while managing the real plant. Check how the virtual schedule is settled.',
			'买方按约定的虚拟充放电结果结算。业主可以收合同费，并管理实站。先核对虚拟指令如何计价。',
		],
		risk: [
			'If the virtual unit sells at the peak while the site is constrained, the owner may owe more than it earns. The uncovered volume still moves with prices.',
			'虚拟电池在高价时卖出了电，实站却受限，业主可能要补差。未覆盖部分仍随电价波动。',
		],
		proof: [
			'Replay both dispatch schedules with node losses and outages. Check whether hedge receipts count towards CIS support before adding anything.',
			'用节点损耗和停机时段重放两套调度。查清对冲款是否纳入 CIS 支持结算，再判断业主能留下多少。',
		],
		sources: [
			{
				label: 'Akaysha Energy',
				date: '2026-06-30',
				url: 'https://akayshaenergy.com/news/orana-bess-reaches-cod-as-akaysha-surpasses-4gwh-in-operations',
			},
			{
				label: 'Neoen',
				date: '2026-07-29',
				url: 'https://neoen.com/en/news/2026/neoen-doubles-size-of-goyder-battery-after-signing-two-15-year-capacity-contracts-in-south-australia/',
			},
		],
		contrast: [
			'South Australia’s Goyder case sells a different right. Two 15-year contracts each require 75 MW for eight hours. Check duration at the contracted output.',
			'南澳 Goyder 另走容量服务路径。两份十五年合同各要求 75 MW 连续八小时。时长须按承诺功率核验。',
		],
	},
	gb: {
		status: 'signed',
		kind: 'index',
		title: ['Hedging a benchmark leaves the site exposed', '锁住指数，电站仍可能跑输'],
		deal: 'SSE × Statkraft · ME BESS GB (2H)',
		policy: ['pol-gb-cm-no4', ['Check capacity obligations separately', '另查容量市场履约规则']],
		terms: [
			'SSE sold the two-hour GB battery revenue index. Statkraft pays when it falls below the strike. SSE pays back the difference above it.',
			'SSE 卖出英国两小时电池收入指数。指数低于约定值时，Statkraft 补差。高于约定值时，SSE 反向付款。',
		],
		owner: [
			'A weak index triggers cash without handing over dispatch. If the battery beats the index, the seller retains the difference before fees.',
			'指数走弱时有补款，无须交出实站调度权。电站跑赢指数的部分，扣费前可以留下。',
		],
		risk: [
			'The site can miss a balancing instruction while the index rises. A two-hour index may also be a poor hedge for a four-hour asset.',
			'全市场赚钱时，本站可能没被调用，还得按指数付款。两小时指数也未必能保护四小时电站。',
		],
		proof: [
			'Compare site settlements with the index hour by hour. Verify who keeps capacity payments under the selected route and who posts collateral.',
			'逐时比对实站账单与指数。按所选方案核对容量款归属及追加保证金责任，别把同一笔收入算两次。',
		],
		sources: [
			{
				label: 'Statkraft',
				date: '2026-09-14',
				url: 'https://www.statkraft.co.uk/newsroom/2026/statkraft-and-sse-complete-industry-first-swap/',
			},
			{
				label: 'EDF',
				date: '2026-04-28',
				url: 'https://www.edfenergy.com/media-centre/edf-and-bw-ess-partner-350mw-hams-hall-battery-storage-project',
			},
		],
		contrast: [
			'At Hams Hall, EDF instead signed a ten-year floor and optimises the first phase for BW ESS. Check the definition of eligible revenue before comparing offers.',
			'Hams Hall 一期由 EDF 为 BW ESS 优化交易并提供十年保底。比较两种报价前，先问清保底覆盖哪些收入。',
		],
		lesson: 'index',
	},
	de: {
		status: 'signed',
		kind: 'swap',
		title: ['Fixing the day-ahead spread on part of a plant', '只锁定部分容量的日前收益'],
		deal: 'Thunder · Zelestra × BKW',
		policy: [
			'pol-de-grid-access-policy',
			['AgNes transition · check decision and evidence dates', 'AgNes 过渡保护 · 核对决定与举证日期'],
		],
		terms: [
			'BKW pays a fixed amount for day-ahead revenues on 144 MW of the 180 MW battery for seven years. Zelestra keeps ownership and operation.',
			'七年内，BKW 用固定款换取这座 180 MW 电站中 144 MW 的日前收入。Zelestra 继续持有并运营电站。',
		],
		owner: [
			'A narrow day-ahead spread hurts less. The owner gives up gains on the hedged leg and can still compete for value outside that leg where permitted.',
			'日前价差收窄，签约部分受影响较小。代价是让出这部分上涨收益，余量和其他市场能赚多少要看合同。',
		],
		risk: [
			'A grid limit may stop the real trade. Check whether cash settlement still applies, and who pays charging costs, network charges and collateral.',
			'电网限充限放时，实站可能做不成交易。若仍要按约结算，购电费、网费和保证金会继续占用现金。',
		],
		proof: [
			'Test the settlement on a constrained day with a high spread. For new projects seeking grid charge relief, check the 31 Dec 2026 investment decision deadline and evidence to the grid operator by 31 Mar 2027.',
			'重放价差大但实站受限的一天。新项目若主张网费过渡保护，核对最终投资决定截止日（2026-12-31）及向电网运营商举证的期限（2027-03-31）。',
		],
		sources: [
			{
				label: 'Zelestra · BKW',
				date: '2026-12-21',
				url: 'https://zelestra.energy/en/news/zelestra-bkw-thunder-bess-tolling-agreement-germany',
			},
			{
				label: 'Zelestra · Centrica',
				date: '2026-08-06',
				url: 'https://zelestra.energy/en/news/centrica-germany-',
			},
		],
		contrast: [
			'In the physical toll at Hilgermissen, Centrica trades the contracted capacity and Zelestra operates the equipment. Check which party controls bids before comparing rents.',
			'Hilgermissen 则是实物包租。Centrica 交易签约容量，Zelestra 负责设备运营。比较租金前先确认谁能报价。',
		],
		lesson: 'dayAhead',
	},
	it: {
		status: 'signed',
		kind: 'toll',
		title: ['A buyer takes commercial use of the whole battery', '整站交给买方交易，业主负责设备'],
		deal: 'Zelestra × Statkraft',
		policy: ['pol-it-macse-20261126', ['Compare the separate MACSE award', '另查 MACSE 拍卖结果与交付口径']],
		terms: [
			'The eight-year physical toll covers all 175 MW / 700 MWh. Zelestra builds and operates the site. Statkraft optimises it across markets.',
			'八年实物包租覆盖意大利中部项目全部 175 MW / 700 MWh。Zelestra 负责建设和运维，Statkraft 负责跨市场交易。',
		],
		owner: [
			'The owner exchanges trading rights for agreed payments. A bad spread year matters less when payment depends on availability.',
			'业主用交易权换取约定付款。如果按可用率收租，即使当年价差很小也较容易安排还款。',
		],
		risk: [
			'Frequent cycling can increase replacement costs. Verify performance deductions and whether any capacity payment stays with the owner.',
			'频繁调用会加快电池损耗。业主要查可用率扣款、增容费用和容量收入归谁。',
		],
		proof: [
			'Identify the contracted MW, MWh and vintage. Reconcile the dispatch rights of a toll, a capacity award and MACSE before crediting any combination.',
			'按批次列清签约 MW 和 MWh。分别核对包租、容量中标及 MACSE 的调度权，先排除重复出售再算偿债。',
		],
		sources: [
			{
				label: 'Zelestra',
				date: '2026-11-26',
				url: 'https://zelestra.energy/en/news/zelestra-statkraft-battery-tolling-agreement-italy',
			},
		],
		lesson: 'toll',
	},
	ie: {
		status: 'mandate',
		kind: 'optimise',
		title: ['An optimiser sells services on the owner’s behalf', '找人代做交易，谁承担低价风险？'],
		deal: 'RWE × Statkraft · Dublin & Monaghan',
		terms: [
			'Statkraft agreed to provide market access and optimise over 68 MW across RWE projects in Dublin and Monaghan. The announcement establishes a trading mandate.',
			'RWE 将都柏林和莫纳亨合计超过 68 MW 的项目交给 Statkraft 接入市场并优化交易。公告确认的是交易委托。',
		],
		owner: [
			'An experienced desk can coordinate energy and reserve bids. The owner keeps the realised proceeds after agreed charges, subject to the fee schedule.',
			'专业团队可以统筹电量和备用报价。业主能留下多少，取决于实际成交、执行效果和收费方式。',
		],
		risk: [
			'If reserve prices fall, a management mandate alone does not make up the loss. Setting aside energy for a second call can also displace a profitable sale.',
			'备用价格下跌，代运营本身不会补差。为下一次调用留电，也可能错过高价卖电。',
		],
		proof: [
			'Statkraft also markets revenue floors in Ireland. Ask for the executed guarantee, fee schedule and service settlements. Stress winter non-delivery.',
			'Statkraft 在爱尔兰也提供保底产品。须另查本站签署的保证、优化费表和结算单，按冬季未交付罚款重算。',
		],
		sources: [
			{
				label: 'Statkraft',
				date: '2021-01-21',
				url: 'https://www.statkraft.com/newsroom/news-and-stories/2021/statkraft-to-manage-irish-energy-storage/',
			},
			{
				label: 'Statkraft · SEM',
				date: OFFTAKE_REVIEW,
				checked: true,
				url: 'https://www.statkraft.ie/what-we-offer/bess--flexible-generation-optimisation/',
			},
			{
				label: 'CRU',
				date: '2026-11-05',
				url: 'https://www.cru.ie/en-ie/publications/29273/',
			},
		],
		contrast: [
			'Ireland’s regulator also approved procurement of up to 500 MW of long-duration services with a four-hour minimum. Approval to procure gives no individual project an award.',
			'爱尔兰监管机构另批准采购最多 500 MW、至少四小时的长时服务。采购获批并不代表具体项目中标。',
		],
		lesson: 'merchant',
	},
	ro: {
		status: 'signed',
		kind: 'floor',
		title: ['A minimum payment in exchange for a profit share', '把部分利润分出去，换取收入下限'],
		deal: 'Scornicești · R.Power × GEN-I',
		terms: [
			'GEN-I has exclusive trading rights for the 127 MW / 254 MWh battery. It shares profits and guarantees minimum revenue. The term ends five years after all revenues activate, including ancillary services.',
			'GEN-I 独家优化这座 127 MW / 254 MWh 电站，分享利润并提供最低收入保证。合同自商运开始，至辅助服务等全部收入启用满五年结束。',
		],
		owner: [
			'The owner can get a top-up in a weak market and keep some upside. The contract must define which receipts count and when the protection starts.',
			'弱市可获补差，强市仍能留下一部分利润。先查保底从哪天生效、哪些收入会抵扣补款。',
		],
		risk: [
			'A delay in ancillary qualification can change timing. A revenue floor will not necessarily cover higher site costs or an unavailable battery.',
			'辅助服务认证延误会改变时间表。成本上涨或设备停机造成的损失，收入保底未必承担。',
		],
		proof: [
			'Obtain the activation tests, profit definition and top-up statement. Keep any construction grant outside operating cash flow.',
			'查生效测试、利润定义和补差账单。建设补助应与运营回款分列，不能拿来逐年还债。',
		],
		sources: [
			{
				label: 'R.Power',
				date: '2026-02-03',
				url: 'https://r-power-s-a_1.prowly.com/445468-rpower-and-gen-i-sign-optimisation-contract-for-127mw-254mwh-scornicesti-bess',
			},
		],
	},
	pl: {
		status: 'signed',
		kind: 'floor',
		title: ['The hedge provider and trader can be different firms', '提供保护和负责交易的可以是两家公司'],
		deal: 'Jodłowa · OX2 × BKW × Capalo AI',
		terms: [
			'OX2 keeps the 100 MW / 410 MWh battery. BKW guarantees minimum revenue for seven years. Capalo AI trades. A separate 28.3 MW capacity award starts in 2029.',
			'OX2 持有 100 MW / 410 MWh 电站，BKW 提供七年收入保底，Capalo AI 负责交易。另有 28.3 MW 容量合同从 2029 年起算。',
		],
		owner: [
			'The owner can choose a trading specialist without giving that firm sole responsibility for downside protection. Check the hedge reference before valuing the top-up.',
			'业主可以单独选交易团队，请另一方分担下行风险。能补多少钱，取决于保底针对市场基准还是实站净收入。',
		],
		risk: [
			'If the trader misses a price spike, the hedge may not cover the shortfall. A capacity payment may reduce the top-up under the settlement formula.',
			'交易团队错过高价，对冲方未必补足。若容量款也算在保底口径里，补差还会减少。',
		],
		proof: [
			'Reconcile the three-party settlement, capacity receipts and replacement rights if either provider defaults. Confirm any grant independently.',
			'把三方结算单与容量款对账。确认一方违约时能否更换交易方或保底方，补助资格另查。',
		],
		sources: [
			{
				label: 'OX2',
				date: '2026-12-18',
				url: 'https://www.ox2.com/newsroom/press-releases-news/2026/ox2-signs-offtake-and-optimisation-agreements-with-swiss-utility-bkw-and-capalo-ai-for-410-mwh-battery-energy-storage-in-poland/',
			},
			{
				label: 'Clyde & Co',
				date: '2026-12-23',
				url: 'https://www.clydeco.com/en/news/2026/12/clyde-co-advises-bkw-and-capalo-ai',
			},
			{
				label: 'MET Group',
				date: '2026-12-21',
				url: 'https://met.com/en/media/press-releases/edp-and-met-group-sign-a-long-term-toll-agreement-for-two-battery-storage-projects-in-poland/',
			},
		],
		contrast: [
			'EDP’s separate two-project toll transfers commercial dispatch to MET for secured payments. Do not apply that allocation of rights to Jodłowa.',
			'另一笔交易里，EDP 将两站的商业调度权交给 MET，换取约定付款。不能把那份合同的分配方式套给 Jodłowa。',
		],
		lesson: 'guarantee',
	},
	jp_tokyo: {
		status: 'operation',
		kind: 'optimise',
		title: ['A trading desk can bid the battery into several markets', '能进多个市场，能同时收几笔钱？'],
		deal: 'Iwafune · Hazama Ando × Sustech',
		terms: [
			'Sustech began optimising the Tochigi battery in September 2026. It plans charging and discharging every 30 minutes for JEPX, balancing and capacity commitments, and handles settlements.',
			'栃木县岩舟町电站于 2026 年 9 月投入正式运营。Sustech 受托统筹 JEPX、调节力和容量市场，按半小时制定充放电计划并办理结算。',
		],
		owner: [
			'The owner gains access to several buyers. Net cash depends on winning bids, charging purchases and the aggregator’s fees.',
			'通过聚合商，业主有了多个买家。到手收入仍取决于中标时段、充电成本和聚合费。',
		],
		risk: [
			'The same stored energy cannot be sold and held ready for another call at once. The disclosure establishes no fixed rent for this site.',
			'同一份电量卖掉后，就不能同时为另一项调用待命。该披露不能证明本站收固定租金。',
		],
		proof: [
			'Map each interval to one dispatch instruction and settlement. For an LTDA award, reconcile any other-market profit returned under the applicable round.',
			'把每个时段的调度指令与收款逐笔匹配。若采用 LTDA，另按该轮要求核对其他市场利润返还。',
		],
		sources: [
			{
				label: 'Sustech',
				date: '2026-09-14',
				url: 'https://sustech-inc.co.jp/press-release/20260914/',
			},
			{
				label: 'RE100 Power',
				date: '2026-04-06',
				url: 'https://www.re100-denryoku.jp/news/7558.html',
			},
		],
		contrast: [
			'RE100 Power announced a combined maintenance and aggregation service in 2026. Bundling the work does not establish a minimum payment.',
			'RE100 电力在 2026 年另推出运维和聚合一体化服务。服务打包后，有无最低付款仍需看保证条款。',
		],
	},
	jp_kyushu: {
		status: 'signed',
		kind: 'toll',
		title: ['A fixed fee for long-term operating rights', '把长期运营权换成固定使用费'],
		deal: 'Ashiya · Tokyo Gas',
		terms: [
			'Tokyo Gas agreed to pay a fixed fee for 20 years of operating rights at Ashiya in Fukuoka, a 50 MW / 201 MWh project. The developer remains responsible for maintenance.',
			'东京燃气以固定使用费取得福冈芦屋项目二十年运营权。电站为 50 MW / 201 MWh，开发方负责维护。',
		],
		owner: [
			'The owner can collect fees even when the price spread is thin, subject to performance. Trading gains from low-price solar hours follow the transferred rights.',
			'满足履约条件时，即使峰谷价差很薄也能收使用费。午间低价充电带来的交易收益按已转让的权利分配。',
		],
		risk: [
			'Heavy cycling after solar surpluses can shorten useful life. A long fee stream is worth less if the owner must replace cells early.',
			'光伏富余时频繁充放会增加损耗。如果提前换电芯由业主买单，长期使用费留下的钱就少了。',
		],
		proof: [
			'Compare dispatch limits with the throughput warranty, augmentation budget and curtailment clauses. Reconcile any LTDA obligations separately.',
			'对照调度上限、质保吞吐量、补容预算和限电条款。若另有 LTDA 义务，单独查明是否兼容。',
		],
		sources: [
			{
				label: 'Tokyo Gas',
				date: '2025-06-30',
				url: 'https://www.tokyo-gas.co.jp/news/press/20250630-01.pdf#page=1',
			},
		],
		lesson: 'toll',
	},
	jp_hokkaido: {
		status: 'signed',
		kind: 'toll',
		title: ['A long lease still depends on winter delivery', '签了长租，冬季出力仍要兑现'],
		deal: 'Ishikari · Tokyo Gas',
		terms: [
			'Tokyo Gas contracted 20 years of operating rights for a fixed payment at the 30 MW Ishikari battery. The project company is responsible for development and maintenance.',
			'东京燃气在石狩 30 MW 电站以固定使用费取得二十年运营权，项目公司负责开发与维护。',
		],
		owner: [
			'The owner gives up control of market bids in exchange for more predictable receipts. The operator can use the battery to manage its own power position.',
			'业主交出市场报价权，换取更可预测的回款。运营方可以用电池平衡自己的购售电头寸。',
		],
		risk: [
			'Cold weather and network constraints can reduce available output. Check whether a grid instruction excuses delivery and whether heating costs are reimbursed.',
			'低温和电网约束都可能减少可交付功率。电网指令能否免责、保温耗电谁付，都会影响净回款。',
		],
		proof: [
			'Obtain winter availability tests, connection limits, deductions and transfer consents. A private operating contract does not evidence an LTDA award.',
			'索取冬季可用率测试、并网限额、扣款表及转让同意书。私营租约不能证明已获 LTDA 中标。',
		],
		sources: [
			{
				label: 'Tokyo Gas',
				date: '2025-06-30',
				url: 'https://www.tokyo-gas.co.jp/news/press/20250630-01.pdf#page=1',
			},
		],
		lesson: 'toll',
	},
	pjm: {
		status: 'conditional',
		kind: 'service',
		title: ['A state hedge on a regional capacity price', '州级对冲能保护哪一部分容量收入？'],
		deal: 'Maryland PSC · Chalk Point / Jade Meadow III',
		terms: [
			'Maryland conditionally selected two projects for 15-year Energy Storage Capacity Credit awards to hedge PJM capacity prices. Its October notice lists 400 MW and 40 MW respectively.',
			'马里兰州 10 月附条件选中两个项目，分别为 400 MW 和 40 MW。拟授予十五年储能容量信用，以对冲 PJM 容量价格。',
		],
		owner: [
			'A qualifying owner could smooth part of the capacity payment across auction years. Check the credit calculation before adding it to the auction settlement.',
			'满足条件后，跨年度容量回款可能更稳定。先看州级补差怎样扣减拍卖收入，防止把两笔款全额相加。',
		],
		risk: [
			'The award is conditional and state-specific. Accreditation can fall even if the auction price rises. Short delivery in a stress event can still cost money.',
			'附条件入选只适用于指定项目。拍卖价格上涨时，认可容量仍可能下降。紧急时段少交付还可能付罚款。',
		],
		proof: [
			'Verify final approval and executed terms. Underwrite the cleared accredited MW for each delivery year and stress non-performance before any renewal.',
			'查最终批复及签约文本。逐交付年核实获认可且实际中标的 MW，先测履约罚款，再评估续约。',
		],
		sources: [
			{
				label: 'Maryland PSC',
				date: '2026-10-01',
				url: 'https://psc.maryland.gov/news/2026/maryland-public-service-commission-announces-first-round-energy-storage-awards/',
			},
			{
				label: 'NJBPU',
				date: '2026-12-16',
				url: 'https://www.nj.gov/bpu/newsroom/2026/approved/20261216.html',
			},
		],
		contrast: [
			'New Jersey separately approved incentives for five projects totalling 810 MW. Payments start only after completion. These are state incentives, separate from PJM capacity awards.',
			'新泽西州另批准五个项目、合计 810 MW 的激励措施，项目完工后才开始付款。州级激励与 PJM 容量拍卖要分开核算。',
		],
	},
	ercot: {
		status: 'signed',
		kind: 'toll',
		title: ['Trading the spike for a fixed fee', '把尖峰电价的机会换成固定款'],
		deal: 'Lower Rio / Bird Dog · Ormat × Equilibrium Energy',
		terms: [
			'Ormat disclosed seven-year tolls on two Texas batteries, each 60 MW / 120 MWh. The agreements fix receipts for energy and ancillary services.',
			'Ormat 为得州两座各 60 MW / 120 MWh 的电站签下七年包租，锁定电量和辅助服务对应的收入。',
		],
		owner: [
			'The owner relies less on a few exceptionally expensive hours. The counterparty takes the trading opportunity for the covered services.',
			'业主不再那么依赖全年少数几个极高价小时。代价是把覆盖范围内的交易机会交给对手方。',
		],
		risk: [
			'An outage during scarcity can trigger deductions. Check whether node-to-hub differences, extreme-price collateral and cycling costs stay with the owner.',
			'稀缺时段停机会有扣款风险。节点与交易枢纽价差、极端行情保证金、循环损耗分别由谁承担，都要查。',
		],
		proof: [
			'Review credit support, outage deductions and any node basis clause. Rerun debt coverage after expiry without assuming another toll.',
			'查信用担保、停机扣款及节点价差条款。到期后假设未续租，重算还本付息覆盖。',
		],
		sources: [
			{
				label: 'Ormat',
				date: '2024-08-15',
				url: 'https://investor.ormat.com/news-events/news/news-details/2024/Ormat-Signs-Its-First-Tolling-Agreements-in-Texas-for-Two-60MW120MWH-Energy-Storage-Facilities/default.aspx',
			},
			{
				label: 'GridStor',
				date: '2026-04-08',
				url: 'https://gridstor.com/gridstor-and-axpo-announce-battery-storage-swap-agreement/',
			},
		],
		contrast: [
			'GridStor and Axpo announced a 100 MW swap backed by the 220 MW Hidden Lakes battery. Check the settlement formula and the rights to the remaining capacity before attributing a fixed payment to the whole site.',
			'GridStor 与 Axpo 另签互换协议，220 MW 的 Hidden Lakes 电站只为其中 100 MW 提供支持。须核对结算公式和剩余容量权益，不能把整站收入都算成固定款。',
		],
		lesson: 'toll',
	},
	caiso: {
		status: 'operation',
		kind: 'toll',
		title: ['A full toll sells more rights than an adequacy contract', '整站包租比单卖充裕度多交出了什么？'],
		deal: 'Pome · MN8 Energy × Sonoma Clean Power',
		terms: [
			'MN8 reported commercial operation in late 2025. Sonoma Clean Power contracted all 100 MW / 400 MWh for ten years and controls dispatch into CAISO.',
			'MN8 披露电站于 2025 年底投运。Sonoma Clean Power 包租全部 100 MW / 400 MWh，期限十年，并负责在 CAISO 调度。',
		],
		owner: [
			'The owner can collect negotiated payments instead of managing daily trading. A buyer that controls the battery may also keep the resulting energy margin.',
			'业主可以按约收款，省去每天择时交易。买方取得调度权后，也可能拿走相应的电量价差。',
		],
		risk: [
			'Resource Adequacy alone can leave trading rights with the seller. A full toll may transfer them. Replacement capacity and state-of-charge failures can be costly.',
			'单卖资源充裕度时，交易权可能还在业主手里。整站包租则可能交出。缺电量或需要购买替代容量时，成本可能很高。',
		],
		proof: [
			'Map Resource Adequacy rights, scheduling control, charging costs and replacement obligations to the same hours. Verify deliverability at the node.',
			'把充裕度权益、调度权、充电费和替代责任逐时对齐，再核实节点可交付能力。',
		],
		sources: [
			{
				label: 'MN8 Energy',
				date: '2026-05-19',
				url: 'https://mn8.com/mn8-energy-brings-100-mw-400-mwh-battery-storage-project-online-in-southern-california/',
			},
		],
		lesson: 'toll',
	},
	fi: {
		status: 'signed',
		kind: 'floor',
		title: ['Protect the downside and share the upside', '保底能托住多少，超额又能留多少？'],
		deal: 'Nala Vuolijoki · Nala Renewables × InCommodities',
		terms: [
			'The 125 MW / 250 MWh project has a seven-year floor plus profit share. Commercial operation is expected in early 2028. The floor price and split were not disclosed.',
			'该 125 MW / 250 MWh 项目签下七年保底加利润分成，预计 2028 年初投运。公告未列保底价格或分成比例。',
		],
		owner: [
			'A top-up can cushion weak reserve prices. When markets recover, the owner shares the extra profit. Establish whether fees are deducted before testing the floor.',
			'备用价格下跌时，补差能缓冲损失。市场回暖时，业主要分享额外利润。先问保底是扣费前还是扣费后计算。',
		],
		risk: [
			'Lost qualification or battery downtime may suspend protection. A revenue floor still leaves the owner paying site costs and debt service.',
			'失去备用资格或停机，保护可能暂停。保底保的是约定口径的收入，运营成本和本息仍要支付。',
		],
		proof: [
			'Verify qualifying hours, the settlement period and any catch-up from later profits. Compare a missed qualification window with the debt payment dates.',
			'核对合格小时、结算周期及日后利润是否要回补。把错过认证窗口的情景与还款日逐一对照。',
		],
		sources: [
			{
				label: 'InCommodities',
				date: '2026-11-20',
				url: 'https://incommodities.com/press-release/incommodities-asset-management-signs-long-term-bess-agreement-nala-renewables',
			},
			{
				label: 'Statkraft',
				date: '2026-02-25',
				url: 'https://www.statkraft.com/newsroom/news-and-stories/2026/statkraft-signs-contract-with-OX2-to-optimize-large-scale-batteries-in-finland/',
			},
		],
		contrast: [
			'Statkraft also disclosed a seven-year floor for two OX2 sites from 2028. Neither announcement validates the floor assumed for the selected investment.',
			'Statkraft 另披露为 OX2 两站自 2028 年起提供七年保底。两份公告都不能证明本页假设的保底价。',
		],
	},
	ca_on: {
		status: 'award',
		kind: 'service',
		title: ['The contracted output can be smaller than nameplate', '按承诺功率收钱，装机容量只是起点'],
		deal: 'Eagle Lake First Nation × Neoen · IESO LT2',
		terms: [
			'IESO awarded a 20-year capacity contract for 190 MW over eight hours. The proposed Ontario battery is rated 200 MW / 1,600 MWh.',
			'安大略省 IESO 授予二十年容量合同，要求连续八小时提供 190 MW。拟建电站装机为 200 MW / 1,600 MWh。',
		],
		owner: [
			'The owner can plan around a capacity payment if it meets the tests. Extra nameplate capacity can provide a buffer as cells age.',
			'通过交付测试后，业主可以依靠容量款安排还款。多装的功率或电量可为电池老化留余地。',
		],
		risk: [
			'The buffer is not automatically free to trade. An early sale can undermine eight-hour delivery. Charging costs and replacement needs still matter.',
			'留出的余量未必可以另卖。提前放电可能影响八小时履约，购电成本和后期补容仍要算。',
		],
		proof: [
			'Match the procurement round, accredited contract volume, performance tests and treatment of market receipts. Review the cost of maintaining duration.',
			'按采购轮次查合同功率、履约测试和市场收入抵扣方式，核算逐年保持时长的补容成本。',
		],
		sources: [
			{
				label: 'Neoen Canada',
				date: '2026-06-23',
				url: 'https://canada.neoen.com/neoen-and-eagle-lake-first-nation-awarded-a-20-year-contract-for-a-new-8-hour-battery-in-ontario/non-classe/',
			},
			{
				label: 'IESO',
				date: '2026-06-19',
				url: 'https://www.ieso.ca/en/Sector-Participants/IESO-News/2026/06/June-18---Long-Term-2-Capacity-Stream-Results-Announced',
			},
		],
	},
	sa: {
		status: 'signed',
		kind: 'service',
		title: ['A signed storage service is not yet a price per MW', '服务协议已签，每年能收多少仍要查'],
		deal: 'Kahafah · Saudi Energy × SPPC',
		terms: [
			'Saudi Energy disclosed a 500 MW / 2,000 MWh storage services agreement with SPPC for 15 years from commercial operation. The project must be developed, financed, connected and operated.',
			'Saudi Energy 披露已与 SPPC 就 500 MW / 2,000 MWh 项目签署储能服务协议，自商运起十五年。项目方承担开发、筹资、接网和运营责任。',
		],
		owner: [
			'An identified buyer and service period make receipts easier to assess once the payment schedule is known. The contract total alone cannot determine annual net fees.',
			'知道谁付钱、付多久，拿到付款表后才好排现金流。合同总额直接除以年限，算不出业主每年的净服务费。',
		],
		risk: [
			'Late commissioning can postpone receipts. Availability deductions, replacement batteries and termination compensation can change the amount left for debt.',
			'商运延期会推迟收款。可用率扣减、换电芯支出和提前终止补偿，都可能改变能用来还债的钱。',
		],
		proof: [
			'Obtain the tariff schedule, indexation, acceptance tests, payment security and termination formula before sizing debt or quoting a return.',
			'先取得费率表、调价机制、验收条件、付款担保及解约补偿公式，再测算贷款和回报。',
		],
		sources: [
			{
				label: 'Saudi Energy',
				date: '2026-08-20',
				url: 'https://ksatools.eurolandir.com/tools/Pressreleases/GetPressRelease/?ID=8123985&companycode=sa-5110&lang=en-GB&v=new',
			},
			{
				label: 'ACWA',
				date: '2026-08-20',
				url: 'https://www.acwapower.com/en/media-center/latest-news/acwa-signs-agreements-for-6-000-mwh-of-battery-storage-in-saudi-arabia',
			},
		],
	},
	es: {
		status: 'signed',
		kind: 'swap',
		title: ['A spread hedge leaves execution risk', '锁定日前价差，实站还得做得到'],
		deal: 'Oviedo · Grenergy',
		terms: [
			'Grenergy hedged the day-ahead spread on 80% of the capacity of its 600 MWh standalone battery. The ten-year financial toll starts in January 2028.',
			'Grenergy 对这座 600 MWh 独立储能站 80% 的容量做日前价差对冲。十年期金融包租自 2028 年 1 月起算。',
		],
		owner: [
			'When the reference spread shrinks, settlement can cushion the loss. When it widens, the hedged upside goes to the buyer. The owner still has to execute the trade.',
			'参考价差收窄时，结算款可以缓冲损失。价差扩大时，已对冲部分的上行让给买方。业主仍要把交易做出来。',
		],
		risk: [
			'An unavailable charging window or worse efficiency can leave actual proceeds below the reference. Covering 80% of capacity does not fix 80% of net cash.',
			'错过低价充电窗口或效率变差，实站就可能跑输参考值。覆盖八成容量，不等于锁定八成净现金。',
		],
		proof: [
			'Request the hourly spread formula, losses and collateral schedule. Test poor execution and the gap before the hedge starts. Keep unsupported capacity revenue out.',
			'索取逐时价差公式、损耗口径和保证金表。压力测试执行偏差及对冲起算前的空档，容量款另查。',
		],
		sources: [
			{
				label: 'Grenergy · Oviedo',
				date: '2026-02-17',
				url: 'https://grenergy.eu/wp-content/uploads/2026/02/260217-hr-financial-tolling.pdf#page=1',
			},
			{
				label: 'Grenergy · Escuderos',
				date: '2026-04-27',
				url: 'https://grenergy.eu/grenergy-signs-a-12-year-financial-tolling-agreement-for-the-bess-of-its-escuderos-hybrid-project/',
			},
		],
		contrast: [
			'Escuderos has a separate 12-year battery hedge from July 2028. Its solar PPA covers the solar portion. Reconcile charging rights before combining the two.',
			'Escuderos 则自 2028 年 7 月起做十二年储能对冲。其光伏购电协议另签，须先核对充电用电归属。',
		],
		lesson: 'dayAhead',
	},
	nl: {
		status: 'signed',
		kind: 'partial',
		title: ['One grid connection, two sets of rights', '部分包租，共用一个接网口'],
		deal: 'Meeden · Royal Vopak × Vattenfall',
		terms: [
			'Vattenfall contracted access to 100 MW / 400 MWh of a planned 150 MW four-hour battery. Vopak will develop and operate the site.',
			'Vattenfall 签下拟建四小时电站中 100 MW / 400 MWh 的使用权。整站功率 150 MW，由 Vopak 开发运营。',
		],
		owner: [
			'A partial toll can secure payments on one block while leaving other capacity available for a separate strategy if the grid agreement permits.',
			'业主可把一部分容量换成合同回款，另一部分另作安排。能否自己交易，还得看电网和其他合同允许什么。',
		],
		risk: [
			'Capacity outside this toll is not necessarily free. If the grid restricts both blocks at once, delivery priority and fee deductions matter more than nominal MW.',
			'这份合同以外的功率未必空闲。若两部分同时遇到限电，实际能赚多少取决于谁优先、怎么扣款。',
		],
		proof: [
			'Obtain the transport-rights calendar, dispatch priority and curtailment compensation. Stress limited access before assigning value to the remaining hours.',
			'索取输电权时段表、调度优先级与限电补偿条款。在受限小时中先满足已售权利，再测余量价值。',
		],
		sources: [
			{
				label: 'Vattenfall',
				date: '2026-10-13',
				url: 'https://group.vattenfall.com/press-and-media/newsroom/2026/vattenfall-and-royal-vopak-team-up-to-further-integrate-renewable-energy-into-the-dutch-power-system',
			},
			{
				label: 'GIGA Storage',
				date: '2025-12-01',
				url: 'https://giga-storage.com/en/Giga-Storage-and-Vattenfall-sign-historic-100-MW-tolling-contract-for-Leopard-battery-project-in-the-Netherlands/',
			},
		],
		contrast: [
			'At Leopard, Vattenfall secured optimisation rights to 100 MW out of 300 MW. GIGA disclosed long-term fixed income for that block only.',
			'另一座 Leopard 电站将 300 MW 中的 100 MW 优化权交给 Vattenfall。GIGA 就这部分披露了长期固定收入。',
		],
	},
	gr: {
		status: 'mandate',
		kind: 'optimise',
		title: ['A hybrid trading mandate is not a subsidy', '光储联合交易，业主能留下什么？'],
		deal: 'Ioannina · HAG Energy × Capalo AI',
		terms: [
			'Capalo AI announced an optimisation and trading mandate for a 5 MW / 10 MWh battery with 4 MWp of solar. It did not disclose a minimum payment.',
			'Capalo AI 披露为 5 MW / 10 MWh 储能与 4 MWp 光伏联合项目提供优化交易服务，公告没有给出最低付款条款。',
		],
		owner: [
			'A single desk can weigh selling solar now against storing it for later. The owner benefits only if the later sale covers foregone solar proceeds, losses and fees.',
			'同一团队决定光伏现在卖还是存后再卖。晚间收入超过放弃的光伏收入、损耗和服务费，业主才有增益。',
		],
		risk: [
			'Shared export limits or a solar contract may restrict dispatch. A hybrid trading mandate proves neither standalone economics nor entitlement to state support.',
			'共用出线额度或光伏合同都可能限制调度。光储代运营不能证明独立储能的收益，更不能证明已取得政府支持。',
		],
		proof: [
			'Check metering, the solar supply agreement and net settlements. Require a separate award before crediting any support.',
			'查分表计量、光伏供电协议和净结算单。若主张支持款，另查中标书及抵扣安排。',
		],
		sources: [
			{
				label: 'Capalo AI',
				date: '2026-06-19',
				url: 'https://capaloai.com/news/capalo-ai-enters-greece-with-a-res-aggregator-license-and-its-first-optimization-agreement-in-the-market/',
			},
		],
	},
	pt: {
		status: 'tender',
		kind: 'service',
		title: ['A local grid call pays for flexibility in a specific place', '配网按地点和时段购买调节能力'],
		deal: 'E-REDES · FIRMe 2.0',
		terms: [
			'Portugal’s second flexibility tender invited bids to adjust demand or injection. E-REDES specified two-year contracts from January 2026. Battery owners can register as providers.',
			'葡萄牙第二轮配网灵活性招标征集调整用电或注入功率的报价。E-REDES 列明合同自 2026 年 1 月起为期两年，电池业主可注册为服务商。',
		],
		owner: [
			'An eligible site can bid for local network services and earn under the accepted terms. Test whether reserving power is worth more than the trade it displaces.',
			'符合条件的站点可竞标本地服务，按获接受的条款收款。先比较为配网留出功率的收入和放弃交易的机会成本。',
		],
		risk: [
			'A tender is not a site award. An injection reservation alone does not secure a buyer or the right to charge when prices are low.',
			'招标不代表本站中标。即使拿到送出容量预留，也不保证有人买服务，更不保证低价时可以充电。',
		],
		proof: [
			'Require the eligible zone, signed service order, baseline, metering test and payment rules. Reprice uncontracted years using only feasible trading windows.',
			'查适用区域、已签服务单、基线、计量测试和付款规则。未签约年份按实际能交易的时段估算。',
		],
		sources: [
			{
				label: 'E-REDES · FIRMe 2.0',
				date: '2025-08-13',
				url: 'https://www.e-redes.pt/pt-pt/noticias/2025/08/13/firme-20-abertura-de-2a-vaga-de-leiloes-de-flexibilidade-local',
			},
			{
				label: 'E-REDES · FIRMe',
				date: OFFTAKE_REVIEW,
				checked: true,
				url: 'https://www.e-redes.pt/pt-pt/transicao-energetica/inovacao-e-desenvolvimento/firme',
			},
			{
				label: 'Diário da República',
				date: '2026-10-29',
				url: 'https://diariodarepublica.pt/dr/detalhe/despacho/13287-a-2026-1188877643',
			},
		],
		contrast: [
			'Portugal’s separate 2026 auction for standalone storage concerns reservation of grid injection capacity. An access right and a paid service need separate evidence.',
			'葡萄牙 2026 年另有独立储能送出容量预留拍卖。接网权与有偿服务须分别举证。',
		],
	},
	cl: {
		status: 'operation',
		kind: 'delivery',
		title: ['One buyer wants energy, another wants control', '一个客户买电，另一个买使用权'],
		deal: 'Estepa Solar · Atlas × Codelco × Colbún',
		terms: [
			'Atlas reports a round-the-clock renewable supply agreement with Codelco and storage capacity managed by Colbún at the same Chilean hybrid facility.',
			'Atlas 披露，智利 Estepa 光储项目按购电协议向 Codelco 全天供电，同时向 Colbún 提供由其调度的储能容量。',
		],
		owner: [
			'The owner can sell a delivery profile and allocate separate capacity rights. Cash depends on delivering the energy sold and keeping the other buyer’s block available.',
			'业主可以卖约定时段的电，也能另划容量给另一位买方。前者要按时交电，后者要确保买方有电池可调。',
		],
		risk: [
			'If solar output falls or transmission is constrained, replacement power may be expensive. The same MWh cannot satisfy both buyers at the same time.',
			'光伏出力不足或输电受阻时，补买电量可能很贵。同一度电不能在同一时刻同时交给两个买家。',
		],
		proof: [
			'Trace hourly obligations, settlement nodes and priority between buyers. Stress replacement costs before adding any separate variable capacity payment.',
			'逐时核对交付义务、结算节点和两位买方的优先顺序。先压力测试补电成本，再核对浮动功率款归属。',
		],
		sources: [
			{
				label: 'Atlas Renewable Energy',
				date: '2026-10-13',
				url: 'https://atlasrenewableenergy.com/es/news-and-insights/estepa-solar-redefine-el-suministro-energetico-energia-limpia-24-7-para-codelco-y-almacenamiento-para-colbun/',
			},
			{
				label: 'Grenergy',
				date: '2026-06-30',
				url: 'https://grenergy.eu/grenergy-signs-a-1-twh-per-year-night-time-ppa-for-15-years/',
			},
		],
		contrast: [
			'Grenergy separately disclosed a 15-year Chilean PPA for 1 TWh a year outside solar hours. It illustrates the obligation to deliver energy, distinct from leasing dispatch rights.',
			'Grenergy 在智利另披露十五年非光照时段购电协议，每年交付 1 TWh。这里承诺交的是电量，和出租调度权的责任不同。',
		],
	},
	se: {
		status: 'mandate',
		kind: 'optimise',
		title: ['Who bears the risk when reserve prices fall?', '调频报价跌了，谁承担损失？'],
		deal: 'Ånge · Centrica Energy × Ånge Storage Solutions',
		terms: [
			'Centrica agreed to trade the 70 MW / 160 MWh battery across wholesale and ancillary markets in SE2. Its announcement describes optimisation without specifying a payment floor.',
			'Centrica 为 SE2 区的 70 MW / 160 MWh 电站提供批发及辅助服务交易。公告披露了优化委托，未列明保底金额。',
		],
		owner: [
			'The owner can switch between energy and reserves through one trading desk. Actual receipts depend on awarded hours and fees.',
			'业主可以通过同一团队在电量与备用之间做选择。最终拿多少钱，看实际中标小时和费用。',
		],
		risk: [
			'A clever bid cannot create reserve demand. An SE2 operating mandate says little about the clearing price or connection rights for an SE3 site.',
			'报价再好也创造不了备用需求。SE2 的代运营协议无法证明 SE3 站点的出清价和接网权。',
		],
		proof: [
			'Obtain local prequalification, two-way limits and the trader’s net statements. Reconcile reserve headroom against energy bids in the same hours.',
			'查目标区预认证、双向接入限额和交易净结算单，逐时核对为调频预留的功率与电量报价是否冲突。',
		],
		sources: [
			{
				label: 'Centrica Energy',
				date: OFFTAKE_REVIEW,
				checked: true,
				url: 'https://centricaenergy.com/media-centre/centrica-energy-delta-capacity-and-wood-co-sign-optimisation-agreement-for-70-mw-160-mwh-bess-in-sweden/',
			},
		],
	},
	dk: {
		status: 'mandate',
		kind: 'optimise',
		title: ['Shared export capacity changes the trade', '共用出线时，多卖一度电要放弃什么？'],
		deal: 'Agersted · European Energy × Danske Commodities',
		terms: [
			'Danske Commodities and European Energy agreed to optimise 30 MWp of solar together with a 10 MW / 40 MWh battery in Denmark.',
			'Danske Commodities 与 European Energy 签约，联合优化丹麦 30 MWp 光伏和 10 MW / 40 MWh 电池。',
		],
		owner: [
			'Storing surplus solar for later can improve proceeds at a shared connection. Deduct the solar sale forgone, losses and trading charges.',
			'把富余光伏移到更值钱的时段卖，可能增加同一接网口的收入。要扣掉本可直接卖电的收入、损耗和交易费。',
		],
		risk: [
			'Grid access can be occupied by solar just when the battery needs to export. A joint trading mandate cannot establish a fixed payment for standalone storage.',
			'电池打算放电时，光伏可能正占用出线。光储联合交易协议不能证明独立储能有固定回款。',
		],
		proof: [
			'Request hourly import and export limits, the dispatch priority and a settlement split. Match reserve eligibility to the actual Danish bidding zone.',
			'查逐时进出线限额、调度优先级和收入分账。按实际所在的 DK1 或 DK2 区核对备用资格。',
		],
		sources: [
			{
				label: 'Danske Commodities',
				date: '2026-07-28',
				url: 'https://danskecommodities.com/media/press/european-energy-and-danske-commodities-sign-agreement-to-optimise-co-located-solar-and-battery-park',
			},
		],
	},
	fr: {
		status: 'signed',
		kind: 'floor',
		title: ['A floor protects revenue before site costs', '保底之后，还要扣掉哪些钱？'],
		deal: 'Valdivienne · ZE Energy × GazelEnergie',
		terms: [
			'GazelEnergie confirms a long-term agreement. ZE Energy describes a floor with upside sharing for the 70 MW / 282 MWh battery, expected online in late 2028. Check the signed schedule for the price and split.',
			'GazelEnergie 已确认签署长约。ZE Energy 披露，这座 70 MW / 282 MWh 电站采用保底加超额分成，预计 2028 年底投运。底价和分成比例须查合同。',
		],
		owner: [
			'A top-up can limit a bad year’s revenue loss. The owner gives away some of the upside in a strong year and must still fund operating costs.',
			'差年景可用补款减少收入损失。好年景要分出部分增收，固定运维费仍由项目支付。',
		],
		risk: [
			'If connection is delayed, protection may start late. A floor on eligible trades does not guarantee a reserve award every hour.',
			'接网晚了，保护可能延后。保底如果只覆盖合格交易，就不能保证电站每小时都中标。',
		],
		proof: [
			'Obtain the signed formula, shared-substation limits and actual reserve settlements. Separate the floor from the single-product screen below.',
			'查签署版公式、共用变电站限额和真实备用结算单。保底与单项调频测算要分开核对。',
		],
		sources: [
			{
				label: 'GazelEnergie',
				date: OFFTAKE_REVIEW,
				checked: true,
				url: 'https://fr.linkedin.com/posts/gazelenergie_cp-gazelenergie-activity-7536716350740922370-ZvT9',
			},
			{
				label: 'ZE Energy · Euro-Énergie',
				date: '2026-12-10',
				url: 'https://www.euro-energie.com/stockage-ze-energy-securise-les-revenus-de-sa-batterie-de-4-heures-dans-la-vienne-avec-gazelenergie-n-12658',
			},
			{
				label: 'pv magazine France',
				date: '2026-12-21',
				url: 'https://www.pv-magazine.fr/2026/12/21/ze-energy-securise-les-revenus-de-sa-batterie-de-quatre-heures-dans-la-vienne-avec-gazelenergie/',
			},
		],
	},
	nz: {
		status: 'signed',
		kind: 'service',
		title: ['What is a reduction in peak demand worth?', '电网买的是高峰时少用多少电'],
		deal: 'Te Puke · Transpower × Fisik Energy',
		terms: [
			'Transpower signed an agreement for batteries at commercial and industrial sites around Te Puke. Fisik Energy will use stored energy to cut peak demand on the local grid. The first units were targeted for early 2027.',
			'Transpower 与 Fisik Energy 签约，在 Te Puke 一带工商业场所配置电池。高峰时改用储存的电，减轻电网负荷。首批设备计划于 2027 年初安装。',
		],
		owner: [
			'A local contract may monetise demand reduction. Separate the service payment from savings on customer bills and confirm how each is shared with the battery owner.',
			'削峰有机会换来服务收入，客户还可能节省电费。两笔钱分别归谁、业主分到多少，要看结算条款。',
		],
		risk: [
			'The announcement discloses no fee or term for this service. Reserving energy can displace a profitable trade. The arrangement cannot establish a guaranteed rent for the grid-scale model.',
			'公告未披露服务费及期限。为高峰留电可能错过一笔好交易。工商业削峰合同不能证明大型独立电站有保底租金。',
		],
		proof: [
			'Verify locality, baseline, metering, cancellation and the right to trade during calls. Test energy-only cash if the local service ends.',
			'核对地点、基线、计量、取消条款和调用期间的交易权。假设服务停止，只靠电量交易还能否覆盖支出。',
		],
		sources: [
			{
				label: 'Transpower',
				date: '2026-12-14',
				url: 'https://www.transpower.co.nz/news/transpower-signs-deal-innovative-solution-enable-western-bay-plenty-electrification',
			},
			{
				label: 'Orion',
				date: '2025-03-13',
				url: 'https://www.oriongroup.co.nz/our-story/the-latest/lincoln-flex-update',
			},
		],
		contrast: [
			'The separate Lincoln Flex pilot ended early. Orion reported that the partners could not easily reach the winter 2025 target of 500 kW. Test what happens if sites drop out.',
			'另一个 Lincoln Flex 试点因难以达到 2025 年冬季 500 kW 的目标而提前结束。签约前要测参与站点退出后的收入缺口。',
		],
	},
	'nem-sub5': {
		status: 'operation',
		kind: 'optimise',
		title: ['What is left after aggregation and network charges?', '扣除聚合费和配网费用，业主能留下多少钱？'],
		deal: 'Narrabri · Geni.Energy × Acacia Energy',
		terms: [
			'Acacia trades a 100 kW / 500 kWh community battery in New South Wales. Its general aggregation service allocates revenue by portfolio share. Confirm the actual allocation and fees in the site agreement.',
			'Acacia 为新南威尔士州一座 100 kW / 500 kWh 社区电池做交易。其公开聚合服务按客户在组合中的份额分账。该站实际分配和收费须查协议。',
		],
		owner: [
			'The aggregator settles with AEMO and pays the owner its share. Reconcile that share with metered energy, charging costs, network fees and the aggregator’s deduction.',
			'聚合商先向市场运营商 AEMO 结算，再向业主分账。拿分账单和电表核对，查清购电、配网和聚合费用已经扣了哪些。',
		],
		risk: [
			'Feeder limits can block charging or sales. A share of trading revenue is variable. Use South Australian connection limits and charges for this study.',
			'分得多少随交易结果变。馈线限额可能让电站错过低价充电和高价放电。南澳项目另按当地接入限额与费率核算。',
		],
		proof: [
			'Obtain the aggregator agreement, meter settlement, network tariff and time-varying limits. Check service registration separately before relying on any added fee.',
			'索取聚合协议、电表结算单、配网费率及时变限额。要再计入其他服务费，另查相应注册资格。',
		],
		sources: [
			{
				label: 'Acacia · Geni.Energy',
				date: OFFTAKE_REVIEW,
				checked: true,
				url: 'https://acaciaenergy.com.au/projects/geni-energy',
			},
			{
				label: 'Acacia · PowerXchange',
				date: OFFTAKE_REVIEW,
				checked: true,
				url: 'https://acaciaenergy.com.au/solutions/battery-aggregation-services/',
			},
			{
				label: 'pv magazine Australia',
				date: '2026-07-22',
				url: 'https://www.pv-magazine-australia.com/2026/07/22/south-australia-developer-brings-first-grid-scale-battery-online/',
			},
		],
		contrast: [
			'South Australia’s Strathalbyn battery uses OptiGrid to optimise bids. At 5 MW it sits on the boundary, outside this sub-5 MW screen. Automation alone establishes neither a payment floor nor an exemption.',
			'南澳 Strathalbyn 站借助 OptiGrid 优化报价。该站正好 5 MW，本专题只看低于 5 MW 的项目。自动报价既不承诺保底，也不能证明注册豁免。',
		],
	},
};
