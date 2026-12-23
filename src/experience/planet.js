import { rasterRegion, windows, detailWindows } from './orbitRegions.js';
// A finite camera distance brings the foreground closer in the orbital view.
// Ease into a parallel projection for local maps. All three renderers (GLSL,
// Canvas2D and the labels) use the same camera and geographic conventions.
const DEG = Math.PI / 180;
export function orbitalFrame(view, w, h, area) {
	// The raster covers the viewport. Keep the point of interest inside the
	// unobstructed area so that the live lines, labels and imagery stay aligned.
	return frame(view, w, h, 0.24 * Math.max(0, 2 - view.zoom), area);
}

// Coastline clipping and all geographic measurements use parallel rays.
// Only the two live orbital cameras opt into perspective.
export function frame(view, w, h, inverse = 0, area = { width: w, height: h, top: 0 }) {
	const { lon, lat, zoom } = view;
	const a = lat * DEG,
		sin = Math.sin(a),
		cos = Math.cos(a);
	const { width, height, top } = area;
	const x = (area.left || 0) + width / 2,
		y = top + height / 2 + (width < 570 ? 4 : 7);
	const radius = Math.min(width * 0.47, height * (width < 570 ? 0.38 : 0.442)) * zoom;
	const focal = Math.sqrt(1 - inverse * inverse);
	function project(east, north) {
		const d = (east - lon) * DEG,
			p = north * DEG;
		const u = Math.cos(p) * Math.cos(d),
			v = Math.sin(p);
		const depth = u * cos + v * sin;
		const scale = (radius * focal) / (1 - inverse * depth);
		return [
			x + scale * Math.cos(p) * Math.sin(d),
			y - scale * (v * cos - u * sin),
			(depth - inverse) / (1 - inverse * depth),
		];
	}
	return { x, y, radius, project, sin, cos, lon, zoom, w, h, inverse, focal, area };
}

// Sample observed lights. The slow, position-dependent brightness modulation is
// an illustration. It never feeds the price, demand or grid models.
const vertex = `#version 300 es
in vec2 a;
out vec2 uv;
void main(){
  gl_Position = vec4(a,0.,1.);
  uv = a * .5 + .5;
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform vec2 size, center;
uniform float time, radius, zoom, lon, invDist;
uniform vec2 lat;
uniform sampler2D night, clouds, ground, tile;
uniform vec4 windowUV;
const float pi=3.14159265359;
const vec2 sunrise=vec2(.663,.7486);
float hash(vec2 p){
  vec3 q = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float stars(vec2 p){
  vec2 id=floor(p);
  vec2 c=fract(p)-.14-.72*vec2(hash(id+.13),hash(id-.29));
  float peak=pow(hash(id),12.);
  return peak*exp(-238.*dot(c,c));
}
float lamp(vec3 t){
  return max(0.,max(t.r-t.b*.71-.008,(t.r-.147)*.65));
}
void main() {
  vec2 p=(uv*size-center)/radius;
  float r=length(p);
  float nightSide=sqrt(max(0.,1.-r*r));
  float local=smoothstep(1.7,6.,zoom);
  float towards=max(0.,dot(p/max(r,.0001),sunrise));
  float day=pow(towards,3.);
  vec2 fromSun=p-sunrise;
  float distanceToSun=length(fromSun);
  float scatter=exp(-6.5*distanceToSun);
  float core=exp(-38.*distanceToSun);
  vec3 sunColor=vec3(1.,.84,.61);
  vec3 haze=vec3(.255,.535,.855);
  // Fine, irregular stars and exponential atmospheric falloff outside the limb.
  vec3 sky=vec3(.007,.012,.021)+vec3(.008,.015,.029)*uv.y;
  if(r>1.){
    vec2 grid=uv*size;
    sky+=vec3(.75,.82,1.)*(stars(grid/14.)*.61+stars((grid+100.)/8.)*.21);
    float d=r-1.;
    sky+=haze*((.014+.16*day)*exp(-d*10.)+(.03+.55*day)*exp(-d*94.)+(.046+.88*day)*exp(-d*360.));
    sky+=sunColor*(.48*scatter+1.47*core+.04*exp(-2.2*distanceToSun));
    color=vec4(sky,1.);
    return;
  }
  // Inverse perspective ray/sphere intersection, then rotate into the map.
  float z=(nightSide+invDist)/(1.+invDist*nightSide);
  vec2 xy=p*sqrt(1.-invDist*invDist)/(1.+invDist*nightSide);
  vec2 tc=vec2(.5+(lon+atan(xy.x,z*lat.y-xy.y*lat.x))/(2.*pi),
               .5-asin(clamp(xy.y*lat.y+z*lat.x,-1.,1.))/pi);
  vec2 dx=dFdx(tc),dy=dFdy(tc);
  dx.x-=round(dx.x);
  dy.x-=round(dy.x);
  vec2 q=(vec2(fract(tc.x),tc.y)-windowUV.xy)/windowUV.zw;
  vec2 edge=min(q,1.-q);
  float mask=smoothstep(0.,.015,min(edge.x,edge.y))*smoothstep(2.,5.,zoom);
  vec3 raw=mix(textureGrad(night,tc,dx*.68,dy*.68).rgb,textureGrad(tile,q,dx/windowUV.zw,dy/windowUV.zw).rgb,mask);
  vec3 relief=textureGrad(ground,tc,dx,dy).rgb;
  float rock=dot(relief,vec3(.4,.55,.05));
  float base=clamp(raw.b-.057,0.,.24);
  // Sunlight grazes the high cloud deck before it reaches the surface.
  float incidence=dot(xy,sunrise)*.762-z*.648;
  float light=smoothstep(-.075,.50,incidence);
  float twilight=smoothstep(-.30,.16,incidence);
  vec2 wind=vec2(time*.000043,0.);
  vec2 ct=tc+wind;
  float cover=textureGrad(clouds,ct,dx,dy).r;
  float shadow=textureGrad(clouds,ct+vec2(.0013,-.0012),dx,dy).r;
  float polar=smoothstep(.002,.044,min(ct.y,1.-ct.y));
  cover=mix(.28,cover,polar);
  float mist=pow(cover,1.35);
  float ridge=clamp(cover-shadow,-.35,.35)*polar;
  vec3 ocean=vec3(.013,.036,.068)+vec3(.10,.145,.16)*rock+vec3(.068,.135,.21)*base;
  vec3 terrain=relief*vec3(.96,.96,.91)+vec3(.028,.113,.18);
  terrain*=1.-shadow*.48;
  vec3 earth=mix(ocean*(.62+.38*nightSide),terrain,light);
  earth+=vec3(.044,.094,.155)*twilight;
  vec3 vapour=mix(vec3(.098,.153,.218),vec3(.93,.975,1.),smoothstep(-.18,.52,incidence));
  earth=mix(earth,vapour,clamp(mist*.91+ridge*.36,0.,1.)*(1.-local));
  earth+=vec3(1.,.57,.22)*twilight*(1.-light)*(.07+mist*.19);
  // Isolate only bright, warm observations. Mip levels yield a small, soft
  // photographic bloom. The light pattern is anchored to geographic pixels.
  float city=lamp(raw);
  float diffusion=mix(lamp(textureLod(night,tc,2.4).rgb),lamp(textureLod(tile,q,1.6).rgb),mask);
  float halo=lamp(textureLod(night,tc,4.2).rgb);
  float seed=hash(floor(tc*vec2(1800.,900.)));
  float wave=sin(time*1.22+tc.x*72.+sin(tc.y*41.)*3.);
  float twinkle=sin(time*(1.9+seed*1.7)+seed*6.283);
  float sparkle=1.+(.16*wave+.245*twinkle)*(1.-local);
  vec3 amber=mix(vec3(1.,.51,.185),vec3(1.,.87,.65),smoothstep(.06,.45,city));
  float lights=(1.-exp(-city*5.4))*sparkle;
  vec3 emission=amber*lights*1.34+vec3(1.,.52,.17)*(diffusion*.98+halo*.47);
  emission*=(1.-smoothstep(-.24,.15,incidence))*smoothstep(.0,.24,nightSide)*(1.-.55*mist);
  // Local imagery provides the geographical context for the linework.
  float grain=hash(floor(tc*vec2(41000.,20500.)));
  vec3 bed=vec3(.014,.028,.052)+vec3(.099,.169,.205)*rock+vec3(.096,.23,.38)*base;
  vec3 localLight=vec3(1.,.71,.41)*(.56+.105*grain)*(.55*lights+.32*city+.12*diffusion);
  earth=mix(earth+emission,bed+localLight,local);
  float limb=1.-nightSide;
  earth+=haze*(.085+.43*day)*pow(limb,3.8)+vec3(.56,.78,1.)*(.05+day)*pow(limb,17.);
  earth+=sunColor*(.24*scatter+1.6*core);
  color=vec4(earth,1.);
}`;

function renderer(canvas, images) {
	const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
	if (!gl || images.some((image) => gl.getParameter(gl.MAX_TEXTURE_SIZE) < image.width)) return null;
	const program = gl.createProgram();
	for (const [type, src] of [
		[gl.VERTEX_SHADER, vertex],
		[gl.FRAGMENT_SHADER, fragment],
	]) {
		const s = gl.createShader(type);
		gl.shaderSource(s, src);
		gl.compileShader(s);
		if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
		gl.attachShader(program, s);
		gl.deleteShader(s);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
	gl.useProgram(program);
	const buffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	const a = gl.getAttribLocation(program, 'a');
	gl.enableVertexAttribArray(a);
	gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
	const uniform = (name) => gl.getUniformLocation(program, name);
	const handles = Object.fromEntries(
		['size', 'center', 'time', 'lon', 'lat', 'radius', 'zoom', 'invDist'].map((k) => [k, uniform(k)]),
	);
	const bounds = uniform('windowUV');
	gl.uniform4f(bounds, 3, 3, 1, 1);
	images.push(new ImageData(1, 1));
	const textures = images.map((image, index) => {
		const tex = gl.createTexture();
		gl.activeTexture(gl.TEXTURE0 + index);
		gl.bindTexture(gl.TEXTURE_2D, tex);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
		gl.generateMipmap(gl.TEXTURE_2D);
		gl.uniform1i(uniform(['night', 'clouds', 'ground', 'tile'][index]), index);
		return tex;
	});
	// Drivers can report an allocation failure without throwing. Fall back
	// to software instead of treating uninitialised black textures as ready.
	if (gl.getError() !== gl.NO_ERROR) {
		textures.forEach((t) => gl.deleteTexture(t));
		gl.deleteBuffer(buffer);
		gl.deleteProgram(program);
		return null;
	}
	return {
		tile([west, north, east, south], img) {
			gl.activeTexture(gl.TEXTURE3);
			gl.bindTexture(gl.TEXTURE_2D, textures[3]);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
			gl.generateMipmap(gl.TEXTURE_2D);
			gl.uniform4f(bounds, (180 + west) / 360, (90 - north) / 180, (east - west) / 360, (north - south) / 180);
		},
		draw({ w, h, x, y, lon, sin, cos, radius, zoom, inverse }, seconds) {
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.uniform2f(handles.size, w, h);
			gl.uniform2f(handles.center, x, h - y);
			gl.uniform2f(handles.lat, sin, cos);
			gl.uniform1f(handles.lon, lon * DEG);
			gl.uniform1f(handles.radius, radius);
			gl.uniform1f(handles.time, seconds);
			gl.uniform1f(handles.zoom, zoom);
			gl.uniform1f(handles.invDist, inverse);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
		destroy() {
			textures.forEach((t) => gl.deleteTexture(t));
			gl.deleteBuffer(buffer);
			gl.deleteProgram(program);
		},
	};
}

// Software rendering uses the same camera and regional photographs. Resample
// albedo and cloud cover together once to cap memory on low-power devices.
function software(canvas, night, ground, clouds) {
	const img = document.createElement('canvas');
	const pixels = img.getContext('2d', { willReadFrequently: true });
	const ctx = canvas.getContext('2d', { alpha: false });
	function read(map, w = map.width, h = map.height) {
		img.width = w;
		img.height = h;
		if (map instanceof ImageData) pixels.putImageData(map, 0, 0);
		else pixels.drawImage(map, 0, 0, w, h);
		const data = pixels.getImageData(0, 0, w, h).data;
		img.width = 0;
		return data;
	}
	const w = night.width,
		h = night.height,
		data = read(night);
	const W = 1800,
		H = 900;
	const relief = ground ? read(ground, W, H) : new Uint8ClampedArray(W * H * 4);
	const weather = read(clouds, W, H);
	for (let i = 0; i < weather.length; i += 4) relief[i + 3] = weather[i];
	let tile;
	return {
		cpu: true,
		tile([west, north, east, south], map) {
			tile = {
				x: (west + 180) / 360,
				y: (90 - north) / 180,
				sx: 360 / (east - west),
				sy: 180 / (north - south),
				w: map.width,
				h: map.height,
				rgba: read(map),
			};
		},
		draw(f, time) {
			const width = canvas.width,
				height = canvas.height,
				out = ctx.createImageData(width, height),
				a = out.data;
			const k = f.inverse,
				c = f.cos,
				s = f.sin,
				local = Math.max(0, Math.min(1, (f.zoom - 1.6) / 3.2));
			for (let j = 0, i = 0; j < height; j++) {
				const y = (f.y - ((j + 0.5) * f.h) / height) / f.radius;
				for (let b = 0; b < width; b++, i += 4) {
					const x = (((b + 0.5) * f.w) / width - f.x) / f.radius;
					const d = 1 - x * x - y * y;
					const direction = 0.663 * x + 0.7486 * y;
					const sun = Math.min(1, Math.max(0, direction)) ** 3;
					const scatter = 94 * Math.exp(-6.5 * Math.sqrt((x - 0.663) ** 2 + (y - 0.7486) ** 2));
					a[i + 3] = 255;
					if (d < 0) {
						const shine = (5 + sun * 38) * Math.exp(6 * d) + (8 + 165 * sun) * Math.exp(56 * d);
						a[i] = 2 + 0.23 * shine + scatter;
						a[i + 1] = 4 + 0.54 * shine + scatter * 0.85;
						a[i + 2] = 8 + shine + scatter * 0.69;
						continue;
					}
					const limb = Math.sqrt(d),
						scale = f.focal / (1 + k * limb),
						z = (limb + k) / (1 + k * limb);
					const u = (((f.lon / 360 + Math.atan2(x * scale, z * c - y * scale * s) / (2 * Math.PI) + 0.5) % 1) + 1) % 1;
					const v = Math.min(0.999999, 0.5 - Math.asin(Math.min(1, Math.max(-1, y * scale * c + z * s))) / Math.PI);
					const m = (Math.floor(u * W) + W * Math.floor(v * H)) * 4;
					let src = data,
						n = (Math.floor(u * w) + w * Math.floor(v * h)) * 4;
					if (tile && local > 0.6) {
						const U = (u - tile.x) * tile.sx,
							V = (v - tile.y) * tile.sy;
						if (U >= 0 && U < 1 && V >= 0 && V < 1) {
							n = (Math.floor(U * tile.w) + tile.w * Math.floor(V * tile.h)) * 4;
							src = tile.rgba;
						}
					}
					const land = Math.min(60, Math.max(0, src[n + 2] - 15));
					const lamp = Math.max(0, src[n] - src[n + 2] * 0.71 - 2, (src[n] - 38) * 0.65);
					const incidence = direction * scale * 0.762 - z * 0.648;
					const light = Math.min(1, Math.max(0, (incidence + 0.08) * 1.8));
					const mist = relief[m + 3] / 255;
					const lampGain = 1 + 0.205 * Math.sin(time * 1.65 + u * 520 + v * 300);
					const city =
						(1 - Math.exp(-lamp * 0.021)) *
						Math.min(1, limb * 4) *
						(1 - light) *
						(345 * (1 - local) * lampGain * (1 - 0.45 * mist) + 132 * local);
					const rim = (26 + sun * 203) * (1 - limb) ** 4;
					const cloud = mist * mist * (1 - local) * (0.25 + 0.75 * light);
					a[i] = 3 + relief[m] * (0.09 + 0.78 * light) + land * 0.09 + cloud * 70 + city + rim * 0.29 + scatter;
					a[i + 1] =
						6 +
						relief[m + 1] * (0.15 + 0.72 * light) +
						land * 0.2 +
						cloud * 96 +
						city * 0.69 +
						rim * 0.6 +
						scatter * 0.85;
					a[i + 2] =
						10 + relief[m + 2] * (0.13 + 0.66 * light) + land * 0.32 + cloud * 137 + city * 0.35 + rim + scatter * 0.64;
				}
			}
			ctx.putImageData(out, 0, 0);
		},
		destroy() {
			tile = null;
		},
	};
}

async function photo(src, compact = false) {
	const image = new Image();
	image.src = src;
	await image.decode();
	// A phone never displays the entire 4096px texture. Keep only a smaller
	// source for GPU upload, context loss recovery and software pixel reads.
	if (compact && image.naturalWidth > 1800) {
		const canvas = document.createElement('canvas');
		canvas.width = 1800;
		canvas.height = Math.round((canvas.width * image.naturalHeight) / image.naturalWidth);
		canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
		return canvas;
	}
	return image;
}
export async function makePlanet(host, repaint) {
	const compact = host.clientWidth < 540 || navigator.connection?.saveData || navigator.deviceMemory <= 2;
	const [night, ground, clouds] = await Promise.all([
		photo('/orbit/night.jpg', compact),
		photo('/orbit/terrain.webp', compact).catch(() => null),
		photo('/orbit/clouds.jpg', compact).catch(() => new ImageData(1, 1)),
	]);
	if (!host.isConnected) return;
	let canvas, engine, active, loaded;
	function init(cpu = false) {
		canvas = document.createElement('canvas');
		canvas.setAttribute('aria-hidden', 'true');
		try {
			if (!cpu) engine = renderer(canvas, [night, clouds, ground || new ImageData(1, 1)]);
		} catch {
			engine = null;
		}
		if (!engine || cpu) {
			canvas = document.createElement('canvas');
			canvas.setAttribute('aria-hidden', 'true');
			engine = software(canvas, night, ground, clouds);
		}
		host.replaceChildren(canvas);
		host.dataset.projection = engine.cpu ? 'canvas' : 'webgl';
		canvas.addEventListener(
			'webglcontextlost',
			(event) => {
				if (!canvas.isConnected || canvas !== event.currentTarget) return;
				loaded = null;
				init(true);
				repaint();
			},
			{ once: true },
		);
	}
	init();
	return {
		async region(id) {
			// Only the most recently requested region may replace the active tile.
			// The global composite stays available if a regional request fails.
			const key = (active = rasterRegion(id));
			if (loaded === key) return;
			const finer =
				detailWindows[key] &&
				!engine.cpu &&
				!navigator.connection?.saveData &&
				(host.clientWidth >= 540 || key === 'japan') &&
				(!navigator.deviceMemory || navigator.deviceMemory > 2);
			let img = finer && (await photo('/orbit/' + key + '-detail.webp').catch(() => null));
			const bounds = img ? detailWindows[key] : windows[key];
			if (!img) img = await photo('/orbit/' + key + '.webp').catch(() => null);
			if (!img || !canvas.isConnected || key !== active) return;
			engine.tile(bounds, img);
			host.dataset.raster = key + (bounds === detailWindows[key] ? '-detail' : '');
			loaded = key;
			repaint();
		},
		get cpu() {
			return engine.cpu;
		},
		draw(camera, seconds, moving) {
			const density = engine.cpu
				? Math.min(1, (moving ? 356 : 980) / camera.w)
				: Math.min(Math.max(1.3, devicePixelRatio || 1), 2, 1850 / camera.w);
			const w = Math.round(camera.w * density),
				h = Math.round(camera.h * density);
			if (w !== canvas.width || h !== canvas.height) {
				canvas.width = w;
				canvas.height = h;
			}
			engine.draw(camera, seconds);
		},
		destroy() {
			engine.destroy();
			canvas.remove();
		},
	};
}
