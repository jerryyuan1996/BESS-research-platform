// One preview per local research chapter. The full analysis is loaded on selection.
export const REVENUE_SUMMARIES = {
	"gb": {
		"capacity": [
			"The Capacity Market pays for dependable MW. Check who keeps the fee under the toll.",
			"容量市场为可靠出力付费。包租合同决定容量费归属。"
		],
		"energy": [
			"Sell into stronger hours after charging costs, losses and wear. Check dispatch rights first.",
			"扣除购电、损耗和折旧后再计算高价时段的收益，先确认调度权。"
		],
		"services": [
			"NESO pays for accepted services. Compare awards by product, interval and location.",
			"按产品、时段和位置核对 NESO 接受的服务和实际中标收入。"
		],
		"duration": [
			"Longer delivery may protect capacity credit or extend sales. Price the last two hours separately.",
			"更长时长有助于保住容量认证或延长售电时间，单独核算最后两小时的收益。"
		]
	},
	"pl": {
		"capacity": [
			"PSE capacity income depends on the award year, credited MW and deductions for aid.",
			"PSE 容量费取决于中标年度、认可功率和补助抵扣。"
		],
		"energy": [
			"Shift midday solar into the evening. New grant-backed batteries compete for the same spread.",
			"把午间光伏移到晚高峰出售，获补助的新电池也会争抢同一段价差。"
		],
		"services": [
			"Compare eligible bids with PSE purchases as new sites qualify. Keep availability and activation separate.",
			"新站取得资格后，对比合格报价和 PSE 采购量，分开核算待命费与调用费。"
		],
		"duration": [
			"Compare two and four hours after reserve prices weaken. Use the accreditation for the actual auction.",
			"在备用价格走弱时对比两小时和四小时方案，采用对应拍卖的容量认定率。"
		]
	},
	"fi": {
		"capacity": [
			"A private floor can cover weak trading periods. Check exclusions, expiry and the buyer’s credit.",
			"私人保底合同能缓冲交易低谷，核实除外条款、到期日和对手方信用。"
		],
		"energy": [
			"Wind errors and winter load shape prices. Check how much margin depends on a few extreme days.",
			"风电偏差与冬季负荷影响价差，核算极端行情贡献了多少利润。"
		],
		"services": [
			"Fingrid procures several products. Compare hourly awards and activation cash against imports and new bids.",
			"Fingrid 分品种采购，结合进口和新增报价比较逐时中标与激活收入。"
		],
		"duration": [
			"Extra energy lets a site hold reserves through longer calls. Include the value of missed spot trades.",
			"增加电量能延长备用交付时间，也要计入为此放弃的现货利润。"
		]
	},
	"it": {
		"capacity": [
			"Terna buys capacity in credited MW and MACSE storage in usable MWh. Price each award on its own terms.",
			"Terna 容量合同按认可功率付费，MACSE 按可用电量付费，各按实际中标条款计价。"
		],
		"energy": [
			"Zonal prices reward moving surplus solar. Trade only the energy left after contracted dispatch.",
			"分区价差为光伏移峰带来机会，仅交易履行调度合同后剩余的电量。"
		],
		"services": [
			"Terna pays for eligible balancing. Check how much of the margin the MACSE contract leaves with the owner.",
			"Terna 为合格平衡服务付费，核对 MACSE 合同让业主保留的利润比例。"
		],
		"duration": [
			"Usable MWh must survive degradation. Compare the cost of extra cells with the delivery penalty avoided.",
			"可用电量要经得起衰减，对比新增电芯成本与避免的交付罚款。"
		]
	},
	"de": {
		"capacity": [
			"Count a capacity payment only on accredited MW with a qualifying award. Test grid charges separately.",
			"仅按已中标的认可功率计算容量费，另行核对网费。"
		],
		"energy": [
			"Solar depresses midday prices. More batteries can narrow the intraday spread before commissioning.",
			"光伏压低午间电价，更多电池投运可能提前压缩日内价差。"
		],
		"services": [
			"Reserve prices depend on qualified supply and cleared bids. Deduct the value of withheld trading capacity.",
			"备用收入取决于合格供给和中标情况，扣除预留容量放弃的交易利润。"
		],
		"duration": [
			"Compare short and long designs under the same import limit and contracted withdrawal charge.",
			"在相同取电上限和合同容量费下比较长短时方案。"
		]
	},
	"es": {
		"capacity": [
			"The mainland capacity mechanism pays awarded availability. Check compatibility with grants before stacking.",
			"本土容量机制按中标可用容量付费，叠加补助前核实兼容性。"
		],
		"energy": [
			"Daytime solar creates cheap charging. Reservoirs and competing batteries can flatten evening prices.",
			"白天光伏提供低价电量，水库蓄水和其他电池可能压低晚间电价。"
		],
		"services": [
			"The system operator buys balancing. Test awards against the export headroom left at a shared connection.",
			"系统运营商采购平衡服务，按共用接网点剩余的送电能力核实可兑现收入。"
		],
		"duration": [
			"Test hours three and four against a wet year, a later start and more competing storage.",
			"在丰水年、投产推迟和竞争加剧的情景下核算第三和第四小时。"
		]
	},
	"nl": {
		"capacity": [
			"A tenant can pay fixed rent. Check who covers peak tariffs and restricted-hour deductions.",
			"承租方可支付固定租金，核实峰值网费和受限时段扣款由谁承担。"
		],
		"energy": [
			"Compare tariff savings with the best trades lost when import access is restricted.",
			"对比节省的网费和限制取电时错过的高利润交易。"
		],
		"services": [
			"Congestion relief earns cash only for the requested direction, location and hours. Check activation rights.",
			"拥堵管理收入取决于指定方向、地点和时段，核对实际调用权。"
		],
		"duration": [
			"Size storage to the hours the site can actually recharge. A longer battery cannot recover a blocked import.",
			"按实际可补电的小时数定容量，增加时长无法解除取电限制。"
		]
	},
	"ro": {
		"capacity": [
			"A grant lowers upfront cost. Only a transferable payment guarantee can protect a weak operating year.",
			"补助降低前期成本，低收入年份的现金保障要看可转让的付款保证。"
		],
		"energy": [
			"Thermal retirements can widen evening spreads. Hydro and neighbouring imports can close them.",
			"火电退出可能拉大晚间价差，水电和周边进口也能填补缺口。"
		],
		"services": [
			"Track qualified MW and reserve awards as new sites finish testing. Deduct imbalance charges.",
			"跟踪测试完成后的合格功率与备用中标量，扣除偏差费用。"
		],
		"duration": [
			"A crowded two-hour fleet competes for short calls. Test whether longer evening sales cover extra cells.",
			"两小时电池集中争抢短时调用，测算延长晚间售电能否收回额外电芯成本。"
		]
	},
	"ie": {
		"capacity": [
			"The long-duration service rewards avoided curtailment. Count capacity awards only where obligations fit.",
			"长时服务为减少弃风付费，容量合同仅在义务兼容时才可叠加。"
		],
		"energy": [
			"All-island prices reward charging during wind surpluses if the site can export at the next peak.",
			"在全岛市场，风电富余时充电要能赶在下一次高峰送出才有收益。"
		],
		"services": [
			"Competitive procurement can reset reserve income. Separate old tariff receipts from future auction awards.",
			"竞争采购可能重定备用价格，将原费率收入与今后拍卖中标收入分列。"
		],
		"duration": [
			"The long-duration service needs at least four hours and two-way access. Check what each extra hour unlocks.",
			"长时服务要求至少四小时和双向接网，核对每多一小时能带来的收入。"
		]
	},
	"pt": {
		"capacity": [
			"Value signed payments only. A grid award secures access and carries costs before the first sale.",
			"固定收入只认已签合同，接网中标带来权利也带来售电前的成本。"
		],
		"energy": [
			"Compare local charging and selling hours with Spain. Common Iberian prices can duplicate portfolio risk.",
			"对照西班牙与葡萄牙的买卖时段，伊比利亚共同电价可能让组合风险重叠。"
		],
		"services": [
			"Check balancing eligibility and network limits in both directions before committing spare MW.",
			"申报剩余功率前核实平衡服务资格和双向网络限制。"
		],
		"duration": [
			"Use granted active MW to size four hours. A missed charge can also cancel the evening sale.",
			"按获批有功功率配置四小时储能，错过充电也可能失去晚间销售。"
		]
	},
	"gr": {
		"capacity": [
			"Adjust market receipts once for annual support settlement. Deduct inherited repayments from the purchase price.",
			"市场收入只做一次年度支持结算调整，收购价需扣除承接的退款责任。"
		],
		"energy": [
			"Cheap solar matters when charging is permitted and evening imports leave a spread.",
			"只有允许充电、晚间进口仍留下价差时，低价光伏才有交易价值。"
		],
		"services": [
			"Verify the plant’s accepted balancing bids and retained cash after its support settlement.",
			"核实本站平衡服务中标与支持机制结算后留存的收入。"
		],
		"duration": [
			"The extra two hours must earn through dispatch and settlement. Compare the grant per usable MWh.",
			"延长的两小时要靠调度和结算赚钱，按可用电量比较单位补助。"
		]
	},
	"wa": {
		"capacity": [
			"Peak capacity credits drive payment. Check the assigned credits and delivery year before adding flexibility income.",
			"峰时容量认证决定收入，加入灵活性收入前核实认定量和交付年度。"
		],
		"energy": [
			"Afternoon solar and the evening peak create a spread. Preserve energy for the capacity obligation.",
			"午后光伏和晚高峰形成价差，先为容量义务保留电量。"
		],
		"services": [
			"FCESS rewards eligible frequency services. Reserve headroom and compare awards with the energy trade forgone.",
			"FCESS 为合格调频服务付费，预留调节空间并对比放弃的电能量交易。"
		],
		"duration": [
			"Compare seven and eight hours against cohort rules. Extra energy can protect credits as cells age.",
			"按对应批次规则比较七小时与八小时，额外电量有助于衰减后保住容量认证。"
		]
	},
	"nem": {
		"capacity": [
			"State support and private contracts have different payment tests. Verify the site’s signed winter obligations.",
			"州支持与私人合同的付款条件不同，核对站点已签的冬季义务。"
		],
		"energy": [
			"Compare evening export rights and realised spreads in each state. A shared solar connection can cap sales.",
			"逐州比较晚间送电权和实际价差，共用光伏接网点可能限制售电。"
		],
		"services": [
			"FCAS and energy compete for the same power. Reconcile enablement and dispatch in each interval.",
			"FCAS 与电能量共用功率，逐时段核实可用容量和实际调度。"
		],
		"duration": [
			"Longer winter peaks may reward more hours. Check recharge windows and competing pumped hydro.",
			"冬季高峰拉长可能有利于长时储能，核对补电窗口和抽蓄竞争。"
		]
	},
	"ca_on": {
		"capacity": [
			"IESO contracts pay for eligible availability. Deduct failed tests and unavailable days.",
			"IESO 合同为符合条件的可用容量付费，扣除测试未通过和不可用天数。"
		],
		"energy": [
			"Check which Ontario trading receipts the project retains after its contracted bidding duties.",
			"核对履行合同报价义务后，安大略项目能保留的交易收益。"
		],
		"services": [
			"Count operating reserve only for qualified MW still free after contracted commitments.",
			"只有履行合同后仍可用且具备资格的功率，才能计入运行备用。"
		],
		"duration": [
			"The first procurement window required eight hours at the connection point. Allow for ageing and losses.",
			"首轮采购要求接网点交付八小时，计入老化和损耗。"
		]
	},
	"caiso": {
		"capacity": [
			"Load-serving entities buy resource adequacy by month and area. Reconcile local MW and penalties.",
			"负荷服务商按月份和地区购买充裕度，核实本地认可功率与罚款。"
		],
		"energy": [
			"Shift midday solar to evening prices within the dispatch rights retained by the owner.",
			"在业主保留的调度权内，把午间光伏移至晚高峰出售。"
		],
		"services": [
			"Battery competition limits regulation upside. Check awards and state of charge against energy commitments.",
			"电池竞争限制调频收益，结合能量承诺核实中标和荷电状态。"
		],
		"duration": [
			"A four-hour battery needs to recharge between consecutive hot evenings to keep its capacity fee.",
			"连续高温的晚高峰之间，四小时电池必须及时补电才能保住容量费。"
		]
	},
	"pjm": {
		"capacity": [
			"PJM pays cleared, accredited MW for a delivery year. Falling credit can offset a higher price.",
			"PJM 按交付年度的认可中标功率付款，认定率下降可能抵消涨价。"
		],
		"energy": [
			"Site-level nodal spreads determine trading cash after charging costs and losses.",
			"站点节点价差扣除购电和损耗后决定交易现金流。"
		],
		"services": [
			"Regulation and reserve depend on qualification and cleared service. Avoid overlapping dispatch commitments.",
			"调频和备用取决于资格和中标情况，避免与其他调度义务重叠。"
		],
		"duration": [
			"Test the credited gain from four to eight hours against extra cells and longer peak exposure.",
			"比较四小时延至八小时的认证增量、额外电芯成本和长高峰风险。"
		]
	},
	"ercot": {
		"capacity": [
			"A signed toll or hedge can secure cash. The energy-only market offers no general capacity cheque.",
			"固定收入取决于已签包租或对冲合同，纯电能量市场没有普遍容量费。"
		],
		"energy": [
			"Compare morning and evening sales at one node. A profitable second cycle needs cheap midday charging.",
			"逐节点比较早晚售电收益，第二次循环需要低价午间补电。"
		],
		"services": [
			"Energy and reserves clear together. Check how greater battery supply changes the value of headroom.",
			"电能量和备用联合出清，核查新增电池对预留容量价值的影响。"
		],
		"duration": [
			"A longer discharge competes with a second shorter cycle. Include wear and lost reserve fees.",
			"长时放电与两次短循环相互竞争，计入损耗和放弃的备用费。"
		]
	},
	"cl": {
		"capacity": [
			"Use the final capacity settlement and the share retained under the supply contract.",
			"以最终容量结算和供电合同下业主保留的份额为准。"
		],
		"energy": [
			"Use the same bus for midday purchases and evening sales. Check when new transmission changes prices.",
			"按同一母线计算午间买入和晚间卖出，核实新输电线路何时改变价格。"
		],
		"services": [
			"Only qualified, instructed services can support a separate payment. Check the supply contract for pass-through.",
			"单列服务收入需核对资格和调度指令，再确认供电合同的转付安排。"
		],
		"duration": [
			"The fifth hour gains little initial capacity credit. Late-evening energy sales must fund most of it.",
			"第五小时增加的初始容量认证有限，大部分成本要靠晚间后段售电回收。"
		]
	},
	"jp_tokyo": {
		"capacity": [
			"A long-term auction can secure receipts. Reconcile the required refund of other earnings.",
			"长期拍卖能锁定收入，按合同核算其他收益返还。"
		],
		"energy": [
			"New data-centre demand can raise the cost of recharging before evening prices improve.",
			"数据中心负荷增加可能先抬高补电成本，晚间售价随后才改善。"
		],
		"services": [
			"National price caps constrain the upside. Use Tokyo’s actual balancing awards.",
			"全国限价约束收益上限，以东京实际平衡服务中标为准。"
		],
		"duration": [
			"Compare six and nine hours after degradation and the cost of finding enough cheap charging intervals.",
			"计入衰减与低价补电窗口不足的成本后，对比六小时和九小时。"
		]
	},
	"jp_kyushu": {
		"capacity": [
			"Long-term auction fees come with obligations to return eligible market earnings.",
			"长期拍卖收入附带返还合格市场收益的义务。"
		],
		"energy": [
			"Cheap spring solar pays only if the site can charge during curtailment and sell later.",
			"只有在限发时能充电、之后能卖出，春季低价光伏才有价值。"
		],
		"services": [
			"Check Kyushu’s balancing awards against local grid restrictions and auction refunds.",
			"结合本地电网限制和拍卖返还规则核对九州平衡服务中标。"
		],
		"duration": [
			"Size the battery to sustain contracted delivery after years of cycling through the solar window.",
			"按多年光伏时段循环后的合同交付要求确定储能容量。"
		]
	},
	"jp_hokkaido": {
		"capacity": [
			"Apply the auction fee and refund terms to the usable output the plant can maintain in winter.",
			"按冬季可持续交付的出力核算拍卖收入与返还。"
		],
		"energy": [
			"Winter peaks can reward discharge, but local import limits may block the next charge.",
			"冬季高峰有放电价值，本地取电限制却可能阻碍下一次补电。"
		],
		"services": [
			"Check Hokkaido’s cleared offers and spare energy after winter delivery commitments.",
			"核实北海道中标报价和履行冬季交付后剩余的能量。"
		],
		"duration": [
			"Replay two cold evenings with half-hourly charging limits before valuing six-hour delivery.",
			"按半小时充电上限回放两个寒冷晚高峰，再给六小时交付定价。"
		]
	},
	"sa": {
		"capacity": [
			"The buyer pays under the storage service agreement. Signed availability and deduction terms are essential.",
			"买方按储能服务合同付费，核实已签可用率和扣款条款。"
		],
		"energy": [
			"Dispatch and charging rights belong to the contract. Leave merchant income unpriced until confirmed.",
			"调度权与充电权取决于合同，确认前不为市场交易收入定价。"
		],
		"services": [
			"Grid support may be part of the service fee. Require separate payment terms before adding reserve cash.",
			"电网支持可能已包含在服务费中，取得单独付费条款后再计入备用收入。"
		],
		"duration": [
			"Test four-hour delivery in extreme heat after cooling load, losses and long-term degradation.",
			"扣除制冷负荷、损耗和长期衰减后，测试极端高温下的四小时交付。"
		]
	}
};
