import { applyTheme, themeButton } from '../app/theme.js';
import '../styles/tokens.css';
import './style.css';
import './lab.css';
import './strategy.css';
import { selection, updateLocation, saveLanguage, desks } from './navigation.js';
import { sample } from './sample.js';
import { viewer } from './viewer.js';
import { makeLab } from './lab.js';
import { priceColor } from './surface.js';
const $ = (id) => document.getElementById(id);
const motionPref = matchMedia('(prefers-reduced-motion:reduce)');
applyTheme();
const S = {
	tab: selection.tab,
	zh: selection.zh,
	three: true,
	animate: !motionPref.matches,
	motion: !motionPref.matches,
	limit: sample.powe * 0.75,
	time: 12,
	playing: false,
	day: 4,
	hour: 13,
	country: Math.max(
		0,
		sample.countries.findIndex((c) => (selection.market ? c.markets.includes(selection.market.id) : c.id === 'au')),
	),
	series: 'generation',
	get soc() {
		return Math.max(0, Math.min(1, (this.time - 10) / sample.dur) - (Math.max(0, this.time - 17) * this.limit) / sample.ener);
	},
};
const txt = (zh, en) => (S.zh ? zh : en),
	L = (arr) => (Array.isArray(arr) ? arr[S.zh ? 1 : 0] : arr),
	z = (i) => String(i).padStart(2, '0'),
	clock = (t) => z(Math.floor(t)) + ':' + z(Math.round((t % 1) * 60));
const number = (v, n = 1) => v.toLocaleString('en-US', { maximumFractionDigits: n, minimumFractionDigits: 0 });
const f = (p) => p.toFixed(2).replace('-', '−');
const esc = (s) => String(s || '').replace(/[&"<>]/g, (k) => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' })[k]);
const paths = {
	plant: 'M3 18V8h15v10z M21 11v4 M6 11v4m4-4v4m4-4v4',
	chart: 'M3 4v16h18 M6 15l4-5 4 3 6-9',
	globe: 'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0 M2 12h20 M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
	cube: 'M12 2 3 7v10l9 5 9-5V7L12 2Zm0 20V12l9-5m-9 5L3 7',
	plane: 'M3 5h18v14H3z M3 10h18 M9 10v9',
	spark: 'm13 2-9 12h7l-1 8 10-12h-8l1-8Z',
	right: 'M4 12h16m-6-6 6 6-6 6',
	left: 'M20 12H4m6-6-6 6 6 6',
	up: 'M5 19 19 5 M6 5h13v13',
	info: 'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0 M12 11v6 M12 7v.5',
	reset: 'M4 10a8 8 0 1 1 1.5 7M4 4v6h6',
	close: 'M5 5l14 14M19 5 5 19',
	add: 'M12 5v14M5 12h14',
	sub: 'M5 12h14',
	play: 'M7 4v16l13-8Z',
	pause: 'M8 5v14M16 5v14',
	sun: 'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
	moon: 'M21 15a9 9 0 1 1-12-12c-1 8 5 14 12 12Z',
	rotate: 'M11 7C5 7 2 9 2 12s4 5 9 5h1m1-10c6 0 9 2 9 5q0 3-5 4M8 13l4 4-4 4',
	bulb: 'M9 18h6m-6 3h6M9 15c0-2-4-3-4-7a7 7 0 1 1 14 0c0 4-4 5-4 7',
	pulse: 'M2 12h4l4-9 4 18 4-9h4',
	swap: 'M3 8h18l-4-4M21 16H3l4 4',
	list: 'M4 5h16M4 12h16M4 19h16',
};
const ic = (name, s = 18) =>
	`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const btn = (key, label, value = '', pressed = null, cls = '', hint = '') =>
	`<button class="${cls}" data-action="${key}" data-val="${value}"${pressed === null ? '' : ' aria-pressed="' + pressed + '"'}${hint ? ' aria-label="' + hint + '" title="' + hint + '"' : ''}>${label}</button>`;
const iconBtn = (key, icon, t) => btn(key, ic(icon), '', null, 'iconbtn', t);
const names = () => [
	txt('电站运行', 'Battery'),
	txt('南澳电价', 'SA1 prices'),
	txt('电力图谱', 'Atlas'),
	txt('交易模拟', 'Trading'),
];
const titles = () => [
	txt('晚峰能送多少电，取决于并网上限', 'The grid connection limits evening delivery'),
	txt(
		`这 ${sample.week.length} 天里，${daysNegative} 天午间出现负电价`,
		`Midday prices went negative on ${daysNegative} of ${sample.week.length} days`,
	),
	txt('各国的电从哪里来？', 'What powers each country?'),
];
const routes = () => [
	txt('电站运行  /  满电放电算例', 'Battery  /  Full discharge example'),
	txt('澳洲国家电力市场  /  南澳 SA1 电价回放', 'NEM  /  South Australia · SA1 price replay'),
	txt('比较所有市场  /  市场概览', 'Compare markets  /  Electricity overview'),
];
const active = () => sample.countries[S.country];
const prices = () => sample.week[S.day];
const daysNegative = sample.week.filter((d) => d.slice(11, 15).some((r) => r[0] < 0)).length;
let engine,
	availability = true,
	timer = null;
const dialog = document.querySelector('dialog');
const tabs = ['plant', 'chart', 'globe', 'swap'];
const lab = makeLab({
	S,
	txt,
	ic,
	btn,
	iconBtn,
	L,
	esc,
	$,
	dialog,
	request: () => engine?.request(),
	toTab: (i) => change('tab', i),
});
function shell() {
	document.documentElement.lang = txt('zh-CN', 'en');
	$('appearance').replaceChildren(themeButton(S.zh ? 'zh' : 'en'));
	document.title = names()[S.tab] + ' · GLOBAL BESS';
	document.body.dataset.tab = S.tab;
	lab.clear();
	for (const id of ['money', 'labmenu']) $(id).hidden = S.tab !== 3;
	$('nav').setAttribute('aria-label', txt('切换演示', 'Samples'));
	$('nav').innerHTML = [3, 0, 1, 2].map((i) => btn('tab', ic(tabs[i], 19) + names()[i], i, i === S.tab)).join('');
	$('ideas').innerHTML = ic('list', 17) + txt('研究依据', 'Research');
	$('lang').innerHTML = txt('EN', '中文');
	$('lang').title = txt('English', '简体中文');
	if (S.tab !== 3) {
		updateLocation(S.tab, S.zh);
		$('crumb').innerHTML = `<b>0${1 + S.tab}</b><i></i>${routes()[S.tab]}`;
		$('title').textContent = titles()[S.tab];
		$('method').innerHTML =
			ic('info', 16) +
			[
				txt('教学算例 · 查看假设', 'Illustration · Assumptions'),
				txt('历史调度价 · 查看数据口径', 'Historical prices · Data notes'),
				txt('国家统计 · 查看来源与口径', 'National data · Sources'),
			][S.tab];
		$('next').innerHTML = txt('下一个', 'Next') + ' &nbsp; ' + names()[S.tab + 1] + ic('right');
	}
	$('close').innerHTML = ic('close', 22);
	$('close').setAttribute('aria-label', txt('关闭', 'Close'));
	$('stage').setAttribute(
		'aria-label',
		(titles()[S.tab] || names()[S.tab]) + (S.three ? txt('。拖动或用方向键旋转。', ' Drag or use arrows to rotate.') : ''),
	);
	$('switch').innerHTML =
		btn('mode', ic('cube', 16) + txt('3D 立体', '3D view'), 1, S.three) +
		btn('mode', ic('plane', 16) + txt('2D 对照', '2D view'), 0, !S.three);
	$('switch').firstElementChild.disabled = !availability;
	$('fallback').hidden = availability;
	$('fallback').textContent = txt(
		'已切换为交互平面图。使用支持 WebGL 2 的浏览器可查看立体图。',
		'Using the interactive 2D view. A browser with WebGL 2 can display the 3D view.',
	);
	$('flat').hidden = S.three;
	$('webgl').hidden = !S.three;
	$('stage').classList.toggle('flat', !S.three);
	$('stage').tabIndex = S.three ? 0 : -1;
	paint();
	engine?.open();
}
function paint() {
	if (S.tab === 3) {
		lab.paint();
		return;
	}
	const buttons = S.three
		? `<div class="tools">${iconBtn('plus', 'add', txt('放大', 'Zoom in'))}${iconBtn('minus', 'sub', txt('缩小', 'Zoom out'))}${iconBtn('reset', 'reset', txt('复位视角', 'Reset view'))}</div>`
		: '';
	const hint = S.three ? `<span class="drag">${ic('rotate', 16)}${txt('拖动旋转', 'Drag to rotate')}</span>` : '';
	$('hud').innerHTML = buttons + hint;
	if (S.three) $('flat').replaceChildren();
	[drawPlant, drawPrice, drawAtlas][S.tab]();
	engine?.request();
}
const phase = () =>
	S.time < 14
		? txt('充电', 'Charging')
		: S.time < 17
			? txt('待机', 'Standby')
			: S.time < 21
				? txt('放电', 'Exporting')
				: txt('结束', 'End');
function motionButton() {
	return btn(
		'motion',
		ic(S.motion ? 'pause' : 'play', 14) + txt(S.motion ? '暂停动效' : '开启动效', S.motion ? 'Pause motion' : 'Animate'),
		'',
		null,
		'motion',
	);
}
function drawPlant() {
	$('hud').insertAdjacentHTML(
		'beforeend',
		`<div id="stamp"><span id="time"></span><span id="state"></span></div>${S.three ? motionButton() : ''}`,
	);
	$('lower').innerHTML =
		`<div class="timeline">${iconBtn('play', S.playing ? 'pause' : 'play', txt(S.playing ? '暂停回放' : '播放充放电', S.playing ? 'Pause' : 'Play cycle'))}
 <div class="rail"><input id="schedule" type="range" min="600" max="1260" step="15" value="${S.time * 60}" aria-label="${txt('模拟时刻', 'Simulation time')}">
 <div class="ticks">${[10, 14, 17, 21].map((h, i) => btn('time', clock(h) + ' <em>' + [txt('开始充电', 'Charge'), txt('满电', 'Full'), txt('开始放电', 'Export'), txt('结束', 'End')][i] + '</em>', h)).join('')}</div></div></div>`;
	const sold = S.limit * sample.dur,
		left = sample.ener - sold;
	$('title').textContent = txt(
		`送出上限 ${S.limit} MW，晚峰 ${sample.dur} 小时可送 ${number(sold)} MWh`,
		`At ${S.limit} MW, the grid can take ${number(sold)} MWh in ${sample.dur} hours`,
	);
	$('side').innerHTML =
		`<div class="sidehead">${ic('spark', 17)}${txt('晚峰送电能力', 'Peak delivery')}<span>17:00 – 21:00</span></div>
 <div class="big">${number(sold)} <small>MWh</small></div>
 <div class="capacity"><i style="width:${(sold / sample.ener) * 100}%"></i></div>
 <div class="key"><span><i></i>${txt('可送出', 'Deliverable')} ${Math.round((sold / sample.ener) * 100)}%</span><span><i></i>${txt('剩余', 'Left')} ${left} MWh</span></div>
 <section class="tune"><h3>${txt('并网送出上限', 'Grid export limit')}</h3>
 <div class="group wide">${[0.5, 0.75, 1].map((k) => btn('limit', sample.powe * k + ' MW', k * sample.powe, S.limit === k * sample.powe)).join('')}</div>
 <p>${txt(`电站额定功率 ${sample.powe} MW，满电可用 ${sample.ener} MWh。`, `The battery is rated at ${sample.powe} MW with ${sample.ener} MWh usable. `)}${left === 0 ? txt('按额定功率连续放电，正好四小时送完。', 'At rated power it empties in four hours.') : txt(`即使满电，按此上限也要 ${number(sample.ener / S.limit, 2)} 小时才能送完。`, `At this limit, a full discharge takes ${number(sample.ener / S.limit, 2)} hours.`)}</p></section>
 <section class="live"><div><h3>${txt('当前电量', 'Stored energy')}</h3><strong id="charge"></strong></div>
 <div class="cells" id="cells"></div>
 <div class="hint" id="reading"></div></section>`;
	if (!S.three) {
		$('flat').innerHTML =
			`<div class="formula"><div class="tiny">${txt('电站参数 · 功率与时长', 'Battery · Power and duration')}</div>
  <div class="math"><b>${sample.powe} MW</b> × <b>${sample.dur} h</b> = <b>${sample.ener} MWh</b></div></div>
  <div class="linear">${[txt('风电与光伏', 'Wind & solar'), txt('储能电站', 'Battery'), txt('电网', 'Grid')].map((k, i) => `<div><span>${ic(['sun', 'plant', 'globe'][i], 29)}</span>${k}<strong id="val${i}"></strong></div>`).join('<b>→</b>')}</div>
  <div class="flatnote">${txt('电量上限取决于电池，四小时能送多少还要看并网许可。', 'Battery capacity limits stored energy. Grid rights limit how much can be sold in four hours.')}</div>`;
	}
	updatePlant();
}
function updatePlant() {
	if (S.tab !== 0) return;
	const inbound = S.time < 14,
		outbound = S.time >= 17 && S.time < 21;
	$('time').innerHTML = ic(S.time >= 17 ? 'moon' : 'sun', 20) + clock(S.time);
	$('state').textContent = phase();
	$('charge').textContent = number(S.soc * sample.ener, 2) + ' MWh';
	const rp = S.soc * 20;
	$('cells').innerHTML = Array.from(
		{ length: 20 },
		(_, i) => `<i style="--n:${Math.max(0, Math.min(rp - i, 1)) * 100}%"></i>`,
	).join('');
	const val = inbound ? sample.powe : outbound ? S.limit : 0;
	$('reading').innerHTML =
		`<span>${inbound ? txt('风光发电 → 储能电站', 'Wind & solar → battery') : outbound ? txt('储能电站 → 电网', 'Battery → grid') : txt('无充放电', 'No power flow')}</span><b>${val} MW</b>`;
	$('schedule').value = S.time * 60;
	$('schedule').style.setProperty('--time', ((S.time - 10) / 11) * 100 + '%');
	$('schedule').setAttribute('aria-valuetext', clock(S.time) + ' ' + phase());
	if (!S.three) {
		const flow = document.querySelectorAll('.linear>b');
		flow[0].classList.toggle('on', inbound);
		flow[1].classList.toggle('on', outbound);
		$('val0').textContent = (inbound ? val : 0) + ' MW';
		$('val1').textContent = Math.round(S.soc * 100) + '%';
		$('val2').textContent = (outbound ? val : 0) + ' MW';
	}
	engine?.request();
}
function stop() {
	S.playing = false;
	clearInterval(timer);
	const b = document.querySelector('[data-action="play"]');
	if (b) {
		b.innerHTML = ic('play');
		b.title = txt('播放充放电', 'Play cycle');
		b.setAttribute('aria-label', b.title);
	}
}
function play() {
	if (S.playing) {
		stop();
		return;
	}
	if (S.time === 21) S.time = 10;
	S.playing = true;
	drawPlant();
	timer = setInterval(() => {
		if (document.hidden || dialog.open) return;
		S.time = Math.min(21, S.time + 0.25);
		updatePlant();
		if (S.time === 21) stop();
	}, 350);
}
function line() {
	const day = prices(),
		point = (i) => day[i][0],
		hi = Math.max(...day.map((a) => a[0]), 0),
		lo = Math.min(...day.map((a) => a[0]), 0);
	const x = (h) => 6 + (h * 288) / 23,
		y = (p) => 10 + ((hi - p) * 68) / (hi - lo),
		m = x(S.hour);
	return `<svg class="single" viewBox="0 0 300 87" aria-hidden="true">
 <rect x="${x(10.5)}" y="0" width="${x(14.5) - x(10.5)}" height="86" fill="var(--caution)"/>
 <path d="M4 ${y(0)}H297" stroke="var(--divider)" stroke-dasharray="3 3" />
 <polyline points="${day.map(([p], i) => [x(i), y(p)].join(',')).join(' ')}" stroke="var(--link)" stroke-linejoin="round" stroke-width="2.2" fill="none"/>
 <path d="M${m} 3V85" stroke="var(--secondary)" stroke-dasharray="2 3"/><circle cx="${m}" cy="${y(point(S.hour))}" r="4.3" fill="var(--gold-ui)" stroke="var(--sheet)" stroke-width="1.5"/>
 </svg>`;
}
function drawPrice() {
	const [p, flags] = prices()[S.hour],
		min = Math.min(...prices().map((i) => i[0])),
		max = Math.max(...prices().map((i) => i[0]));
	if (S.three)
		$('hud').insertAdjacentHTML(
			'beforeend',
			`<div class="charttop">SA1 &nbsp; / &nbsp; AUD/MWh <span>2026.11.20 — 11.26</span></div>
 <div class="ramp"><span>−155</span><i></i><span>+460</span></div>`,
		);
	$('lower').innerHTML =
		`<div class="days">${sample.week.map((day, i) => btn('day', '11/' + (20 + i), i, i === S.day)).join('')}</div>`;
	$('side').innerHTML =
		`<div class="sidehead">${ic('pulse', 18)}11/${20 + S.day} &nbsp; ${clock(S.hour)} – ${clock(S.hour + 1)} <span>AEST</span></div>
 <div class="big price">${f(p)} <small>AUD/MWh</small></div>
 <div class="quality">${flags ? txt(`本小时有 ${flags} 条发布时未确认的记录`, `${flags} intervals were not firm at issue`) : txt('小时均价 · 12 个五分钟时段', 'Hourly mean · 12 five-minute intervals')}</div>
 <div class="trace">${line()}<input id="hour" aria-label="${txt('查看小时', 'Selected hour')}" aria-valuetext="${clock(S.hour)}" type="range" min="0" max="23" value="${S.hour}">
 <div class="hint"><span>00:00</span><span>${txt('午间', 'Midday')} 11–15</span><span>23:00</span></div></div>
 <div class="extremes">${btn('low', txt('当日最低', 'Day low') + '<b>' + f(min) + '</b>')}${btn('high', txt('当日最高', 'Day high') + '<b>' + f(max) + '</b>')}</div>
 <div class="observation"><h3>${txt('固定时间充电也会遇到高价', 'A fixed charging window can include high prices')}</h3>
 <p>${txt('阴影区间为 11:00–15:00。对比 24 日和 25 日的同一小时，看看固定时段充电会遇到什么。', 'The shaded band covers 11:00–15:00. Compare the same hour on 24 and 25 November to test a fixed charging window.')}</p></div>`;
	if (!S.three) {
		$('flat').innerHTML = `<div class="heat"><h3>SA1 &nbsp; · &nbsp; 2026.11 &nbsp; / &nbsp; AUD/MWh</h3>
  <div class="heatgrid"><span></span>${Array.from({ length: 24 }, (_, i) => '<small>' + (i % 4 ? '' : z(i)) + '</small>').join('')}
  ${sample.week.map((day, d) => `<span>11/${d + 20}</span>` + day.map(([p], h) => btn('cell', '', d * 24 + h, d === S.day && h === S.hour, 'cell', '11/' + (d + 20) + ' ' + clock(h) + ' · ' + f(p) + ' AUD/MWh').replace('class="cell"', 'class="cell" style="background:#' + priceColor(p).getHexString() + '"')).join('')).join('')}</div>
  <div class="heatlegend"><span>−155</span><i></i>+460</div></div>`;
	}
}
function stack(series) {
	return series
		? `<div class="stack">${series.mix.map((item) => `<i title="${esc(L(item.n))} ${(item.p * 100).toFixed(1)}%" style="background:${item.c};width:${item.p * 100}%"></i>`).join('')}</div>`
		: '—';
}
function drawAtlas() {
	$('title').textContent =
		S.series === 'generation' ? titles()[2] : txt('各国的电用在哪里？', 'Who uses each country’s electricity?');
	const c = active(),
		d = c[S.series],
		gen = S.series === 'generation';
	if (d?.mix.length) {
		const top = d.mix[0];
		const share = (100 * top.p).toFixed(1) + '%';
		$('title').textContent = txt(
			`${L(c.name)} · ${L(top.n)}在${gen ? '发电' : '终端用电'}结构中占 ${share}`,
			`${L(c.name)} · ${L(top.n)} leads the ${gen ? 'generation' : 'final use'} mix at ${share}`,
		);
	}
	if (S.three)
		$('hud').insertAdjacentHTML(
			'beforeend',
			`<div class="charttop">${sample.countries.length} ${txt('个国家', 'countries')}<small class="night-credit"> · NASA</small><span>${txt('选择标记或下方国家', 'Pick a pin or a country')}</span></div>
 ${motionButton()}<div class="dotkey"><i></i>${txt('覆盖国家', 'Covered')}<i></i>${txt('当前选择', 'Selected')}</div>`,
		);
	$('lower').innerHTML =
		`<div class="countrybar">${sample.countries.map((v, i) => btn('country', S.zh ? L(v.name) : v.id.toUpperCase(), i, i === S.country, '', L(v.name))).join('')}</div>`;
	$('side').innerHTML = `<div class="countryname"><h2>${L(c.name)}</h2><span>${c.period}</span></div>
 <div class="group wide mixbtn">${btn('series', txt('发电结构', 'Generation'), 'generation', gen)}${btn('series', txt('终端用电', 'Final use'), 'demand', !gen)}</div>
 ${
		d
			? `<div class="big mixamt">${number(d.total)} <small>TWh</small></div>
 ${stack(d)}<div class="mixlist">${d.mix.map((row) => `<div><i style="background:${row.c}"></i><span>${L(row.n)}</span><b>${(row.p * 100).toFixed(1)}%</b></div>`).join('')}</div>`
			: `<div class="missing">${txt('该口径下暂无可比发电结构，可切换到终端用电。', 'No comparable generation mix. See final use instead.')}</div>`
 }
 <div class="battinfo"><div class="hint">${txt('储能功率 · 各来源口径', 'Storage · reported scopes')}</div>
 ${c.batteries.length ? c.batteries.map((r) => `<div><span>${L(r.n)}</span><b>${number(r.v, 4)} GW</b></div><small>${L(r.date)}</small>`).join('') : `<small>${txt('暂无可比的 GW 记录', 'No comparable GW figure')}</small>`}</div>`;
	$('side').insertAdjacentHTML(
		'beforeend',
		`<div class="atlas-desks"><span>${txt('交易模拟', 'Trade in')}</span>${desks
			.filter((row) => c.markets.includes(row.id))
			.map((row) => btn('desk', esc(L(row.name)) + ic('right', 13), row.id))
			.join('')}</div>`,
	);
	if (!S.three) {
		$('flat').innerHTML =
			`<div class="countrytable"><div><span>${txt('国家', 'Country')}</span><span>${txt('发电量', 'Gen.')} · TWh</span><span>${txt('用电量', 'Use')} · TWh</span><span>${txt('统计期', 'Period')}</span></div>
  ${sample.countries.map((x, i) => btn('country', `<span>${L(x.name)}</span><span>${x.generation ? number(x.generation.total) : '—'}</span><span>${number(x.demand.total)}</span><span>${x.period}</span>`, i, i === S.country)).join('')}</div>`;
	}
}

function more() {
	const p = (s) => '<p>' + s + '</p>',
		h = (s) => '<h3>' + s + '</h3>',
		link = (s) =>
			/^https:\/\//.test(s.url)
				? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title || s.name)} ↗</a>`
				: '';
	let html;
	$('topic').textContent = txt('数据与口径', 'Data & assumptions');
	if (S.tab === 0) {
		html =
			h(txt('功率与时长', 'Power and duration')) +
			p(
				txt(
					`额定功率 ${sample.powe} MW × ${sample.dur} 小时 = 可用电量 ${sample.ener} MWh。设备数量与位置仅作示意。`,
					`Rated power of ${sample.powe} MW × ${sample.dur} hours = ${sample.ener} MWh usable. The equipment and layout are illustrative.`,
				),
			) +
			h(txt('演示假设', 'Simulation assumptions')) +
			p(
				txt(
					'10:00 空电开始，以额定功率充电到 14:00，待机至 17:00，再按所选上限放电至 21:00。仅改变放电上限，充电上限保持不变。没有计入损耗、衰减或调度偏差。',
					'Start empty at 10:00, charge at rated power until 14:00, hold to 17:00 and export at the selected limit until 21:00. The charging limit stays fixed. Losses, degradation and dispatch deviations are excluded.',
				),
			) +
			p(
				txt(
					'晚峰送电量取储存电量与送出上限乘四小时两者中的较小值。光流仅表示电流方向。该示意与下一页的历史电价回放相互独立。',
					'Peak delivery is the smaller of energy in storage and four hours at the export limit. Light pulses indicate direction only. This example is independent of the price replay.',
				),
			);
	} else if (S.tab === 1) {
		html =
			h(txt('南澳 SA1 · 2026 年 11 月 20–26 日', 'South Australia · 20–26 November 2026')) +
			p(
				txt(
					`平台历史快照，使用 NEM 市场时钟（AEST，UTC+10）。按区间起点归小时，2,016 条五分钟调度价格，每 12 个价格等权平均。共 ${sample.unfirm} 条在发布时标为未确认，保留在对应小时并标注。`,
					`Platform snapshot in NEM market time (AEST, UTC+10). The 2,016 five-minute dispatch prices are grouped by interval start into arithmetic hourly means. ${sample.unfirm} readings marked not firm at issue are retained and flagged by hour.`,
				),
			) +
			p(
				txt(
					'11:00 至 15:00 前，任一小时均价低于零即计作一天。数值取区域调度参考价，最终结算可能调整。没有模拟实际充放电、成本或收益。',
					'A day counts if at least one hourly mean from 11:00 to before 15:00 is negative. Regional dispatch reference prices may be revised at settlement. No revenues, charges or dispatch schedule are simulated.',
				),
			) +
			p(
				txt(
					'横向读小时，纵深读日期，曲线高度和颜色表示小时均价。色带下缘是绘图底面，虚线与零刻度用于辨别正负。',
					'Read time across, dates in depth and price by height and colour. The ribbons extend to the plot floor. Use the zero label and the dashed line on the daily trace for the sign.',
				),
			) +
			p(sample.source.attribution) +
			link({ url: sample.source.url, title: sample.source.name });
	} else {
		const c = active(),
			m = c[S.series];
		html =
			h(L(c.name) + ' · ' + c.period) +
			p(L(c.scope)) +
			(m ? p(L(m.basis)) : '') +
			p(
				txt(
					'储能采用平台收录的实测功率，年份和统计覆盖可能不同。地球展示国家范围，圆点仅用于选择，不代表电站位置。金色为已选国家，冰蓝色为其他已覆盖国家。夜光底图为历史卫星合成影像，亮度变化仅为动画效果。',
					'Storage observations can differ in coverage and date. Pins identify countries, not battery sites. Gold marks the selected country, ice blue the others. The night lights are a historical satellite composite. Changes in brightness are illustrative.',
				),
			) +
			p(txt('平台电力统计来源核对日期 ', 'Electricity sources checked ') + (c.checked || sample.checked)) +
			c.sources.map(link).join('') +
			c.batteries.map((r) => h(L(r.n) + ' · ' + L(r.date)) + p(L(r.scope)) + r.sources.map(link).join('')).join('') +
			p('Natural Earth · world-atlas 110m') +
			p(
				txt(
					'影像由不同年代的历史观测合成。日照方向和灯光闪动仅用于演示。',
					'Imagery combines observations from different years. Lighting direction and flicker are illustrative.',
				),
			) +
			link({
				title: 'NASA Goddard · Reto Stöckli · Blue Marble Clouds 2002',
				url: 'https://science.nasa.gov/earth/earth-observatory/the-blue-marble-2181/',
			}) +
			link({
				title: 'NASA Earth Observatory · Reto Stöckli · Blue Marble 2004',
				url: 'https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/',
			}) +
			link({
				title: 'NASA Earth Observatory · Joshua Stevens · Black Marble 2016',
				url: 'https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/',
			});
	}
	$('notes').innerHTML = html;
	dialog.showModal();
	dialog.scrollTop = 0;
}
motionPref.addEventListener('change', ({ matches }) => {
	S.animate = !matches;
	if (matches) {
		S.motion = false;
		stop();
		paint();
	}
});
function change(action, value) {
	if (lab.handle(action, value)) return;
	const i = Number(value);
	switch (action) {
		case 'tab':
			stop();
			S.tab = i;
			shell();
			return;
		case 'mode':
			if (availability || !i) {
				S.three = !!i;
				shell();
			}
			return;
		case 'limit':
			S.limit = i;
			break;
		case 'motion':
			S.motion = !S.motion;
			break;
		case 'play':
			play();
			return;
		case 'time':
			stop();
			S.time = i;
			updatePlant();
			return;
		case 'day':
			S.day = i;
			break;
		case 'cell':
			S.day = Math.floor(i / 24);
			S.hour = i % 24;
			break;
		case 'spot':
			[S.day, S.hour] = value;
			break;
		case 'hour':
			S.hour = i;
			break;
		case 'low':
		case 'high': {
			const values = prices().map(([p]) => p);
			S.hour = values.indexOf(action === 'low' ? Math.min(...values) : Math.max(...values));
			break;
		}
		case 'country':
			S.country = i;
			engine?.focus();
			break;
		case 'series':
			S.series = value;
			break;
		case 'reset':
			engine?.reset();
			return;
		case 'plus':
		case 'minus':
			engine?.zoom(action === 'plus' ? 1 : -1);
			return;
	}
	paint();
}
function focusSwap(control, action) {
	const { action: key, val } = control.dataset,
		old = control === document.activeElement;
	action();
	if (old && !control.isConnected && key)
		document.querySelector(`[data-action="${key}"][data-val="${val}"]`)?.focus({ preventScroll: true });
}
document.addEventListener('click', (e) => {
	const b = e.target.closest('[data-action]');
	if (b) focusSwap(b, () => change(b.dataset.action, b.dataset.val));
});
document.addEventListener('input', (e) => {
	if (S.tab === 3) lab.input(e.target);
	if (e.target.id === 'schedule') change('time', e.target.value / 60);
	if (e.target.id === 'hour') {
		S.hour = Number(e.target.value);
		drawPriceReadout();
		engine?.request();
	}
});
function drawPriceReadout() {
	const [p, flags] = prices()[S.hour];
	const side = document.querySelector('article>aside');
	side.querySelector('.sidehead').innerHTML =
		ic('pulse', 18) + '11/' + (20 + S.day) + ' &nbsp; ' + clock(S.hour) + ' – ' + clock(S.hour + 1) + ' <span>AEST</span>';
	side.querySelector('.price').innerHTML = f(p) + ' <small>AUD/MWh</small>';
	side.querySelector('.quality').textContent = flags
		? txt(`本小时有 ${flags} 条发布时未确认的记录`, `${flags} intervals were not firm at issue`)
		: txt('小时均价 · 12 个五分钟时段', 'Hourly mean · 12 five-minute intervals');
	side.querySelector('.single').outerHTML = line();
	$('hour').setAttribute('aria-valuetext', clock(S.hour));
	if (!S.three)
		document
			.querySelectorAll('.cell')
			.forEach((c) => c.setAttribute('aria-pressed', Number(c.dataset.val) === S.day * 24 + S.hour));
}
dialog.addEventListener('close', () => engine?.request());
$('lang').onclick = () => {
	S.zh = !S.zh;
	saveLanguage(S.zh);
	shell();
};
$('ideas').onclick = () => lab.research();
$('method').onclick = () => (S.tab === 3 ? lab.evidence() : more());
$('next').onclick = () => {
	if (S.tab === 3) {
		lab.next();
		return;
	}
	change('tab', S.tab + 1);
	window.scrollTo({ top: 0, behavior: 'instant' });
};
$('close').onclick = () => dialog.close();
dialog.onclick = (e) => {
	if (
		e.target === dialog &&
		!(
			e.clientX >= dialog.getBoundingClientRect().left &&
			e.clientX <= dialog.getBoundingClientRect().right &&
			e.clientY >= dialog.getBoundingClientRect().top &&
			e.clientY <= dialog.getBoundingClientRect().bottom
		)
	)
		dialog.close();
};
function fallback() {
	availability = false;
	S.three = false;
	engine = null;
	shell();
}
try {
	engine = viewer(S, change, dialog, fallback);
	if (!engine) fallback();
	else shell();
} catch (error) {
	console.error(error);
	fallback();
}
