// Draw independently of WebGL and the photographs. Use the same camera for
// the coast, grid and interactive markers, including after a phone rotates.
export function outlinePlanet(host, repaint) {
	const canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	const ctx = canvas.getContext('2d');
	host.replaceChildren(canvas);
	host.dataset.projection = 'outline';
	const lines = [];
	for (let lon = -180; lon < 180; lon += 30) lines.push(Array.from({ length: 91 }, (_, i) => [lon, 2 * i - 90]));
	for (let lat = -60; lat <= 60; lat += 30) lines.push(Array.from({ length: 181 }, (_, i) => [2 * i - 180, lat]));
	let coast = [];
	// Reuse the policy map's Natural Earth geography only on a slow or
	// failed image load. Even offline, the latitude and longitude grid works.
	Promise.all([import('world-atlas/countries-110m.json'), import('topojson-client')])
		.then(([{ default: world }, { feature }]) => {
			if (!canvas.isConnected) return;
			coast = feature(world, world.objects.land).features[0].geometry.coordinates.flat();
			repaint();
		})
		.catch(() => {});
	return {
		cpu: true,
		region() {},
		destroy: () => canvas.remove(),
		draw({ w, h, x, y, radius, project }) {
			const dpr = Math.min(1.5, devicePixelRatio, 1400 / Math.max(w, h));
			const width = Math.round(w * dpr), height = Math.round(h * dpr);
			if (canvas.width !== width || canvas.height !== height) {
				canvas.width = width;
				canvas.height = height;
			}
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, w, h);
			const sky = ctx.createRadialGradient(x, y, 0, x, y, radius);
			sky.addColorStop(0, '#06172a');
			sky.addColorStop(0.92, '#0e304f');
			sky.addColorStop(1, '#457ca1');
			ctx.fillStyle = sky;
			ctx.beginPath();
			ctx.arc(x, y, radius, 0, 2 * Math.PI);
			ctx.fill();
			function trace(paths, color) {
				ctx.beginPath();
				for (const path of paths) {
					let visible = false;
					for (const [lon, lat] of path) {
						const [u, v, depth] = project(lon, lat);
						if (depth > 0) {
							if (visible) ctx.lineTo(u, v);
							else ctx.moveTo(u, v);
						}
						visible = depth > 0;
					}
				}
				ctx.strokeStyle = color;
				ctx.stroke();
			}
			trace(lines, '#6897b34a');
			trace(coast, '#9bd5eeaa');
		},
	};
}
