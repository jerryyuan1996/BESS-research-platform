import { sample } from './sample.js';
import * as T from 'three';
const PI = Math.PI,
	rad = PI / 180,
	cap = (v, a, b) => Math.min(b, Math.max(a, v));
const centres = {
	it: [12.5, 42.7],
	de: [10.6, 51.2],
	uk: [-2.5, 54],
	ie: [-8, 53],
	fi: [25.5, 64],
	ro: [25, 45.8],
	es: [-3.9, 40.5],
	pl: [19.2, 52],
	us: [-100, 39],
	ca: [-107, 56],
	au: [134, -25],
	jp: [137.2, 36.4],
	sa: [44, 24],
};
const location = ([lon, lat], r = 1.006) =>
	new T.Vector3(
		r * Math.cos(lon * rad) * Math.cos(lat * rad),
		r * Math.sin(lat * rad),
		-r * Math.sin(lon * rad) * Math.cos(lat * rad),
	);
export function atlas({ scene, camera, S, change, pin, place, xy, request }) {
	const focusCountry = () => sample.countries[S.country];
	const paths = sample.geog.map(([num, p]) => [num, new Path2D(p)]);
	const cn = document.createElement('canvas');
	cn.width = 4096;
	cn.height = 2048;
	const ctx = cn.getContext('2d');
	const covered = new Set(sample.countries.map((c) => c.num));
	const tex = new T.CanvasTexture(cn);
	tex.colorSpace = T.SRGBColorSpace;
	tex.anisotropy = 4;
	let last = -1;
	function refresh() {
		const active = focusCountry().num;
		if (active === last) return;
		last = active;
		ctx.fillStyle = '#195660';
		ctx.fillRect(0, 0, 4096, 2048);
		ctx.beginPath();
		for (let j = 0; j < 24; j++) {
			const x = (j * 4096) / 24;
			ctx.moveTo(x, 0);
			ctx.lineTo(x, 2048);
		}
		for (let j = 1; j < 12; j++) {
			const y = (j * 2048) / 12;
			ctx.moveTo(0, y);
			ctx.lineTo(4096, y);
		}
		ctx.strokeStyle = '#36747a';
		ctx.lineWidth = 1.36;
		ctx.stroke();
		for (const [n, p] of paths) {
			ctx.fillStyle = n === active ? '#f6c06a' : covered.has(n) ? '#a3d68d' : '#639c8f';
			ctx.strokeStyle = '#174f52';
			ctx.lineWidth = 1.9;
			ctx.fill(p);
			ctx.stroke(p);
		}
		for (const [n, p] of paths)
			if (n === active) {
				ctx.strokeStyle = '#ffe5ac';
				ctx.lineWidth = 3.5;
				ctx.stroke(p);
			}
		const grain = document.createElement('canvas');
		grain.width = grain.height = 10;
		const g = grain.getContext('2d');
		g.fillStyle = 'rgba(194,249,234,.23)';
		g.beginPath();
		g.arc(5, 5, 1.42, 0, 2 * PI);
		g.fill();
		ctx.fillStyle = ctx.createPattern(grain, 'repeat');
		ctx.fillRect(0, 0, 4096, 2048);
		tex.needsUpdate = true;
	}
	const holder = new T.Group(),
		globe = new T.Group();
	scene.add(holder);
	holder.add(globe);
	const shell = new T.Mesh(
		new T.SphereGeometry(1, 120, 80),
		new T.MeshPhongMaterial({ map: tex, specular: 0x082c2a, shininess: 16 }),
	);
	globe.add(shell);
	const ambient = new T.AmbientLight(0xe3fffb, 1.48),
		key = new T.DirectionalLight(0xfff5d9, 2.3);
	key.position.set(-3, 4, 5);
	scene.add(ambient, key);
	const atmosphere = new T.Mesh(
		new T.SphereGeometry(1.001, 96, 64),
		new T.ShaderMaterial({
			vertexShader: `varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
			fragmentShader: `varying vec3 n;void main(){float d=pow(1.-abs(normalize(n).z),3.4);gl_FragColor=vec4(.41,.97,.86,d*.69);}`,
			transparent: true,
			depthWrite: false,
			blending: T.AdditiveBlending,
		}),
	);
	globe.add(atmosphere);
	const line = (radius, opacity, dash = false) => {
		const data = Array.from(
			{ length: 257 },
			(_, i) => new T.Vector3(Math.sin((i * PI) / 128) * radius, Math.cos((i * PI) / 128) * radius, 0),
		);
		const material = dash
			? new T.LineDashedMaterial({ color: 0xa1e9ce, dashSize: 0.019, gapSize: 0.028, opacity, transparent: true })
			: new T.LineBasicMaterial({ color: 0xa1e9ce, opacity, transparent: true });
		const hoop = new T.Line(new T.BufferGeometry().setFromPoints(data), material);
		hoop.computeLineDistances();
		scene.add(hoop);
	};
	line(1.013, 0.38);
	line(1.073, 0.34, true);
	line(1.16, 0.095);
	const pinObjects = sample.countries.map((country, i) => {
		const p = location(centres[country.id]);
		const anchor = new T.Group();
		const dot = new T.Mesh(new T.CircleGeometry(0.014, 24), new T.MeshBasicMaterial({ color: 0xebffef }));
		const rim = new T.Mesh(new T.RingGeometry(0.013, 0.019, 24), new T.MeshBasicMaterial({ color: 0x0e4c42 }));
		const ring = new T.Mesh(new T.RingGeometry(0.027, 0.031, 32), new T.MeshBasicMaterial({ color: 0xfff4b1 }));
		const halo = new T.Mesh(
			new T.CircleGeometry(0.05, 32),
			new T.MeshBasicMaterial({ color: 0xf9e49a, opacity: 0.34, transparent: true, depthWrite: false }),
		);
		halo.position.z = -0.001;
		anchor.add(dot, rim, ring, halo);
		anchor.position.copy(p);
		globe.add(anchor);
		return { i, p, anchor, dot, ring, halo, v: new T.Vector3() };
	});
	const big = pin('worldlabel'),
		small = pin('worldhover');
	const focusRot = () => {
		const [lon, lat] = centres[focusCountry().id];
		return [-PI / 2 - lon * rad, lat * rad];
	};
	let [a, b] = focusRot(),
		A = a,
		B = b,
		scale = 1,
		w,
		h,
		peek = null;
	function focus() {
		const [u, r] = focusRot();
		A = a + Math.atan2(Math.sin(u - a), Math.cos(u - a));
		B = r;
		peek = null;
		scale = 1;
		if (!S.animate) {
			a = A;
			b = B;
		}
	}
	function size(x, y) {
		w = x;
		h = y;
	}
	function update(t, dt) {
		refresh();
		const k = 1 - Math.exp(-8 * dt);
		a += (A - a) * k;
		b += (B - b) * k;
		if (Math.abs(A - a) + Math.abs(B - b) < 0.00065) {
			a = A;
			b = B;
		}
		globe.rotation.y = a;
		holder.rotation.x = b;
		const height = Math.max(w < 550 ? 2.6 : 2.29, (2.34 * h) / w) / scale;
		camera.top = height / 2;
		camera.bottom = -height / 2;
		camera.left = (-height * w) / h / 2;
		camera.right = -camera.left;
		camera.position.set(0, 0, 5);
		camera.lookAt(0, 0, 0);
		camera.updateProjectionMatrix();
		holder.updateMatrixWorld(true);
		const rot = globe.getWorldQuaternion(new T.Quaternion()).invert();
		for (const ob of pinObjects) {
			ob.v.copy(ob.p).applyMatrix4(globe.matrixWorld);
			ob.anchor.quaternion.copy(rot);
			const is = ob.i === S.country;
			ob.anchor.visible = ob.v.z > 0.108;
			ob.ring.visible = is;
			ob.halo.visible = is;
			ob.dot.material.color.setHex(is ? 0xffad32 : 0xf4fff9);
			ob.anchor.scale.setScalar(is ? 1.31 : 1.05);
		}
		return a !== A || b !== B;
	}
	function project() {
		const current = pinObjects[S.country];
		big.textContent = focusCountry().name[S.zh ? 1 : 0];
		place(big, current.v, -43, 67);
		big.hidden = big.hidden || !current.anchor.visible || peek !== null;
		small.hidden = true;
		if (peek !== null) {
			const ob = pinObjects[peek];
			small.textContent = sample.countries[peek].name[S.zh ? 1 : 0];
			place(small, ob.v, -30, 63);
		}
	}
	function nearest(x, y) {
		let found = null,
			r = 18;
		for (const ob of pinObjects)
			if (ob.anchor.visible) {
				const [u, v] = xy(ob.v),
					d = Math.hypot(u - x, v - y);
				if (d < r) {
					r = d;
					found = ob.i;
				}
			}
		return found;
	}
	return {
		size,
		focus,
		update,
		project,
		reset: focus,
		zoom: (d) => {
			scale = cap(scale + d * 0.24, 0.83, 2.2);
		},
		hover: (x, y) => {
			const temp = nearest(x, y);
			if (peek !== temp) {
				peek = temp;
				request();
			}
		},
		pick: (x, y) => {
			const temp = nearest(x, y);
			if (temp !== null) change('country', temp);
		},
		leave: () => {
			peek = null;
			request();
		},
		drag: (dx, dy) => {
			peek = null;
			A = a += (((dx * w) / h) * 2.6) / scale;
			B = b = cap(b + (dy * 2.75) / scale, -1.46, 1.46);
		},
		dispose: () => {
			cn.width = cn.height = 1;
		},
	};
}
