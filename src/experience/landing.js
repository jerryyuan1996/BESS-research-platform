import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { app } from '../app/state.js';
import { researchMarkets } from '../markets/research.js';
import { siteHeader, siteFooter, link } from './chrome.js';
import { FUND_SCREEN } from './fundScreen.js';
import './landing.css';

const percent = (x) => (Number.isFinite(x) ? (100 * x).toFixed(2) + '%' : '—');
const labels = {
	'enter-now': ['Advance', '优先推进'],
	opportunistic: ['Situational', '择机投入'],
	wait: ['Watch', '保持观察'],
	avoid: ['Pass', '暂缓投入'],
	research: ['Research', '继续研究'],
	'build-position': ['Build position', '提前布局'],
	'not-accessible': ['Not accessible', '暂不开放'],
};
const path = (r) => '/markets/' + r.slug + (r.play ? '?play=' + encodeURIComponent(r.play) : '');
const researchRows = researchMarkets.map(({ id, slug, name, currency, region, coordinates: [lon, lat], span, focus }) => ({
	id, slug, name, currency, region,
	position: { lon, lat, span },
	researchOnly: true,
	level: 'research',
	interest: ['Research only', '市场研究'],
	driver: focus,
}));
const total = FUND_SCREEN.total + researchRows.length;

const action = (cls, label, text = L(label)) =>
	h('button', { type: 'button', class: cls, 'aria-label': L(label), title: L(label) }, text);
let visited = false;
function cover({ rows, on, priced }) {
	const pending = FUND_SCREEN.total - priced;
	const initial = new URLSearchParams(location.search).get('orbit');
	// Only offer the entrance on a direct home load. Internal links and Back
	// must always reveal the working atlas immediately.
	const navigation = performance.getEntriesByType('navigation')[0];
	const direct = !navigation || (new URL(navigation.name).pathname === '/' && navigation.type !== 'back_forward');
	const showIntro = direct && !visited && !initial && !location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches;
	visited = true;
	const overview = ['Global power markets', '全球电力市场'];
	const heading = h('h1', {}, L(overview));
	const map = h('div', { class: 'orbit-map' });
	const foot = h('div', { class: 'orbit-grid-note' });
	const browse = action('orbit-browse', ['Explore markets', '探索市场']);
	browse.setAttribute('aria-haspopup', 'dialog');
	browse.disabled = true;
	const marketPicker = action('fund-name', ['View on globe', '在地球仪上查看'], '');
	const lab = h('a', { class: 'orbit-lab' });
	const title = h(
		'div',
		{ class: 'orbit-title' },
		h('div', { class: 'orbit-dateline' }, L(['BATTERY STORAGE   /   INVESTMENT RESEARCH', 'GLOBAL POWER MARKETS'])),
		heading,
		h(
			'p',
			{ class: 'orbit-deck' },
			L([
				'Explore ' +
					total +
					' markets. ' +
					priced +
					' have comparable return models, ' +
					pending +
					(pending === 1 ? ' awaits pricing and ' : ' await pricing and ') +
					researchRows.length +
					' have draft screens.',
				'覆盖 ' +
					total +
					' 个储能市场。' +
					priced +
					' 个可比较回报，' +
					pending +
					' 个待定价，' +
					researchRows.length +
					' 个仅有初筛草案。',
			]),
		),
		h('div', { class: 'orbit-actions' }, browse, link('/returns', ['Compare returns  ↗', '回报对比  ↗'], 'orbit-compare')),
		foot,
	);
	const controls = h(
		'div',
		{ class: 'orbit-tools' },
		h('span', { class: 'orbit-snapshot' }, L(['Model snapshot', '模型快照']), '   ', on.replaceAll('-', '.')),
		h(
			'div',
			{ class: 'orbit-soundtrack' },
			action('orbit-replay', ['Replay intro', '重播开场']),
			h('button', { type: 'button', 'data-sound': '' }),
		),
	);
	const stage = h(
		'section',
		{ class: 'orbit-stage', 'aria-label': L(['Night lights and grid map', '夜光与电网分布图']) },
		map,
		h('div', { class: 'orbit-window', 'aria-hidden': 'true' }),
		title,
		controls,
	);
	const previous = action('focus-step', ['Previous market', '上一个市场'], '‹');
	const next = action('focus-step', ['Next market', '下一个市场'], '›');
	const number = h('span', { class: 'focus-position' });
	const interest = h('span', { class: 'focus-interest' });
	const driver = h('p', { class: 'focus-driver' });
	const status = h('span', { class: 'focus-call' });
	const design = h('p', { class: 'fund-design' });
	const destination = h('div', { class: 'fund-explain' });
	const values = h('div', { class: 'fund-metrics' });
	const detail = h(
		'div',
		{ class: 'fund-check', id: 'case-check', 'aria-live': 'off', 'aria-atomic': 'true' },
		h(
			'div',
			{ class: 'fund-check-header' },
			h('div', { class: 'focus-index' }, h('span', {}, L(['In focus', '研究焦点'])), previous, number, next),
			lab,
			destination,
		),
		h(
			'div',
			{ class: 'fund-check-body' },
			h('div', { class: 'fund-identity' }, h('div', {}, marketPicker, interest), driver,
				h('div', { class: 'focus-project' }, status, design)),
			values,
		),
	);
	const rail = h(
		'aside',
		{ class: 'orbit-rail', 'aria-label': L(['Market selection and research', '市场选择与研究']) },
		detail,
	);
	const hero = h('section', { class: 'landing-hero' + (showIntro ? ' is-opening' : '') }, stage, rail);
	let globe,
		selected,
		catalog = rows;
	let index = 0;
	const step = (dir) => select(catalog[(index + dir + catalog.length) % catalog.length]);
	previous.onclick = () => step(-1);
	next.onclick = () => step(1);
	marketPicker.onclick = () => selected ? browse.click() : select(catalog[index]);
	const metric = (title, n) => h('div', {}, h('span', {}, L(title)), h('b', { class: n === L(['No valid IRR', '无有效 IRR']) ? 'no-irr' : '' }, n));
	function preview(r) {
		index = catalog.findIndex((x) => x.id === r.id);
		detail.classList.toggle('has-transition', !!detail.dataset.preview && detail.dataset.preview !== r.id);
		detail.dataset.preview = r.id;
		number.replaceChildren(h('span', {}, String(index + 1).padStart(2, '0') + ' / ' + total));
		const view = selected ? L(['Switch market', '切换市场']) : L(['View on globe', '在地球仪上查看']);
		marketPicker.title = view;
		marketPicker.setAttribute('aria-label', L(r.name) + ' · ' + view);
		marketPicker.replaceChildren(h('strong', {}, L(r.name)));
		interest.dataset.level = r.level;
		interest.replaceChildren(h('span', {}, L(r.interest)));
		driver.replaceChildren(h('span', {}, L(r.driver)));
		lab.hidden = !!r.researchOnly;
		if (r.researchOnly) {
			lab.removeAttribute('href');
			status.replaceChildren(h('span', {}, L(['Local currency', '当地货币'])));
			design.replaceChildren(h('span', {}, r.currency));
		} else {
			lab.href = '/storage.html?lang=' + app.lang + (selected ? '&market=' + encodeURIComponent(r.id) : '');
			status.replaceChildren(h('span', {}, L(['Project · ', '基准 · ']) + L(labels[r.call])));
			design.replaceChildren(h('span', {}, L(r.label || ['Research only', '仅作研究'])));
		}
		destination.replaceChildren(
			link(
				path(r),
				r.play ? ['Investment case  ↗', '查看投资方案  ↗'] : ['Market research  ↗', '查看市场研究  ↗'],
				'ix-text-link',
			),
		);
		values.replaceChildren(
			r.priced
				? h(
						'div',
						{ class: 'fund-key' },
						metric(['All-equity IRR', '全股权长持 IRR'], percent(r.hold)),
						metric(['Levered equity IRR', '杠杆后股权 IRR'], Number.isFinite(r.levered) ? percent(r.levered) : L(['No valid IRR', '无有效 IRR'])),
						metric(
							['Modelled fixed share · Y1', '模型假设的首年固定收入占比'],
							Number.isFinite(r.secured) ? Math.round(r.secured * 100) + '%' : '—',
						),
					)
				: h('p', { class: 'orbit-unpriced' }, L(r.researchOnly
					? ['Scenario model and draft ratings available. No project valuation approved.', '可查看情景模型、分项评级和投资建议草案，项目估值待审。']
					: ['Insufficient inputs to price this case', '资料不足，暂不测算回报'])),
		);
	}
	function select(row, zoom = true) {
		if (!row) return;
		const r = rows.find((x) => x.id === row.id) || row;
		selected = zoom ? r : null;
		heading.textContent = zoom ? L(r.name) : L(overview);
		hero.classList.toggle('is-focused', zoom);
		lab.textContent = zoom
			? L(['Trading simulator ↗', '模拟交易策略 ↗'])
			: L(['Battery dispatch in 3D ↗', '储能交易 3D 演示 ↗']);
		detail.setAttribute('aria-live', zoom ? 'polite' : 'off');
		preview(r);
		if (!hero.isConnected) return;
		const url = new URL(location.href);
		if (zoom) url.searchParams.set('orbit', r.id);
		else url.searchParams.delete('orbit');
		history.replaceState(history.state, '', url);
		globe?.focus(selected);
	}
	select(rows[0], false);
	import('./orbit.js')
		.then(({ mountOrbit, ORBIT_ROWS }) => {
			if (!hero.isConnected) return;
			catalog = [...rows, ...ORBIT_ROWS.filter((r) => !rows.some((x) => x.id === r.id)), ...researchRows];
			globe = mountOrbit({ stage, map, browse, foot, select, labels, rows: catalog, hero,
				preview: (row) => { if (!selected) preview(row); },
			});
			const deepLink = catalog.find((r) => r.id === initial);
			if (selected || deepLink) select(selected || deepLink);
		})
		.catch(() => {
			if (!hero.isConnected) return;
			hero.classList.remove('is-opening');
			browse.replaceWith(link('/returns', ['All markets →', '全部市场 →']));
			foot.replaceChildren(
				L(['The map is unavailable. The fund research is still accessible.', '地图暂时无法加载，仍可查阅投资研究。']),
			);
		});
	return hero;
}

function researchMenu() {
	const { counts, priced, above } = FUND_SCREEN;
	const metric = (number, title) => h('li', {}, h('b', {}, number), L(title));
	const title = L(['Research & sources', '研究与来源']);
	const dialog = h(
		'dialog',
		{ class: 'atlas-resources', 'aria-labelledby': 'atlas-resources-title' },
		h(
			'div',
			{ class: 'orbit-kicker' },
			h('h2', { id: 'atlas-resources-title' }, title),
			h(
				'button',
				{ type: 'button', class: 'orbit-close', 'aria-label': L(['Close', '关闭']), onclick: () => dialog.close() },
				'×',
			),
		),
		h(
			'ol',
			{ class: 'fund-overview' },
			metric(total, ['Markets', '覆盖市场']),
			metric(priced, ['Modelled', '可测算回报']),
			metric(above, ['Meet target', '全股权达标']),
			metric(counts['enter-now'] || 0, ['Advance', '优先推进']),
		),
		h(
			'div',
			{ class: 'fund-counts' },
			Object.entries(labels)
				.filter(([key]) => counts[key])
				.map(([key, title]) => link('/returns?call=' + key, [title[0] + ' · ' + counts[key], title[1] + ' · ' + counts[key]])),
		),
		h(
			'p',
			{ class: 'orbit-scope' },
			L([
				'Meeting a return target is one test. The fund also checks entry rights, equity required and evidence for the income assumptions. The three Japanese regions count separately.',
				'达到回报目标后，还要核对能否进入、出资规模和收入证据。日本三个电价区分别计数。',
			]),
		),
		h(
			'div',
			{ class: 'atlas-shortcuts' },
			link('/briefing', ['Investment brief →', '投资简报 →']),
			link('/data#market-conclusions', ['Compare investment conclusions →', '对比各市场投资结论 →']),
			link('/policy#event-watch', ['Policy calendar →', '政策日历 →']),
		),
		siteFooter(),
	);
	dialog.addEventListener('click', (event) => {
		if (event.target.closest('a')) dialog.close();
		else if (event.target === dialog) {
			const box = dialog.getBoundingClientRect();
			if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)
				dialog.close();
		}
	});
	const open = h('button', {
		class: 'atlas-open',
		type: 'button',
		title,
		'aria-label': title,
		'aria-haspopup': 'dialog',
		onclick: () => dialog.showModal(),
	});
	return { dialog, open };
}

// Old bookmarks may also be opened while the atlas is already mounted.
function clearRetiredAnchor() {
	if (
		document.documentElement.hasAttribute('data-atlas') &&
		/^#(investor-perspectives|investment-logics|framework-L[1-7])$/.test(location.hash)
	)
		history.replaceState(history.state, '', location.pathname + location.search);
}
globalThis.addEventListener?.('hashchange', clearRetiredAnchor);

export function renderLanding(container) {
	container.classList.add('ix-app');
	const { dialog, open } = researchMenu();
	const main = h('main', { id: 'ix-main', class: 'landing', tabindex: -1 }, cover(FUND_SCREEN));
	const header = siteHeader('home', open);
	header.querySelector('.ix-brand').replaceChildren('GLOBAL ', h('span', {}, 'BESS'));
	header.querySelector('a[href="/briefing"]').classList.add('landing-enter');
	container.replaceChildren(header, main, dialog);
	clearRetiredAnchor();
}
