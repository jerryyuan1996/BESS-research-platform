import { guide, deals, localChecks } from './contractGuide.js';
import { scenarios, settle, structures, terms } from './settlement.js';
import { mandates } from './localMandates.js';

export function contractDesk(root, t, esc, L) {
	const find = (selector) => root.querySelector(selector);
	const format = (v) => Number(v.toFixed(2)).toLocaleString('en-US').replace('-', '−');
	let mode, values, coverage, preset, market, lastLanguage;
	const sources = (keys) =>
		keys
			.map((key) => {
				const [name, url] = deals[key];
				return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} ↗</a>`;
			})
			.join('');
	const reset = (i) => {
		preset = i;
		values = { ...scenarios[i] };
	};
	function slider(key, title, amount, min = -30, max = 120) {
		return `<label class="contract-input"><span>${title}</span><b data-read="${key}"></b>
		<input type="range" min="${min}" max="${max}" step="5" value="${amount}" aria-label="${title}" data-field="${key}"></label>`;
	}
	function explanation(c) {
		const { fee, fixed, floor, upside } = terms;
		if (mode === 'merchant') return t(`正净值 × ${fee}% 的服务费`, `${fee}% service fee on positive net value`);
		if (mode === 'toll')
			return t(`固定费 ${fixed} 替代已签容量的交易收益`, `Toll ${fixed} replaces the covered trading result`);
		if (mode === 'floor') return t(`保底 ${floor} ＋ 超出部分 × ${upside}%`, `Floor ${floor} + ${upside}% of excess`);
		return t(
			`实站净值 ＋ 覆盖比例 ×（${fixed} − ${c.floating}）`,
			`Site value + coverage × (${fixed} − ${c.floating.toLowerCase()})`,
		);
	}
	function calculate() {
		for (const key of structures) {
			const result = settle(key, values, coverage);
			find(`[data-value="${key}"]`).textContent = format(result.owner);
		}
		const result = settle(mode, values, coverage);
		const signed = (v) => (v > 0 ? '+' : '') + format(v);
		find('#owner-receipt').textContent = format(result.owner);
		find('#partner-result').textContent = signed(result.counterparty);
		find('#owner-change').textContent = signed(result.change);
		for (const input of root.querySelectorAll('[data-field]')) {
			const key = input.dataset.field;
			const v = input.value + (key === 'coverage' ? '%' : '');
			input.setAttribute('aria-valuetext', v);
			find(`[data-read="${key}"]`).textContent = v;
		}
		root.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.preset === preset));
		const gap = values.net - values[mode];
		find('#contract-math').textContent = Number.isFinite(gap)
			? t(
					`实站与参考值相差 ${signed(gap)} 点。全额覆盖时，业主仍保留这个差额。`,
					`Site minus reference is ${signed(gap)} points. This gap remains at full coverage.`,
				)
			: t(
					`业主保留 ${100 - coverage}% 的自营份额。双方合计 ${format(values.net)} 点，等于原交易净值。`,
					`The owner self-trades ${100 - coverage}%. Both sides sum to the original ${format(values.net)} points.`,
				);
	}
	function selection() {
		const entry = guide(t)[mode];
		root.querySelectorAll('[data-contract]').forEach((el) => el.setAttribute('aria-pressed', el.dataset.contract === mode));
		find('#floating-control').innerHTML = entry.floating ? slider(mode, entry.floating, values[mode]) : '';
		find('#contract-info').innerHTML =
			`<div class="contract-intro"><h3>${t(entry.name + ' · ' + entry.label, entry.name)}</h3><p>${entry.how}</p><strong>${explanation(entry)}</strong></div>
		<dl>${[
			[t('得失与风险', 'Trade-offs'), entry.risk],
			[t('可融资性', 'Bankability'), entry.bank],
			[t('后续机会', 'Outlook'), entry.outlook],
			[t('服务商与案例', 'Providers and deals'), entry.deal],
		]
			.map(([name, body]) => `<div><dt>${name}</dt><dd>${body}</dd></div>`)
			.join('')}</dl>
		<div class="contract-links">${sources(entry.sources)}</div>`;
		calculate();
	}
	root.addEventListener('click', (e) => {
		const button = e.target.closest('button');
		if (!button) return;
		if (button.dataset.contract) {
			mode = button.dataset.contract;
			selection();
		} else if (button.hasAttribute('data-preset')) {
			reset(+button.dataset.preset);
			find('[data-field="net"]').value = values.net;
			selection();
		}
	});
	root.addEventListener('input', (e) => {
		const key = e.target.dataset.field;
		if (!key) return;
		if (key === 'coverage') coverage = +e.target.value;
		else {
			values[key] = +e.target.value;
			preset = -1;
		}
		calculate();
	});
	return (desk, zh) => {
		const [initial, prompt, ...refs] = desk ? localChecks(t)[desk.id] : ['toll'];
		if (market !== desk) {
			market = desk;
			mode = initial;
			coverage = 100;
			reset(0);
		} else if (lastLanguage === zh) return;
		lastLanguage = zh;
		const c = guide(t);
		const cases = [t('常态', 'Base'), t('市场走弱', 'Weak market'), t('错过高价', 'Missed spike'), t('跑赢市场', 'Outperform')];
		const rule = desk && mandates[desk.id].source;
		root.innerHTML = `<div class="contract-head">
			<h2 id="contract-title">${t('同一笔交易，换份合同能留下多少？', 'How much does the owner keep under each contract?')}</h2>
			<small>${t('独立演算 · 同期同容量，单位为点', 'Separate example · points per period for equal capacity')}</small>
		</div>
		${
			desk
				? `<div class="contract-local"><strong>${esc(L(desk.name))}</strong> ${esc(prompt)}
			<div class="contract-links"><a href="${esc(rule[1])}" target="_blank" rel="noopener noreferrer">${esc(rule[0])} ↗</a>${sources(refs)}</div>
		</div>`
				: ''
		}
		<p class="contract-note">${t('下面六种合同是互斥算例。点击合同查看风险和真实案例。参数均为教学假设，不代表当地报价或可签条款，不进入项目 IRR。', 'Choose one of six alternative examples to inspect risk and published deals. Inputs are illustrative. Local availability and pricing require confirmation. Project IRRs are unchanged.')}</p>
		<div class="contract-work">
			<div class="contract-sim">
				<div class="contract-presets" role="group" aria-label="${t('市场情景', 'Market scenarios')}">${cases.map((name, i) => `<button data-preset="${i}">${name}</button>`).join('')}</div>
				${slider('net', t('实站交易净值', 'Site trading value'), values.net)}
				${slider('coverage', t('合同覆盖比例', 'Contracted share'), coverage, 0, 100)}
				<div id="floating-control"></div>
				<h3>${t('比较业主所得', 'Compare owner receipts')}</h3>
				<div class="contract-modes" role="group" aria-label="${t('合同机制', 'Contract structure')}">${structures.map((key) => `<button data-contract="${key}"><span>${c[key].name}</span><b data-value="${key}"></b></button>`).join('')}</div>
				<div class="contract-totals" role="status" aria-atomic="true">
					<span>${t('业主所得', 'Owner')}<b id="owner-receipt"></b></span>
					<span>${t('比全自营', 'vs self-trade')}<b id="owner-change"></b></span>
					<span>${t('对手方损益', 'Other party')}<b id="partner-result"></b></span>
				</div><p id="contract-math"></p>
			</div>
			<div id="contract-info"></div>
		</div>
		<details><summary>${t('算例口径与防止重复计收', 'Settlement assumptions and double counting')}</summary>
		<p>${t('1 点代表同一期间、同一容量的一份假设金额。实站净值已扣购电与直接交易成本，未扣合同结算、运维、衰减、担保和税费。各方案假设完全履约，实际调度结果相同，仅比较现金分配。未覆盖部分由业主自营。', 'A point represents one hypothetical cash unit on a common capacity and period basis. Site value deducts purchases and direct trading costs before contracts, operations, wear, credit support and taxes. Assume full performance and identical physical results. The owner trades the uncovered share directly.')}</p>
		<p>${t('业主所得与对手方损益之和等于实站净值。实物包租中对手方保留交易净值并付固定费。金融合约只加减差额，参考值已折算为相同单位。切换情景会重设实站和三个参考值，覆盖比例保持不变。', 'Owner and counterparty results sum to site value. A physical toll buyer keeps the covered trading value and pays the toll. Financial contracts settle differences against references in the same units. Scenarios reset the site and three reference values while preserving coverage.')}</p>
		<p>${t('容量、备用和构网服务要先核对调度权、可用功率和电量。已转让、已含在结算基数中或没有独立付款依据的服务，不得另加一次。', 'For capacity, reserves and grid-forming services, check dispatch rights, available power and stored energy. Never add transferred revenues, services already included or capabilities without a separate payment basis.')}</p>
		</details>`;
		selection();
	};
}
