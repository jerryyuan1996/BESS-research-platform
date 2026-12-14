// Run node scripts/tile-orbit-detail.mjs .tmp after saving each source JPEG below
// as night32-c{column}r{row}.jpg in .tmp. No network access or changes to market data.
// NASA Earth Observatory, Black Marble 2016, color tiles B1, C1 and D1.
// Joshua Stevens, using Suomi NPP VIIRS data from Miguel Román, NASA GSFC.
// https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/
// Source mirror of NASA pixels, resized from 86400 × 43200 to 32768 × 16384,
// then split into 2048 px squares without labels, masks or color adjustments.
// https://github.com/agamkram/superearth-app/tree/eb34c724ca878731f2304ff04abfdbdab751633f/night-tiles-32
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const sources = {
	c13r1: '1a4f0bcd19858abb255e51aa8e38f93ba3e87512',
	c13r2: '793477c3f8307a777778508fe622dc7cb552a073',
	c14r1: '10ca1d2c0870e3fc90726cca6b33b554e11a5feb',
	c14r2: '929e2831daf48afd4d11c86c6e3060bfb875551e',
	c7r0: 'fcde8311efdb1a138b8210d0d5dcbec215f9be9b',
	c7r1: '0cdfdc4e0e55dcbb5f684642a0c9833bfa1e2898',
	c7r2: '7bc8b66404ebf575090166a441ee3cb9814557f4',
	c8r0: 'a2827a359dbc7fc3bd1511216e25f057af27f58d',
	c8r1: '7fdb8d2f4eacce8dc7bda15ca0e51843132949a2',
	c8r2: '1a6be337e6b4f3c2cf5b34e8fe3c948a3c772a3e',
	c9r0: 'd241fd2db3298bbf8e821c988a45e40a41893579',
	c9r1: '6e1a83e352b527590b48dbc84b915b565050d176',
	c9r2: '6836e159316aa07549eb2927c2510658d7bc1abc',
};

// Pixel-aligned windows in the 32k equirectangular mosaic, north at top.
// Each square covers 22.5° of longitude by 22.5° of latitude. The larger European
// grid needs more compression to fit the same single-market transfer budget.
const regions = {
	'japan-detail': { bounds: [27136, 3584, 3584, 2560], qualities: [0.96, 0.94, 0.92] }, // 118.125 E to 157.5 E, 50.625 N to 22.5 N
	'europe-detail': { bounds: [15360, 1536, 4096, 3840], qualities: [0.7, 0.65, 0.6] }, // 11.25 W to 33.75 E, 73.125 N to 30.9375 N
};
const tileSize = 2048;
const browser = await chromium.launch({ channel: 'chromium' });
try {
	const page = await browser.newPage();
	for (const [region, { bounds, qualities }] of Object.entries(regions)) {
		const [left, top, width, height] = bounds;
		const pieces = [];
		for (let row = Math.floor(top / tileSize); row * tileSize < top + height; row++) {
			for (let column = Math.floor(left / tileSize); column * tileSize < left + width; column++) {
				const id = `c${column}r${row}`;
				const file = await readFile(join(process.argv[2] || '.tmp', `night32-${id}.jpg`));
				const hash = createHash('sha1').update(`blob ${file.length}\0`).update(file).digest('hex');
				if (hash !== sources[id]) throw new Error(`Unexpected source JPEG ${id}`);
				pieces.push({ x: column * tileSize - left, y: row * tileSize - top, data: file.toString('base64') });
			}
		}

		const encoded = await page.evaluate(
			async ({ width, height, pieces, tileSize, qualities }) => {
				const canvas = document.createElement('canvas');
				canvas.width = width;
				canvas.height = height;
				const ctx = canvas.getContext('2d', { alpha: false });
				for (const { x, y, data } of pieces) {
					const image = new Image();
					image.src = 'data:image/jpeg;base64,' + data;
					await image.decode();
					if (image.width !== tileSize || image.height !== tileSize) throw new Error('Invalid source dimensions');
					ctx.drawImage(image, x, y);
				}
				// Keep the full geographic resolution. Cap the transfer for any one market.
				for (const quality of qualities) {
					const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
					if (blob?.type !== 'image/webp') throw new Error('Chromium WebP encoder unavailable');
					if (blob.size > 890000) continue;
					const reader = new FileReader();
					const data = await new Promise((resolve, reject) => {
						reader.onerror = () => reject(reader.error);
						reader.onload = () => resolve(reader.result.split(',')[1]);
						reader.readAsDataURL(blob);
					});
					return { quality, data };
				}
				throw new Error('Region exceeds transfer budget');
			},
			{ width, height, pieces, tileSize, qualities },
		);
		const bytes = Buffer.from(encoded.data, 'base64');
		await writeFile(new URL(`../public/orbit/${region}.webp`, import.meta.url), bytes);
		console.log(region, width, height, encoded.quality, bytes.length);
	}
} finally {
	await browser.close();
}
