import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { link } from './chrome.js';
import { tradeLink } from './entryScreen.js';
import { sourceButton } from '../components/sourcePopup.js';
import { atlasCountries, installedBatteries, mixEntries, ELECTRICITY_OVERVIEW } from './marketAtlasModel.js';
import { GEN, USE } from './story/public/electricityPalette.js';
import './marketAtlas.css';

const num = (v) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: v < 1 ? 3 : 1 }).format(v);
const pc = (v) => (v * 100).toFixed(1) + '%';
const text = (value) => h('p', {}, L(value));
const missingMix=['Generation mix unavailable','暂无可比发电结构'];
function mix(series, palette, labels = {}) {
	const entries = mixEntries(series);
	return h(
		'div',
		{
			class: 'atlas-mix',
			role: 'img',
			'aria-label': entries.map((e) => `${L(labels[e.key] || palette[e.key].label)} ${pc(e.share)}`).join(' · '),
		},
		entries.map((e) =>
			h('span', {
				style: `--mix:${palette[e.key].color};width:${e.share * 100}%`,
				title: `${L(labels[e.key] || palette[e.key].label)} · ${num(e.value)} TWh · ${pc(e.share)}`,
			}),
		),
	);
}
function sources(country, unit) {
	const battery = installedBatteries(country.id, unit);
	return h(
		'div',
		{},
		h('h4', {}, L(country.name), ' · ', country.period),
		text(country.scope),
    country.gridSent ? h('p',{},L(['Power delivered to the grid','上网电量']),' · ',num(country.gridSent.total),' TWh. ',L(country.gridSent.basis)) : null,
		...[
			['generation', GEN],
			['demand', USE],
		].filter(([key])=>country[key]).map(([key, palette]) =>
			h(
				'section',
				{},
				h(
					'h4',
					{},
					L(key === 'generation' ? ['Generation', '发电'] : ['Final use', '终端用电']),
					' · ',
					num(country[key].total),
					' TWh',
				),
				text(country[key].basis),
				h(
					'ul',
					{},
					mixEntries(country[key]).map((e) =>
						h(
							'li',
							{},
							L(country[key].sectorLabels?.[e.key] || palette[e.key].label),
							' · ',
							num(e.value),
							' TWh · ',
							pc(e.share),
						),
					),
				),
			),
		),
		text(country.calculation),
		h(
			'ul',
			{},
			country.sources.map((s) =>
				h(
					'li',
					{},
					h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.name + ' · ' + s.title),
					s.locator ? text(s.locator) : null,
				),
			),
		),
		...battery.map((r) =>
			h(
				'section',
				{},
				h('h4', {}, L(r.name), ' · ', num(r.current[unit]), ' ', unit === 'gw' ? 'GW' : 'GWh'),
				text([r.scope[0] + ' · ' + L(r.current.date), r.scope[1] + ' · ' + L(r.current.date)]),
				text(r.note || r.caption || ['', '']),
				h(
					'ul',
					{},
					r.sources.map((s) =>
						h(
							'li',
							{},
							h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.title),
							s.locator ? text(s.locator) : null,
						),
					),
				),
			),
		),
		text(['Sources checked ' + (country.checkedOn || ELECTRICITY_OVERVIEW.checkedOn), '来源核对日期 ' + (country.checkedOn || ELECTRICITY_OVERVIEW.checkedOn)]),
	);
}
export function renderMarketAtlas(rows, { selected, onSelect, unit = 'gw', onUnit } = {}) {
	const countries = atlasCountries(rows.map((r) => r.id)),
		active = countries.find((c) => c.markets.includes(selected)) || countries[0];
	const root = h('div', { class: 'market-atlas', 'data-unit': unit });
	const maxPower = Math.max(1, ...countries.flatMap((c) => installedBatteries(c.id, unit).map((r) => r.current[unit])));
	const maxScale = Math.max(1, ...countries.flatMap((c) => [c.generation?.total??0, c.demand.total]));
	const detail = h('aside', { class: 'atlas-insight', 'aria-live': 'polite' });
	const select = (country) => {
		const row =
			rows.find((r) => r.id === selected && country.markets.includes(r.id)) || rows.find((r) => country.markets.includes(r.id));
		selected = row.id;
		onSelect?.(row);
		root.querySelectorAll('[data-atlas-country]').forEach((el) => {
			const chosen = el.dataset.atlasCountry === country.id;
			el.classList.toggle('is-active', chosen);
			el.querySelector('.atlas-country-select')?.setAttribute('aria-pressed', String(chosen));
		});
		const gen = mixEntries(country.generation).sort((a, b) => b.share - a.share)[0],
			use = mixEntries(country.demand).sort((a, b) => b.share - a.share)[0];
		detail.replaceChildren(
			h(
				'div',
				{},
				h('span', { class: 'atlas-eyebrow' }, country.period),
				h('h3', {}, L(country.name)),
				text(country.scope),
			),
			h(
				'div',
				{},
				h('strong', {}, gen ? pc(gen.share) : '—'),
				text(country.id === 'cl' ? ['Generation outside wind and solar', '风光以外的发电占比'] : gen ? [GEN[gen.key].label[0] + ' · largest generation source', GEN[gen.key].label[1] + ' · 最大发电来源'] : missingMix),
			),
			h(
				'div',
				{},
				h('strong', {}, pc(use.share)),
				text([
					(country.demand.sectorLabels?.[use.key] || USE[use.key].label)[0] + (country.id === 'cl' ? ' · larger customer group' : ' · largest demand sector'),
					(country.demand.sectorLabels?.[use.key] || USE[use.key].label)[1] + (country.id === 'cl' ? ' · 取电量较多的客户组' : ' · 最大用电部门'),
				]),
			),
			h(
				'div',
				{ class: 'atlas-case-links' },
				...rows
					.filter((r) => country.markets.includes(r.id))
					.map((r) =>
						h('div', {},
							link('/markets/' + r.market.manifest.slug, L(r.market.manifest.shortName) + ' ↗', 'ix-text-link'),
							link('/?orbit=' + r.id, ['Grid map ↗', '电网 ↗'], 'ix-text-link', {
								'aria-label': L(['View regional grid · ', '查看区域电网 · ']) + L(r.market.manifest.name),
							}), tradeLink(r, 'ix-text-link', true)),
					),
			),
		);
	};
	const legend = (palette, kind) =>
		h(
			'div',
			{ class: 'atlas-legend' },
			h('strong', {}, L(kind)),
			Object.values(palette).map((p) => h('span', {}, h('i', { style: `--mix:${p.color}` }), L(p.label))),
		);
	root.append(
		h(
			'div',
			{ class: 'atlas-intro' },
			h(
				'div',
				{},
				h(
					'p',
					{ class: 'atlas-eyebrow' },
					L([`${countries.length} COUNTRIES / ${rows.length} MARKETS`, `${countries.length} 个国家 / ${rows.length} 个市场`]),
				),
				h(
					'p',
					{},
					L([
						'Select a country for its leading generation source and largest power user. Compare battery power in GW or stored energy in GWh.',
						'选择国家，查看主要发电来源和用电部门。用 GW 比较电池功率，用 GWh 比较储能容量。',
					]),
				),
			),
			h(
				'div',
				{ class: 'ix-segments atlas-unit', role: 'group', 'aria-label': L(['Battery comparison unit', '电池对比单位']) },
				[
					['gw', 'GW'],
					['gwh', 'GWh'],
				].map(([key, label]) =>
					h('button', { type: 'button', 'aria-pressed': String(unit === key), onclick: () => onUnit?.(key) }, label),
				),
			),
		),
		detail,
		h('div', { class: 'atlas-legends' }, legend(GEN, ['GENERATION', '发电结构']), legend(USE, ['FINAL USE', '用电结构'])),
	);
	const table = h(
		'table',
		{ class: 'atlas-table' },
		h('caption', { class: 'ix-sr' }, L(['Country electricity and installed battery comparison', '各国电力与已投运电池对比'])),
		h(
			'thead',
			{},
			h(
				'tr',
				{},
				[
					['Country / year', '国家／年份'],
					['Generation mix · %', '发电结构 · %'],
					['Final-use mix · %', '用电结构 · %'],
					['Electricity · TWh', '电力规模 · TWh'],
					['Installed batteries · ' + (unit === 'gw' ? 'GW' : 'GWh'), '已投运电池 · ' + (unit === 'gw' ? 'GW' : 'GWh')],
				].map((label) => h('th', { scope: 'col' }, L(label))),
			),
		),
		h(
			'tbody',
			{},
			countries.map((c) => {
				const storage = installedBatteries(c.id, unit),
					source = sourceButton(() => sources(c, unit), ['Data & scope', '数据口径']);
				return h(
					'tr',
					{ 'data-atlas-country': c.id },
					h(
						'th',
						{ scope: 'row' },
						h(
							'button',
							{ type: 'button', class: 'atlas-country-select', 'aria-pressed': 'false', onclick: () => select(c) },
							L(c.name),
						),
						h('div', { class: 'atlas-country-meta' }, h('small', {}, c.period), source),
					),
					h(
						'td',
						{},
						c.generation ? mix(c.generation, GEN) : null,
						h('small', {}, L(!c.generation?missingMix:c.generation.kind === 'net' ? ['Net generation', '净发电'] : ['Gross generation', '毛发电'])),
					),
					h(
						'td',
						{},
						mix(c.demand, USE, c.demand.sectorLabels),
						h(
							'small',
							{},
							L(c.id === 'jp' ? ['Industry = manufacturing', '工业项＝制造业'] : ['Final electricity use', '终端用电']),
						),
					),
					h(
						'td',
						{ class: 'atlas-scale' },
						...[
							[c.generation?.total, 'supply', ['Generation', '发电']],
							[c.demand.total, 'use', ['Final use', '终端用电']],
						].filter(([value])=>Number.isFinite(value)).map(([v, key, label]) =>
							h(
								'div',
								{ class: key, title: L(label) + ' · ' + num(v) + ' TWh' },
								h('span', { style: `width:${(v / maxScale) * 100}%` }),
								h('b', {}, num(v)),
							),
						),
						h('small', {}, L(c.generation?['Generation / final use', '发电／终端用电']:['Final use only','仅终端用电量'])),
					),
					h(
						'td',
						{ class: 'atlas-storage' },
						storage.length
							? storage.map((r) =>
									h(
										'div',
										{ 'data-battery-id': r.id },
										h(
											'div',
											{ class: 'atlas-storage-value' },
											h('strong', {}, r.current.approximate ? '≈ ' : '', num(r.current[unit])),
											h('small', {}, L(r.current.date)),
										),
										h(
											'div',
											{ class: 'atlas-storage-track' },
											h('span', { style: `width:${(r.current[unit] / maxPower) * 100}%` }),
										),
										h('small', {}, L(r.scope)),
									),
								)
							: h('span', { class: 'atlas-missing' }, '— ', L(['No verified value', '暂无核验值'])),
					),
				);
			}),
		),
	);
	root.append(
		h(
			'div',
			{
				class: 'atlas-scroll',
				tabindex: 0,
				role: 'region',
				'aria-label': L(['Country matrix. Scroll horizontally on small screens.', '国家矩阵，小屏可横向滚动。']),
			},
			table,
		),
		h(
			'details',
			{ class: 'atlas-method' },
			h('summary', {}, L(['Units, geographic boundaries and missing data', '单位、统计范围与缺失值'])),
			L([
				'Each mix adds up to 100%. Electricity bars share a linear TWh scale. Battery bars use a separate ' +
					(unit === 'gw' ? 'GW' : 'GWh') +
					' scale. Each country appears once. Battery series have distinct dates and boundaries. Australia’s NEM and WEM appear separately. UK electricity includes Northern Ireland while GB battery figures exclude it. A dash means data are unavailable.',
				'各结构条合计均为 100%。电量条共用线性 TWh 尺度，电池条另用 ' +
					(unit === 'gw' ? 'GW' : 'GWh') +
					' 尺度。每个国家仅列一次。各组电池数据单列统计日期和范围。澳洲 NEM 与 WEM 分列，英国电力含北爱尔兰，GB 电池数据不含北爱尔兰。横线表示暂无核验值。',
			]),
		),
	);
	if (active) select(active);
	return root;
}
