import { sample } from './sample.js';
const d = sample.raw;
// Comparisons need exact values, including zero and unavailable cases.
// Keep the original display precision and currency conventions.
const amount = (n, format = T) => ({ amount: n, value: n === null ? '—' : format(n) });
const T = (n, k = 2) => n.toLocaleString('en-US', { maximumFractionDigits: k });
const money = (x) => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace('-', '−');
const a = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const pad = (n) => String(n).padStart(2, '0');
const time = (m) => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
const top = (p, unit = 'MW') => T(Math.abs(p)) + ' ' + unit;
export const choices = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1];
export const productNames = (t) => [
	t('实时现货', 'Real time'),
	t('日前竞价', 'Day ahead'),
	t('日内修正', 'Intraday'),
	'FCR-N',
	t('快速响应', 'Fast DC'),
	t('恢复备用', 'FRR'),
	t('电压支撑', 'Voltage'),
	t('局部拥堵', 'Congestion'),
	t('顶峰容量', 'Capacity'),
	t('用户削峰', 'Peak bill'),
	t('调度权', 'Tolling'),
];
export const places = ['AU', 'JP', 'DE', 'FI', 'GB', 'FI', 'GB', 'GB', 'CN', 'US', 'DE'];
export const groups = (t) => [
	[t('电能量', 'Energy'), [0, 1, 2]],
	[t('调频与备用', 'Reserves'), [3, 4, 5]],
	[t('电网与用户', 'Grid & load'), [6, 7, 8, 9]],
	[t('商业合同', 'Contract'), [10]],
];
export function example(id, k, t) {
	const fixed = t('教学假设', 'Illustration'),
		obs = t('历史价格 × 模拟交易', 'Observed price × simulated trade');
	const brp = t('平衡责任方', 'Balance responsible parties'),
		market = t('市场结算', 'Market settlement'),
		asset = t('储能业主', 'Battery owner'),
		grid = t('电网', 'Grid'),
		shop = t('工厂', 'Factory');
	const path = t('功率', 'Power'),
		down = t('充电', 'Charging'),
		up = t('放电', 'Discharging'),
		idle = t('待命', 'Ready');
	const snap = (p, at, extra = {}) => ({
		p,
		at,
		power: Math.abs(p) < 0.0001 ? idle : (p > 0 ? up : down) + ' ' + top(p),
		station: Math.abs(p) < 0.0001 ? idle : (p > 0 ? up : down) + ' ' + top(p),
		route: !p ? -1 : 1,
		reverse: p < 0,
		soc: 0.53,
		end: grid,

		dusk: 0.08,
		...extra,
	});
	const timed = (n, unit, step = 1) => a(n, (i) => T(i * step, 2) + ' ' + unit);
	const basis = (y, unit, name, labels, extra = {}) => ({ y, unit, name, labels, ...extra });
	const act = (p, nos) => t(p, nos);
	if (id <= 1) {
		const jp = id === 1,
			day = (jp ? d.jp : d.sa)[k],
			dt = jp ? 30 : 5,
			inMW = jp ? 10 : 12,
			start = ((jp ? 12 : 13) * 60) / dt,
			end = ((jp ? 18 : 19) * 60) / dt;
		const volume = (inMW * dt) / 60,
			out = volume * 0.9,
			series = day.a.map((p) => (jp ? p / 1000 : p));
		const cost = volume * day.a[start],
			sale = out * day.a[end],
			net = sale - cost;
		const currency = jp ? 'JPY' : 'AUD',
			par = jp ? 'JPY/kWh' : 'AUD/MWh',
			negative = cost < 0,
			flag = day.flag[start] || day.flag[end];
		const when = jp ? 'JST' : 'AEST';
		const buy = negative ? t('负价充电入账', 'Charging credit') : t('买电支出', 'Charging cost');
		const fmt = (x) => (jp ? T(x, 1) : money(x));
		const rate = (p) => T(p, 3);
		return {
			where: jp ? t('日本 · 东京区 JEPX', 'Japan · JEPX Tokyo') : t('澳大利亚 · 南澳 SA1', 'Australia · SA1'),
			title: jp
				? t('日前成交后，电池要按时交付', 'A day-ahead sale commits the battery to deliver')
				: !negative
					? t('午间买电、晚间卖电也会亏损', 'Buying at midday and selling in the evening can lose money')
					: t('现货电价为负，电池充电可获得结算收入', 'Negative spot prices give the battery a charging credit'),
			pain: jp
				? t(
						'售电商提前采购明天的用电。电池分时段报买价和卖价，中标后按所在区域的出清价结算。',
						'Retailers secure tomorrow’s supply. The battery submits separate bids to buy and sell in different delivery periods.',
					)
				: !negative
					? t(
							'固定在 13:00 买电、19:00 卖电。买电成本、卖电收入和电池损耗，三个因素共同决定这两笔交易的毛差。',
							'Buy at 13:00 and sell at 19:00. The two prices and round-trip losses determine the gross margin.',
						)
					: t(
							'发电过剩时，部分机组宁愿按负价出售也不愿减发。电池此时吸收余电，到晚峰再卖给用电侧。',
							'When supply is abundant, some generators prefer a negative offer to cutting output. A battery absorbs supply and sells later.',
						),
			basis: obs,
			selection: t('换一天，保持同样的时段', 'Change date, hold schedule fixed'),
			options: d.sa.map((v) => '11/' + v.day),
			start,
			plot: basis(
				series,
				par,
				jp ? t('日前区域出清价', 'Day-ahead area price') : t('五分钟区域调度价', 'Five-minute regional dispatch price'),
				a(series.length, (i) => time(i * dt)),
				{
					step: true,
					mark: [start, end],
					tag: '2026.11.' + day.day + ' · ' + when,
					axis: [0, 360 / dt, 720 / dt, 1080 / dt, series.length - 1],
				},
			),
			frame: (i) => {
				const p = i === start ? -inMW : i === end ? inMW * 0.9 : 0;
				return snap(p, time(i * dt), {
					soc: i < start || i > end ? 0.09 : 0.91,
					dusk: i >= end ? 0.53 : 0.08,
					read: rate(series[i]) + ' ' + par,
					station:
						i === start
							? down + ' ' + inMW + ' MW'
							: i === end
								? up + ' ' + T(inMW * 0.9) + ' MW'
								: i > start && i < end
									? t('保留电量', 'Holding energy')
									: t('等待交易', 'Idle'),
				});
			},
			steps: [
				[start, t('购电', 'Buy')],
				[Math.floor((start + end) / 2), t('持有', 'Hold')],
				[end, t('售电', 'Sell')],
			],
			metric: t('两笔交易的毛差', 'Gross margin on two trades'),
			...amount(net, fmt),
			provisional: !jp && Boolean(flag),
			unit: currency,
			bad: net < 0,
			formula: `${t('卖电收入', 'Sale')} ${fmt(sale)} ${negative ? '+' : '−'} ${buy} ${fmt(Math.abs(cost))}`,
			takeaway: jp
				? t(
						'日本把日前交易也叫现货。每个交付日有 48 个半小时产品，成交后需按计划交付。',
						'Japan calls its day-ahead auction spot. Bidders can trade 48 half-hour periods each day. Only accepted bids create delivery obligations.',
					)
				: negative
					? t(
							'充电成本为负。卖电前先扣除 10% 往返损耗，实际能卖的电量更少。',
							'Charging has negative cost. A 10% round-trip loss reduces the energy available for sale.',
						)
					: net < 0
						? t(
								'这天午间购电太贵，即使按原计划在晚间卖电也会亏损。',
								'Midday energy costs more than the evening sale returns on this day.',
							)
						: t(
								'这天充电也要花钱。只有放电收入超过购电和其他成本才有利润。',
								'Charging costs money today. The sale must cover both charging and other costs.',
							),
			flow: jp
				? [
						[t('售电商等买方', 'Buyers such as retailers'), t('提前买入明天的电量', 'Secure power for tomorrow')],
						['JEPX', t('分区域、分时段出清', 'Clear by area and period')],
						[t('中标卖方', 'Cleared sellers'), t('按成交电量交付', 'Deliver the cleared energy')],
					]
				: negative
					? [
							[t('负价售电的机组', 'Negative-price sellers'), t('接受负结算金额', 'Accept a debit on injection')],
							[t('NEM 现货池', 'NEM spot pool'), t('按区域价格结算', 'Settle at the regional price')],
							[t('电池充电账户', 'Charging battery'), t('充电时收到现货结算款', 'Receive credit on imports')],
						]
					: [
							[t('电池充电账户', 'Charging battery'), t('按正价购电', 'Pay a positive price')],
							[t('NEM 现货池', 'NEM spot pool'), t('按区域价格结算', 'Settle at the regional price')],
							[t('注入电量的卖方', 'Injecting sellers'), t('卖电收入', 'Energy revenue')],
						],
			caption: jp ? t('卖电这一笔', 'Sale leg') : t('充电这一笔', 'Charging leg'),
			why: jp
				? t(
						'提前确定采购量和区域价，可降低临近交付才找电的风险。终端用户按零售合同付费，批发价变化不会逐笔传导。',
						'Buying ahead reduces the risk of finding energy at short notice. Retail contracts determine how wholesale prices reach end users.',
					)
				: t(
						'负价来自市场出清。到晚峰，售电商等买方再通过现货池向放电方支付电费。用户是否省钱取决于零售合同和套保。',
						'Negative prices arise from clearing. At the evening peak buyers pay injecting resources through the pool. Retail contracts and hedges determine bill effects.',
					),
			test: jp
				? t(
						'核对区域价、成交量和交付偏差。没有中标的时段，不能按屏幕上的价格记收入。',
						'Check zone, volumes and imbalances. A displayed price does not establish an award.',
					)
				: t(
						'试选 11 月 25 日。固定的充放电时间也会亏钱，历史峰谷无法直接当作可捕获收益。',
						'Try 25 November. A fixed schedule can lose money. Historical highs and lows do not guarantee capture.',
					),
			notes: [
				t(
					`2026 年 11 月 ${day.day} 日，按 ${when} 交付区间起点。只做两个 ${dt} 分钟时段。充电 ${inMW} MW，计量购电 ${volume} MWh，放电 ${T(out)} MWh，往返效率假设 90%。`,
					`${day.day} November 2026, interval starts in ${when}. Two ${dt}-minute intervals. Import ${inMW} MW or ${volume} MWh. Sell ${T(out)} MWh at an assumed 90% round-trip efficiency.`,
				),
				`${time(start * dt)} · ${T(day.a[start], 5)} × ${volume} = ${fmt(cost)} ${currency} / ${time(end * dt)} · ${T(day.a[end], 5)} × ${out} = ${fmt(sale)} ${currency}`,
				t(
					'以上用每 MWh 价格计算。只演示能量结算，未扣网络费、偏差、交易成本、损耗因子、税和电池老化。价格按既定历史序列读取，未模拟新增电池改变出清价。',
					'Calculation uses per-MWh prices. Network charges, imbalances, trading costs, loss factors, tax and wear are excluded. The historical prices do not reflect the price effect of an additional battery.',
				),
				jp
					? t(
							'来源为 JEPX 东京区日前价格。图中按日元/kWh 显示，算账时乘 1,000。',
							'JEPX Tokyo spot data. Display in JPY/kWh and multiply by 1,000 for JPY/MWh.',
						)
					: t(
							`AEMO NEMWEB DISPATCHIS 区域参考价。全日 ${day.flag.filter(Boolean).length} 条发布时未确认。未引用后续结算修订。`,
							`AEMO NEMWEB DISPATCHIS regional reference prices. ${day.flag.filter(Boolean).length} intervals were not firm at issue. No settlement revisions applied.`,
						),
			],
			refs: jp ? 'jp jdata tick p5' : 'aemo aus pool qed aer modo',
			finding: jp ? 4 : 0,
		};
	}
	if (id === 2) {
		const q = [0, 4, 8][k],
			cleared = 12,
			wind = 4,
			gap = cleared - wind,
			paid = q * 0.25 * 120;
		const y = [12, 12, 12, 12, wind + q, 12, 12, 12, 12],
			wo = [12, 12, 12, 12, wind, 12, 12, 12, 12];
		return {
			where: t('德国 · 日内连续交易', 'Germany · Continuous intraday'),
			basis: fixed,
			title: t('风电出力不足，电池可在日内市场补电', 'A battery can cover a wind shortfall before delivery'),
			pain: t(
				'风电卖方已在日前卖出 12 MW。临近交付，18:00 这段只预计发出 4 MW。它可在日内市场补买。',
				'A wind seller sold 12 MW day ahead, but now expects only 4 MW in the 18:00 interval. It can buy back the shortfall intraday.',
			),
			selection: t('电池成交的补量', 'Battery volume accepted'),
			options: ['0 MW', '4 MW', '8 MW'],
			start: 4,
			plot: basis(
				y,
				'MW',
				t('已覆盖的交付功率', 'Covered delivery'),
				a(9, (i) => time(1020 + i * 15)),
				{ second: wo, step: true, line: 12, tag: t('虚线为风电预测', 'Dashed · wind forecast'), axis: [0, 2, 4, 6, 8] },
			),
			frame: (i) =>
				snap(i === 4 ? q : 0, time(1020 + i * 15), {
					dusk: 0.38,
					read: t('仍缺 ', 'Uncovered ') + T(12 - y[i]) + ' MW',
				}),
			steps: [
				[3, t('原计划', 'Plan')],
				[4, t('交付缺口', 'Shortfall')],
				[5, t('下一时段', 'Next period')],
			],
			metric: t('本时段售电额', '15-minute battery sale'),
			...amount(paid),
			unit: 'EUR',
			formula: `${q} MW × 0.25 h × 120 EUR/MWh`,
			takeaway:
				q === gap
					? t(
							'这笔交易补足了本时段的缺口。对比替代购电价格，判断风电卖方是否省钱。',
							'The trade covers the full shortfall. Compare the alternative price below to see whether the wind seller saves.',
						)
					: t(
							`仍有 ${T((gap - q) * 0.25)} MWh 需要补齐。下方可调整替代购电成本，查看风电卖方能省多少钱。`,
							`${T((gap - q) * 0.25)} MWh remains uncovered. Change the alternative price below to see the wind seller’s savings.`,
						),
			account: { amount: q * 0.25, need: gap * 0.25, paid },
			caption: t('日内补电', 'Intraday cover'),
			flow: [
				[t('风电卖方', 'Wind seller'), t('买回预计短缺量', 'Cover expected shortfall')],
				[t('日内市场', 'Intraday market'), t('按撮合成交价结算', 'Matched trade price')],
				[t('电池交易账户', 'Battery trader'), t('补交该时段的电量', 'Deliver in that period')],
			],
			why: t(
				'预测变化会带来偏差风险。只要补电成本低于预期偏差成本，提前成交就有经济意义。普通用户通过售电商组合间接受益。',
				'Forecast changes create imbalance risk. A trade makes sense if it costs less than the expected alternative. Retailers can share the benefit across their portfolios.',
			),
			test: t(
				'剩余偏差可能有利也可能不利。先看流动性、交易时限、价差与可用电量。',
				'Imbalances can be favourable or costly. Check liquidity, gate closure, spreads and stored energy.',
			),
			notes: [
				t(
					'德国所在的欧洲耦合市场可交易 15 分钟电量。这里模拟 18:00–18:15 一笔日内成交，其余时段按原计划。日前、日内都是短期电能量交易。',
					'The European coupled market includes 15-minute products. This example trades 18:00–18:15 intraday and leaves the other periods unchanged. Both day-ahead and intraday are short-term energy markets.',
				),
				t(
					'功率、成交价格和替代成本均为情景假设，未计充电成本与交易费。实际卖方通过市场结算，不指定物理电力流向。',
					'All power, price and replacement inputs are illustrative. Costs exclude charging and fees. Market transactions do not identify physical delivery paths.',
				),
			],
			refs: 'id ep tick bank p3 sh',
			finding: 3,
		};
	}
	if (id === 3) {
		const dev = [-0.08, 0, 0.08][k],
			rate = d.fi.fcr[19],
			freq = 50 + dev;
		const resp = a(49, (i) => (i <= 4 ? 0 : ((-10 * dev) / 0.1) * (1 - Math.exp((-(i - 4) * 5) / 60))));
		return {
			where: t('芬兰 · 正常运行调频 FCR-N', 'Finland · FCR-N'),
			basis: obs,
			title: t('中标后合规待命，不放电也能收容量费', 'Reserve availability earns a fee even at zero output'),
			pain: t(
				'用电与发电一直在微调。电网需要有设备能在频率偏低时放电、偏高时吸收电量，因此预先购买双向调节能力。',
				'Small supply and demand changes are continuous. The grid buys two-way readiness to inject at low frequency and absorb at high frequency.',
			),
			selection: t('模拟频率阶跃', 'Frequency step'),
			options: ['49.92 Hz', '50.00 Hz', '50.08 Hz'],
			start: 16,
			plot: basis(resp, 'MW', t('电池自动响应', 'Local automatic response'), timed(49, 's', 5), {
				second: a(49, (i) => (i < 4 ? 0 : -100 * dev)),
				lo: -10,
				hi: 10,
				tag: t('虚线为目标功率', 'Dashed · target'),
				axis: [0, 12, 24, 36, 48],
			}),
			frame: (i) =>
				snap(resp[i], i * 5 + ' s', {
					read: (i < 4 ? 50 : freq).toFixed(2) + ' Hz',
					end: t('系统频率', 'Frequency'),
				}),
			steps: [
				[0, t('待命', 'Ready')],
				[16, t('阶跃后 1 分钟', '+1 min')],
				[40, t('阶跃后 3 分钟', '+3 min')],
			],
			metric: t('1 小时容量费', 'One-hour capacity fee'),
			...amount(rate * 10, money),
			unit: 'EUR',
			formula: `10 MW × ${money(rate)} EUR/MW/h × 1 h`,
			takeaway: t(
				'频率为 50.00 Hz 时，电池保持待命。三种频率情景的容量费相同，调节电量另行结算。',
				'At 50.00 Hz the battery stands by. All three scenarios pay the same capacity fee. Energy settles separately.',
			),
			caption: t('双向可用性', 'Symmetric readiness'),
			flow: [
				[brp, t('缴纳平衡服务费', 'Pay balance service fees')],
				['Fingrid', t('按小时采购 FCR-N', 'Procure FCR-N hourly')],
				[t('平衡服务商 BSP', 'Reserve provider'), t('合格可用 MW 获酬', 'Paid on available MW')],
			],
			why: t(
				'系统把小偏差及时消化，减轻后续平衡压力。平衡责任方承担的费用，可能通过供电或交易合同传导给用户。',
				'Containing small deviations eases the subsequent balancing task. BRP charges may reach end users through supply or trading contracts.',
			),
			test: t(
				'核对双向功率、荷电状态和预认证。FCR-N 成本由平衡责任方服务费承担，FCR-D 成本则由主网服务费承担。',
				'Check headroom both ways, energy state and prequalification. BRP fees fund FCR-N. Main grid service fees fund FCR-D.',
			),
			notes: [
				t(
					'Fingrid 数据集 317，2026-11-24 19:00–20:00 芬兰时间。假设该小时 10 MW 全额中标、合规待命。独立聚合或优化合同还会改变业主实收。',
					'Fingrid dataset 317. 24 Nov 2026, 19:00–20:00 Finland. Assumes 10 MW fully awarded and available. Aggregation or optimisation terms may change owner receipts.',
				),
				t(
					'频率在第 20 秒阶跃，电池按 ±0.1 Hz 对应 ±10 MW 的线性目标、一阶 60 秒时间常数演示。正为放电，负为充电。曲线用于讲解，非实测或验收测试。',
					'At 20 s the frequency steps. This teaching curve uses a linear ±10 MW target over ±0.1 Hz and a 60 s time constant. Positive is discharge. It is neither a measurement nor a qualification test.',
				),
			],
			refs: 'fcr fi317 yr fin fees p5',
			finding: 2,
		};
	}
	if (id === 4) {
		const idx = [1, 4, 5][k],
			r = d.dc[idx],
			h = idx * 4 - 1;
		const y = a(51, (i) => (i < 10 ? 0 : Math.min(10, (i - 10) * 2.5)));
		return {
			where: t('英国 · 低频快速响应 DCL', 'Great Britain · Dynamic Containment Low'),
			basis: obs,
			title: t('机组跳闸后，电池须在一秒内达到要求出力', 'Fast response must reach the required output within a second'),
			pain: t(
				'大机组突然停机，系统频率开始下跌。英国电网提前购买快速响应，先减小功率缺口，再让较慢的备用接手。',
				'A sudden loss of generation drives frequency down. The system operator buys rapid response in advance to contain the shortfall until slower reserves take over.',
			),
			selection: t('更换 11 月 24 日的中标时段', '24 November delivery block'),
			options: [1, 4, 5].map((i) => pad(4 * i - 1) + '–' + pad(i * 4 + 3) + ' h'),
			start: 14,
			plot: basis(y, 'MW', t('10 MW 全响应要求下的演示', 'Illustrative 10 MW full response'), timed(51, 's', 0.1), {
				second: a(51, (i) => (i < 10 ? 0 : 10)),
				mark: [10, 14],
				tag: t('事件在第 1 秒', 'Event at 1 s'),
				axis: [0, 10, 20, 30, 40, 50],
			}),
			frame: (i) =>
				snap(y[i], T(i * 0.1, 1) + ' s', {
					read: i < 10 ? t('事件前', 'Pre-fault') : t('事件后 ', 'After event · ') + T((i - 10) / 10) + ' s',
					end: t('低频事件', 'Low frequency'),

					dusk: h >= 15 ? 0.49 : 0.14,
				}),
			steps: [
				[5, t('待命', 'Ready')],
				[10, t('跳闸', 'Trip')],
				[14, t('满响应', 'Full')],
			],
			metric: t('4 小时可用性收入', 'Four-hour availability'),
			...amount(r.v * 10 * 4, money),
			unit: 'GBP',
			formula: `10 MW × ${money(r.v)} GBP/MW/h × 4 h`,
			takeaway: t(
				'开始响应最长 0.5 秒，达到满响应最长 1 秒。能量受限设备需能持续 15 分钟，10 MW 至少对应 2.5 MWh 输出。',
				'Start within 0.5 s and reach full response within 1 s. A limited-energy provider needs 15 minutes of delivery, or 2.5 MWh of output at 10 MW.',
			),
			caption: t('平衡服务费', 'Balancing costs'),
			flow: [
				[t('最终用电侧', 'Final demand'), t('BSUoS 回收平衡成本', 'BSUoS cost recovery')],
				['NESO', t('集中采购低频响应', 'Buy low-frequency response')],
				[t('合格响应商', 'Qualified provider'), t('按可用性与表现付费', 'Availability and performance')],
			],
			why: t(
				'每个用户都依赖同一系统频率。集中采购能让全体用户共享响应能力，成本经 BSUoS 回收，零售账单如何呈现取决于供电合同。',
				'Frequency is shared across the system. Central procurement pools response for users, with costs recovered through BSUoS. Retail presentation depends on contracts.',
			),
			test: t(
				'中标时长、满响应速度、持续时长是三个口径。不能把 4 小时中标误当作持续满功率放电 4 小时。',
				'Award length, response speed and sustained delivery are different. A four-hour award does not imply four hours at full output.',
			),
			notes: [
				t(
					`英国时间 2026-11-24 ${h}:00–${h + 4}:00，EAC 的 DCL 价格。该时段全市场出清 ${T(r.clearedMW)} MW。假定 10 MW 全程履约，未计表现扣款、能量与恢复成本。`,
					`NESO EAC DCL at ${h}:00–${h + 4}:00 UK time on 24 November 2026. Market cleared ${T(r.clearedMW)} MW. Assumes 10 MW delivered compliantly, before deductions, energy and recovery costs.`,
				),
				t(
					'第 1 秒假定触发满响应，0.4 秒爬升至 10 MW，仅画设备功率。实际响应随频率轨迹变化。',
					'Full response is assumed to be triggered at 1 s with a 0.4 s ramp to 10 MW. Actual output depends on the frequency trajectory.',
				),
				'Supported by National Energy SO Open Data.',
			],
			refs: 'gb bs eac dcp qed',
			finding: 0,
		};
	}
	if (id === 5) {
		const call = k !== 2,
			auto = k !== 1,
			kind = auto ? 'aFRR' : 'mFRR',
			rate = d.fi[auto ? 'af' : 'mf'][19],
			ramp = auto ? 5 : 12.5;
		const y = a(61, (i) => (call ? 10 * Math.max(0, Math.min(1, (i * 0.5 - 1) / ramp, (16 + ramp - i * 0.5) / ramp)) : 0));
		const volume = y.reduce((s, p, i) => s + (i ? ((y[i - 1] + p) * 0.25) / 60 : 0), 0);
		const energy = volume * 80;
		return {
			where: t('芬兰 · 向上恢复备用', 'Finland · Upward restoration reserve'),
			basis: t('历史容量价 × 模拟激活', 'Observed capacity price × modelled activation'),
			title: t('预留容量和实际调用分开结算', 'Capacity and activated energy earn separate payments'),
			pain: t(
				'偏差持续时，电网需要替换已启动的快速备用。aFRR 跟随自动信号，mFRR 根据调度请求启动。',
				'A sustained imbalance ties up fast reserves. aFRR tracks an automatic signal. mFRR follows an activation request.',
			),
			selection: t('比较 10 MW 的调用情景', 'Compare activation at 10 MW'),
			options: ['aFRR ↑', 'mFRR ↑', t('aFRR 未调用', 'aFRR idle')],
			start: call ? (auto ? 12 : 27) : 30,
			plot: basis(y, 'MW', t('模拟出力与调度指令', 'Simulated output vs request'), timed(61, 'min', 0.5), {
				second: a(61, (i) => (call && i >= 2 && i < 32 ? 10 : 0)),
				hi: 10,
				tag: t('虚线为指令', 'Dashed · request'),
				axis: [0, 10, 30, 50, 60],
			}),
			frame: (i) =>
				snap(y[i], T(i * 0.5) + ' min', {
					read: t('累计 ', 'Total ') + T(y.slice(1, i + 1).reduce((s, p, i) => s + ((y[i] + p) * 0.25) / 60, 0)) + ' MWh',
					end: t('系统平衡', 'Balancing'),
				}),
			steps: [
				[0, t('待命', 'Ready')],
				[auto ? 12 : 27, t('响应检查', 'Check')],
				[60, t('结束', 'End')],
			],
			metric: t('容量费与激活收入合计', 'Capacity plus activation'),
			...amount(10 * rate + energy, money),
			unit: 'EUR',
			formula: `${money(10 * rate)} € + ${T(volume)} MWh × 80 €/MWh`,
			takeaway: t(
				`预留费为 10 MW × ${money(rate)} €/MW/h × 1 h。切换至“未调用”，只有预留费。激活价 80 €/MWh 是假设。`,
				`Reserve 10 MW × ${money(rate)} €/MW/h × 1 h. In the idle case only this fee remains. €80/MWh is illustrative.`,
			),
			caption: t('预留与调用分开', 'Capacity and energy'),
			flow: [
				[brp, t('平衡服务费及偏差结算', 'Service fees and imbalance settlement')],
				['Fingrid', t('购买备用并发出激活请求', 'Buy readiness and activate')],
				[t('平衡服务商 BSP', 'Balancing provider'), t('收到容量费和合格激活收入', 'Capacity and eligible energy')],
			],
			why: t(
				'电网预留能力以防临时找不到资源，出现偏差后再按实际调用结算。停电风险与偏差成本由此分开管理。',
				'Reserving capacity secures a response option. Paying for activated energy covers actual balancing. Availability and imbalance costs are managed separately.',
			),
			test: t(
				'芬兰 aFRR 以 15 分钟报价有效期、4 秒市场时段定价。要核对激活明细、BRP 结算与服务商分配，不能按容量价推算激活收入。',
				'Finnish aFRR uses 15-minute bid validity and four-second pricing periods. Reconcile activations, BRP adjustments and provider allocations independently.',
			),
			notes: [
				t(
					'2026-11-24 芬兰 19:00–20:00。容量价来自 Fingrid 数据集 52 和 329。均为上调容量，假设全部中标。',
					'19:00–20:00 Finland, 24 November 2026. Upward capacity prices from Fingrid datasets 52 and 329. Full acceptance is assumed.',
				),
				t(
					'此处只演示 30 分钟。第 1 分钟发令，16 分钟回落，aFRR 模拟 5 分钟爬坡，mFRR 模拟 12.5 分钟，对称回落。按曲线面积计算电量。真实激活按对应产品规则，价格和轨迹会变化。',
					'The 30-minute example requests power at minute 1 and releases at minute 16, with symmetric 5 or 12.5 minute ramps. Energy is the area under output. Actual activation and prices follow product-specific rules.',
				),
			],
			refs: 'res arb act fin fees fi52 fi329 p3',
			finding: 3,
		};
	}
	if (id === 6) {
		const mw = [0, 6, 8, 10][k],
			q = Math.sqrt(100 - mw * mw);
		const y = a(101, (i) => Math.sqrt(Math.max(0, 100 - i * i * 0.01)));
		return {
			where: t('英国 · 无功与电压服务', 'Great Britain · Reactive power'),
			basis: fixed,
			title: t('逆变器能稳电压，能否收费看合同', 'Voltage support earns a fee only under paid terms'),
			pain: t(
				'线路上的电压过高或过低，都可能限制设备运行。合适位置的逆变器可以吸收或注入无功，帮助调节当地电压。',
				'High or low voltage can restrict operation. A suitably located inverter can absorb or inject reactive power to help control local voltage.',
			),
			selection: t('逆变器同时输出的有功', 'Concurrent active power'),
			options: ['0 MW', '6 MW', '8 MW', '10 MW'],
			start: mw * 10,
			plot: basis(
				y,
				'MVAr',
				t('无功余量随有功出力变化', 'Reactive headroom vs active output'),
				a(101, (i) => T(i / 10, 1) + ' MW'),
				{ axis: [0, 20, 40, 60, 80, 100], tag: t('理想 10 MVA 逆变器', 'Ideal 10 MVA inverter'), fixed: true },
			),
			frame: (i) =>
				snap(mw, mw + ' MW', {
					power: t('可调无功 ', 'Reactive ') + T(q) + ' MVAr',
					station: t('余量 ', 'Room ') + T(q) + ' MVAr',
					end: t('电压支撑', 'Voltage'),

					route: q ? 1 : -1,
					q: true,
					read: t('无功能力上限', 'Reactive limit'),
				}),
			steps: [],
			metric: t('理论可用无功上限', 'Ideal reactive headroom'),
			...amount(q),
			unit: 'MVAr',
			formula: `√(10² − ${mw}²) = ${T(q)} MVAr`,
			takeaway: !q
				? t(
						'有功出力已占满逆变器容量。要提供无功支撑，必须先降低有功出力。',
						'Active output uses the entire inverter rating. Reduce it to make room for reactive support.',
					)
				: t(
						'紫色路径表示无功支撑能力。降低有功出力会释放逆变器余量，但也可能少卖电。',
						'Purple indicates reactive capability. Reducing active output frees inverter capacity but can sacrifice energy sales.',
					),
			caption: t('只计合格合同', 'Contracted services only'),
			flow: [
				[t('系统运行需求', 'System need'), t('特定区域电压越限风险', 'Local voltage risk')],
				['NESO', t('比较招标方案与电网改造', 'Tender vs network alternatives')],
				[t('合格设备', 'Qualified equipment'), t('按中标条款获偿', 'Paid under awarded terms')],
			],
			why: t(
				'电压支撑具有地域性。合适节点上的服务，可能比启用其他机组或新增电网设备更经济。终端用户受益于当地供电质量。',
				'Reactive support is local. A well-placed service may cost less than committing generation or installing network equipment. Users benefit from local power quality.',
			),
			test: t(
				'先区分并网强制义务与额外采购。必须核查接入点实际 P–Q 能力和合同，不能直接把 MVAr 折成电能收入。',
				'Separate mandatory connection duties from additional procurement. Check the point-of-connection P–Q curve and contract. MVAr is not an energy sale.',
			),
			notes: [
				t(
					'视在功率约束 P² + Q² ≤ S²。此处仅展示理想电流限制下的单侧能力包络。实际功率因数、电压、温度、变压器与厂用电都会影响并网点能力。',
					'The illustration shows the ideal one-sided envelope P² + Q² ≤ S². Voltage, power factor, temperature, transformers and auxiliary load affect actual capability.',
				),
				t(
					'英国无功市场有分期限采购途径。本例没有假定有偿中标，也不模拟具体母线电压。',
					'Britain procures voltage services over multiple time horizons. No contract award or bus voltage is simulated.',
				),
			],
			refs: 'volt mid',
			finding: 1,
		};
	}
	if (id === 7) {
		const allowed = [1, 0, 0][k],
			q = k === 2 ? 0 : 1;
		const before = [7, 7.5, 8.6, 9.5, 10.4, 11, 10.7, 10.2, 9.7, 9.1, 8.1, 7.4, 7.2],
			out = before.map((v, i) => (i >= 4 && i < 8 ? q : 0));
		const y = before.map((v, i) => v - allowed * out[i]);
		return {
			where: t('英国 · 配电网局部灵活性', 'Great Britain · Local flexibility'),
			basis: fixed,
			title: t('接错馈线，同样放电也拿不到调用费', 'On the wrong feeder, the battery earns no local fee'),
			pain: t(
				'晚间充电和商铺用电挤在同一条馈线上。配网公司希望把负荷压到 10 MW 以内，避免为短时尖峰立刻扩建。',
				'Evening demand crowds one feeder. The network wants flows at or below 10 MW so that a short peak does not force immediate reinforcement.',
			),
			selection: t('改变电池的接入位置', 'Change the connection point'),
			options: [t('受限线下游', 'Downstream'), t('另一馈线', 'Other feeder'), t('不放电', 'Idle')],
			start: 5,
			plot: basis(
				y,
				'MW',
				t('目标馈线负荷', 'Target feeder load'),
				a(13, (i) => time(960 + i * 30)),
				{
					line: 10,
					second: before,
					tag: t('虚线为原负荷', 'Dashed · original load'),
					lo: 6,
					hi: 12,
					step: true,
					axis: [0, 4, 8, 12],
				},
			),
			frame: (i) =>
				snap(out[i], time(960 + i * 30), {
					site: k === 0,
					route: out[i] ? (k === 0 ? 2 : 1) : -1,
					end: k === 1 ? t('另一馈线', 'Other feeder') : t('下游负荷', 'Local load'),

					dusk: 0.32,
					read: t('馈线 ', 'Feeder ') + T(y[i]) + ' MW',
				}),
			steps: [
				[3, t('高峰前', 'Before')],
				[5, t('最高负荷', 'Peak')],
				[9, t('结束后', 'After')],
			],
			metric: t('目标馈线最高负荷', 'Peak flow on target feeder'),
			...amount(Math.max(...y)),
			unit: 'MW',
			bad: Math.max(...y) > 10,
			formula: t(
				`合格调用费示例 · ${allowed * q} MW × 2 h × £60/MWh = £${120 * allowed * q}`,
				`Eligible use · ${allowed * q} MW × 2 h × £60/MWh = £${120 * allowed * q}`,
			),
			takeaway: allowed
				? t(
						'连续两小时在受限点下游放电，线上的最高负荷刚好降到限额。',
						'Two hours of discharge downstream bring the peak back to the feeder limit.',
					)
				: t(
						'目标线仍超限。其他节点的售电可能有价值，但不能交付这里的服务。',
						'The target still overloads. Energy elsewhere may have value but cannot deliver this service.',
					),
			account: { amount: allowed * q * 2, need: 2, paid: 120 * allowed * q },
			caption: t('特定区域调用', 'Locational dispatch'),
			flow: [
				[t('当地配网公司', 'Local DSO'), t('只购买指定区域和时段', 'Buy a location and window')],
				[t('计量与基线', 'Meter vs baseline'), t('核对负荷实际下降量', 'Verify demand reduction')],
				[t('灵活性供应商', 'Flex provider'), t('依约收取可用费或调用费', 'Availability or use fees')],
			],
			why: t(
				'少数拥堵小时可以用灵活性跨过去。配网公司会比较采购成本与扩建的延期价值，用户可能因此少承担一部分网络成本。',
				'Flexibility can bridge a few congested hours. The DSO weighs procurement against deferring investment. Users may face lower network costs.',
			),
			test: t(
				'具体邮区、调用窗口和基线都可能决定有没有资格。若夜间回充制造新尖峰，原计划的效益会降低。',
				'Postcode, baseline and timing determine eligibility. A recharge peak can erode the benefit.',
			),
			notes: [
				t(
					'理想单馈线示例，18:00–20:00 交付，逐半小时计算。假设已经约定调用价 60 英镑/MWh，只付合格调用，不含待命费。不同馈线对目标线影响设为零。',
					'Single-feeder illustration in half-hours from 18:00 to 20:00. Assumes a contracted £60/MWh utilisation rate only. A different feeder has zero effect in this example.',
				),
				t(
					'UK Power Networks 公布的一次招标覆盖 59 个地点、29.4 MW 多类资源。算例与该批项目无关。',
					'One UK Power Networks tender covered 59 locations and 29.4 MW across several technologies. The example is independent of those contracts.',
				),
			],
			refs: 'ukpn loc p1',
			finding: 1,
		};
	}
	if (id === 8) {
		const dur = [2, 4, 6, 4][k],
			eligible = k !== 3,
			ratio = Math.min(1, dur / 6);
		const y = a(9, (i) => (i > 0 && i <= dur ? 100 : 0));
		return {
			where: t('中国 · 电网侧独立新型储能', 'China · Eligible stand-alone storage'),
			basis: t('政策公式 × 假设参数', 'Policy formula × assumptions'),
			title: t('先看项目能否入选，再按顶峰时长折算', 'Eligibility comes first, then duration sets the tariff factor'),
			pain: t(
				'系统最缺电时，要求电源能持续支撑整个高峰。中国对符合条件的独立储能，允许地方按顶峰能力给予容量电价。',
				'During sustained scarcity, the system needs dependable output. Local authorities may grant capacity tariffs to eligible stand-alone storage based on peak contribution.',
			),
			selection: t('满功率放电时长与资格', 'Duration and eligibility'),
			options: ['2 h', '4 h', '6 h', t('未入清单', 'Unlisted')],
			start: 3,
			plot: basis(
				y,
				'MW',
				t('高峰期间的持续出力', 'Sustained peak output'),
				a(9, (i) => time(960 + i * 60)),
				{
					second: a(9, (i) => (i >= 1 && i <= 6 ? 100 : 0)),
					step: true,
					hi: 120,
					tag: t('虚线为 6 小时需求', 'Dashed · 6 h requirement'),
					axis: [0, 2, 4, 6, 8],
				},
			),
			frame: (i) =>
				snap(y[i], time(960 + i * 60), {
					soc: Math.min(1, Math.max(0, 1 - (i - 1) / dur)),
					read: t('已覆盖 ', 'Covered ') + T(Math.min(Math.max(i - 1, 0), dur)) + ' h',
					end: t('晚高峰', 'Evening peak'),
					dusk: 0.43,
				}),
			steps: [
				[1, t('开始顶峰', 'Start')],
				[4, t('第 4 小时', 'Hour 4')],
				[6, t('第 6 小时', 'Hour 6')],
			],
			metric: t('示例容量电价折算比例', 'Illustrative tariff factor'),
			...amount(eligible ? ratio * 100 : null, (v) => T(v, 1)),
			unit: eligible ? '%' : t('无资格', 'Ineligible'),
			formula: eligible ? `min(1, ${dur} h ÷ 6 h) × 100%` : t('未入清单 · 本机制收入按零处理', 'Unlisted · no payment assumed'),
			takeaway: t(
				'假设全年最长净负荷高峰持续 6 小时。比例作用于当地煤电容量电价基准，地方还要考虑系统需求等因素。',
				'Assumes a six-hour longest annual net-load peak. This scales the local coal capacity tariff benchmark. Local system needs also matter.',
			),
			caption: t('合格容量贡献', 'Eligible peak contribution'),
			flow: [
				[t('当地系统运行费用', 'Local system costs'), t('具体分摊按地方规则', 'Allocation follows local rules')],
				[t('电网企业', 'Grid company'), t('按政策与合同结算', 'Apply rules and contracts')],
				[t('合格独立储能', 'Eligible storage'), t('取决于清单与实际考核', 'Listing and performance matter')],
			],
			why: t(
				'顶峰可靠性是系统共同需要。对能持续放电的资源给予补偿，可以为稀缺时段保留能力。终端承担方式要查当地政策。',
				'Peak reliability is a shared need. Compensating sustained output can keep capacity available during scarcity. Check local rules for ultimate cost allocation.',
			),
			test: t(
				'发改价格〔2026〕114 号采用“可给予”。先核对当地政策和项目清单。转为可靠容量补偿后，不得把两套收入叠加。',
				'The national measure is permissive. Verify the local rule and eligible list. Do not stack this tariff with its replacement reliability payment.',
			),
			notes: [
				t(
					'示例假设 100 MW、满电、无损耗、17:00–23:00 为最长高峰。实际要满足电网侧、独立、未参与配储等条件并入选当地清单。',
					'Illustration assumes a full, lossless 100 MW asset and a 17:00–23:00 peak. Eligibility includes independence, grid-side status, no participation as mandated paired storage and local listing.',
				),
				t(
					'山东于 2026 年 11 月披露的调频与电能量计划衔接仍在试运行，不能作为全国容量付款的证明。',
					'Shandong’s November 2026 pilot linking regulation and energy schedules does not establish a national capacity payment.',
				),
			],
			refs: 'cn sh iea',
			finding: 8,
		};
	}
	if (id === 9) {
		const shave = [200, 100, 0][k],
			raw = [550, 590, 650, 690, 770, 800, 1000, 950, 870, 710, 690, 630, 610],
			net = raw.map((v) => Math.max(v - shave, Math.min(800, v)));
		const peak = Math.max(800, ...net),
			energy = raw.reduce((n, v, i) => n + (v - net[i]) * 0.25, 0);
		return {
			where: t('美国 · 加州工商业表后储能', 'California · Behind the meter'),
			basis: fixed,
			title: t('电池降低工厂月度峰值，工厂少付需量费', 'Lowering the monthly peak cuts the factory’s demand charge'),
			pain: t(
				'部分工商业电价按账期内高峰时段最大的 15 分钟平均取电功率收取需量费。一次设备集中启动，可能抬高整月账单。',
				'Some commercial tariffs bill the maximum 15-minute average grid draw in on-peak periods. One simultaneous start can raise a whole month’s charge.',
			),
			selection: t('可用于削峰的功率', 'Power for peak shaving'),
			options: ['200 kW', '100 kW', '0 kW'],
			start: 6,
			plot: basis(
				net,
				'kW',
				t('工厂电表读数', 'Factory demand at meter'),
				a(13, (i) => time(960 + i * 15)),
				{
					second: raw,
					line: 800,
					step: true,
					lo: 500,
					hi: 1050,
					tag: t('虚线为原负荷', 'Dashed · original load'),
					axis: [0, 4, 8, 12],
				},
			),
			frame: (i) => ({
				...snap((raw[i] - net[i]) / 1000, time(960 + i * 15), {
					site: true,
					route: net[i] < raw[i] ? 2 : -1,
					read: t('电表 ', 'Meter ') + T(net[i]) + ' kW',
					end: shop,
				}),
				station: t('放电 ', 'Output ') + T(raw[i] - net[i]) + ' kW',
				power: t('放电 ', 'Output ') + T(raw[i] - net[i]) + ' kW',
			}),
			steps: [
				[4, t('启动前', 'Before')],
				[6, t('尖峰', 'Peak')],
				[10, t('回落', 'After')],
			],
			metric: t('该月一项需量费少付', 'Monthly demand charge avoided'),
			...amount((1000 - peak) * 20),
			unit: t('美元 / 月', 'USD / month'),
			formula: `(1,000 − ${T(peak)}) kW × 20 USD/kW`,
			takeaway: !energy
				? t(
						'电池没有放电，当月峰值保持不变。此时，任何额外服务费都会增加工厂支出。',
						'With no discharge, the monthly peak stays the same. Any service fee adds to the factory’s bill.',
					)
				: t(
						`本次需输出 ${T(energy)} kWh。假定当月其他高峰不超过 800 kW。若另一天冲回 1,000 kW，这笔节省就会消失。`,
						`This dispatch delivers ${T(energy)} kWh. Other peaks are assumed at or below 800 kW. Another 1,000 kW peak would erase the saving.`,
					),
			account: { need: 1000 * 20, bill: peak * 20 },
			caption: t('账单节省归用户', 'The host keeps the savings'),
			flow: [
				[shop, t('压低高峰电表读数', 'Lower metered peak')],
				[t('公用事业账单', 'Utility bill'), t('需量费下降', 'Lower demand charge')],
				[t('用户保留节省', 'Savings stay with host'), t('第三方需另签分成合同', 'Third party needs a contract')],
			],
			why: t(
				'工厂能把收益和实际账单对上。自有设备留存节省，第三方投资者则要约定租金、分成基线或服务费。',
				'The host can verify savings on its bill. Owners keep their own savings. Third-party investors need a lease, service fee or shared-savings baseline.',
			),
			test: t(
				'需量按 kW、电量按 kWh。复核费率表、计费窗口、历史峰值下限与回充时段，避免把这一项节省当成净收益。',
				'Demand is kW, energy is kWh. Verify the rate plan, billing window, ratchets and recharge timing before estimating net savings.',
			),
			notes: [
				t(
					'参照 SDG&E 的高峰需量计费逻辑，所有负荷及 20 美元/kW 月费均为教学假设。仅核算一个高峰需量分项，不含其他需量、电能、固定费用或设备成本。',
					'Based on SDG&E’s on-peak demand design. Load and the $20/kW monthly rate are invented for teaching. Only one on-peak component is modelled, excluding other demand, energy, fixed or equipment costs.',
				),
				t(
					'假设电量充足、回充不产生新计费峰值。现场反事实必须依靠完整账期的计量数据。',
					'Assumes sufficient energy and no new recharge peak. A real counterfactual requires a complete billing cycle.',
				),
			],
			refs: 'sd p4 p1',
			finding: 5,
		};
	}
	const net = [30, 60, 90][k],
		toll = 50,
		res = net - toll;
	return {
		where: t('德国 · 固定费调度权合同', 'Germany · Fixed-fee tolling'),
		basis: t('合同示意 · 非实际报价', 'Illustration · no quoted terms'),
		title: t('业主收固定费，交易商承担市场盈亏', 'The owner collects a fixed fee. The trader takes the market risk.'),
		pain: t(
			'交易商想把可调功率放进自己的交易组合。固定费买到的是约定范围内的商业调度权，业主仍需保证设备可用。',
			'A trader wants flexible power in its portfolio. A fee buys commercial dispatch rights within agreed limits. The owner must keep the asset available.',
		),
		selection: t('付费前交易净值 · €/kW/年', 'Market value before the fee · €/kW/yr'),
		options: [t('低 · 30', 'Low · 30'), t('中 · 60', 'Mid · 60'), t('高 · 90', 'High · 90')],
		start: net / 5,
		plot: basis(
			a(21, (i) => i * 5 - toll),
			'€/kW/y',
			t('交易商付费后留存', 'Trader residual after fee'),
			a(21, (i) => T(i * 5)),
			{
				second: a(21, () => toll),
				axis: [0, 5, 10, 15, 20],
				fixed: true,
				tag: t('虚线为业主固定费', 'Dashed · owner fee'),
				lo: -50,
				hi: 65,
			},
		),
		frame: (i) =>
			snap(0, t('合同期内', 'Contract'), {
				read: t('商业调度权', 'Dispatch rights'),

				station: t('业主保可用', 'Availability'),
				end: t('电力市场', 'Markets'),
				power: t('按约定调度', 'Contract limits'),
			}),
		steps: [],
		metric: t('交易商付费后留存', 'Trader residual'),
		...amount(res, (v) => (v > 0 ? '+' : '') + T(v)),
		unit: '€/kW/y',
		bad: res < 0,
		formula: t(`交易净值 ${net} − 固定费 ${toll} = ${res}`, `Market value ${net} − toll ${toll} = ${res}`),
		takeaway: t(
			'横轴为付费前市场净值。三种情景下，合规业主都收 50 €/kW/年。交易商承担下行，也保留超额收益。',
			'The x-axis is value before toll. The compliant owner receives €50/kW/year in every case. The trader retains upside and bears downside.',
		),
		account: { net, toll },
		caption: t('固定费现金路径', 'Fixed fee flow'),
		flow: [
			[t('市场及交易组合', 'Market portfolio'), t('净交易收益，可能亏损', 'Net result may be negative')],
			[t('调度权买方', 'Tolling buyer'), t('承接市场波动', 'Bears market volatility')],
			[asset, t('提供可用性换取固定费', 'Availability for a fee')],
		],
		why: t(
			'当交易商预计调度和组合对冲价值足以覆盖固定费、风险与执行成本，就可能签约。签了合同也会亏损，终端用户不必直接为调度权付款。',
			'A buyer can contract if expected trading and portfolio hedging value cover the fee, risk and execution costs. It can still lose money. End users need not pay the toll directly.',
		),
		test: t(
			'核对调度边界、循环、充电成本、衰减赔付、可用率扣款和交易对手信用。已让渡的现货与备用收入不能再加到业主固定费。',
			'Check dispatch limits, cycles, charging, degradation, deductions and credit. Do not add transferred energy and reserve income to the owner’s toll.',
		),
		notes: [
			t(
				'德国有把多个站点聚合成虚拟电池、按年收固定费的公开案例。这里使用虚拟单位价格，未引用任何具体项目费率或预测。',
				'Germany has a publicly described virtual portfolio with a fixed annual fee. The displayed values are independent teaching inputs, not project terms.',
			),
			t(
				'净值已扣购电和直接市场成本，尚未扣固定费。未计组合外的对冲价值、担保成本和业主运维费用。',
				'Market value is after energy purchases and direct trading costs but before toll. External hedge value, credit support and owner operating costs are excluded.',
			),
		],
		refs: 'toll bank pool p2',
		finding: 9,
	};
}
