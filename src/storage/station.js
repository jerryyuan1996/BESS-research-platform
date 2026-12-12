import * as T from 'three';
const minmax = (x, l, h) => Math.max(l, Math.min(h, x));
const v = (...a) => new T.Vector3(...a);
const PI = Math.PI;
export function station({ scene, camera, S, pin, place, holder, renderer }) {
	const base = new T.Group();
	scene.add(base);
	const sun = new T.DirectionalLight(0xfff4da, 2.1),
		sky = new T.HemisphereLight(0xf6ffff, 0xb7bba0, 1.9);
	sun.position.set(-7, 13, 6);
	sun.castShadow = true;
	Object.assign(sun.shadow.camera, { left: -9, right: 9, bottom: -8, top: 8, near: 0.3, far: 32 });
	sun.shadow.mapSize.set(2048, 2048);
	sun.shadow.bias = -0.00034;
	sun.shadow.normalBias = 0.02;
	sun.shadow.radius = 2;
	scene.add(sun, sky);
	const side = new T.DirectionalLight(0xd3eeff, 0.55);
	side.position.set(4, 3, -7);
	scene.add(side);
	const mat = new T.MeshStandardMaterial({ roughness: 0.82, metalness: 0.03, flatShading: true });
	const boxGeo = new T.BoxGeometry(),
		roundGeo = new T.CylinderGeometry(0.5, 0.5, 1, 12),
		firGeo = new T.ConeGeometry(0.5, 1, 8),
		rock = new T.DodecahedronGeometry(0.5, 0),
		coarse = new T.IcosahedronGeometry(0.5, 0);
	const transform = new T.Object3D(),
		batches = new Map(),
		up = v(0, 1, 0),
		c = new T.Color();
	function add(geo, x, y, z, a, b, d, col, rx = 0, ry = 0, rz = 0, quat = null) {
		if (!batches.has(geo)) batches.set(geo, []);
		transform.position.set(x, y, z);
		transform.scale.set(a, b, d);
		transform.rotation.set(rx, ry, rz);
		if (quat) transform.quaternion.copy(quat);
		transform.updateMatrix();
		batches.get(geo).push([transform.matrix.clone(), col]);
	}
	const box = (...p) => add(boxGeo, ...p);
	const pole = (x, y, z, r, height, color) => add(roundGeo, x, y, z, r, height, r, color);
	function pipe(p, q, d, col) {
		const m = p.clone().lerp(q, 0.5),
			dir = q.clone().sub(p);
		add(roundGeo, m.x, m.y, m.z, d, dir.length(), d, col, 0, 0, 0, new T.Quaternion().setFromUnitVectors(up, dir.normalize()));
	}
	function plate(x, y, z, w, h, d, r, col) {
		const s = new T.Shape(),
			a = w / 2 - r,
			b = d / 2 - r;
		s.moveTo(-a, -b - r);
		s.lineTo(a, -b - r);
		s.quadraticCurveTo(a + r, -b - r, a + r, -b);
		s.lineTo(a + r, b);
		s.quadraticCurveTo(a + r, b + r, a, b + r);
		s.lineTo(-a, b + r);
		s.quadraticCurveTo(-a - r, b + r, -a - r, b);
		s.lineTo(-a - r, -b);
		s.quadraticCurveTo(-a - r, -b - r, -a, -b - r);
		const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 6 });
		g.rotateX(-PI / 2);
		g.translate(0, -h, 0);
		const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: col, roughness: 0.96 }));
		m.receiveShadow = true;
		m.castShadow = true;
		m.position.set(x, y, z);
		base.add(m);
	}
	function shadow(x, z, w, d, opacity = 0.17, y = 0.025) {
		const cn = document.createElement('canvas');
		cn.width = 128;
		cn.height = 128;
		const ctx = cn.getContext('2d'),
			g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
		g.addColorStop(0, '#103730');
		g.addColorStop(0.53, 'rgba(24,50,30,.67)');
		g.addColorStop(1, 'rgba(30,62,40,0)');
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, 128, 128);
		const obj = new T.Mesh(
			new T.PlaneGeometry(w, d),
			new T.MeshBasicMaterial({ map: new T.CanvasTexture(cn), transparent: true, opacity, depthWrite: false }),
		);
		obj.rotation.x = -PI / 2;
		obj.position.set(x, y, z);
		base.add(obj);
	}
	// A miniature cutaway. The two circuits represent the illustrative import and export windows.
	plate(0, -0.38, 0, 12.85, 0.22, 7.48, 0.52, 0x697f71);
	plate(0, -0.13, 0, 12.98, 0.26, 7.6, 0.55, 0xa4b494);
	plate(0, 0, 0, 13, 0.15, 7.65, 0.55, 0xaecc89);
	shadow(0.35, 0.08, 18.2, 10.8, 0.32, -0.69);
	shadow(0.62, 0.06, 16.1, 10.1, 0.22, -0.68);
	plate(0.24, 0.04, -0.28, 5.92, 0.06, 5.02, 0.23, 0x869a93);
	plate(0.24, 0.067, -0.28, 5.68, 0.03, 4.81, 0.18, 0xc5cfbe);
	plate(4.67, 0.06, -1.36, 2.21, 0.08, 3.35, 0.14, 0xd0d8c3);
	// A narrow service road and a pedestrian crossing.
	box(0, 0.019, 2.83, 12.78, 0.042, 0.82, 0x708584);
	for (let i = -6; i <= 6; i += 0.51) box(i, 0.042, 2.83, 0.25, 0.009, 0.024, 0xeae7c9);
	for (const i of [-1, 1]) box(0, 0.041, 2.83 + i * 0.37, 12.76, 0.012, 0.042, 0xdadabf);
	for (let i = 0; i < 7; i++) box(2.58, 0.044, 2.54 + i * 0.096, 0.31, 0.01, 0.048, 0xf5f1d6);
	box(5.7, 0.025, 1.63, 0.75, 0.05, 1.7, 0x83928b);
	// Racks, doors, roof heat rejection, AC equipment and substation.
	const steel = 0x506779,
		dark = 0x244555,
		white = 0xf6f5eb,
		green = 0x21816a;
	const fill = new T.MeshBasicMaterial({ color: 0x12bd75 });
	const meters = [],
		windows = [];
	function battery(x, z) {
		const y = 0.12;
		shadow(x, z, 2.4, 1.34, 0.39, 0.083);
		box(x, y, z, 1.74, 0.11, 0.86, 0x8a9996);
		box(x, 0.205, z, 1.61, 0.13, 0.775, 0x365761);
		box(x, 0.618, z, 1.63, 0.766, 0.75, white);
		box(x, 1.003, z, 1.66, 0.046, 0.79, 0xe9e9de);
		box(x, 0.318, z + 0.382, 1.625, 0.098, 0.013, green);
		box(x + 0.816, 0.318, z, 0.017, 0.098, 0.739, green);
		for (let i = 0; i < 5; i++) {
			const dx = x - 0.652 + i * 0.325;
			box(dx, 0.66, z + 0.38, 0.303, 0.565, 0.016, 0xdbe3da);
			box(dx, 0.66, z + 0.392, 0.276, 0.54, 0.01, 0xf3f4ed);
			box(dx - 0.084, 0.62, z + 0.403, 0.018, 0.125, 0.017, 0x617781);
			box(dx + 0.055, 0.806, z + 0.404, 0.073, 0.056, 0.012, i === 3 ? 0xf7ba45 : 0xcedad1);
		}
		for (let i = 0; i < 3; i++) {
			const dx = x - 0.51 + i * 0.51;
			box(dx, 1.035, z, 0.45, 0.046, 0.51, 0xcbd4d0);
			pole(dx, 1.07, z, 0.37, 0.03, steel);
			pole(dx, 1.09, z, 0.28, 0.016, 0x849598);
			pole(dx, 1.101, z, 0.108, 0.02, 0x334e5a);
			for (let j = 0; j < 5; j++) box(dx, 1.1, z, 0.32, 0.015, 0.018, 0x506875, 0, (j * PI) / 5);
		}
		box(x + 0.818, 0.69, z, 0.016, 0.436, 0.526, dark);
		for (let i = 0; i < 6; i++) box(x + 0.838, 0.498 + i * 0.074, z, 0.025, 0.015, 0.49, 0xb3c2be);
		box(x, 0.92, z + 0.406, 1.47, 0.054, 0.021, dark);
		const strip = new T.Mesh(boxGeo, fill);
		strip.position.set(x, 0.92, z + 0.42);
		base.add(strip);
		meters.push([strip, x]);
	}
	for (const z of [-1.71, -0.22, 1.27]) for (const x of [-1.55, 0.48]) battery(x, z);
	for (const z of [-1.7, -0.21, 1.28]) {
		box(2.28, 0.177, z, 1.03, 0.15, 0.93, 0xb3b8b2);
		box(2.28, 0.56, z, 0.85, 0.66, 0.69, 0x819799);
		for (let i = 0; i < 8; i++) box(1.91 + i * 0.103, 0.55, z + 0.37, 0.061, 0.5, 0.12, 0x456572);
		for (let i = 0; i < 3; i++) {
			pole(2.04 + i * 0.236, 1.038, z, 0.075, 0.32, 0x2f414b);
			for (let k = 0; k < 3; k++) pole(2.04 + i * 0.236, 0.92 + k * 0.075, z, 0.123, 0.025, 0x315469);
		}
		box(2.735, 0.59, z, 0.066, 0.25, 0.22, 0xeec268);
	}
	for (let i = 0; i < 24; i++) {
		box(-2.68 + i * 0.247, 0.31, -2.64, 0.026, 0.5, 0.026, steel);
	}
	for (const y of [0.16, 0.32, 0.52]) box(0.16, y, -2.64, 5.73, 0.021, 0.021, steel);
	// Solar array with visible cell strings.
	for (let r = 0; r < 3; r++)
		for (let j = 0; j < 3; j++) {
			const x = -5.63 + j * 1.091,
				z = 0.014 + r * 0.921,
				angle = 0.34;
			pole(x, 0.237, z, 0.055, 0.456, steel);
			const panel = (u, vv, w, d, h, tone) =>
				box(
					x + u,
					0.48 - Math.sin(angle) * vv + h * Math.cos(angle),
					z + Math.cos(angle) * vv + h * Math.sin(angle),
					w,
					h === 0 ? 0.059 : 0.008,
					d,
					tone,
					angle,
				);
			panel(0, 0, 1.031, 0.761, 0, 0xd4e0e1);
			for (let i = 0; i < 4; i++)
				for (let j = 0; j < 3; j++)
					panel(
						(i - 1.5) * 0.248,
						(j - 1) * 0.24,
						0.234,
						0.226,
						0.035,
						[0x24486a, 0x315e85, 0x294d75, 0x37658b][(i + j + r) % 4],
					);
		}
	// Two tapered wind turbines with independent rotors.
	const fans = [];
	function wind(x, z, k) {
		pole(x, 0.071, z, 0.66 * k, 0.14, 0xc5d2c7);
		add(new T.CylinderGeometry(0.064, 0.123, 3.48, 12), x, 1.74 * k, z, k, k, k, white);
		box(x, 3.47 * k, z, 0.289 * k, 0.255 * k, 0.58 * k, 0xf7faf9, 0, 0.12);
		const rotor = new T.Group();
		rotor.position.set(x, 3.5 * k, z + 0.335 * k);
		base.add(rotor);
		fans.push(rotor);
		rotor.scale.setScalar(k);
		rotor.rotation.y = 0.12;
		rotor.rotation.z = x;
		const s = new T.Shape();
		s.moveTo(-0.045, 0.09);
		s.lineTo(-0.099, 0.48);
		s.lineTo(-0.025, 1.59);
		s.lineTo(0.02, 1.62);
		s.lineTo(0.072, 0.39);
		s.lineTo(0.044, 0.09);
		s.closePath();
		const blade = new T.ExtrudeGeometry(s, { depth: 0.034, bevelEnabled: false }),
			paint = new T.MeshStandardMaterial({ color: 0xfefef9 });
		for (let i = 0; i < 3; i++) {
			const f = new T.Mesh(blade, paint);
			f.rotation.z = (i * 2 * PI) / 3;
			rotor.add(f);
		}
		rotor.add(new T.Mesh(new T.SphereGeometry(0.148, 16, 10), paint));
	}
	wind(-5.03, -1.65, 0.93);
	wind(-2.95, -2.96, 0.71);
	// Transmission steelwork and sagging conductors.
	const tx = 4.62,
		tz = -1.72;
	const levels = [
		[0, 0.55],
		[0.87, 0.37],
		[1.77, 0.225],
		[2.35, 0.165],
		[3.05, 0.128],
		[3.68, 0.048],
	];
	const pt = (i, j) => v(tx + [1, 1, -1, -1][j] * levels[i][1], levels[i][0] + 0.12, tz + [-1, 1, 1, -1][j] * levels[i][1]);
	for (let i = 0; i < levels.length - 1; i++)
		for (let j = 0; j < 4; j++) {
			const a = pt(i, j),
				b = pt(i, (j + 1) % 4),
				q = pt(i + 1, j),
				d = pt(i + 1, (j + 1) % 4);
			pipe(a, q, 0.057, dark);
			pipe(q, d, 0.042, dark);
			pipe(a, d, 0.028, steel);
			pipe(b, q, 0.026, steel);
			if (i === 0) box(a.x, 0.15, a.z, 0.25, 0.24, 0.25, 0xa3b2ad);
		}
	for (const [y, width] of [
		[2.45, 1.26],
		[3.13, 0.98],
		[3.76, 0.64],
	]) {
		for (const s of [-1, 1]) {
			const x = tx + s * width;
			pipe(v(tx, y + 0.27, tz), v(x, y, tz), 0.049, dark);
			pipe(v(tx, y, tz), v(x, y, tz), 0.058, dark);
			for (let k = 0; k < 5; k++) pole(x, y - 0.05 - k * 0.046, tz, 0.103, 0.051, k % 2 ? 0x256b68 : 0x639490);
			const a = v(x, y - 0.265, tz),
				q = v(x + 0.43, y - 0.27, -3.45);
			let last = a;
			for (let k = 1; k <= 9; k++) {
				const p = a.clone().lerp(q, k / 9);
				p.y -= 0.14 * Math.sin((PI * k) / 9);
				pipe(last, p, 0.014, dark);
				last = p;
			}
			if (y < 3) pipe(a, v(tx + s * 0.41, 1.01, -0.35), 0.021, dark);
		}
	}
	// Terminate each outgoing span at a small gantry at the edge of the model.
	for (const side of [-1, 1]) {
		const x = tx + 0.43 + side * 0.39;
		pole(x, 1.875, -3.45, 0.088, 3.56, steel);
		for (const [y, width] of [
			[2.45, 1.26],
			[3.13, 0.98],
			[3.76, 0.64],
		]) {
			const a = tx + 0.43 + side * width;
			pipe(v(x, y - 0.37, -3.45), v(a, y - 0.37, -3.45), 0.055, steel);
			pipe(v(a, y - 0.37, -3.45), v(a, y - 0.27, -3.45), 0.07, dark);
		}
	}
	// A few small service structures and a vehicle give the assembly scale.
	function wing(x, z, w, d, h) {
		box(x, 0.086, z, w + 0.14, 0.15, d + 0.14, 0x93a9a1);
		box(x, 0.11 + h / 2, z, w, h, d, 0xf4ebd3);
		box(x, 0.14 + h, z, w + 0.06, 0.106, d + 0.08, 0x395770);
		box(x, 0.224 + h, z, 0.38, 0.14, 0.39, 0xbcc9bf);
		for (let i = 0; i < 3; i++) {
			const g = new T.Mesh(boxGeo, new T.MeshBasicMaterial({ color: 0x426978 }));
			g.position.set(x + (i - 1) * w * 0.28, 0.17 + h * 0.54, z + d / 2 + 0.009);
			g.scale.set(w * 0.199, h * 0.354, 0.028);
			base.add(g);
			windows.push(g);
		}
	}
	wing(4.52, 1.35, 1.17, 1.02, 1.08);
	wing(3.63, 1.55, 0.59, 0.68, 0.62);
	box(-2.99, 0.21, 2.98, 0.61, 0.224, 0.28, white);
	box(-2.82, 0.33, 2.98, 0.24, 0.154, 0.27, 0x426978);
	box(-2.82, 0.419, 2.98, 0.25, 0.028, 0.28, 0xf8ffea);
	for (const s of [-1, 1])
		for (const i of [-1, 1]) add(roundGeo, -2.99 + i * 0.19, 0.126, 2.98 + s * 0.14, 0.149, 0.051, 0.149, dark, PI / 2);
	let seed = 147;
	const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
	function tree(x, z, k, pine = false) {
		pole(x, 0.28 * k, z, 0.092 * k, 0.56 * k, 0x765132);
		const pc = [0x317359, 0x478451, 0x659853, 0x296348, 0x609958][Math.floor(random() * 5)];
		if (pine) {
			add(firGeo, x, 0.66 * k, z, 0.68 * k, 0.99 * k, 0.68 * k, pc);
			add(firGeo, x, 1.009 * k, z, 0.51 * k, 0.85 * k, 0.51 * k, pc);
		} else {
			add(rock, x, 0.76 * k, z, 0.75 * k, 0.94 * k, 0.71 * k, pc, 0.02, random(), -0.08);
			add(coarse, x + 0.173 * k, 0.94 * k, z - 0.11 * k, 0.53 * k, 0.63 * k, 0.58 * k, 0x8eb958);
		}
	}
	for (let i = 0; i < 18; i++) {
		const x = -6 + i * 0.66;
		tree(x, -3.39 + random() * 0.33, 0.4 + random() * 0.58, i % 3 === 0);
	}
	for (let i = 0; i < 8; i++) {
		tree(6.13, -2.95 + i * 0.68, 0.43 + random() * 0.85, i % 3 < 2);
	}
	for (let i = 0; i < 4; i++) tree(-6.13, -2.65 + i * 0.67, 0.51 + random() * 0.64);
	for (const i of [-5.9, -5.58, -4.94, -3.65, 1.31, 1.89, 3.7, 4.28, 5.95]) tree(i, 3.46, 0.35 + random() * 0.42, i > 2);
	for (let i = 0; i < 70; i++)
		add(
			coarse,
			-6 + 12 * random(),
			0.05,
			3.41 + random() * 0.27,
			0.15 + random() * 0.16,
			0.11 + random() * 0.18,
			0.2,
			i % 2 ? 0x639356 : 0x8eb959,
			0,
			i,
		);
	for (const [g, arr] of batches) {
		const pack = new T.InstancedMesh(g, mat, arr.length);
		arr.forEach(([m, col], i) => {
			pack.setMatrixAt(i, m);
			pack.setColorAt(i, c.setHex(col));
		});
		pack.castShadow = true;
		pack.receiveShadow = true;
		base.add(pack);
	}
	batches.clear();
	// Animated arrows on a fixed route, with a static directional cue for reduced motion.
	const tracks = [];
	const arrowGeo = new T.ConeGeometry(0.14, 0.31, 5);
	function circuit(points, col) {
		const curve = new T.CatmullRomCurve3(
			points.map((p) => v(...p)),
			false,
			'catmullrom',
			0.22,
		);
		const outer = new T.Mesh(new T.TubeGeometry(curve, 74, 0.082, 8, false), new T.MeshBasicMaterial({ color: 0x0e5547 }));
		const inner = new T.Mesh(new T.TubeGeometry(curve, 74, 0.047, 8, false), new T.MeshBasicMaterial({ color: col }));
		inner.position.y = 0.047;
		base.add(inner, outer);
		const arrows = Array.from({ length: 6 }, () => {
			const m = new T.Mesh(arrowGeo, new T.MeshBasicMaterial({ color: 0xffffff }));
			base.add(m);
			return m;
		});
		tracks.push({ curve, inner, outer, arrows });
	}
	circuit(
		[
			[-4.94, 0.34, 2.05],
			[-4.86, 0.22, 2.36],
			[-4.5, 0.21, 2.4],
			[-3.1, 0.21, 2.4],
			[-1.75, 0.21, 2.36],
			[-1.56, 0.29, 2.16],
			[-1.56, 0.43, 1.71],
		],
		0x2ef8aa,
	);
	circuit(
		[
			[0.55, 0.47, 1.71],
			[0.58, 0.28, 2.13],
			[0.87, 0.22, 2.32],
			[2.73, 0.22, 2.32],
			[3.07, 0.22, 2.1],
			[3.16, 0.22, 0.38],
			[3.37, 0.23, 0.06],
			[4.44, 0.25, -0.04],
			[4.58, 0.48, -0.72],
		],
		0xffb43c,
	);
	if (S.tab === 3) {
		circuit(
			[
				[0.55, 0.47, 1.71],
				[0.58, 0.28, 2.13],
				[1.17, 0.22, 2.32],
				[2.75, 0.22, 2.32],
				[3.53, 0.23, 2.28],
				[4.32, 0.26, 2.23],
				[4.51, 0.43, 1.93],
			],
			0x74f1cd,
		);
	}
	const storage = pin('sitepin bess'),
		grid = pin('sitepin grid'),
		generator = pin('sitepin pv');
	const batpt = v(-0.28, 1.29, 0.22),
		gridpt = v(4.65, 2.59, -1.36),
		pvpt = v(-4.6, 0.88, 1.26);
	let az = 0.44,
		tilt = 0.56,
		scale = 1,
		w,
		h,
		shift = 0,
		phase = 0;
	function size(x, y) {
		w = x;
		h = y;
	}
	function reset() {
		az = 0.44;
		tilt = 0.56;
		scale = 1;
	}
	function drag(dx, dy) {
		az = minmax(az - dx * 2.85, -0.81, 0.92);
		tilt = minmax(tilt + dy * 1.52, 0.32, 1.23);
	}
	function update(t, dt) {
		const deal = S.tab === 3 ? S.flow : null;
		const active = deal ? deal.route : S.time < 14 ? 0 : S.time >= 17 && S.time < 21 ? 1 : -1;
		const twilight = deal ? deal.dusk : minmax((S.time - 15) / 5.5, 0, 1);
		if (twilight !== shift || !holder.style.getPropertyValue('--evening')) {
			shift = twilight;
			holder.style.setProperty('--evening', twilight);
			sun.color.set(0xfff5e4).lerp(new T.Color(0xffac70), twilight);
			sun.intensity = 2.06 - twilight * 1.34;
			sky.intensity = 1.93 - twilight * 0.56;
			sky.color.set(0xf5ffff).lerp(new T.Color(0xa1b4ff), twilight);
			windows.forEach((m) => m.material.color.set(twilight > 0.45 ? 0xffcc68 : 0x426978));
		}
		const mobile = w < 585,
			span = Math.max(15.64, ((10.97 + Math.max(0, tilt - 0.56) * 5.5) * w) / h) / scale;
		camera.left = -span / 2;
		camera.right = span / 2;
		camera.top = (span * h) / w / 2;
		camera.bottom = -camera.top;
		camera.updateProjectionMatrix();
		const cy = mobile ? 0.89 : 0.925;
		camera.position.set(Math.sin(az) * Math.cos(tilt) * 26, cy + Math.sin(tilt) * 26, Math.cos(tilt) * Math.cos(az) * 26);
		camera.lookAt(0, cy, 0);
		const charge = deal ? deal.soc : S.soc;
		for (const [m, x] of meters) {
			m.scale.set(Math.max(0.002, 1.425 * charge), 0.048, 0.019);
			m.position.x = x - 0.717 + 0.713 * charge;
		}
		if (S.motion) {
			phase = (phase + dt * 0.34) % 1;
			fans.forEach((f, i) => (f.rotation.z -= dt * (0.78 + i * 0.13)));
		}
		tracks.forEach(({ curve, inner, outer, arrows }, i) => {
			inner.visible = active === i;
			if (deal) inner.material.color.set(deal.q ? 0xb199ff : deal.reverse ? 0x2affb3 : i === 2 ? 0x65edda : 0xffbd49);
			outer.material.color.set(
				i === active ? (deal?.q ? 0x6640a5 : deal?.reverse || i === 2 ? 0x006464 : i ? 0xa55412 : 0x005f54) : 0x9caaa4,
			);
			arrows.forEach((m, j) => {
				m.visible = i === active;
				if (!m.visible) return;
				const k = (j / arrows.length + phase) % 1,
					a = deal?.reverse ? 1 - k : k;
				m.position.copy(curve.getPointAt(a));
				m.position.y += 0.092;
				m.quaternion.setFromUnitVectors(up, curve.getTangentAt(a).multiplyScalar(deal?.reverse ? -1 : 1));
			});
		});
		const zh = S.zh;
		const tag = (e, txt) => {
			if (e.innerHTML !== txt) e.innerHTML = txt;
		};
		if (deal) {
			tag(storage, deal.station);
			tag(grid, deal.end);
			tag(generator, deal.origin);
			grid.classList.toggle('hot', active > 0);
			generator.classList.toggle('hot', false);
			return S.motion;
		}
		tag(storage, `${zh ? '储能' : 'Battery'} <b>${Math.round(S.soc * 100)}%</b>`);
		tag(grid, (zh ? '电网' : 'Grid') + (active === 1 ? ` <b>${S.limit} MW</b>` : ''));
		tag(generator, zh ? '风电与光伏' : 'Wind & solar');
		grid.classList.toggle('hot', active === 1);
		generator.classList.toggle('hot', active === 0);
		return S.motion;
	}
	function project() {
		place(storage, batpt, -19, 58);
		place(grid, S.tab === 3 && S.flow.site ? v(4.5, 1.36, 1.55) : gridpt, -12, 58);
		place(generator, pvpt, -4, 48);
		if (w < 510 && Math.abs(az) > 0.7) generator.hidden = true;
	}
	return {
		size,
		drag,
		reset,
		update,
		project,
		zoom: (d) => {
			scale = minmax(scale + d * 0.14, 0.8, 1.58);
		},
	};
}
