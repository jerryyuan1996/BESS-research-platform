// Stylised physical dispatch. The test asset and price index below never
// enter a project valuation, market ranking or historical observation.
import { mandates } from './localMandates.js';
const fmt = (value) => value.toLocaleString('en-US', { maximumFractionDigits: 2 }).replace('-', '−');
const pair = (text, t) => t(text[1], text[0]);
const slot = (i) => '+' + String(i).padStart(2, '0') + 'h';

export function strategy(market, variant, t, {includeStress = true} = {}) {
	const local = mandates[market.id],
		mode = local.mode;
	const name = pair(market.name, t);
	const maxPower = 10;
	// Power measured at the meter. Positive values are exports. Four
	// one-hour purchases fill the usable store in the physical scenarios.
	const trade = mode === 'spread';
	const power = Array(21).fill(0);
	const full = trade ? 1 : maxPower * 4;
	const efficiency = trade ? 0.9 : 1;
	power.fill(-Math.min(maxPower, full), 0, trade ? 1 : 4);
	const first = 7;
	const buy = t('充电', 'Charge');
	const sell = t('放电', 'Discharge');
	const hold = t('留电', 'Hold');
	const product = pair(local.product, t);
	const base = {
		where: name,
		basis: t('模拟调度 · 假设参数', 'Dispatch exercise · illustrative inputs'),
		pain: pair(local.thesis, t),
		test: pair(local.test, t),
		start: first,
		refs: '',
		local: true,
		caption: product,
		steps: [
			[0, buy],
			[5, hold],
			[first, sell],
		],
	};
	let result;
	if (mode === 'duration') {
		const windows =
			market.id === 'pjm'
				? [4, 6, 8, 10]
				: market.id === 'ca_on'
					? [4, 8, 10, 12]
					: market.id === 'it'
						? [4, 5, 6, 8]
						: [4, 7, 8, 12];
		const duration = windows[variant];
		const offer = Math.min(maxPower, full / duration);
		power.fill(offer, first, first + duration);
		result = {
			title: t('同一电站，承诺时长越长，可报功率越低', 'Longer commitments reduce the power you can offer'),
			metric: t('可持续放电功率上限', 'Sustained export limit'),
			amount: offer,
			unit: 'MW',
			formula: 'min(' + maxPower + ' MW, ' + full + ' MWh ÷ ' + duration + ' h)',
			selection: t('同一电站，改变模拟连续放电时长', 'Vary the delivery window on the same battery'),
			options: windows.map((h) => h + ' h'),
			takeaway: t(
				'连续送电 ' + duration + ' 小时，最多可报 ' + fmt(offer) + ' MW。实际获认定的容量还要按当地规则核算。',
				'For ' + duration + ' hours the physical ceiling is ' + fmt(offer) + ' MW. Apply local accreditation rules separately.',
			),
			flow: [
				[t('容量采购方', 'Capacity buyer'), t('要求持续交付', 'Requires sustained output')],
				[t('资格核定', 'Qualification'), t('核对可持续功率和可用性', 'Check duration and availability')],
				[t('储能电站', 'Battery'), t('按获认定及履约结果结算', 'Receipts depend on award and performance')],
			],
			why: t(
				'高峰需求持续数小时，能量耗尽后，额定功率再大也无法继续供电。',
				'Peak demand can last several hours. Once stored energy runs out, nameplate power cannot serve it.',
			),
			method: t(
				'各时长均为物理测试窗口。放电功率取额定功率和可用电量除以交付时长两者中的较小值。',
				'All windows are physical tests. Sustained power is the lower of rated power and usable energy divided by hours.',
			),
		};
	} else if (mode === 'contract') {
		const instructed = ['sa', 'nl'].includes(market.id);
		const early = includeStress ? [0, 5, 10, 20] : [0, 5, 10];
		const used = early[variant] ?? early[0];
		const hours = 4;
		const target = 7.5;
		const need = target * hours;
		const remaining = full - used;
		const buffer = remaining - need;
		power[4] = power[5] = used / 2;
		power.fill(Math.min(remaining / hours, target), first, first + hours);
		result = {
			title: instructed
				? t('提前调用后，按下一次指令倒算补电量', 'Check the energy needed between dispatch calls')
				: t('先留足履约电量，再卖前一时段的电', 'Protect delivery before selling energy early'),
			metric: t('交付后的余量或缺口', 'Delivery buffer or shortfall'),
			amount: buffer,
			unit: 'MWh',
			bad: buffer < 0,
			formula: full + ' MWh − ' + used + ' MWh − ' + need + ' MWh',
			selection: instructed
				? t('调整先前两小时被调用的电量', 'Vary energy called in the preceding two-hour block')
				: t('模拟提前两小时累计售电量', 'Vary energy sold in two earlier hours'),
			options: early.map((m) => m + ' MWh'),
			steps: [
				[0, buy],
				[4, instructed ? t('提前调用', 'Earlier call') : t('提前交易', 'Early sale')],
				[first, t('履约', 'Deliver')],
			],
			takeaway:
				t(
					'假设需以 ' + target + ' MW 连续送电 ' + hours + ' 小时。',
					'Assume delivery of ' + target + ' MW for ' + hours + ' hours. ',
				) +
				(buffer < 0
					? t('尚缺 ' + -buffer + ' MWh，须在交付前补电。', 'Recharge ' + -buffer + ' MWh before delivery to close the gap.')
					: t('可完成交付，仍余 ' + buffer + ' MWh。', 'Delivery is covered with ' + buffer + ' MWh to spare.')),
			flow: [
				[t('合同买方', 'Contract buyer'), t('预订交付窗口', 'Secures delivery window')],
				[t('调度安排', 'Dispatch rights'), t('按调度权限核实提前放电安排', 'Verify who can dispatch the battery early')],
				[t('储能业主', 'Owner'), t('按合同核对可用率与扣款', 'Check availability and deductions')],
			],
			why: instructed
				? t(
						'连续调用可能耗尽电量。服务安排须留足恢复电量的时间和充电功率。',
						'Successive dispatch calls can deplete the battery. The service arrangement needs enough recharge time and import capability.',
					)
				: t(
						'买方需要在约定时段获得供电。若提前售电导致履约不足，交易收益可能被扣款抵消。',
						'The buyer needs delivery within the agreed window. Deductions for missed delivery could absorb the value of an earlier sale.',
					),
			method: t(
				'先扣掉提前送出的电量，再扣除模拟履约义务。电量不足时，图中按剩余能量均匀放电。调度权限以实际协议为准。',
				'Subtract early delivery and the hypothetical obligation from stored energy. A shortfall spreads available energy evenly across the window. The agreement determines dispatch rights.',
			),
		};
	} else if (mode === 'reserve') {
		const scheduled = [0, 3, 6, 10];
		const sold = scheduled[variant];
		const spare = maxPower - sold;
		power.fill(sold, first, first + 4);
		result = {
			title: t('排定送电越多，能再报的向上备用越少', 'Scheduled exports leave less room for upward reserve'),
			metric: t('向上调节功率余量', 'Upward headroom'),
			amount: spare,
			unit: 'MW',
			formula: t('送出上限', 'Export limit') + ' ' + maxPower + ' MW − ' + t('已排定', 'Scheduled') + ' ' + sold + ' MW',
			selection: t('调整模拟排定送出功率', 'Change the scheduled export'),
			options: scheduled.map((m) => m + ' MW'),
			steps: [
				[0, buy],
				[5, hold],
				[first, t('排程', 'Schedule')],
			],
			takeaway:
				t('模拟只执行已排定的送电计划。', 'Only scheduled delivery runs in this example. ') +
				(spare
					? t(
							'若再调用 ' + spare + ' MW，上网功率将达到并网上限。',
							'Calling a further ' + spare + ' MW would fill the grid connection.',
						)
					: t('电池仍有电，但没有额外送出空间。', 'Even a full battery has no additional export headroom.')),
			flow: [
				[t('系统运营方', 'System operator'), t('采购可调用功率', 'Procures callable power')],
				[t('可用与调用', 'Availability and use'), t('按产品分别核对条件', 'Check product-specific terms')],
				[t('储能电站', 'Battery'), t('预留功率和足够电量', 'Reserves power and energy')],
			],
			why: t(
				'系统需要短时间增加供电。提前卖满送出功率，会挤占同一时段的向上调节空间。',
				'The system may need extra supply at short notice. A fully scheduled connection leaves no room to increase output.',
			),
			method: t(
				'假设送出功率上限等于逆变器上限，连续四小时按排程送电。图中未触发额外调用，未考虑响应速度、最低报量及资格限制。',
				'The inverter and connection share one limit. Scheduled output lasts four hours. No additional call is simulated. Response time, minimum offers and eligibility are excluded.',
			),
		};
	} else if (trade) {
		const prices = includeStress ? [95, 110, 120, 150] : [120, 150];
		const price = prices[variant] ?? prices[0];
		const cost = 100;
		const margin = price * efficiency - cost;
		power[first] = efficiency;
		result = {
			title: t('卖价要先覆盖充放电损耗，交易才有毛利', 'The sale must cover round-trip losses'),
			metric: t('单次交易毛差', 'Gross margin'),
			amount: margin,
			unit: t('点', 'pts'),
			bad: margin < 0,
			formula: efficiency + ' MWh × ' + price + ' − 1 MWh × ' + cost,
			selection: t('买价固定为 100 点，改变售电价（点/MWh）', 'Vary the sale price in points/MWh. Buy at 100.'),
			options: prices.map(String),
			takeaway: t(
				'买入 1 MWh，只能卖出 0.9 MWh。卖价需超过每 MWh ' + fmt(cost / efficiency) + ' 点才有正毛差。',
				'Buy 1 MWh and sell 0.9 MWh. Gross margin turns positive above ' + fmt(cost / efficiency) + ' points/MWh.',
			),
			flow: [
				[t('低价购电', 'Purchase'), t('按 100 点买入 1 MWh', 'Buy 1 MWh at 100 points')],
				[t('储能损耗', 'Round-trip losses'), t('损耗 10%，余 0.9 MWh', 'Lose 10% and retain 0.9 MWh')],
				[t('售电结算', 'Sale'), t('按模拟卖价结算出库电量', 'Settle delivered energy at the selected price')],
			],
			why: t(
				'把电量从供应宽松的时段移至供应偏紧的时段，可满足高峰用电需求。利润取决于实际成交和损耗。',
				'Shifting supply to a tighter hour can meet peak demand. Execution prices and losses determine the gross margin.',
			),
			method: t(
				'价格采用假设指数，单位为点/MWh。假设成交后买电充入 1 MWh，往返效率 90%，未计费用、衰减与偏差。',
				'Prices are an illustrative index in points/MWh. Assume both trades clear, with 1 MWh purchased and 90% round-trip efficiency. Fees, wear and imbalances are excluded.',
			),
		};
	} else throw new Error('Unsupported dispatch exercise');
	const soc = [];
	let stored = 0;
	for (const p of power) {
		stored -= p < 0 ? p * efficiency : p;
		soc.push(Math.max(0, stored));
	}
	return {
		...base,
		...result,
		value: fmt(result.amount),
		notes: [
			result.method,
			trade
				? t(
						'模拟时钟以第一笔充电为起点。正数表示送出，负数表示吸收。',
						'The clock starts with the first purchase. Positive MW denote export and negative MW import.',
					)
				: t(
						'统一采用 10 MW / 40 MWh 假设电站。模拟时钟以空电开始，满功率充电四小时。忽略损耗、衰减和费用，参数仅用于教学。',
						'Assume a 10 MW / 40 MWh battery. Start empty and charge at rated power for four hours. This physical exercise excludes losses, wear and fees.',
					),
		],
		plot: {
			name: t('净送出功率', 'Net export'),
			unit: 'MW',
			step: true,
			y: power,
			labels: power.map((_, i) => slot(i)),
			axis: [0, 5, 10, 15, 20],
			tag: t('模拟时钟 · 每时段一小时', 'Elapsed hours · simulated'),
		},
		frame(i) {
			const p = power[i],
				label = p ? (p > 0 ? sell : buy) + ' ' + fmt(Math.abs(p)) + ' MW' : t('待命', 'Idle');
			return {
				p,
				at: slot(i),
				power: label,
				station: label,
				route: p ? 1 : -1,
				reverse: p < 0,
				soc: soc[i] / full,
				read: t('时段末可用电量 ', 'Energy after interval ') + fmt(soc[i]) + ' MWh',
				end: t('电网', 'Grid'),
				dusk: i >= first ? 0.88 : 0.43,
			};
		},
	};
}
