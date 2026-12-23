import { contractDesk } from './contracts.js';
import { example, choices, groups, productNames, places } from './cases.js';
import { refs } from './sources.js';
import { embedded, selection, updateLocation, desks, lessonsFor, strategyId } from './navigation.js';
import { strategy } from './strategy.js';
import { mandates } from './localMandates.js';
import { priceExercise } from './priceExercise.js';
import { sample } from './sample.js';
import { products } from './products.js';
import { readings } from './evidence.js';
const seq = (xs) => xs.split(' ').filter(Boolean);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const q = (s) => document.querySelector(s);
const mnum = (n) => Number(n.toFixed(2)).toLocaleString('en-US');
export function makeLab({ S, txt: t, ic, btn, iconBtn, esc, $, dialog, request, toTab }) {
	let id = selection.product,
		i = null,
		rate = null,
		current = null;
	const defaults = [...choices, 1];
	const opts = defaults.slice();
	const L = (text) => t(text[1], text[0]);
	const contracts = contractDesk($('contracts'), t, esc, L);
	const replay = priceExercise($('history'), t);
	const context = () => selection.market && id === lessonsFor(selection.market)[0] && mandates[selection.market.id];
	const source = () => {
		const [name, url] = context().source;
		return `<a class="src" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} ${ic('up', 13)}</a>`;
	};
	if (Number.isInteger(selection.scenario)) opts[id] = selection.scenario;
	let variants,
		variantKey,
		head = 7;
	const isLab = () => S.tab === 3;
	// Each row compares one metric on one scale. Losing trades extend left
	// of zero, while an ineligible product has no bar at all.
	function compareOptions(rows) {
		const values = rows.map((r) => r.amount).filter(Number.isFinite);
		const lo = Math.min(...values, 0),
			hi = Math.max(...values, 0);
		const pct = (n) => ((100 * n) / (hi - lo || 1)).toFixed(2) + '%';

		const provisional = rows.some((r) => r.provisional);
		const label = current.selection;
		const options = rows
			.map((r, j) => {
				const n = r.amount;
				const bar = n === null ? '' : '<i style="left:' + pct(Math.min(n, 0) - lo) + ';width:' + pct(Math.abs(n)) + '"></i>';
				const mark = r.provisional ? '*' : '';
				const hint = [
					r.options[j],
					r.metric,
					n === null ? r.unit : r.value + ' ' + r.unit,
					r.provisional ? t('暂定价格', 'Provisional price') : '',
				]
					.filter(Boolean)
					.join(' · ');
				return btn(
					'option',
					'<span>' +
						r.options[j] +
						'</span><b>' +
						r.value +
						mark +
						'</b><span class="meter" aria-hidden="true">' +
						bar +
						'</span>',
					j,
					j === opts[id],
					r.bad ? 'warning' : '',
					esc(hint),
				);
			})
			.join('');
		return (
			'<div class="opthead" id="option-label">' +
			label +
			'</div>' +
			'<div class="group wide opgroup" role="group" aria-labelledby="option-label" style="--zero:' +
			pct(-lo) +
			'">' +
			options +
			'</div>' +
			(provisional
				? '<small class="provisional">' +
					t(
						'* 星号标出的交易采用了发布时尚未确认的价格。',
						'* The starred trade uses a price that was provisional when published.',
					) +
					'</small>'
				: '')
		);
	}
	function investmentLink() {
		const route = selection.market
			? [selection.market.slug, L(selection.market.name)]
			: {
					AU: ['nem', t('澳洲 NEM', 'NEM')],
					JP: ['japan-tokyo', t('日本东京', 'Tokyo')],
					FI: ['finland', t('芬兰', 'Finland')],
					GB: ['great-britain', t('英国', 'Great Britain')],
					DE: ['germany', t('德国', 'Germany')],
					US: ['caiso', t('加州批发市场', 'California wholesale')],
				}[places[id]];
		const url = (route ? '/markets/' + route[0] : '/returns') + (S.zh ? '?lang=zh' : '?lang=en');
		const text = route
			? t('查看' + route[1] + '投资分析', route[1] + ' investment case')
			: t('比较各市场投资门槛', 'Compare entry requirements');
		return (
			'<a class="case-link" href="' +
			url +
			'"' +
			(embedded ? ' target="_blank" rel="noopener"' : '') +
			'>' +
			text +
			ic(embedded ? 'up' : 'right', 16) +
			'</a>'
		);
	}
	const halt = () => {
		clearInterval(rate);
		rate = null;
		const b = q('[data-action="run"]');
		if (b) {
			b.innerHTML = ic('play', 17);
			b.title = t('回放', 'Play');
			b.setAttribute('aria-label', b.title);
		}
	};
	const clear = () => {
		halt();
		if (!isLab()) {
			S.flow = undefined;
			$('history').hidden = true;
		}
	};
	const refsOf = (key) =>
		seq(key)
			.map((k) => {
				const [name, url] = refs[k];
				return `<a class="src" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} ${ic('up', 13)}</a>`;
			})
			.join('');
	function choose(n, desk = selection.market) {
		if (desk && !lessonsFor(desk).includes(n)) desk = null;
		if (desk !== selection.market) {
			selection.market = desk;
			opts[strategyId] = defaults[strategyId];
			if (desk) S.country = sample.countries.findIndex((c) => c.markets.includes(desk.id));
		}
		halt();
		if (dialog.open) dialog.close();
		i = null;
		id = n;
		if (!isLab()) toTab(3);
		else paint();
		q('#labmenu [aria-pressed=true]')?.focus({ preventScroll: true });
		window.scrollTo({ top: 0, behavior: 'instant' });
	}
	function menu() {
		const names = productNames(t);
		const local = selection.market;
		const root = $('labmenu');
		root.classList.toggle('local-menu', !!local);
		if (local) {
			const options = desks
				.map((d) => `<option value="${d.id}" ${d === local ? 'selected' : ''}>${esc(L(d.name))}</option>`)
				.join('');
			const links = lessonsFor(local)
				.map((n) => btn('product', n === strategyId ? t('调度模拟', 'Dispatch') : names[n], n, id === n))
				.join('');
			root.innerHTML = `<label class="desk-picker">${ic('globe', 17)}<select id="desk" aria-label="${t('选择交易市场', 'Select trading market')}">${options}</select></label>
  <div class="desk-modes">${links}${btn('sources', ic('info', 15) + t('依据与假设', 'Evidence'))}</div>
  ${investmentLink()}`;
			$('desk').onchange = (e) => {
				const desk = desks.find((d) => d.id === e.target.value);
				choose(lessonsFor(desk)[0], desk);
				$('desk').focus({ preventScroll: true });
			};
			return;
		}
		$('labmenu').innerHTML = groups(t)
			.map(
				([name, keys]) =>
					`<section><span>${name}</span><div>${keys.map((x) => btn('product', `<b>${places[x]}</b>${names[x]}`, x, id === x)).join('')}</div></section>`,
			)
			.join('');
	}
	function update() {
		const c = current,
			frame = c.frame(i);
		S.flow = frame;
		$('when').textContent = frame.at;
		$('what').textContent = frame.power;
		$('now').textContent = frame.read;
		if ($('position')) {
			$('position').value = i;
			$('position').style.setProperty('--pct', (i / (c.plot.y.length - 1)) * 100 + '%');
			$('position').setAttribute('aria-valuetext', frame.at + ' ' + frame.read);
		}
		document
			.querySelectorAll('[data-action="point"]')
			.forEach((btn) => btn.setAttribute('aria-pressed', +btn.dataset.val === i));
		if (!S.three) $('flat').textContent = frame.at + ' · ' + frame.power;
		const p = c.plot;
		$('point').textContent = p.labels[i] + ' · ' + mnum(p.y[i]) + ' ' + p.unit;
		if (p.second) $('reference-value').textContent = mnum(p.second[i]) + ' ' + p.unit;
		request();
	}
	function drawPower() {
		const cap = 10 - head,
			sold = Math.min(5, cap),
			remain = 5 - sold;
		$('allocation').innerHTML =
			`<div class="limits"><i style="width:${head * 10}%"></i><i style="width:${sold * 10}%"></i><i style="width:${(cap - sold) * 10}%"></i></div>
   <div class="leg"><span>${t('已售电能', 'Scheduled')} ${head} MW</span><span>${t('可留备用', 'Reservable')} ${sold} MW</span><span>${t('空余', 'Free')} ${cap - sold} MW</span></div>
   <p>${remain ? t(`想再卖 5 MW 向上备用，仍差 ${remain} MW。要么减少已排定的放电，要么少报备用。`, `The 5 MW reserve offer falls short by ${remain} MW. Reduce scheduled export or offer less reserve.`) : t('5 MW 向上备用能放得下。还需核对能量余量、持续时长和各产品的叠加规则。', 'A 5 MW upward offer fits. Also check stored energy, duration and stacking rules.')}</p>`;
		$('sales').textContent = head + ' MW';
		$('allocated').setAttribute('aria-valuetext', head + ' MW');
		$('allocated').style.setProperty('--pct', head * 10 + '%');
	}
	function lower() {
		const c = current;
		$('lower').innerHTML = c.plot.fixed
			? `<div class="still"><span>${ic(id === 6 ? 'pulse' : 'swap')}${c.frame(i).power}</span><b id="now"></b></div>`
			: `<div class="scrub">${iconBtn('run', 'play', t('回放', 'Play'))}<div><div class="stepbar">${c.steps.map(([v, n]) => btn('point', n, v, i === v)).join('')}</div>
    <input id="position" type="range" min="0" max="${c.plot.y.length - 1}" value="${i}" aria-label="${t('回放进度', 'Replay position')}"></div>
    <strong id="now"></strong></div>`;
	}
	const quotes = { 2: 180, 7: 90, 9: 2500 };
	function book() {
		if (!current.account) return '';
		const agency = id === 7,
			host = id === 9,
			trader = id === 10;
		const text = host
			? t('工厂每月付多少服务费才合算？', 'What service fee works for the factory?')
			: agency
				? t('配网公司用哪种方案更省？', 'Which option costs the network less?')
				: trader
					? t('交易净值够付固定费吗？', 'Does market value cover the toll?')
					: t('风电卖方愿意付多少？', 'How much will the wind seller pay?');
		const [min, max, step] = host ? [0, 5000, 250] : agency ? [30, 120, 5] : [60, 240, 10];
		const unit = host ? t('假设月服务费', 'Monthly service fee') : t('另一个合格供应商的报价', 'Alternative supply price');
		return `<div class="book"><div class="bookctrl"><h3>${text}</h3>
   ${
			trader
				? `<p>${t('按每千瓦每年计算。切换上方市场净值，看同一笔固定费由谁承担。', 'Per kW per year. Change market value above to see who takes the risk.')}</p>`
				: `<label for="quote">${unit}<strong id="ask"></strong></label>
   <input id="quote" aria-label="${text}" type="range" min="${min}" max="${max}" value="${quotes[id]}" step="${step}">`
		}
   </div><div id="ledger" aria-live="polite"></div></div>`;
	}
	function ledger() {
		const a = current.account;
		if (!a) return;
		const quote = quotes[id],
			host = id === 9,
			trader = id === 10,
			agency = id === 7;
		const sym = host ? '$' : agency ? '£' : '€';
		const cash = (x) => (x < 0 ? '−' : '') + sym + mnum(Math.abs(x));
		const left = host ? a.need : trader ? a.net : a.need * quote;
		const pay = host ? quote : trader ? a.toll : a.paid;
		const right = host ? a.bill + pay : trader ? pay : (a.need - a.amount) * quote + pay;
		const diff = left - right,
			cap = trader ? 100 : Math.max(1, left, right);
		const bars = [
			host ? t('原需量费', 'Before') : trader ? t('交易净值', 'Net value') : t('全部另购', 'Alternative'),
			host ? t('需量费和服务费', 'Bill + fee') : trader ? t('业主固定费', 'Fixed toll') : t('按所选方案', 'Selected plan'),
		];
		if (!trader) {
			$('ask').textContent = cash(quote) + (host ? t(' / 月', '/mo') : '/MWh');
			const f = $('quote');
			f.setAttribute('aria-valuetext', $('ask').textContent);
			f.style.setProperty('--pct', ((quote - f.min) / (f.max - f.min)) * 100 + '%');
		}
		const message = trader
			? t('合规业主收取 ', 'Owner receives ')
			: host
				? t('第三方收取 ', 'Provider receives ')
				: t('电池收取 ', 'Battery receives ');
		const result = trader
			? diff < 0
				? t('交易商亏损 ', 'Trader loss ')
				: t('交易商留存 ', 'Trader keeps ')
			: diff === 0
				? t('买方成本不变', 'Same cost')
				: diff < 0
					? t('买方多付 ', 'Extra cost ')
					: t('买方少付 ', 'Buyer saves ');
		$('ledger').innerHTML =
			`${[left, right].map((v, j) => `<div class="barline"><span>${bars[j]}</span><div><i style="width:${(v / cap) * 100}%"></i></div><strong>${cash(v)}</strong></div>`).join('')}
    <div class="sumline"><span>${message}${cash(pay)}</span><strong class="${diff < 0 ? 'loss' : ''}">${result}${diff || trader ? cash(Math.abs(diff)) : ''}</strong></div>`;
	}
	function explanation() {
		const c = current,
			study = readings(t)[c.finding];
		const sideMarks =
			id === 9 ? ['plant', 'list', 'spark'] : id === 10 ? ['chart', 'swap', 'plant'] : ['globe', 'swap', 'plant'];
		$('money').innerHTML = `<section class="trail">
    <div class="trailhead"><h2>${t('谁付钱，谁收款？', 'Who pays and who earns?')}</h2><span>${c.caption}</span>${btn('sources', ic('info', 15) + t('计算与来源', 'Math & sources'))}</div>
    <div class="parties">${c.flow.map(([who, what], j) => `<div class="party"><i>${ic(sideMarks[j], 21)}</i><div><h3>${who}</h3><p>${what}</p></div></div>`).join(`<div class="between">${ic('right', 24)}</div>`)}</div>
    ${book()}<div class="reason"><div><h3>${t('谁从中受益？', 'Who benefits?')}</h3><p>${c.why}</p></div>
    <div><h3>${t('投前核查', 'Before investing')}</h3><p>${c.local ? L(context().test) : c.test}</p>${investmentLink()}</div></div>
   </section>
   <div class="extras">
    <section class="lesson">${
			context()
				? `<div class="subhead">${ic('list', 16)}${esc(L(selection.market.name))}</div><h3>${esc(L(context().product))}</h3>
   <p>${c.local ? esc(c.method) : esc(L(context().test))}</p>${source()}`
				: `<div class="subhead">${ic('list', 16)}${t('相关研究', 'Related research')} · ${study[0]}</div><h3>${study[1]}</h3><p>${study[2]}</p>`
		}
     ${btn('research', t('查阅全部研究', 'Explore the research') + ic('right', 16))}</section>
    <section class="limitbox"><div class="subhead">${ic('plant', 16)}${t('多重收入检验 · 假设并网限额 10 MW', 'Stacking check · 10 MW export limit')}</div>
     <h3>${t('同一时刻，还能卖 5 MW 向上备用吗？', 'Can you still offer 5 MW of upward reserve?')}</h3>
     <label for="allocated">${t('排定放电功率', 'Scheduled export')} <strong id="sales"></strong></label>
     <input id="allocated" type="range" min="0" max="10" step="1" value="${head}">
     <div id="allocation" aria-live="polite"></div>
    </section>
   </div>`;
		drawPower();
		ledger();
	}
	function paint() {
		halt();
		menu();
		const desk = selection.market;
		const key = [desk?.id, id, S.zh].join('/');
		const get = (k) => (id === strategyId ? strategy(desk, k, t) : example(id, k, t));
		if (variantKey !== key) {
			const first = get(0);
			variants = first.options.map((_, j) => (j === 0 ? first : get(j)));
			variantKey = key;
		}
		if (!variants[opts[id]]) opts[id] = defaults[id];
		updateLocation(3, S.zh, id, opts[id] === defaults[id] ? null : opts[id]);
		const c = (current = variants[opts[id]]);
		i = i == null || c.plot.fixed ? c.start : clamp(i, 0, c.plot.y.length - 1);
		replay.render(desk?.id, S.zh);
		contracts(desk, S.zh);
		$('crumb').innerHTML = desk
			? `<b>${esc(id === lessonsFor(desk)[0] ? L(context().product) : productNames(t)[id])}</b><i></i>${esc(c.where)}<em>${c.basis}</em>`
			: `<b>${String(id + 1).padStart(2, '0')} / ${products.length}</b><i></i>${c.where}<em>${c.basis}</em>`;
		$('title').textContent = c.title;
		document.title = (desk ? L(desk.name) + ' · ' : '') + c.title + ' · GLOBAL BESS';
		$('stage').setAttribute(
			'aria-label',
			c.title +
				' ' +
				(S.three
					? t('设备示意，可用方向键旋转', 'Illustration. Rotate with the arrow keys.')
					: t('运行读数', 'Operating data')),
		);
		$('hud').innerHTML =
			`<div class="tools">${iconBtn('plus', 'add', t('放大', 'Zoom in'))}${iconBtn('minus', 'sub', t('缩小', 'Zoom out'))}${iconBtn('reset', 'reset', t('复位视角', 'Reset view'))}</div>
   <div id="stamp"><span id="when"></span><span id="what"></span></div>
   <span class="drag">${ic('rotate', 16)}${t('电站示意 · 拖动旋转', 'Illustration · Drag to rotate')}</span>
   ${btn('anim', ic(S.motion ? 'pause' : 'play', 14) + t(S.motion ? '暂停动效' : '开启动效', S.motion ? 'Pause motion' : 'Animate'), '', null, 'motion')}`;
		if (S.three) $('flat').replaceChildren();
		$('side').innerHTML =
			`<div class="outcome" role="status" aria-atomic="true"><div><span>${c.metric}</span><strong class="${c.bad ? 'neg' : ''}">${c.value} <small>${c.unit}</small></strong></div>
    <div class="calc">${c.formula}</div></div>
	${compareOptions(variants)}
    <div class="plothead"><h2>${c.plot.name}</h2><strong id="point"></strong></div>
    <div class="chartread"><small>${c.plot.tag}</small>${c.plot.second ? '<strong id="reference-value"></strong>' : ''}</div>
	<p class="insight">${c.takeaway}</p>`;
		let intro = $('pain');
		if (!intro) {
			intro = document.createElement('p');
			intro.id = 'pain';
			$('title').after(intro);
		}
		intro.textContent = desk && id === lessonsFor(desk)[0] ? L(context().thesis) : c.pain;
		lower();
		update();
		explanation();
		$('method').innerHTML = ic('info', 16) + t('本例的假设与原始资料', 'Assumptions and sources');
		$('next').innerHTML = desk
			? t('浏览全部交易算例', 'Browse all trading examples') + ic('right')
			: t('下个场景', 'Next case') + ' · ' + productNames(t)[(id + 1) % products.length] + ic('right');
	}
	function toggle() {
		if (rate) {
			halt();
			return;
		}
		const count = current.plot.y.length;
		let x = 0;
		if (id < 2) x = current.steps[0][0] - Math.round(count * 0.032);
		const end = id < 2 ? current.steps[2][0] + Math.round(count * 0.032) : count - 1;
		let dwell = 0;
		i = x;
		update();
		const b = q('[data-action="run"]');
		b.innerHTML = ic('pause', 17);
		b.title = t('暂停', 'Pause');
		b.setAttribute('aria-label', b.title);
		const ms = Math.min(300, Math.max(55, 5800 / (end - x)));
		rate = setInterval(() => {
			if (document.hidden || dialog.open) return;
			if (dwell > 0) {
				dwell -= ms;
				return;
			}
			if (i >= end) {
				halt();
				return;
			}
			i++;
			update();
			if (current.steps.some(([j]) => j === i)) dwell = id <= 1 ? 1650 : 480;
		}, ms);
	}
	const show = () => {
		if (!dialog.open) dialog.showModal();
		dialog.scrollTop = 0;
	};
	function evidence() {
		const c = current,
			study = readings(t)[c.finding];
		halt();
		dialog.classList.remove('study');
		$('topic').textContent = c.where;
		$('notes').innerHTML = `<h3>${c.basis}</h3>${c.notes.map((x) => '<p>' + x + '</p>').join('')}
   ${c.account && id !== 10 ? `<p>${id === 9 ? t('服务费另作模拟，假设第三方提供削峰服务。月净节省仅扣了该服务费，未扣新增电量成本。', 'A separate hypothetical provider earns the chosen monthly fee. Additional energy costs are excluded.') : t('替代报价为可调假设，按同等时段和地点计算。未由本电池履约的数量全部按替代报价另购。两条成本均按满足全部需求计算。', 'The alternative quote is hypothetical for the same time and place. Any unfilled need is procured at that price. Both costs cover the full requirement.')}</p>` : ''}
   <h3>${t('从数据到交易', 'From evidence to settlement')}</h3><p>${c.test}</p>
   <h3>${t('本例资料', 'Case sources')}</h3>${context() ? source() : ''}${refsOf(c.refs)}
   ${
			study
				? `
   <h3>${study[0]} · ${study[1]}</h3><p>${study[2]}</p><p>${study[3]}</p>${refsOf(
			seq(study[4])
				.filter((k) => !seq(c.refs).includes(k))
				.join(' '),
		)}
   `
				: ''
		}
   ${c.local ? '' : `<p class="credit">${t('价格仅用于指定日期的演示，项目测算另见市场页。', 'Historical prices apply to the selected example. See the market pages for project returns.')}</p>`}`;
		show();
	}
	function research() {
		halt();
		dialog.classList.add('study');
		$('topic').textContent = t('研究与市场证据', 'Research and market evidence');
		$('notes').innerHTML =
			`<p class="date">${t('资料截至 2026 年 12 月 12 日 · 回放价格为历史样本', 'Reviewed 12 Dec 2026 · historical prices in examples')}</p>
    <div class="take"><h3>${t('先看谁承担成本，再看谁能收款', 'Follow both the cost and the payment')}</h3><p>${t('日前和实时说明交易发生的时间。调频是一类辅助服务。容量机制、客户账单和调度权合同分别在为可靠性、减少支出和风险转移定价。系统节省、买方好处、业主的实收金额可能完全不同。', 'Day-ahead and real-time describe timing. Frequency response is an ancillary service. Capacity rules price reliability, bills reward lower demand, and contracts transfer risk. System savings, buyer benefits and owner receipts can differ.')}</p></div>
    <h3>${t('市场对照 · 选择一行进入演示', 'Compare products · select a row')}</h3>
    <div class="matrix">${[t('澳洲现货 · 五分钟', 'AU spot · 5 min'), t('东京日前 · 半小时', 'JP day ahead · 30 min'), t('德国日内 · 15 分钟', 'DE intraday · 15 min'), t('芬兰 FCR-N · 双向', 'FI FCR-N · symmetric'), t('英国 DCL · 故障响应', 'GB DCL · post-fault'), t('芬兰 aFRR / mFRR', 'FI aFRR / mFRR'), t('英国 · 电压', 'GB voltage'), t('英国 · 配电拥堵', 'GB local flexibility'), t('中国 · 顶峰', 'CN peak capacity'), t('美国 · 需量', 'US demand'), t('德国 · 调度权', 'DE tolling')].map((n, j) => btn('product', '<span>' + n + '</span><b>' + ['AUD/MWh', 'JPY/kWh', 'EUR/MWh', 'EUR/MW/h', 'GBP/MW/h', 'EUR/MW/h + EUR/MWh', 'MVAr · ' + t('依合同', 'contract'), t('待命或调用', 'Availability / use'), t('容量价折算', 'Tariff factor'), 'USD/kW', 'EUR/kW/y'][j] + '</b>' + ic('right', 15), j)).join('')}</div>
    ${readings(t)
			.map(
				(item, j) =>
					`<section class="read"><small>${String(j + 1).padStart(2, '0')} &nbsp; ${item[0]}</small><h3>${item[1]}</h3><p>${item[2]}</p><p>${item[3]}</p>${refsOf(item[4])}${btn('product', t('进入演示', 'Try case') + ic('right', 15), item[5])}</section>`,
			)
			.join('')}
    <p class="credit">${t('公共数据来自 AEMO、JEPX、Fingrid（CC BY 4.0）和 NESO。价格仅用于重放指定日期，在假设中标量下演算。电流路线与响应曲线是教学示意，各例的电站参数相互独立。', 'Public data from AEMO, JEPX, Fingrid (CC BY 4.0) and NESO. Historical prices are applied to hypothetical awards. Flow paths and response curves are illustrative. Each case uses separate assumptions.')}</p>`;
		show();
	}
	function handle(action, v) {
		if (action === 'desk') {
			const desk = desks.find((d) => d.id === v);
			if (desk) choose(lessonsFor(desk)[0], desk);
			return true;
		}
		if (action === 'product') {
			choose(+v);
			return true;
		}
		if (!isLab()) return false;
		switch (action) {
			case 'point':
				halt();
				i = +v;
				update();
				break;
			case 'option':
				opts[id] = +v;
				i = id === 5 ? null : i;
				paint();
				q('.opgroup [aria-pressed=true]')?.focus({ preventScroll: true });
				break;
			case 'run':
				toggle();
				break;
			case 'anim':
				S.motion = !S.motion;
				paint();
				q('[data-action=anim]')?.focus({ preventScroll: true });
				break;
			case 'sources':
				evidence();
				break;
			case 'research':
				research();
				break;
			default:
				return false;
		}
		return true;
	}
	function input(el) {
		if (el.id === 'quote') {
			quotes[id] = +el.value;
			ledger();
		} else if (el.id === 'position') {
			halt();
			i = +el.value;
			update();
		} else if (el.id === 'allocated') {
			head = +el.value;
			drawPower();
		}
	}
	dialog.addEventListener('close', () => {
		if (!dialog.open) dialog.classList.remove('study');
	});
	return {
		handle,
		paint,
		research,
		evidence,
		clear,
		input,
		next: () => (selection.market ? research() : choose((id + 1) % products.length)),
	};
}
