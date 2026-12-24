import { guide, localChecks } from './contractGuide.js';
import { casesFor, disclosures } from './disclosures.js';
import { scenarios, settle, terms, readInputs, shareInputs, readHedge, shareHedge, exampleHedge } from './settlement.js';
import { drawPayoff, format, signed, valueAt } from './payoffChart.js';
import { mandates } from './localMandates.js';
import { selection, updateLocation } from './navigation.js';

export function contractDesk({ root, t, esc, L, ic, desks, dialog, setMarket }) {
	const find = (selector) => root.querySelector(selector);
	const deskById = (id) => desks.find((d) => d.id === id);
	const model = { example:selection.example, hedge: {...exampleHedge} };
	const guaranteed = () => model.mode === 'guarantee';
	const variable = () => guaranteed() && model.hedge.basis === 'indexed' ? t('市场基准指数','Market benchmark') : entries[model.mode].floating;
	let desk, cases, entries, zh, preset;
	const firstLink = selection.tab === 'contracts' && selection.contract;
	const initial = readInputs(selection.inputs);
	const netLabel = () => t('实站交易净值', 'Site trading value');
	const field = () => (variable() ? (guaranteed() ? 'index' : model.mode) : 'net');
	const axis = () => variable() || netLabel();
	const labels = () => [
		t('基准', 'Base'),
		t('价差收窄', 'Weak market'),
		t('错过高价', 'Missed spike'),
		t('跑赢市场', 'Outperform'),
		t('交易亏损', 'Trading loss'),
		t('市场走强', 'Strong market'),
	];
	const ordered = [4, 1, 0, 5, 2, 3];
	const link = (label, url) =>
		`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${ic('up', 14)}</a>`;
	const deskName = (d) => esc(L(d.name));
	function sync() {
		updateLocation({
			zh,
			market: desk,
			contract: model.mode, example:model.example, hedge: guaranteed()?shareHedge(model.hedge):null,
			inputs: model.mode && (preset !== 0 || model.coverage !== 100) ? shareInputs(model) : null,
		});
		document.title = [L(desk.name), entries[model.mode]?.name, t('金融产品', 'Financial products'), 'GLOBAL BESS']
			.filter(Boolean)
			.join(' · ');
	}
	function picker() {
		const group = (label, verified) =>
			`<optgroup label="${label}">${desks
				.filter((d) => Boolean(casesFor(d.id).length) === verified)
				.map(
					(d) =>
						`<option value="${d.id}" ${d === desk ? 'selected' : ''}>${deskName(d)}${verified ? ' · ' + casesFor(d.id).length : ''}</option>`,
				)
				.join('')}</optgroup>`;
		return `<label class="desk-picker">${ic('globe', 18)}
			<select id="contract-market" aria-label="${t('金融产品市场', 'Financial product market')}">
			${group(t('已收录案例 · 数量', 'Public cases · count'), true)}
			${group(t('本页暂无核实案例', 'No verified case here'), false)}
			</select></label>`;
	}
	function indexRows() {
		return disclosures
			.map((item, i) => {
				const entry = guide(t, item.market)[item.mode];
				return `<button data-disclosure="${i}"><span>${deskName(deskById(item.market))} · ${entry.name}</span>
				<b>${esc(item.parties)}</b>${ic('right', 15)}</button>`;
			})
			.join('');
	}
	function index() {
		dialog.classList.add('study');
		dialog.querySelector('#topic').textContent = t('公开案例索引', 'Public case index');
		dialog.querySelector('#notes').innerHTML =
			`<p>${t('选择一笔交易，切换至该市场并查看原始公告。仅列本页已核实的案例。', 'Select a transaction to open its market and primary source. The list covers verified examples in this guide.')}</p>
			<div class="matrix">${indexRows()}</div>`;
		dialog.showModal();
		dialog.scrollTop = 0;
	}
	function openCase(e) {
		const button = e.target.closest('[data-disclosure]');
		if (!button) return;
		const item = disclosures[+button.dataset.disclosure];
		if (dialog.open) dialog.close();
		changeDesk(item.market, item.mode);
	}
	dialog.addEventListener('click', openCase);
	function changeDesk(id, mode) {
		const next = deskById(id);
		setMarket(next);
		render(next, zh, mode);
		find('#contract-market').focus({ preventScroll: true });
		window.scrollTo({ top: 0, behavior: 'instant' });
	}
	function slider(key, label) {
		const share = key === 'coverage', min = key === 'floor' ? 5 : share || key==='capacity' ? 0 : -30, max = key==='capacity'?30:share||key==='floor'?100:120;
		return `<label class="contract-input"><span>${label}</span><b data-read="${key}"></b>
			<input type="range" min="${min}" max="${max}" step="5"
				aria-label="${label}" data-field="${key}"></label>`;
	}
	function localContext() {
		const [publisher, url] = mandates[desk.id].source;
		return `<div class="contract-local"><strong>${deskName(desk)}</strong>
			${esc(localChecks(t)[desk.id])} ${link(t('市场规则 · ', 'Market rules · ') + publisher, url)}</div>`;
	}
	function render(next, language, requested) {
		const first = !desk;
		zh = language;
		if (next !== desk) {
			desk = next;
			cases = casesFor(desk.id);
			const fromLink = first && cases.some((c) => c.mode === firstLink);
			model.hedge = (fromLink && firstLink === 'guarantee' && readHedge(selection.hedge)) || {...exampleHedge};
			model.mode = fromLink ? firstLink : cases[0]?.mode;
			model.coverage = fromLink && initial ? initial.coverage : 100;
			model.values = fromLink && initial ? initial.values : { ...scenarios[0] };
		}
		if (requested && cases.some((c) => c.mode === requested)) model.mode = requested;
		entries = guide(t, desk.id);
		root.innerHTML = `<div class="contract-head"><div>
				<h2 id="contract-title">${t('合同如何改变业主收益？', 'How does a contract change owner returns?')}</h2>
				<p>${t('只列当地已披露的合同。图表用假设点数演算，条款与金额均为教学假设，不进入项目估值。', 'Only documented local contracts are shown. Simulated terms and cash points are independent of quotes and project valuations.')}</p>
			</div>${picker()}</div>`;
		if (!cases.length) {
			root.insertAdjacentHTML(
				'beforeend',
				`<div class="case-gap">
				<h3>${deskName(desk)} · ${t('暂无已核实的本地合同案例', 'No verified local contract in this guide')}</h3>
				<p>${t('现有资料不足以判断当地可签条款。以下市场规则仅用于核实调度边界。', 'Local contract terms remain unverified. The market rules below describe operational constraints only.')}</p>
				${localContext()}
				<button data-index>${t('切换至有公开案例的市场', 'Browse markets with public deals')} ${ic('right')}</button></div>`,
			);
			sync();
			return;
		}
		root.insertAdjacentHTML(
			'beforeend',
			`<div class="contract-modes" role="group" aria-label="${t('当地公开产品与业主所得', 'Local products and owner receipts')}">
			${cases
				.map(
					({ mode }) => `<button data-contract="${mode}">
				<span>${entries[mode].name}<small>${zh ? entries[mode].label : 'Owner receipts'}</small></span>
				<b data-value="${mode}"></b></button>`,
				)
				.join('')}
			<div class="cash-base"><span>${t('全自营', 'Unhedged')}<small>${t('对照组', 'Baseline')}</small></span><b id="cash-base"></b></div>
		</div>
		<div id="guarantee-case" hidden></div>
		<div class="contract-work">
			<div class="contract-plot">
				<div class="plot-title"><h3>${t('业主收益曲线', 'Owner payoff')}</h3><span>${t('同期同容量 · 单位为点', 'Same period & capacity · points')}</span></div>
				<div class="plot-keys">
					<span class="pay-line" id="selected-line"></span><span class="site-line">${t('全自营', 'Unhedged')}</span>
					<span class="gain-key">${t('增收', 'Gain')}</span><span class="loss-key">${t('少收', 'Foregone income')}</span>
				</div>
				<div id="payoff"></div>
				<div class="payoff-caption"><span id="pivot"></span><span id="x-label"></span></div>
				<p id="chart-explain"></p>
			</div>
			<div class="contract-controls">
				<div class="contract-totals" role="status" aria-atomic="true">
					<span>${t('业主所得', 'Owner')}<b id="owner-receipt"></b></span>
					<span>${t('比全自营', 'vs baseline')}<b id="owner-change"></b></span>
					<span>${t('对手方损益', 'Counterparty')}<b id="partner-result"></b></span>
				</div>
				<div class="contract-presets" role="group" aria-label="${t('市场情景', 'Market scenarios')}">
					${ordered.map((i) => `<button data-preset="${i}">${labels()[i]}</button>`).join('')}
				</div>
				${slider('net', netLabel())}
				<div id="floating-control"></div><div id="hedge-controls" hidden></div>
				${slider('coverage', t('合同覆盖比例', 'Contracted share'))}
				<div class="math-block"><strong id="contract-formula"></strong><p id="contract-math"></p></div>
			</div>
		</div>
		<div class="contract-study">
			<div id="contract-info"></div>
			<div class="contract-comparison"><h3>${t('六种情景下的现金分配', 'Cash flows across six scenarios')}</h3>
				<div id="comparison"></div><p id="comparison-note"></p></div>
		</div>
		${localContext()}
		<details class="contract-method"><summary>${t('计算口径与履约假设', 'Settlement and performance assumptions')}</summary>
			<p>${t('1 点代表相同容量和期间的一份假设金额。实站交易净值已扣购电和直接交易成本，未扣合同结算、运维、衰减、担保和税费。所有方案假设实站交易结果一致、双方完全履约。', 'One point is a hypothetical cash unit on equal capacity and period. Site value is net of energy purchases and trading costs, before contract settlement, operations, wear, credit support and taxes. Physical results are identical across alternatives. Both sides perform in full.')}</p>
			<p>${t('覆盖比例按比例分摊整站金额。未覆盖部分由业主自营，签约部分按所选合同结算。业主所得与对手方损益之和等于实站净值，三方演示另计一次容量收入。包租买方保留相应交易净值并付费，已经转让的收益不能重复计收。', 'The contracted share scales full-site amounts. The owner trades the rest. Owner and counterparty sum to site trading value plus any capacity cash in the three-party example. Under physical tolling the buyer keeps the covered trading result and pays the fee. Count transferred revenue only once.')}</p>
			<p>${t('金融结算的参考值折算为同期同容量点数。切换情景会同时重置实站净值和各参考值，并保留覆盖比例。情景没有概率权重，不能据此推算预期收益。', 'Financial references use the same cash basis. Presets reset site and reference values while keeping coverage. Scenarios have no probability weights and do not estimate expected returns.')}</p>
		</details>`,
		);
		select();
	}

	function buildGuarantee(){
		const panel=find('#guarantee-case'), controls=find('#hedge-controls');
		panel.hidden=controls.hidden=!guaranteed();
		panel.replaceChildren();
		controls.replaceChildren();
		if (!guaranteed()) return;
		const pair=(key,title,choices)=>`<div role="group" aria-label="${title}"><strong>${title}</strong><div>${choices.map(([k,label])=>`<button type="button" data-term="${key}" data-choice="${k}">${label}</button>`).join('')}</div></div>`;
		panel.innerHTML=`<div class="guarantee-layout">
			<div>
			<h3>07 · Jodłowa · 100 MW / 410 MWh</h3>
			<div class="guarantee-parties"><span>BKW · ${t('保底','Guarantee')}</span> → <b>OX2 · ${t('业主','Owner')}</b> ← <span>Capalo AI · ${t('交易','Trading')}</span></div>
			<p>${t('预计 2028 年投运，届时七年保底生效。结算基准、保底金额、费用与容量费处理未披露。以下两项假设同时控制波兰案例与下方独立点数演示。','The seven-year floor starts at commissioning, planned for 2028. The settlement reference, strike, fees and capacity treatment are undisclosed. These two assumptions apply to this case and the separate points exercise below.')}</p>
			<div class="guarantee-switches">
			${pair('basis', t('保底结算基准','Floor reference'),[['actual',t('实际收入','Actual revenue')],['indexed',t('市场指数','Market index')]])}
			${pair('additive',t('容量收入','Capacity payments'),[['inside',t('计入保底','Inside floor')],['additive',t('额外叠加','Additive')]])}
			</div>
			</div>
			<div class="guarantee-example">
			<strong>${t('年度示例 · 百万兹罗提 · 全额覆盖','Illustrative year · PLN m · 100% covered')}</strong>
			<label>${t('结算情景','Settlement example')} <select id="hedge-example">
				<option value="25">${t('重叠期 · 指数 25','Overlap · index 25')}</option>
				<option value="36">${t('错过高价 · 指数 36','Missed spike · index 36')}</option>
				<option value="before">${t('容量合同起始前 · 指数 25','Before capacity starts · index 25')}</option>
				<option value="after">${t('保底到期后 · 指数 25','After floor expiry · index 25')}</option>
			</select></label>
			<div id="hedge-result" role="status"></div>
			</div></div>
			<details><summary>${t('容量中标与合同来源','Capacity award and transaction sources')}</summary>
			<p>JRM/979 · 2029–2045 · 28,332 kW × 264.90 PLN/kW = 7,505,146.80 PLN ${t('每年，按中标价，未计调整。','per year at the award price before adjustments.')}</p>
			<div class="guarantee-parties">${link('BKW','https://www.bkw.com/en/press-releases/bkw-concludes-first-flexibility-agreement-in-poland')}
			${link('Capalo AI','https://capaloai.com/news/capalo-ai-to-optimize-and-trade-100-mw-410-mwh-jodlowa-battery-in-poland-under-unique-trilateral-agreement-with-ox2-and-bkw/')}
			${link('PSE · JRM/979','https://www.pse.pl/documents/20182/98611984/Ostateczne_wyniki_aukcji_glownej_na_2029.pdf#page=10')}
			${link('URE · PLN/kW','https://www.ure.gov.pl/download/9/15112/Ostateczneogloszeniewynikowaukcjiglownejna2029.pdf#page=18')}</div></details>`;
		find('#hedge-example').value=model.example || '25';
		controls.innerHTML = slider('floor', t('假设保底点数','Assumed floor · points')) + slider('capacity', t('假设容量费点数','Capacity · points'));
	}
	function updateGuarantee(){
		if(!guaranteed())return;
		const hedge=model.hedge;
		root.querySelectorAll('[data-term]').forEach(b=>{
			const v=b.dataset.term==='basis'?hedge.basis:hedge.additive?'additive':'inside';
			b.setAttribute('aria-pressed',String(b.dataset.choice===v));
		});
		const scenario=find('#hedge-example').value;
		const net=20, index=scenario==='36'?36:25, capacity=scenario==='before'?0:28332*264.9/1e6;
		const {owner,change}=settle('guarantee',{net,index},100,{...hedge,floor:30,capacity,active:scenario!=='after'});
		const parts=[net,capacity,change].map(n=>`<i style="width:${100*n/37.5051468}%"></i>`).join('');
		find('#hedge-result').innerHTML=`<p>${t('假设保底 30 · 实际交易 20','Assumed floor 30 · Actual trading 20')}</p>
			<b>${t('业主所得','Owner receipts')} · ${owner.toFixed(3)}</b>
			<div class="hedge-bar" aria-hidden="true">${parts}</div>
			<p>${t('交易 20 + 容量费','Trading 20 + capacity')} ${capacity.toFixed(3)} + ${t('补差','top-up')} ${change.toFixed(3)}</p>
			<p>${scenario==='after'?t('七年保底已到期，容量合同仍在履行。','The seven-year floor has expired. The capacity award continues.'):
			hedge.basis==='indexed'?t('按市场指数补差。交易不及指数的损失仍由业主承担。','The index sets the top-up. The owner retains the risk of underperforming it.'):
			hedge.additive?t('先按交易净值补差，再加一次容量费。','Capacity is paid on top of the protected trading receipts.'):t('容量费抵减保底缺口，只计入现金一次。','Capacity reduces the shortfall and enters cash once.')}</p>`;
	}
	function floatingControl(){
		find('#floating-control').innerHTML=variable()?slider(field(),variable()):'';
		find('#x-label').textContent=axis()+' →';
	}

	function select() {
		const mode = model.mode,
			entry = entries[mode],
			deal = cases.find((c) => c.mode === mode);
		root.querySelectorAll('[data-contract]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.contract === mode));
		buildGuarantee();
		floatingControl();
		find('#selected-line').textContent = entry.name;
		find('#contract-info').innerHTML = `<div class="deal-source">
			<div><small>${t('公开案例', 'Published deal')} · ${deskName(desk)} · ${deal.year}</small>
			${link(t('原始公告', 'Source release'), deal.url)}</div>
			<h3>${esc(deal.parties)}</h3><p>${esc(L(deal.fact))}</p></div>
			<h3>${entry.name} · ${t('收益与风险', 'Risk and reward')}</h3>
			<p>${entry.how}</p><p>${entry.risk}</p>
			<details><summary>${t('融资与执行风险', 'Bankability and execution')}</summary><p>${entry.bank}</p><p>${entry.outlook}</p></details>`;
		calculate();
	}
	function comparison() {
		const { mode, coverage } = model;
		const floating = variable();
		const headers = [
			t('情景', 'Scenario'),
			t('自营', 'Site'),
			...(floating ? [t('参考值', 'Ref.')] : []),
			t('业主', 'Owner'),
			t('差额', 'Change'),
			t('对手方', 'Other'),
		];
		const rows = ordered
			.map((i) => {
				const row = scenarios[i],
					{ owner, change, counterparty } = settle(mode, row, coverage, model.hedge);
				return `<tr ${i === preset ? 'class="active"' : ''}>
				<th scope="row">${labels()[i]}</th><td>${format(row.net + (guaranteed()?model.hedge.capacity:0))}</td>
				${floating ? `<td>${format(row[field()])}</td>` : ''}
				<td class="receipt">${format(owner)}</td>
				<td class="${change < 0 ? 'loss' : change > 0 ? 'gain' : ''}">${signed(change)}</td>
				<td>${signed(counterparty)}</td></tr>`;
			})
			.join('');
		find('#comparison').innerHTML =
			`<table><thead><tr>${headers.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
		find('#comparison-note').textContent = t(
			`${entries[mode].name}覆盖 ${coverage}%。差额为业主所得减去全自营。表内使用固定情景，单位为点。`,
			`${entries[mode].name} at ${coverage}% coverage. Change is owner receipts less unhedged site value. Fixed scenarios in points.`,
		);
	}
	function explain(result) {
		const { mode, coverage, values } = model;
		const { net } = values;
		const { fixed, floor, upside, fee } = terms;
		const n = format(net);
		const parens = (v) => (v < 0 ? '(' + format(v) + ')' : format(v));
		let equation, note, pivot, caption;
		if (guaranteed()){
			const h=model.hedge, ref=values[field()], offset=h.additive?0:h.capacity;
			equation=`${n} + ${h.capacity} + ${coverage}% × max(0, ${h.floor} − ${parens(ref)} − ${offset})`;
			note=t(`补差 ${format(result.change)} 点。容量费只计入一次。其余合同按钮仅示交易收入。`,`Top-up ${format(result.change)} points. Count capacity once. Other contract buttons show trading only.`);
			pivot=t('补差临界值','Top-up threshold')+' '+format(h.floor-offset);
			caption=h.basis==='indexed'?t('固定实站交易收入，改变市场指数。指数越高，补差越少，最低为零。','The chart varies the index while holding site trading fixed. A higher index reduces the top-up to a minimum of zero.'):t('按实站交易收入补差，未覆盖部分由业主承担。','The guarantor covers eligible shortfalls on the covered share of actual trading.');
		} else if (mode === 'toll') {
			equation = coverage === 100 ? t('固定费', 'Fixed toll') : `${100 - coverage}% × ${parens(net)} + ${coverage}% × ${fixed}`;
			note = t(
				`签约部分收固定费，未签约的 ${100 - coverage}% 按实站净值结算。`,
				`The covered share earns a fixed toll. The remaining ${100 - coverage}% moves with the site.`,
			);
			pivot = t('固定费', 'Toll') + ' ' + fixed;
			caption = t(
				'当实站净值高于固定费时，签约部分的超额收益归买方。',
				'Above the toll the buyer keeps the upside on the covered share.',
			);
		} else if (mode === 'floor') {
			const covered = net > floor ? `${floor} + ${upside}% × ${format(net - floor)}` : String(floor);
			equation =
				coverage === 100
					? net > floor
						? covered
						: t('保底款', 'Floor payment')
					: `${100 - coverage}% × ${parens(net)} + ${coverage}% × (${covered})`;
			note =
				net < floor
					? t(
							`签约部分补足至 ${floor} 点，按覆盖比例补差 ${format(result.change)} 点。`,
							`The covered share is topped up to ${floor}. Total top-up is ${format(result.change)} points.`,
						)
					: t(
							`超过保底的 ${net - floor} 点中，签约部分由业主保留 ${upside}%，其余归对手方。`,
							`The owner keeps ${upside}% of the ${net - floor} points above the floor on the covered share.`,
						);
			pivot = t('保底线', 'Floor') + ' ' + floor;
			caption = t(
				'保底只覆盖签约份额。超过保底线后，业主以部分上涨收益换取下行保护。',
				'The floor protects the contracted share. The owner gives up part of the upside above the floor.',
			);
		} else if (mode === 'merchant') {
			equation = `${n} − ${coverage}% × ${fee}% × ${format(Math.max(0, net))}`;
			note = t(
				'正净值按约定比例计费。出现亏损时，业主承担全额损失。',
				'Fees apply to positive value. The owner bears any loss in full.',
			);
			pivot = t('计费起点 0', 'Fee starts at 0');
			caption = t(
				'委托优化是服务合同。此处假设按正净值收费，没有最低收入保障。',
				'Optimisation is a service contract. The example charges a share of positive value without downside protection.',
			);
		} else {
			const gap = signed(net - values[mode]);
			equation = `${n} + ${coverage}% × (${fixed} − ${parens(values[mode])})`;
			note = t(
				`实站与参考值相差 ${gap} 点。即使全额覆盖，业主所得仍是固定款加上这一差额。`,
				`Site minus reference is ${gap} points. At full coverage the owner still receives the fixed leg plus this gap.`,
			);
			pivot = t('固定款', 'Strike') + ' ' + fixed;
			caption = t(
				`固定实站净值 ${n} 点。参考值越高，业主支付的浮动款越多，结算后可能亏损。`,
				`Site value held at ${n}. A higher reference raises the floating payment and can push receipts below zero.`,
			);
		}
		find('#pivot').textContent = coverage ? pivot : t('未覆盖', 'No coverage');
		find('#chart-explain').textContent = coverage
			? caption
			: t(
					'覆盖比例为零，业主所得等于自营净值，双方没有合同结算。',
					'At zero coverage the owner keeps the site result. There is no contract settlement.',
				);
		find('#contract-formula').textContent = coverage
			? equation + ' = ' + format(result.owner)
			: t('全自营', 'Unhedged') + ' = ' + format(result.owner);
		find('#contract-math').textContent = coverage ? note : '';
	}
	function plot() {
		const el = find('#payoff');
		if (el?.clientWidth) drawPayoff(el, model, axis(), t);
	}
	new ResizeObserver(plot).observe(root);
	function calculate() {
		const { mode, values, coverage } = model;
		preset = scenarios.findIndex((row) => Object.keys(row).every((k) => row[k] === values[k]));
		for (const { mode: key } of cases) {
			find(`[data-value="${key}"]`).textContent = format(settle(key, values, coverage, model.hedge).owner);
		}
		const result = settle(mode, values, coverage, model.hedge);
		updateGuarantee();
		find('#cash-base').textContent = format(values.net + (guaranteed()?model.hedge.capacity:0));
		find('#owner-receipt').textContent = format(result.owner);
		find('#owner-receipt').classList.toggle('loss', result.owner < 0);
		find('#partner-result').textContent = signed(result.counterparty);
		find('#owner-change').textContent = signed(result.change);
		find('#owner-change').className = result.change < 0 ? 'loss' : result.change > 0 ? 'gain' : '';
		for (const input of root.querySelectorAll('[data-field]')) {
			const key = input.dataset.field;
			const value = key === 'coverage' ? coverage : model.hedge[key] ?? values[key];
			input.value = value;
			input.style.setProperty('--fill', ((value - input.min) / (input.max - input.min)) * 100 + '%');
			const text = format(value) + (key === 'coverage' ? '%' : '');
			input.setAttribute('aria-valuetext', text);
			find(`[data-read="${key}"]`).textContent = text;
		}
		root.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.preset === preset));
		explain(result);
		plot();
		comparison();
		sync();
	}
	root.addEventListener('change', (e) => {
		if (e.target.id === 'hedge-example') { model.example=e.target.value; updateGuarantee(); sync(); }
		if (e.target.id === 'contract-market') changeDesk(e.target.value);
	});
	root.addEventListener('click', (e) => {
		const button = e.target.closest('button');
		if (!button) return;
		if (button.dataset.term) {
			if (button.dataset.term==='basis') model.hedge.basis=button.dataset.choice;
			else model.hedge.additive=button.dataset.choice==='additive';
			floatingControl();
			calculate();
		} else if (button.dataset.contract) {
			model.mode = button.dataset.contract;
			select();
		} else if (button.hasAttribute('data-preset')) {
			model.values = { ...scenarios[+button.dataset.preset] };
			calculate();
		} else if (button.hasAttribute('data-index')) index();
	});
	root.addEventListener('input', (e) => {
		const key = e.target.dataset.field;
		if (!key) return;
		if (key === 'coverage') model.coverage = +e.target.value;
		else if(key==='floor'||key==='capacity') model.hedge[key]=+e.target.value;
		else model.values[key] = +e.target.value;
		calculate();
	});
	function scrub(el, e) {
		const value = valueAt(el, e.clientX);
		if (value === model.values[field()]) return;
		model.values[field()] = value;
		calculate();
	}
	root.addEventListener('pointerdown', (e) => {
		const chart = e.target.closest('#payoff');
		if (!chart || e.button !== 0) return;
		chart.setPointerCapture(e.pointerId);
		scrub(chart, e);
	});
	root.addEventListener('pointermove', (e) => {
		if (e.target.id === 'payoff' && e.target.hasPointerCapture(e.pointerId)) scrub(e.target, e);
	});
	return { render, index };
}
