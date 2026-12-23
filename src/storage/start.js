import { applyTheme, themeButton } from '../app/theme.js';
import '../styles/tokens.css';
import './style.css';
import './lab.css';
import './strategy.css';
import './contracts.css';
import { selection, saveLanguage, desks } from './navigation.js';
import { makeLab } from './lab.js';
import { contractDesk } from './contracts.js';

const $ = (id) => document.getElementById(id);
const motionPref = matchMedia('(prefers-reduced-motion:reduce)');
applyTheme();
const S = { zh: selection.zh, three: true, motion: !motionPref.matches };
const txt = (zh, en) => (S.zh ? zh : en);
const L = ([en, zh]) => txt(zh, en);
const esc = (s) => String(s || '').replace(/[&"<>]/g, (k) => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' })[k]);
const paths = {
	plant: 'M3 18V8h15v10z M21 11v4 M6 11v4m4-4v4m4-4v4',
	globe: 'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0 M2 12h20 M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
	spark: 'm13 2-9 12h7l-1 8 10-12h-8l1-8Z',
	right: 'M4 12h16m-6-6 6 6-6 6',
	up: 'M5 19 19 5 M6 5h13v13',
	info: 'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0 M12 11v6 M12 7v.5',
	reset: 'M4 10a8 8 0 1 1 1.5 7M4 4v6h6',
	close: 'M5 5l14 14M19 5 5 19',
	add: 'M12 5v14M5 12h14',
	sub: 'M5 12h14',
	play: 'M7 4v16l13-8Z',
	pause: 'M8 5v14M16 5v14',
	rotate: 'M11 7C5 7 2 9 2 12s4 5 9 5h1m1-10c6 0 9 2 9 5q0 3-5 4M8 13l4 4-4 4',
	pulse: 'M2 12h4l4-9 4 18 4-9h4',
	swap: 'M3 8h18l-4-4M21 16H3l4 4',
	list: 'M4 5h16M4 12h16M4 19h16',
};
const ic = (name, s = 18) =>
	`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const btn = (key, label, value = '', pressed = null, cls = '', hint = '') =>
	`<button class="${cls}" data-action="${key}" data-val="${value}"${pressed === null ? '' : ' aria-pressed="' + pressed + '"'}${hint ? ' aria-label="' + hint + '" title="' + hint + '"' : ''}>${label}</button>`;
const iconBtn = (key, icon, t) => btn(key, ic(icon), '', null, 'iconbtn', t);
const dialog = document.querySelector('dialog');
let engine, loading;
const lab = makeLab({ S, txt, ic, btn, iconBtn, esc, $, dialog, request: () => engine?.request() });
const contracts = contractDesk({
	root: $('contracts'),
	t: txt,
	esc,
	L,
	ic,
	desks,
	dialog,
	setMarket: lab.setMarket,
});

function fallback() {
	S.three = false;
	engine = null;
	$('pins').replaceChildren();
	if (selection.tab === 'markets') renderTrading();
}

// Opening a direct link to a payoff never loads the 3D renderer.
function renderTrading() {
	$('fallback').hidden = S.three;
	$('fallback').textContent = txt(
		'当前浏览器无法显示 3D 场景。仍可切换情景并查看数值。',
		'3D is unavailable in this browser. Scenario controls and values remain available.',
	);
	$('flat').hidden = S.three;
	$('webgl').hidden = !S.three;
	$('stage').classList.toggle('flat', !S.three);
	$('stage').tabIndex = S.three ? 0 : -1;
	lab.paint();
	if (!S.three) return;
	if (engine) return engine.size();
	if (loading) return;
	loading = import('./viewer.js')
		.then(({ viewer }) => {
			engine = viewer(S, dialog, fallback);
			if (engine) engine.open();
			else fallback();
		})
		.catch(fallback);
}

function shell() {
	const finance = selection.tab === 'contracts';
	document.documentElement.lang = txt('zh-CN', 'en');
	document.body.dataset.tab = selection.tab;
	$('appearance').replaceChildren(themeButton(S.zh ? 'zh' : 'en'));
	$('nav').setAttribute('aria-label', txt('储能交易演示', 'Battery trading simulator'));
	$('trading-link').innerHTML = '<span>01</span>' + txt('交易模式', 'Trading modes');
	$('contract-link').innerHTML = '<span>02</span>' + txt('金融产品', 'Financial products');
	$('trading-link').setAttribute('aria-pressed', !finance);
	$('contract-link').setAttribute('aria-pressed', finance);
	$('ideas').innerHTML = ic('list', 17) + (finance ? txt('案例索引', 'Case index') : txt('研究依据', 'Research'));
	$('lang').textContent = txt('EN', '中文');
	$('lang').title = txt('English', '简体中文');
	$('close').innerHTML = ic('close', 22);
	$('close').setAttribute('aria-label', txt('关闭', 'Close'));
	$('trading').hidden = finance;
	$('contracts').hidden = !finance;
	if (finance) {
		lab.halt();
		contracts.render(selection.market || desks.find((desk) => desk.id === 'gb'), S.zh);
	} else renderTrading();
}
function openTab(tab) {
	if (selection.tab === tab) return;
	selection.tab = tab;
	shell();
	window.scrollTo({ top: 0, behavior: 'instant' });
}
motionPref.addEventListener('change', ({ matches }) => {
	if (matches) {
		S.motion = false;
		if (selection.tab === 'markets') lab.paint();
	}
});
function change(action, value) {
	if (lab.handle(action, value)) return;
	if (action === 'reset') engine?.reset();
	if (action === 'plus' || action === 'minus') engine?.zoom(action === 'plus' ? 1 : -1);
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
	if (selection.tab === 'markets') lab.input(e.target);
});
dialog.addEventListener('close', () => engine?.request());
$('lang').onclick = () => {
	S.zh = !S.zh;
	saveLanguage(S.zh);
	shell();
};
$('trading-link').onclick = () => openTab('markets');
$('contract-link').onclick = () => openTab('contracts');
$('ideas').onclick = () => (selection.tab === 'contracts' ? contracts.index() : lab.research());
$('method').onclick = lab.evidence;
$('next').onclick = lab.next;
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
shell();
