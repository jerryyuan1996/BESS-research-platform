import { displayTransmission } from '../components/transmissionStatus.js';
import { gridReviewDate, gridReviews } from './gridReview.js';
export { positions } from './orbitPositions.js';

// Keep the lineage with the layer. With no usable complete backbone, show
// only the schematic and its own source. Never combine both as measured lines.
async function transmission(id, manifest, request, detailed) {
	async function get(path) {
		if (!path.startsWith('/data/grid/' + id + '-transmission')) throw Error('Unexpected map source');
		const response = await request(path);
		if (!response.ok) throw Error('Map unavailable');
		const data = await response.json();
		if (data.marketId !== id) throw Error('Mixed markets');
		return data;
	}

	const meta = await get(manifest);
	const bands = meta.bands.filter((b) => b.backbone || detailed);
	const { attribution: source, url } = meta.licence;
	if (!bands.length || !source || !url) return null;
	const paths = await Promise.all(
		bands.map(async (b) => {
			const parts = await Promise.all(b.urls.map(get));
			if (parts.some((p) => p.band !== b.band || p.fetchedAt !== meta.fetchedAt)) throw Error('Mixed snapshots');
			const lines = parts.flatMap((p) => p.lines);
			if (!lines.length || lines.length !== b.lines || lines.some((l) => !(l?.path?.length >= 2))) throw Error('Partial map');
			return lines.filter((line) => displayTransmission(id, line)).map((line) => line.path);
		}),
	);
	return {
		kind: 'mapped',
		kv: Math.min(...bands.map((b) => b.minKV)),
		fetchedAt: meta.fetchedAt,
		detailKV: meta.bands.some((b) => !b.backbone) ? meta.detailKV : null,
		source,
		url,
		lines: paths.flat(),
	};
}

export async function gridFor(id, lang = 'en', request = globalThis.fetch, detailed = false) {
	const { ATLAS } = await import('./orbitAtlas.js');
	if (!Object.hasOwn(ATLAS, id)) return null;
	const item = ATLAS[id];
	const i = lang === 'zh' ? 1 : 0;
	const nodes = item.nodes.map(([[lon, lat], en, zh]) => ({ lon, lat, name: i ? zh : en }));
	const mapped = item.manifest && (await transmission(id, item.manifest, request, detailed).catch(() => null));
	return {
		nodes,
		description: item.text[i],
		reviewDate: gridReviews[id].checkedOn || gridReviewDate,
		review: gridReviews[id].url,
		boundary: item.boundary,
		...(mapped || {
			kind: 'schematic',
			kv: null,
			lines: item.lines,
			url: item.url,
			source: Array.isArray(item.source) ? item.source[i] : item.source,
		}),
	};
}
