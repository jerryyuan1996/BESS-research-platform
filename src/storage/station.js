import * as T from 'three';
const minmax = (x, l, h) => Math.max(l, Math.min(h, x));
const v = (...a) => new T.Vector3(...a);
const PI = Math.PI;
export function station({ scene, camera, S, pin, place, holder }) {
	const base = new T.Group();
	scene.add(base);
	const sun = new T.DirectionalLight(0xc0dbff, 2.1),
		sky = new T.HemisphereLight(0x9fc8ff, 0x6a7287, 1.4);
	sun.position.set(-7, 13, 6);
	sun.castShadow = true;
	Object.assign(sun.shadow.camera, { left: -9, right: 9, bottom: -8, top: 8, near: 0.3, far: 32 });
	sun.shadow.mapSize.set(2048, 2048);
	sun.shadow.bias = -0.00034;
	sun.shadow.normalBias = 0.02;
	sun.shadow.radius = 2;
	scene.add(sun, sky);
	const side = new T.DirectionalLight(0xffce88, 0.91);
	side.position.set(3, 4, -7);
	scene.add(side);
	const mat = new T.MeshStandardMaterial({ roughness: 0.69, metalness: 0.16 });
	const boxGeo = new T.BoxGeometry(),
		roundGeo = new T.CylinderGeometry(0.5, 0.5, 1, 12);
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
	function shadow(x, z, w, d, opacity = 0.17, y = 0.025) {
		const cn = document.createElement('canvas');
		cn.width = 128;
		cn.height = 128;
		const ctx = cn.getContext('2d'),
			g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
		g.addColorStop(0, '#050a12');
		g.addColorStop(0.53, 'rgba(12,21,30,.67)');
		g.addColorStop(1, 'rgba(30,43,56,0)');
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
	// Paving joints and deterministic aggregate at the battery yard.
	const paving = document.createElement('canvas');
	paving.width = 1248;
	paving.height = 768;
	const ctx = paving.getContext('2d');
	let seed = 193;
	const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
	// Service lanes continue past the fence. Keep the surrounding industrial
	// parcels subdued so only the selected circuit receives full contrast.
	const surround = document.createElement('canvas');
	surround.width = surround.height = 1024;
	const verge = surround.getContext('2d');
	verge.scale(32, 32);
	verge.translate(16, 16);
	verge.fillStyle = '#1b2935';
	verge.fillRect(-16, -16, 32, 32);
	for (let i = 0; i < 180; i++) {
		verge.fillStyle = random() > 0.5 ? '#1f364330' : '#0a161f50';
		verge.fillRect(random() * 32 - 16, random() * 32 - 16, random() * 5, random() * 4);
	}
	for (let i = 0; i < 12000; i++) {
		verge.fillStyle = random() > 0.5 ? '#7293a729' : '#060d1480';
		verge.fillRect(random() * 32 - 16, random() * 32 - 16, 0.07, 0.09);
	}
	const lane = (z, width) => {
		verge.fillStyle = '#27343f';
		verge.fillRect(-16, z - width / 2, 32, width);
		verge.fillStyle = '#3e5164';
		for (const side of [-1, 1]) verge.fillRect(-16, z + side * (width / 2 - 0.055), 32, 0.024);
		for (let i = -16; i < 16; i += 0.39) verge.fillRect(i, z, 0.18, 0.018);
	};
	lane(2.84, 0.91);
	lane(-5.4, 0.74);
	verge.rotate(PI / 2);
	lane(-8.14, 0.91);
	lane(9.15, 0.74);
	const surface = new T.CanvasTexture(surround);
	surface.colorSpace = T.SRGBColorSpace;
	const ground = new T.Mesh(new T.PlaneGeometry(32, 32), new T.MeshStandardMaterial({ map: surface, roughness: 1 }));
	ground.rotation.x = -PI / 2;
	ground.position.y = -0.02;
	ground.receiveShadow = true;
	base.add(ground);
	ctx.fillStyle = '#43515f';
	ctx.fillRect(0, 0, paving.width, paving.height);
	for (let i = 0; i < 42000; i++) {
		ctx.fillStyle = random() > 0.5 ? '#7891a13d' : '#0c203130';
		ctx.fillRect(random() * paving.width, random() * paving.height, random() * 5 + 0.8, 1.7);
	}
	for (let x = 0; x < 13; x++) {
		for (let z = 0; z < 8; z++) {
			ctx.strokeStyle = '#1f304158';
			ctx.strokeRect(x * 96, z * 96, 96, 96);
		}
	}
	ctx.fillStyle = '#2c3742';
	ctx.fillRect(0, 613, 1248, 88);
	ctx.fillRect(1148, 0, 77, 625);
	ctx.fillRect(0, 58, 1148, 55);
	ctx.fillStyle = '#94a1a5';
	ctx.fillRect(0, 616, 1148, 1.8);
	ctx.fillRect(0, 696, 1248, 1.8);
	for (let x = 0; x < 1250; x += 38) ctx.fillRect(x, 655, 18, 2);
	for (let i = 0; i < 7; i++) ctx.fillRect(921, 624 + i * 10, 23, 3.5);
	ctx.fillStyle = '#c9a56d';
	for (const x of [1151, 1221]) ctx.fillRect(x, 112, 2, 501);
	const yardTexture = new T.CanvasTexture(paving);
	yardTexture.colorSpace = T.SRGBColorSpace;
	yardTexture.anisotropy = 4;
	const yard = new T.Mesh(new T.PlaneGeometry(13, 8), new T.MeshStandardMaterial({ map: yardTexture, roughness: 0.94 }));
	yard.rotation.x = -PI / 2;
	yard.receiveShadow = true;
	base.add(yard);
	// Battery and switchyard plinths.
	box(0.24, 0.031, -0.28, 5.85, 0.06, 5.02, 0x708193);
	box(4.67, 0.032, -1.36, 2.21, 0.06, 3.35, 0x67778c);
	for (const x of [-2.6, -0.56, 1.51, 3.04]) box(x, 0.064, -0.27, 0.027, 0.004, 4.85, 0xe9c579);
	for (const z of [-2.51, -0.98, 0.52, 2.01]) box(0.24, 0.064, z, 5.68, 0.004, 0.019, 0xb9c0bd);
	// Racks, doors, roof heat rejection, AC equipment and substation.
	const steel = 0xa6b6c8,
		dark = 0x8a9eb1,
		white = 0xd4e1f1,
		trim = 0x2d4258;
	const fill = new T.MeshBasicMaterial({ color: 0x79d8f6 });
	const meters = [],
		windows = [];
	function battery(x, z) {
		const y = 0.12;
		shadow(x, z, 2.4, 1.34, 0.39, 0.083);
		box(x, y, z, 1.74, 0.11, 0.86, 0x8597a8);
		box(x, 0.205, z, 1.61, 0.13, 0.775, 0x314459);
		box(x, 0.618, z, 1.63, 0.766, 0.75, white);
		box(x, 1.003, z, 1.66, 0.046, 0.79, 0xd3dbe5);
		box(x, 0.318, z + 0.382, 1.625, 0.098, 0.013, trim);
		box(x, 0.984, z + 0.373, 1.61, 0.017, 0.031, trim);
		box(x + 0.816, 0.318, z, 0.017, 0.098, 0.739, trim);
		for (let i = 0; i < 5; i++) {
			const dx = x - 0.652 + i * 0.325;
			box(dx, 0.66, z + 0.38, 0.303, 0.565, 0.016, 0x9aafbe);
			box(dx, 0.66, z + 0.392, 0.276, 0.54, 0.01, 0xe1e7eb);
			box(dx - 0.084, 0.62, z + 0.403, 0.018, 0.125, 0.017, 0x617781);
			box(dx + 0.055, 0.806, z + 0.404, 0.073, 0.056, 0.012, i === 3 ? 0xf7ba45 : 0xcedad1);
		}
		for (let i = 0; i < 3; i++) {
			const dx = x - 0.51 + i * 0.51;
			box(dx, 1.035, z, 0.45, 0.046, 0.51, 0xc5cfd7);
			pole(dx, 1.07, z, 0.37, 0.03, steel);
			pole(dx, 1.09, z, 0.28, 0.016, 0x45596b);
			pole(dx, 1.101, z, 0.108, 0.02, 0x12212d);
			for (let j = 0; j < 5; j++) box(dx, 1.1, z, 0.32, 0.015, 0.018, 0x869aac, 0, (j * PI) / 5);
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
			for (let k = 0; k < 3; k++) pole(2.04 + i * 0.236, 0.92 + k * 0.075, z, 0.123, 0.025, 0x354d5e);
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
						[0x0d253f, 0x133758, 0x15344f, 0x14324a][(i + j + r) % 4],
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
			paint = new T.MeshStandardMaterial({ color: 0xc6d4df });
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
			for (let k = 0; k < 5; k++) pole(x, y - 0.05 - k * 0.046, tz, 0.103, 0.051, k % 2 ? 0x546c84 : 0x89a4c0);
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
	// The auxiliary buildings double as the load in the peak-shaving lesson.
	function wing(x, z, w, d, h) {
		box(x, 0.086, z, w + 0.14, 0.15, d + 0.14, 0x93a9a1);
		box(x, 0.11 + h / 2, z, w, h, d, 0xa2acb8);
		box(x, 0.14 + h, z, w + 0.06, 0.106, d + 0.08, 0x304559);
		box(x, 0.224 + h, z, 0.38, 0.14, 0.39, 0xbcc9bf);
		for (let i = 0; i < 3; i++) {
			const g = new T.Mesh(boxGeo, new T.MeshBasicMaterial({ color: 0x426978 }));
			g.position.set(x + (i - 1) * w * 0.28, 0.17 + h * 0.54, z + d / 2 + 0.009);
			g.scale.set(w * 0.199, h * 0.354, 0.028);
			base.add(g);
			windows.push(g);
		}
	}
	wing(4.89, 1.35, 1.17, 1.02, 0.96);
	wing(4.0, 1.55, 0.59, 0.68, 0.52);
	// The perimeter fence, door tracks and marker posts are instanced with the steelwork.
	for (const z of [-3.88, 3.86]) {
		for (let i = 0; i < 29; i++) pole(-6.3 + i * 0.45, 0.195, z, 0.021, 0.39, steel);
		for (const y of [0.07, 0.21, 0.36]) box(0, y, z, 12.62, 0.014, 0.014, steel);
	}
	for (const x of [-6.31, 6.31]) {
		for (let i = 0; i < 15; i++) pole(x, 0.195, -3.88 + i * 0.45, 0.02, 0.39, steel);
		for (const y of [0.07, 0.21, 0.36]) box(x, y, -0.7, 0.014, 0.014, 6.3, steel);
	}
	for (const x of [-2.57, -0.56, 1.56, 3.04, 5.39]) {
		pole(x, 0.17, 2.09, 0.05, 0.25, 0xeeb15d);
		pole(x, 0.22, 2.09, 0.053, 0.056, 0x2b3945);
	}
	// The yard fixtures share a single, graded falloff map. No per-light shadow map.
	const lens = document.createElement('canvas');
	lens.width = lens.height = 128;
	const brush = lens.getContext('2d');
	const ramp = brush.createRadialGradient(64, 64, 0, 64, 64, 64);
	for (const [t, alpha] of [
		[0, 1],
		[0.09, 0.7],
		[0.27, 0.33],
		[0.6, 0.08],
		[1, 0],
	]) {
		ramp.addColorStop(t, `rgba(255,255,255,${alpha})`);
	}
	brush.fillStyle = ramp;
	brush.fillRect(0, 0, 128, 128);
	const glow = new T.CanvasTexture(lens);
	const lamp = new T.MeshBasicMaterial({ color: 0xffefbb });
	const spill = new T.MeshBasicMaterial({
		map: glow,
		color: 0xffaa4f,
		transparent: true,
		depthWrite: false,
		blending: T.AdditiveBlending,
	});
	const flare = new T.SpriteMaterial({
		map: glow,
		color: 0xffbb60,
		transparent: true,
		depthWrite: false,
		blending: T.AdditiveBlending,
	});
	const plane = new T.PlaneGeometry(2.42, 1.99);
	for (const [x, z] of [
		[-5.86, 2.34],
		[-2.84, 2.34],
		[0.06, 2.34],
		[3.74, 2.34],
		[6.05, 2.34],
		[-1.76, -2.91],
		[1.73, -2.91],
		[5.92, -2.91],
	]) {
		const dz = z > 0 ? 0.17 : -0.17;
		pole(x, 0.58, z, 0.024, 1.16, steel);
		box(x, 1.16, z + dz / 2, 0.037, 0.027, 0.2, dark);
		box(x, 1.18, z + dz, 0.135, 0.028, 0.092, steel);
		const light = new T.Mesh(boxGeo, lamp);
		light.scale.set(0.129, 0.044, 0.091);
		light.position.set(x, 1.145, z + dz);
		const halo = new T.Sprite(flare);
		halo.scale.setScalar(0.91);
		halo.position.copy(light.position);
		const pool = new T.Mesh(plane, spill);
		pool.rotation.x = -PI / 2;
		pool.position.set(x, 0.01, z + dz * 1.66);
		base.add(light, halo, pool);
	}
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
	// A narrow conductor and a graded travelling pulse share a path.
	// Brightness tapers towards the tail, so even a paused frame shows direction.
	const tracks = [];
	function circuit(points, col) {
		const curve = new T.CatmullRomCurve3(
			points.map((p) => v(...p)),
			false,
			'catmullrom',
			0.22,
		);
		const inner = new T.Mesh(new T.TubeGeometry(curve, 84, 0.014, 7, false), new T.MeshBasicMaterial({ color: col }));
		const glowMaterial = new T.ShaderMaterial({
			uniforms: { phase: { value: 0 }, reverse: { value: 0 }, reactive: { value: 0 } },
			vertexShader: `
      varying float station;
      varying vec3 direction;
      void main(){
        station=uv.x;
        direction=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
      `,
			fragmentShader: `
      varying float station;
      varying vec3 direction;
      uniform float phase,reverse,reactive;
      void main(){
        float u=mix(station,1.-station,reverse);
        float tail=fract(3.*(phase-u));
        float energy=(exp(-7.8*tail)+.58*exp(-49.*(1.-tail)))*(1.-reactive);
        float falloff=pow(max(0.,normalize(direction).z),2.6);
        vec3 tone=mix(vec3(1.,.51,.13),vec3(.62,.42,.91),reactive);
        gl_FragColor=vec4(tone,falloff*(.16+.75*energy));
      }
      `,
			transparent: true,
			depthWrite: false,
			blending: T.AdditiveBlending,
		});
		const outer = new T.Mesh(new T.TubeGeometry(curve, 84, 0.054, 12, false), glowMaterial);
		const glints = Array.from({ length: 3 }, () => {
			const light = new T.Sprite(
				new T.SpriteMaterial({
					map: glow,
					color: 0xffe6a8,
					transparent: true,
					blending: T.AdditiveBlending,
					depthWrite: false,
				}),
			);
			light.scale.setScalar(0.32);
			base.add(light);
			return light;
		});
		base.add(inner, outer);
		tracks.push({ curve, inner, outer, glints });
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
		0x92d6f1,
	);
	circuit(
		[
			[0.55, 0.47, 1.71],
			[0.58, 0.28, 2.13],
			[0.87, 0.22, 2.32],
			[2.73, 0.22, 2.32],
			[3.07, 0.22, 2.1],
			[3.18, 0.22, -0.63],
			[3.43, 0.23, -0.88],
			[3.82, 0.25, -0.92],
			[4.16, 0.62, -1.26],
		],
		0xffcd87,
	);
	if (S.tab === 3) {
		circuit(
			[
				[0.55, 0.47, 1.71],
				[0.58, 0.28, 2.13],
				[1.17, 0.22, 2.32],
				[2.75, 0.22, 2.32],
				[3.53, 0.23, 2.28],
				[4.66, 0.26, 2.23],
				[4.86, 0.43, 1.93],
			],
			0x92d6f1,
		);
	}
	const storage = pin('sitepin bess'),
		grid = pin('sitepin grid'),
		generator = pin('sitepin pv');
	const sitept = v(4.84, 1.47, 1.55),
		batpt = v(-0.28, 1.86, -0.75),
		gridpt = v(4.65, 4.12, -1.36),
		pvpt = v(-4.6, 1.21, 0.83);
	let az = 0.35,
		tilt = 0.56,
		scale = 1,
		w,
		h,
		shift = null,
		daylight = false,
		phase = 0;
	function size(x, y) {
		w = x;
		h = y;
	}
	function reset() {
		az = 0.35;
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
		const light = document.documentElement.dataset.theme === 'light';
		if (twilight !== shift || light !== daylight) {
			daylight = light;
			ground.material.emissive.set(light ? 0xb9c8d4 : 0x000000);
			shift = twilight;
			holder.style.setProperty('--evening', twilight);
			sun.color.set(0xa5ccff).lerp(new T.Color(0x82a8dc), twilight);
			sun.intensity = (light ? 2.85 : 1.55) - twilight * 0.98;
			sky.intensity = (light ? 2.2 : 1.11) - twilight * 0.61;
			spill.opacity = 0.49 + twilight * 0.43;
			flare.opacity = 0.66 + twilight * 0.26;
			sky.color.set(0x9fc8ff).lerp(new T.Color(0x7f9ad1), twilight);
			windows.forEach((m) => m.material.color.set(twilight > 0.45 ? 0xffce83 : 0xa28466));
		}
		const mobile = w < 585,
			span = Math.max(mobile ? 15.92 : 14.86, ((10.57 + Math.max(0, tilt - 0.56) * 5.5) * w) / h) / scale;
		camera.left = -span / 2;
		camera.right = span / 2;
		camera.top = (span * h) / w / 2;
		camera.bottom = -camera.top;
		camera.updateProjectionMatrix();
		const cy = mobile ? 1.41 : 1.16;
		camera.position.set(Math.sin(az) * Math.cos(tilt) * 26, cy + Math.sin(tilt) * 26, Math.cos(tilt) * Math.cos(az) * 26);
		camera.lookAt(0, cy, 0);
		const charge = deal ? deal.soc : S.soc;
		for (const [m, x] of meters) {
			m.scale.set(Math.max(0.002, 1.425 * charge), 0.048, 0.019);
			m.position.x = x - 0.717 + 0.713 * charge;
		}
		if (S.motion) {
			phase = (phase + dt * 0.21) % 1;
			fans.forEach((f, i) => (f.rotation.z -= dt * (0.78 + i * 0.13)));
		}
		tracks.forEach(({ curve, inner, outer, glints }, i) => {
			const reactive = !!deal?.q,
				reverse = !!deal?.reverse;
			inner.visible = outer.visible = active === i;
			inner.material.color.setHex(reactive ? 0xb69ad6 : reverse || i === 0 ? 0xffca74 : 0xffeaaf);
			const uniforms = outer.material.uniforms;
			uniforms.phase.value = phase;
			uniforms.reverse.value = Number(reverse);
			uniforms.reactive.value = Number(reactive);
			glints.forEach((light, j) => {
				light.visible = i === active && !reactive;
				if (!light.visible) return;
				const u = (phase + j / glints.length) % 1;
				light.position.copy(curve.getPointAt(reverse ? 1 - u : u));
				light.material.opacity = 0.9 * Math.min(1, 12 * u, 12 * (1 - u));
			});
		});
		const zh = S.zh;
		const tag = (e, txt) => {
			if (e.innerHTML !== txt) e.innerHTML = txt;
		};
		if (deal) {
			tag(storage, deal.station);
			tag(grid, deal.end);
			grid.classList.toggle('hot', active > 0);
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
		place(storage, batpt, -20, 58);
		place(grid, S.tab === 3 && S.flow.site ? sitept : gridpt, -13, 58);
		if (Number.parseFloat(grid.style.top) < 56) grid.style.top = '56px';
		// The simulation marks the trading endpoints. The solar array is context only.
		if (S.tab === 3 || (w < 510 && Math.abs(az) > 0.7)) generator.hidden = true;
		else place(generator, pvpt, -4, 48);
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
