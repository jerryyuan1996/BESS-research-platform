// Optional, same-zone price exercise, independent of the physical example.
// The site already publishes these attributed public snapshots. Only fetch
// the selected one, after an explicit click, never on a market page.
import { PRICE_HISTORY } from '../experience/downsideHistory.js';
import { snapshotPath } from '../governance/datasets.js';

function priceSpec(id) {
	if (!Object.hasOwn(PRICE_HISTORY, id) || id === 'jp_tokyo') return null;
	if (id === 'wa') return ['Australia/Perth', 30, 'AUD/MWh', 'PT30M'];
	if (id === 'pl') return ['Europe/Warsaw', 60, 'EUR/MWh', 'PT60M'];
	if (id.startsWith('jp_')) return ['Asia/Tokyo', 30, 'JPY/MWh', 'PT30M'];
	return null;
}
export function localDays(data, id) {
	const spec = priceSpec(id);
	if (
		!spec ||
		data?.marketId !== id ||
		data.datasetId !== PRICE_HISTORY[id] ||
		data.schemaVersion !== 1 ||
		data.authority !== 'observed' ||
		!Array.isArray(data.series) ||
		!/^https:\/\//.test(data.source?.url) ||
		typeof data.source.attribution !== 'string'
	)
		return [];
	const [zone, step, price, resolution] = spec;
	const cutoff = Date.parse(data.fetchedAt);
	if (!Number.isFinite(cutoff) || data.units?.price !== price || data.coverage?.resolution !== resolution) return [];
	const calendar = new Intl.DateTimeFormat('sv-SE', {
		timeZone: zone,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23',
	});
	const days = new Map();
	let last = Infinity;
	for (let i = data.series.length - 1; i >= 0 && days.size < 10; i--) {
		const row = data.series[i];
		const timestamp = Date.parse(row?.t);
		if (!Number.isFinite(timestamp) || timestamp >= last || !Number.isFinite(row.v) || timestamp % (step * 60000)) return [];
		last = timestamp;
		if (timestamp + step * 60000 > cutoff) continue;
		const [day, slot] = calendar.format(timestamp).split(' ');
		if (!days.has(day)) days.set(day, []);
		days.get(day).unshift({ slot, price: row.v });
	}
	// Incomplete and clock-change days are deliberately excluded.
	return [...days].filter(([, rows]) => rows.length === 1440 / step).slice(0, 7);
}

export function priceExercise(el, t) {
	let key;
	const memo = new Map();
	async function load(id) {
		if (memo.has(id)) return memo.get(id);
		const response = await fetch(snapshotPath(PRICE_HISTORY[id]), { cache: 'no-cache' });
		if (!response.ok) return null;
		const data = await response.json();
		const days = localDays(data, id);
		if (!days.length) return null;
		const record = { days, source: data.source };
		memo.set(id, record);
		return record;
	}
	function render(id, zh) {
		const spec = priceSpec(id);
		el.hidden = !spec;
		const next = [id, zh].join('/');
		if (key === next) return;
		key = next;
		el.replaceChildren();
		if (!spec) return;
		const [zone, step, unit] = spec;
		const label =
			id === 'wa'
				? t('西澳 WEM 参考价', 'WEM reference prices')
				: id === 'pl'
					? t('波兰日前均价', 'Poland day-ahead averages')
					: id === 'jp_kyushu'
						? t('九州日前价', 'Kyushu day-ahead prices')
						: t('北海道日前价', 'Hokkaido day-ahead prices');
		el.innerHTML = `<div class="history-head"><h2>${label} · ${unit}</h2><button>${t('选择充放电时段', 'Test a historical trade')} ↗</button></div><div class="history-body" role="status"></div>`;
		const open = el.querySelector('button'),
			body = el.lastElementChild;
		open.onclick = async () => {
			open.disabled = true;
			body.textContent = t('加载已发布的本地电价…', 'Loading published prices…');
			const series = await load(id).catch(() => null);
			if (!open.isConnected) return;
			open.disabled = false;
			if (!series) {
				body.textContent = t('暂时没有可用的完整历史日。', 'No complete historical day available.');
				open.textContent = t('重试', 'Retry');
				return;
			}
			const { days, source } = series;
			const options = days[0][1].map(({ slot }, i) => `<option value="${i}">${slot}</option>`).join('');
			body.innerHTML = `<div class="history-choices">
       <label>${t('交付日', 'Delivery date')}<select>${days.map(([day], i) => `<option value="${i}">${day}</option>`).join('')}</select></label>
       <label>${t('购电', 'Buy')}<select>${options}</select></label><label>${t('售电', 'Sell')}<select>${options}</select></label>
       <div><small>${t('毛差 · 模拟', 'Gross margin · simulated')}</small><output></output></div></div>
       <p></p><small>${zone} · ${step} min · ${t('假设买入 1 MWh，售出 0.9 MWh，未扣费用和衰减。', 'Buy 1 MWh and sell 0.9 MWh, before fees and wear.')}
       ${id === 'pl' ? t('按 15 分钟价格取小时均价，并按交易日汇率换算。', 'Hourly mean of quarter-hour prices converted at the trading-day reference rate.') : ''}
       <a target="_blank" rel="noopener noreferrer"></a></small>`;
			const link = body.querySelector('a');
			link.href = source.url;
			link.textContent = source.attribution + ' ↗';
			const [day, buy, sell] = body.querySelectorAll('select');
			buy.value = 720 / step;
			sell.value = 1080 / step;
			const refresh = () => {
				const rows = days[day.value][1];
				for (const [i, opt] of [...sell.options].entries()) opt.disabled = i <= +buy.value;
				if (+sell.value <= +buy.value) sell.value = +buy.value + 1;
				const cost = rows[buy.value].price,
					sold = rows[sell.value].price;
				const result = body.querySelector('output');
				if (0.9 * sold < cost) {
					result.textContent = t('成本未覆盖', 'Cost not covered');
					body.querySelector('p').textContent = t('所选时段的价差不足以覆盖购电和损耗。', 'The spread does not cover charging and losses in the selected intervals.');
					return;
				}
				const net = 0.9 * sold - cost;
				result.textContent = net.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ' + unit.slice(0, 3);
				body.querySelector('p').textContent =
					t('售电收入 ', 'Sale ') + '0.9 × ' + sold + ' − ' + t('购电成本 ', 'purchase ') + '1 × (' + cost + ')';
			};
			buy.options[buy.options.length - 1].disabled = true;
			body.onchange = refresh;
			refresh();
			open.hidden = true;
			day.focus({ preventScroll: true });
		};
	}
	return { render };
}
