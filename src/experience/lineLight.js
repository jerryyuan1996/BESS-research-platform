// Work in CSS pixels. Project once per view/layer change and keep the live
// layer separate. Brightness and moving glints illustrate connectivity only.
const tau = Math.PI * 2;

function projections(lines, project) {
	const paths = [];
	for (const line of lines) {
		let path = [],
			distance = 0;
		const finish = () => {
			if (distance > 0) paths.push({ path, distance });
			path = [];
			distance = 0;
		};
		for (const point of line) {
			const [x, y, z] = project(point[0], point[1]);
			if (z <= 0) {
				finish();
				continue;
			}
			const prev = path.at(-1);
			if (prev) distance += Math.hypot(x - prev.x, y - prev.y);
			path.push({ x, y, d: distance });
		}
		finish();
	}
	return paths;
}

function trace(ctx, paths) {
	ctx.beginPath();
	for (const { path } of paths) {
		ctx.moveTo(path[0].x, path[0].y);
		for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
	}
}

function pointAt(path, d) {
	let low = 0,
		high = path.length - 1;
	while (high > low + 1) {
		const mid = (low + high) >>> 1;
		if (path[mid].d < d) low = mid;
		else high = mid;
	}
	const a = path[low],
		b = path[high];
	const t = (d - a.d) / (b.d - a.d || 1);
	return [a.x + t * (b.x - a.x), a.y + t * (b.y - a.y)];
}

function softLight(ctx, x, y, radius, opacity) {
	const bloom = ctx.createRadialGradient(x, y, 0, x, y, radius);
	bloom.addColorStop(0, 'rgba(255,235,184,' + opacity + ')');
	bloom.addColorStop(0.24, 'rgba(255,178,78,' + opacity * 0.58 + ')');
	bloom.addColorStop(1, 'rgba(250,138,39,0)');
	ctx.fillStyle = bloom;
	ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

function captions(ctx, { w, h, project, area }, nodes) {
	const { width, height, top } = area ?? { width: w, height: h, top: 0 };
	const boxes = [];
	ctx.font = (width < 540 ? '12' : '14') + 'px "Segoe UI","Microsoft YaHei",sans-serif';
	ctx.textBaseline = 'middle';
	for (const { lon, lat, name } of nodes) {
		const [x, y, z] = project(lon, lat);
		if (z < 0 || x < 2 || y < 2 || x > w || y > h) continue;
		softLight(ctx, x, y, 12, 0.84);
		ctx.beginPath();
		ctx.arc(x, y, 1.9, 0, tau);
		ctx.fillStyle = '#fffbdd';
		ctx.fill();
		const length = ctx.measureText(name).width + 14;
		const rects = [
			[7, -12],
			[-length - 7, -12],
			[-length / 2, -31],
			[-length / 2, 7],
		];
		for (const [dx, dy] of rects) {
			const l = x + dx,
				t = y + dy,
				r = l + length,
				b = t + 24;
			if (
				l < 6 ||
				t < top + 60 ||
				r > width - 6 ||
				b > top + height - (width < 560 ? 56 : 54) ||
				boxes.some((p) => p.r > l - 4 && p.l < r + 4 && p.b > t - 4 && p.t < b + 4)
			)
				continue;
			boxes.push({ l, t, r, b });
			// A feathered shadow keeps labels legible without masking the map.
			ctx.save();
			ctx.shadowColor = '#030810';
			ctx.shadowBlur = 6;
			ctx.lineJoin = 'round';
			ctx.strokeStyle = 'rgba(3,8,16,.76)';
			ctx.lineWidth = 3.3;
			ctx.strokeText(name, l + 7, t + 12);
			ctx.fillStyle = '#fff9ea';
			ctx.fillText(name, l + 7, t + 12);
			ctx.restore();
			break;
		}
	}
}

export function network(ctx, camera, grid) {
	const { w, project } = camera;
	const mapped = grid.kind === 'mapped';
	const paths = projections(grid.lines, project);
	let seed = 87943;
	const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
	const stroke = (ink, weight) => {
		ctx.strokeStyle = ink;
		ctx.lineWidth = weight;
		ctx.stroke();
	};
	ctx.save();
	ctx.lineJoin = 'round';
	ctx.lineCap = 'round';
	trace(ctx, projections(grid.coast?.length ? grid.coast : grid.boundary || [], project));
	stroke('#94b2c659', 0.48);
	trace(ctx, paths);
	// A faint scattering halo around a fractional-pixel filament. Schematic
	// paths are stippled, while surveyed geometry remains continuous.
	const dense = paths.length > 950;
	const scale = w < 560 ? 0.84 : 1;
	stroke(dense ? '#ff8b3014' : '#ff92201c', 3.3 * scale);
	stroke(dense ? '#ff8d363a' : '#ffa94652', 1.45 * scale);
	if (!mapped) ctx.setLineDash([1.3, 1.6]);
	stroke(mapped ? '#ffdf9ada' : '#ffe6b4ed', (dense ? 0.5 : mapped ? 0.62 : 0.78) * scale);
	ctx.setLineDash([]);
	const samples = [];
	for (const { path, distance } of paths) {
		const stride = mapped ? 3.7 : 2.6;
		for (let d = random() * stride; d < distance; d += stride * (0.35 + random())) {
			const [x, y] = pointAt(path, d);
			const r = (0.32 + 0.8 * random()) * scale;
			ctx.fillStyle = random() > 0.58 ? '#fff5ceba' : '#ffbf6a7a';
			ctx.fillRect(x - r * 0.5, y - r * 0.5, r, r);
		}
		if (distance > 8 * scale)
			samples.push({ path, distance, phase: random(), speed: (10 + 16 * random()) * scale, reverse: random() < 0.5 });
	}
	captions(ctx, camera, grid.nodes);
	ctx.restore();
	// Bound work in dense regions, favouring trunks over very short spans.
	const limit = w < 560 ? 22 : 47;
	samples.sort((a, b) => b.distance - a.distance);
	const pulses = [];
	for (const segment of samples.slice(0, limit)) {
		const count = Math.max(1, Math.floor(segment.distance / (168 * scale)));
		for (let i = 0; i < count; i++) pulses.push({ ...segment, phase: (segment.phase + i / count) % 1 });
	}
	return (layer, seconds) => {
		for (const { path, distance, phase, speed, reverse } of pulses) {
			const f = (phase + (seconds * speed) / Math.max(distance, 35)) % 1;
			const d = (reverse ? 1 - f : f) * distance;
			const visibility = Math.min(1, f * 9, (1 - f) * 9);
			const [x, y] = pointAt(path, d);
			softLight(layer, x, y, 5.6 * scale, 0.75 * visibility);
			layer.globalAlpha = visibility;
			layer.fillStyle = '#fffee6';
			layer.beginPath();
			layer.arc(x, y, 0.92 * scale, 0, tau);
			layer.fill();
			for (let j = 1; j <= 9; j++) {
				const t = d + (reverse ? 1 : -1) * j * 1.14 * scale;
				if (t < 0 || t > distance) break;
				const [u, v] = pointAt(path, t);
				layer.globalAlpha = visibility * (1 - j / 10) * 0.84;
				layer.fillRect(u - 0.55, v - 0.55, 1.1, 1.1);
			}
			layer.globalAlpha = 1;
		}
	};
}
