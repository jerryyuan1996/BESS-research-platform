// Approximate locality coordinates, with separate traces for the AC network and inter-island HVDC.
const planning = 'https://static.transpower.co.nz/public/2026-09/FINAL%202026%20Transmission%20Planning%20Report_0.pdf';
const plan = page => ['Transpower · 2026 Transmission Planning Report · p. ' + page, planning + '#page=' + page];
const hvdc = 'https://www.transpower.co.nz/hvdc-upgrade';
const hydro = ['Meridian Energy · FY26',
	'https://www.meridianenergy.co.nz/public/Investors/Reports-and-presentations/Green-Finance/FY26-updates/Meridian-Green-Finance-Programme-Register-June-2026.pdf#page=7'];
const genesis = 'https://media.genesisenergy.co.nz/genesis/investor/2026/fy27_q1_quarterly_performance_report.pdf';
const all = ['past', 'current', 'future'];
const recent = ['current', 'future'];
const future = ['future'];

const point = (id, name, coord, kind, subtype, periods, note, investor, [source, sourceUrl], detail = {}) =>
	({ id, name, coord, kind, subtype, periods, note, investor, source, sourceUrl, size: 1, label: true, ...detail });
const route = (id, name, coords, periods, note, investor, [source, sourceUrl], detail) =>
	({ id, kind: 'route', name, endpoints: name, coords, periods, note, investor, source, sourceUrl, ...detail });

const bream = [174.46, -35.88], auckland = [174.76, -36.85], whakamaru = [175.8, -38.42];
const bunnythorpe = [175.64, -40.28], haywards = [174.98, -41.16];
const benmore = [170.2, -44.56], twizel = [170.1, -44.26], islington = [172.5, -43.54];
const roxburgh = [169.32, -45.53], invercargill = [168.35, -46.41];
const manapouri = [167.28, -45.52], tiwai = [168.38, -46.59];
const link = [benmore, [170.84, -44.01], [171.73, -43.43], [172.58, -42.75],
	[173.41, -41.89], [174.15, -41.32], [174.63, -41.3], haywards];

const points = [
	point('ruakaka', ['Ruakākā', '鲁阿卡卡'], bream, 'node', ['Northland battery', '北地大区电池'], recent,
		['Meridian opened this two-hour battery south of Whangārei in May 2025. It can shift energy between periods and enter North Island reserves.',
			'Meridian 于 2025 年 5 月在旺阿雷以南启用这座两小时电池，可跨时段交易并参与北岛备用市场。'],
		['For a second project, subtract awarded reserve MW from the power available to sell at the evening peak.',
			'评估附近第二座项目时，应从晚高峰可售功率中扣除已中标备用容量。'],
		['Meridian Energy', 'https://www.meridianenergy.co.nz/news-and-events/completion-of-ruakaka-battery-energy-storage-system'],
		{ storage: true, operatingCapacity: ['100 MW / 200 MWh', '100 MW / 200 MWh'], labelAnchor: 'end' }),

	point('auckland', ['Auckland', '奥克兰'], auckland, 'load', ['Metropolitan load', '城市负荷'], all,
		['Transpower estimates that generation south of Bombay serves about 95% of combined Auckland and Northland peak demand. Data centres could add load beyond its forecast.',
			'Transpower 估计，奥克兰与北地大区合计峰值负荷约 95% 由 Bombay 以南的电源供应。数据中心还可能带来预测以外的用电增长。'],
		['Test local peak prices against the project node. Count new data centres only once their connection and load ramp are documented.',
			'对照项目结算节点核实高峰电价。新增数据中心须有接网文件和用电爬坡计划，才能计入负荷假设。'],
		plan(113), { companies: ['Vector', 'Counties Energy', 'Transpower'],
			demandScale: ['Auckland regional peak forecast for 2026 · 2,284 MW (p. 115)', '2026 年奥克兰区域峰值负荷预测 2,284 MW（第 115 页）'],
			labelAnchor: 'start' }),

	point('glenbrook', ['Glenbrook', '格伦布鲁克'], [174.73, -37.22], 'node', ['South Auckland battery', '奥克兰南部电池'], recent,
		['Contact opened its first battery in May 2026. The neighbouring second unit would triple the site’s power if delivered on its early 2028 schedule.',
			'Contact 于 2026 年 5 月启用一期电池。相邻二期若在 2028 年初如期投运，场址总功率将增至一期的三倍。'],
		['Reprice GLN0332 after each phase. Confirm the second meter and any shared import cap before combining the two projects.',
			'每期投运后重新回放 GLN0332 价格。合并两期测算前，先查二期计量点以及两期是否共用取电上限。'],
		['Contact Energy', 'https://contact.co.nz/investor-centre/news/2026/glenbrook-ohurua-battery'],
		{ storage: true, operatingCapacity: ['100 MW · 2 h', '100 MW · 2 小时'],
			plannedCapacity: ['Additional 200 MW · early 2028 target', '计划 2028 年初新增 200 MW'], labelAnchor: 'end' }),

	point('huntly-winter', ['Huntly · 2024', '亨特利 · 2024'], [175.15, -37.55], 'generation', ['Winter gas supply', '冬季燃气保供'], ['past'],
		['In August 2024 Genesis secured up to 3.2 PJ of additional gas, mainly to let Huntly Unit 5 return to full output through October.',
			'2024 年 8 月，Genesis 新增落实最高 3.2 PJ 的天然气供应，主要用于支持亨特利 5 号机组恢复满发，供气安排持续至 10 月。'],
		['Separate the weeks before and after the fuel agreement when replaying that winter’s peak prices. A fuel shortage can raise charging costs too.',
			'回放该年冬季峰值电价时，分开比较落实燃料供应前后的各周。燃料短缺也会抬高电池充电成本。'],
		['Genesis Energy · 13 Aug 2024', 'https://media.genesisenergy.co.nz/genesis/investor/2024/additional_gas_for_huntly_power_station.pdf#page=1'],
		{ operatingCapacity: ['Unit 5 · 400 MW', '5 号机组 400 MW'] }),

	point('huntly', ['Huntly', '亨特利'], [175.15, -37.55], 'node', ['Waikato battery', '怀卡托电池'], recent,
		['Genesis lists stage one as operating in October 2026. It reports investment of NZD 135m for stage one and NZD 106m for a second battery of the same size that passed its investment decision in April.',
			'Genesis 在 2026 年 10 月报告中确认一期已运营，投资 1.35 亿新西兰元。同规模二期于 4 月通过投资决策，预算 1.06 亿新西兰元。'],
		['Compare the two scopes line by line. Add back the cost of works a new site cannot reuse when benchmarking against an expansion.',
			'逐项比较两期工程范围。用扩建成本评估新站时，应补回新站无法复用的基础设施成本。'],
		['Genesis Energy · Q1 FY27', genesis],
		{ storage: true, operatingCapacity: ['Stage 1 · 100 MW / 200 MWh', '一期 100 MW / 200 MWh'],
			plannedCapacity: ['Stage 2 · 100 MW / 200 MWh', '二期 100 MW / 200 MWh'], labelBelow: true }),

	point('waikato-options', ['Ōtorohanga', '奥托罗杭阿'], [175.21, -38.18], 'node', ['Shortlisted interconnection', '入围比选的接网方案'], future,
		['A new connection near Ōtorohanga is an alternative to Hamilton East. Transpower forecasts a rise in Waikato’s 110 kV peak from 350 MW in 2026 to 400 MW in 2032. Consultation had closed by December 2026.',
			'Ōtorohanga 附近新增接网点与 Hamilton East 方案正参与比选。Transpower 预计怀卡托 110 kV 峰值负荷将从 2026 年 350 MW 升至 2032 年 400 MW。至 2026 年 12 月征询已结束。'],
		['Check which option proceeds to the regulator before valuing relief at Hamilton or assuming a firm connection date.',
			'评估汉密尔顿供电压力缓解幅度或确定接入日期前，先确认最终提交监管审批的方案。'],
		['Transpower · Waikato', 'https://www.transpower.co.nz/projects/waikato-regional-interconnection-capacity-project'],
		{ labelAnchor: 'end', status: ['Two alternatives under review', '两套方案仍在评估'], planClassLabel: ['Shortlist', '方案比选'] }),

	point('whakamaru', ['Whakamaru', '瓦卡马鲁'], whakamaru, 'node', ['Central North Island junction', '北岛中部枢纽'], all,
		['The Wairākei ring feeds Waikato and the upper North Island. Transpower expects its 220 kV bus upgrade at Whakamaru to unlock more of the line upgrade in mid-2027.',
			'怀拉基环网向怀卡托和北岛北部供电。Transpower 预计 2027 年中完成瓦卡马鲁 220 kV 母线增容后，线路增容效果可进一步释放。'],
		['Check the bus commissioning notice and remaining constraints before extending local low-price charging hours into the forecast.',
			'把当地低价充电小时数延用到未来前，核对母线投运公告及剩余输电限制。'],
		plan(69), { labelAnchor: 'end', labelBelow: true }),

	point('tauhara', ['Tauhara', '陶哈拉'], [176.15, -38.67], 'generation', ['Geothermal generation', '地热发电'], all,
		['The Tauhara geothermal station near Taupō opened in November 2024. Sustained local output can keep supply high while demand falls overnight.',
			'陶波附近的陶哈拉地热电站于 2024 年 11 月启用。夜间负荷下降时，持续的地热出力仍可维持较高的本地供应。'],
		['Use actual dispatch during maintenance and low-load weeks to test the assumed overnight purchase price.',
			'分别回放检修周与低负荷周的实际出力，检验夜间购电价格假设。'],
		['Contact Energy', 'https://contact.co.nz/about-us/our-story/our-generation-and-power-sites/geothermal/tauhara'],
		{ operatingCapacity: ['Up to 174 MW', '最高 174 MW'] }),

	point('bunnythorpe', ['Bunnythorpe', '班尼索普'], bunnythorpe, 'node', ['Lower North Island junction', '北岛南部枢纽'], all,
		['At high Wellington demand, loss of a 220 kV bus section here can require a reduction in southbound HVDC transfers to maintain voltage stability.',
			'惠灵顿高负荷时，此处一段 220 kV 母线停运可能迫使调度降低直流南送功率，以保持电压稳定。'],
		['Separate outage-driven price spikes from normal spreads. Check reactive power commitments before using full inverter output.',
			'将停运造成的价格尖峰与常态价差分开。按变流器满功率测算前先核实无功要求。'],
		plan(62), { labelAnchor: 'end' }),

	point('haywards', ['Haywards', '海沃兹'], haywards, 'node', ['North Island converter', '北岛换流站'], all,
		['This is the northern terminal of the 350 kV link. During the dry conditions of 2024, North Island power flowed south to conserve water in South Island lakes.',
			'此处是 350 kV 跨岛直流的北端。2024 年枯水期，北岛电力南送，帮助南岛水库保存水量。'],
		['Compare same-hour prices at Haywards and the project node under both flow directions. A local battery earns its own time spread.',
			'按两个潮流方向比较海沃兹与项目节点的同时电价。单站套利只能兑现本节点的跨时段价差。'],
		['Transpower · Inter-island HVDC', 'https://www.transpower.co.nz/news/transpower-secures-cables-ship-and-installation-cook-strait-project']),

	point('islington', ['Islington', '伊斯灵顿'], islington, 'node', ['Christchurch supply', '基督城供电枢纽'], all,
		['Four 220 kV circuits from the Twizel and Livingstone area serve Islington. Three more connect Islington with Kikiwa to the north.',
			'来自 Twizel 和 Livingstone 一带的四回 220 kV 线路接入伊斯灵顿，另有三回线路向北通往 Kikiwa。'],
		['Test the winter evening peak with a southern circuit out of service. Check the local transformer limit separately from regional flows.',
			'模拟冬季晚峰南侧一回线路停运的情景，区分本地变压器限额与区域输电能力。'],
		plan(75)),

	point('benmore', ['Benmore', '本莫尔'], benmore, 'generation', ['Waitaki hydro', '怀塔基河水电'], all,
		['Six generating units at Benmore are part of the Waitaki cascade. The station’s output and the power crossing Cook Strait are separate quantities.',
			'本莫尔六台水电机组属于怀塔基河梯级电站。核算时应区分电站自身出力与跨库克海峡输送功率。'],
		['Compare storage levels with local prices in wet and dry months. Allow for competing hydro units shifting output into the same evening hours.',
			'对照丰、枯水月的库容与本地电价，考虑水电机组也可能把出力移至相同的晚高峰时段。'],
		hydro, { operatingCapacity: ['540 MW · six turbines', '540 MW · 六台机组'], labelAnchor: 'end' }),

	point('roxburgh', ['Roxburgh', '罗克斯堡'], roxburgh, 'node', ['Southland imports', '南地受电断面'], recent,
		['In Transpower’s high-load case, losing one Invercargill circuit can overload the other above roughly 760 MW of total southward flow at Roxburgh. The model includes proposed demand at North Makarewa.',
			'Transpower 在含 North Makarewa 拟建负荷的高负荷情景中测得，罗克斯堡南送总潮流超过约 760 MW 时，一回因弗卡吉尔线路停运可能使另一回过载。'],
		['Verify which loads have signed and whether the protection schemes are live. The 760 MW threshold applies to a study case across seven circuits.',
			'核实已签接网的负荷和保护装置投运状态。760 MW 是七回线路合计潮流在特定研究情景下的约束值。'],
		plan(86)),

	point('manapouri', ['Manapōuri', '马纳普里'], manapouri, 'generation', ['Fiordland hydro', '峡湾地区水电'], all,
		['Meridian lists seven units at this Southland hydro station. Taking a unit offline can reduce local supply when industrial demand remains high.',
			'Meridian 披露该水电站共有七台机组。工业负荷维持高位时，机组停运会压低南地本地供电能力。'],
		['Compare unit outage dates with import constraints and charging windows. Use metered generation to size energy purchases.',
			'将机组停运日期与受电约束和充电窗口逐一比对，按实测发电量估算可购电量。'],
		hydro, { operatingCapacity: ['850 MW · FY26 asset register', '850 MW · 2026 财年资产清单'], labelAnchor: 'end' }),

	point('tiwai', ['Tiwai Point', '蒂瓦伊角'], tiwai, 'load', ['Aluminium smelter', '电解铝负荷'], all,
		['Meridian called the largest demand-response option on 21 July 2024. Its later agreement with NZAS allowed the 100 MW or 185 MW options to take effect again from 12 April 2026.',
			'Meridian 于 2024 年 7 月 21 日调用最大档需求响应。此后与 NZAS 的协议约定，100 MW 或 185 MW 档自 2026 年 4 月 12 日起可再次生效。'],
		['Check actual curtailment notices before modelling scarcity. Industrial load reductions can displace battery dispatch for extended periods.',
			'测算供电紧张时的收益前，先核对实际减负荷通知。持续的工业减载可能减少电池放电机会。'],
		['Meridian Energy · NZAS', 'https://www.meridianenergy.co.nz/news-and-events/meridian-and-nzas-agree-50mw-reduction-for-winter-2025'],
		{ companies: ['NZAS', 'Meridian Energy'], demandScale: ['Up to 185 MW of demand response', '需求响应最高 185 MW'], labelBelow: true }),

	point('lower-south-plan', ['North Makarewa', '北马卡雷瓦'], [168.35, -46.29], 'node', ['Regional investment study', '区域电网投资研究'], future,
		['Transpower is assessing industrial growth alongside more than 2,500 MW of solar, wind and battery projects in study or delivery across the lower South Island. It expects a shortlist consultation in 2028.',
			'Transpower 正同时评估工业用电增长与南岛南部超过 2,500 MW 处于研究或实施阶段的光伏、风电和电池项目。计划于 2028 年征询候选方案意见。'],
		['Confirm committed load and delivery dates for each project. Keep prospective generation out of operating battery totals.',
			'逐项核对已签约负荷和交付日期。在运电池规模应剔除拟建项目及其他电源。'],
		['Transpower · Lower South Island', 'https://www.transpower.co.nz/projects/lower-south-island-upgrade-project'],
		{ labelAnchor: 'end', status: ['Longlist consultation to 5 Feb 2027', '初选清单征询至 2027 年 2 月 5 日'], planClassLabel: ['Consultation', '公开征询'] }),
];

const routes = [
	route('northland', ['Huapai – Bream Bay', 'Huapai 至布里姆湾'], [[174.55, -36.77], [174.51, -36.3], bream], all,
		['The main double circuit reaches Marsden and Bream Bay. A lower-voltage supply from Henderson operates in parallel.',
			'主干双回线通往 Marsden 和布里姆湾，较低电压的 Henderson 供电线路并联运行。'],
		['Check import limits during a main-line outage before relying on overnight charging in Northland.',
			'将北地夜间充电计入测算前，核实主线停运期间的受电上限。'],
		plan(98), { operatingCapacity: ['Two 220 kV circuits with a 110 kV backup path', '双回 220 kV 主线及 110 kV 备用通道'] }),

	route('upper-north', ['Whakamaru – Auckland', '瓦卡马鲁至奥克兰'], [whakamaru, [175.46, -37.86], [175.08, -37.28], auckland], all,
		['This is one approach to Auckland. Other 220 kV circuits bring power from Huntly and Taranaki. Voltage support helps manage the loss of a circuit or generator.',
			'这是奥克兰受电通道之一，另有 220 kV 线路从亨特利和塔拉纳基送电。电压支撑有助于应对单回线路或机组停运。'],
		['Compare peak-hour prices on both sides during outages. Confirm the grid operator’s voltage requirements at the selected meter.',
			'比较停运时通道两端的高峰电价，核实电网运营商对项目接入点的电压要求。'],
		plan(113), { operatingCapacity: ['Eight 220 kV circuits into Auckland across all three approaches', '三组通道合计八回 220 kV 线路送入奥克兰'] }),

	route('central-north', ['Bunnythorpe – Tokaanu – Whakamaru', '班尼索普经 Tokaanu 至瓦卡马鲁'],
		[bunnythorpe, [175.79, -39.64], [175.77, -38.97], whakamaru], all,
		['Transpower lists thermal upgrades south of Tokaanu and new conductors to the north as in delivery. The 2027 need date depends on generation development.',
			'Transpower 将 Tokaanu 以南的热容量提升与以北的导线增容列为实施中项目。2027 年需求时点取决于发电项目进展。'],
		['Recalculate the price difference after each section enters service. Allow for planned outages during construction.',
			'分段投运后重新测算两端价差，施工期另计计划停运影响。'],
		plan(72), { operatingCapacity: ['220 kV central corridor via Tokaanu', '经 Tokaanu 的 220 kV 中部通道'],
			plannedCapacity: ['Variable line ratings south of Tokaanu and twin conductors to Whakamaru', '南段引入动态载流限额，北段至瓦卡马鲁改用双分裂导线'] }),

	route('lower-north', ['Bunnythorpe – Haywards', '班尼索普至海沃兹'], [bunnythorpe, [175.01, -40.92], haywards], all,
		['The path via Paraparaumu can overload after a Bunnythorpe bus outage. In other cases the binding limit is voltage stability near Wellington.',
			'班尼索普母线停运可能使经 Paraparaumu 的线路过载。其他运行情景下，惠灵顿附近的电压稳定性可能先达到上限。'],
		['Identify the binding constraint for each event before attributing a node price spike to the submarine link.',
			'逐次核对实际起作用的约束，再判断节点价格尖峰是否由跨海电缆引起。'],
		plan(62), { operatingCapacity: ['220 kV AC path via Paraparaumu', '经 Paraparaumu 的 220 kV 交流通道'] }),

	route('cook-strait', ['Benmore – Haywards', '本莫尔至海沃兹'], link, ['past', 'current'],
		['Overhead lines and three undersea cables move power between the islands. Maintenance, security limits and onshore equipment can reduce actual transfers.',
			'架空线和三条海底电缆承担南北岛互济。检修、安全运行限额和陆上设备均会影响实际输送功率。'],
		['Replay prices by transfer direction and outage state. A cable rating alone cannot establish how often island prices will separate.',
			'按潮流方向与停运状态回放电价。判断两岛价格分化频率还需实际输电记录。'],
		['Transpower · HVDC', hvdc], { operatingCapacity: ['Existing cable capacity · 1,200 MW', '现有电缆容量 1,200 MW'] }),

	route('cook-strait-upgrade', ['Benmore – Haywards · upgrade', '本莫尔至海沃兹扩容'], link, future,
		['The regulator approved the cable investment in June 2026. Transpower has contracted four new cables and targets 2030–31 for the upgrades. The proposed control system renewal is still under consultation.',
			'监管机构于 2026 年 6 月批准电缆投资。Transpower 已签约采购四条新电缆，目标在 2030 至 2031 年实施升级。控制系统更新方案仍在征询意见。'],
		['Run separate cases for installation outages, delayed commissioning and full transfer. Test whether tighter island price alignment erodes the project spread.',
			'分别测算安装停运、延迟投产和足额输送，检验两岛价格趋同时项目套利空间会收窄多少。'],
		['Transpower · HVDC', hvdc], { plannedCapacity: ['1,400 MW target · 200 MW increase', '目标 1,400 MW，较现有容量增加 200 MW'],
			planClassLabel: ['Cable investment approved', '电缆投资已获批'], planYear: 2031,
			status: ['Cable investment approved · control upgrade pending', '电缆投资获批，控制系统待批'] }),

	route('canterbury', ['Upper Waitaki – Islington', '怀塔基上游至伊斯灵顿'], [twizel, [171.26, -44.04], [171.73, -43.9], islington], all,
		['The Twizel and Livingstone circuits supply the Christchurch area. The same Waitaki network also serves the southern end of the inter-island link.',
			'Twizel 和 Livingstone 通道向基督城一带供电，怀塔基电网还连接跨岛直流南端。'],
		['Check local charging headroom during heavy northbound exports before counting low hydro prices as available charging energy.',
			'按水电低价估算采购量前，先核实跨岛大功率北送期间本地可用于充电的容量。'],
		plan(75), { operatingCapacity: ['Four 220 kV circuits from Twizel and Livingstone combined', 'Twizel 与 Livingstone 合计四回 220 kV 线路'] }),

	route('clutha-waitaki', ['Clutha – Upper Waitaki', '克鲁萨至怀塔基上游'],
		[roxburgh, [169.31, -45.19], [169.2, -45.04], twizel], all,
		['Transpower completed the last reconductoring work in April 2022. This corridor supports Southland in dry periods and lets surplus power travel north in other conditions.',
			'Transpower 于 2022 年 4 月完成最后一段导线改造。通道在枯水期支援南地，也可在供应充裕时向北输电。'],
		['Use post-upgrade flows when estimating curtailment. Compare high-inflow weeks with low-inflow weeks for the same price node.',
			'用扩容后的潮流估计限发风险，并在同一节点对比高来水周与低来水周。'],
		['Transpower · CUWLP', 'https://www.transpower.co.nz/projects/clutha-upper-waitaki-lines-project-cuwlp'],
		{ operatingCapacity: ['Selected lines upgraded from about 600 to 1,100 MW', '部分线路由约 600 MW 提升至约 1,100 MW'] }),

	route('southland', ['Manapōuri – Invercargill – Tiwai', '马纳普里经因弗卡吉尔至蒂瓦伊角'],
		[manapouri, [167.85, -45.91], invercargill, tiwai], all,
		['Hydro generation and aluminium production meet through the Invercargill and North Makarewa network. The corridor groups multiple circuits with different endpoints.',
			'水电站与电解铝负荷通过因弗卡吉尔和北马卡雷瓦电网相连。图中归并了多回端点不同的线路。'],
		['Stress a smelter load reduction and a hydro outage separately. They can move the required power flow in opposite directions.',
			'分别对铝厂减载与水电机组停运做压力测试，两者可能使所需潮流向相反方向变化。'],
		plan(75), { operatingCapacity: ['Nine 220 kV circuits across the southern network', '南端电网合计九回 220 kV 线路'] }),
];

export default {
	source: 'Transpower',
	sourceUrl: planning,
	defaultSelectedId: 'glenbrook',
	points, routes,
	periods: {
		past: {
			label: ['Past · 2024', '过去 · 2024'],
			kicker: ['A dry winter reversed the flow', '枯水期电力转向南送'],
			thesis: ['Low lake levels led generators to conserve water. The North Island supplied power south and Meridian called on the Tiwai smelter to cut consumption.',
				'湖泊水位偏低，发电商减少水库用水。北岛向南供电，Meridian 也调用了蒂瓦伊角铝厂的减载能力。'],
			implication: ['Check whether overnight charging remained affordable during prolonged shortages. Two hours of storage cannot cover weeks of low inflows.',
				'核实持续缺电期间的夜间充电成本。两小时电池难以弥补数周来水不足。'],
		},
		current: {
			label: ['Current · 2026', '当前 · 2026'],
			kicker: ['Three two-hour batteries in the north', '北岛北部三座两小时电池'],
			thesis: ['Ruakākā, Glenbrook and Huntly each have 100 MW in service. Their charging opportunities differ across Northland, Auckland and Waikato.',
				'鲁阿卡卡、格伦布鲁克和亨特利各有 100 MW 在运。三地分属北地、奥克兰与怀卡托，可用充电时段各异。'],
			implication: ['Replay each settlement node against import limits, export limits and cleared reserves before estimating a second project’s margin.',
				'测算新增项目收益前，按结算节点分别回放取电、送电限制及备用中标记录。'],
		},
		future: {
			label: ['Planned · 2027–31', '规划 · 2027–31'],
			kicker: ['More batteries and a fourth cable', '电池扩建与第四条海底电缆'],
			thesis: ['Glenbrook and Huntly have another 300 MW between them in development. The approved Cook Strait cable programme targets 1,400 MW.',
				'格伦布鲁克和亨特利合计另有 300 MW 处于开发建设阶段。已获批准的库克海峡电缆工程目标容量为 1,400 MW。'],
			implication: ['Test new reserve competition separately from reduced island price separation. Check commissioning dates before assuming either change.',
				'分别测算备用竞争加剧和两岛价差收窄的影响。采用任一假设前先确认相关投运日期。'],
		},
	},
	scope: [
		'Locations and paths are approximate. The map groups AC circuits and simplifies the HVDC route. Capacities describe assets or study cases. Site access, losses and dispatch limits need a separate connection study.',
		'点位为地区近似位置，交流通道归并多条线路，直流路径为示意。容量仅描述设备或指定研究情景。项目接入条件、网损及调度上限须另做接网研究。',
	],
	overview: [
		{
			title: ['How much power comes from renewables?', '可再生能源占多大比重？'],
			body: ['In the September 2026 quarter, New Zealand consumed 11,183 GWh. Renewables supplied 96.6% of generation. Strong inflows lifted hydro output by 500 GWh year on year. Geothermal, wind and solar produced 2,704, 1,218 and 382 GWh respectively. Test dry months separately.',
				'2026 年第三季度全国用电 11,183 GWh，可再生能源占发电量 96.6%。来水充沛带动水电同比增加 500 GWh。地热、风电、光伏分别发电 2,704、1,218、382 GWh。枯水月需单独测算。'],
			publisher: 'MBIE',
			url: 'https://www.mbie.govt.nz/assets/Data-Files/Energy/nz-energy-quarterly-and-energy-in-nz/energy-quarterly-summary-2026-q3.pdf#page=1',
		},
		{
			title: ['Could a battery cover the morning peak?', '电池能否赶上早高峰？'],
			body: ['On 6 August 2026, demand averaged 7,415 MW in the 07:30 trading period. Batteries, hydro, thermal generation and flexible demand all contributed. Include a morning dispatch case and check how much energy can be restored by the evening peak.',
				'2026 年 8 月 6 日 07:30 交易时段，全国平均负荷达到 7,415 MW。电池、水电、火电及可调负荷共同支撑高峰。应另测早峰放电情景，核实晚峰前能补回多少电量。'],
			publisher: 'Transpower',
			url: 'https://static.transpower.co.nz/public/bulk-upload/documents/Winter%20Review%202026%20-%20Industry%20coordination%20in%20low%20residual%20situations.pdf?VersionId=yCVGXaQkDa4WyOfJBdKy.wk7SFkmy3XY#page=3',
		},
		{
			title: ['How much competition is coming?', '还会有多少新增竞争？'],
			body: ['The Electricity Authority’s September 2026 list included 200 MW / 400 MWh under construction at Glenbrook and 100 MW / 200 MWh committed at Huntly, both second stages. Track reserve qualification and first cleared offers independently of construction.',
				'电力监管局 2026 年 9 月清单列有在建的格伦布鲁克二期 200 MW / 400 MWh 和已确定投资的亨特利二期 100 MW / 200 MWh。除建设进度外，应分别跟踪备用资格和首次出清。'],
			publisher: 'Electricity Authority',
			url: 'https://www.ea.govt.nz/news/press-release/authority-changes-rules-to-boost-battery-flexibility/',
		},
		{
			title: ['What does a grid application cost?', '申请直连主网需要多少钱和多久？'],
			body: ['Transpower’s November 2026 guide allows up to 45 working days and about NZD 20,000 for concept assessment. Application requires a NZD 50,000 deposit plus up to 350,000 by size, creditable against later work. For projects ready at each stage, allow 18–48 months from formal application to completion. Price design and construction separately in the works agreement.',
				'据 Transpower 2026 年 11 月指南，初步评估最长 45 个工作日，约需 2 万新西兰元。正式申请先缴 5 万押金，按规模最多再缴 35 万，可抵后续工程费用。各阶段均准备就绪时，从正式申请到完工预计 18 至 48 个月。设计与施工另按工程协议计价。'],
			publisher: 'Transpower',
			url: 'https://static.transpower.co.nz/public/uncontrolled_docs/Customer%20webinar%20November%202026.pdf?VersionId=Dw8IC1Hs3kgNitV5RzIcw5k2tzPKaKIz#page=20',
		},
	],
};
