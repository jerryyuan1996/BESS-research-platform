import { gridReviews, gridReviewDate } from '../experience/gridReview.js';
import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { rasterRegion, windows } from '../experience/orbitRegions.js';
import { ATLAS } from '../experience/orbitAtlas.js';

const link = (href, label) => h('a', { href, target:'_blank', rel:'noopener' }, label);

// Regional Black Marble tiles use a linear latitude axis. A single stretched
// image would move cities away from their nodes, especially in the north.
// Mercator x is linear in longitude, so each output row needs just one inverse.
export function nightWindow(projection, bounds, width, height) {
  const [west, north, east, south] = bounds;
  const [x0, y0] = projection([west, north]);
  const [x1, y1] = projection([east, south]);
  const x = Math.max(-width / 2, x0), y = Math.max(-height / 2, y0);
  const w = Math.min(width * 1.5, x1) - x, h = Math.min(height * 1.5, y1) - y;
  return { x, y, w, h, u:(x - x0) / (x1 - x0), du:w / (x1 - x0),
    v:t => (north - projection.invert([x, y + t * h])[1]) / (north - south) };
}

async function backdrop({ data, projection, baseLayer, svg }, plane, credits) {
  const region = rasterRegion(data.marketId);
  const img = new Image();
  img.src = '/orbit/' + region + '.webp';
  await img.decode();
  if (!plane.isConnected) return;
  const { width, height } = svg.viewBox.baseVal;
  const bounds = nightWindow(projection, windows[region], width, height);
  const { x, y, w, h:heightUnits, u, du, v } = bounds;
  if (w <= 0 || heightUnits <= 0) return;
  const canvas = h('canvas', { class:'geo-night-raster',
    width:Math.ceil(w), height:Math.ceil(heightUnits) });
  Object.assign(canvas.style, {
    left:x + 'px', top:y + 'px', width:w + 'px', height:heightUnits + 'px',
  });
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const sx = u * img.width, sw = du * img.width;
  let sy = v(0) * img.height;
  for (let i = 0; i < canvas.height; i++) {
    const next = v((i + 1) / canvas.height) * img.height;
    ctx.drawImage(img, sx, sy, sw, next - sy, 0, i, canvas.width, 1);
    sy = next;
  }
  // Fade places outside the market. Keep neighbouring cities visible as
  // geographic context with no invented infrastructure between them.
  ctx.scale(canvas.width / w, canvas.height / heightUnits);
  ctx.translate(-x, -y);
  const surround = new Path2D();
  surround.rect(x, y, w, heightUnits);
  for (const area of baseLayer.children) surround.addPath(new Path2D(area.getAttribute('d')));
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = .68;
  ctx.fill(surround, 'evenodd');
  plane.prepend(canvas);
  credits.append(link('https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/',
    L(['NASA Earth Observatory · Night lights 2016', 'NASA 地球观测站 · 2016 年夜光'])));
}

// Only a small sample of real, continuous strokes takes a moving highlight.
// Never animate across the seam between two distinct transmission segments.
function backbonePaths(layer) {
  const cells = new Map();
  for (const path of layer.querySelectorAll('.geo-transmission-line[data-band="bulk"]')) {
    for (const part of path.getAttribute('d').split('M')) {
      const end = part.lastIndexOf('L');
      if (end < 0) continue;
      const [x, y] = part.slice(0, part.indexOf('L')).split(' ');
      const [xx, yy] = part.slice(end + 1).split(' ');
      const distance = Math.hypot(xx - x, yy - y);
      if (distance < 18) continue;
      // Parallel circuits often run a few metres apart. One highlight per
      // small area avoids a row of identical lights on the same corridor.
      const cell = Math.floor((+xx + +x) / 180) + ',' + Math.floor((+yy + +y) / 180);
      if (distance > (cells.get(cell)?.distance || 0)) cells.set(cell, { d:'M' + part.trim(), distance });
    }
  }
  return [...cells.values()].sort((a, b) => b.distance - a.distance).slice(0, 16).map(c => c.d);
}

function lightSpecks(paths) {
  const nodes = [];
  for (const d of paths) {
    const n = nodes.length;
    const light = h('i', { class:'geo-glint' });
    light.style.offsetPath = 'path("' + d + '")';
    const seconds = 4 + (n % 4) + Math.min(7, d.length / 95);
    light.style.animationDelay = -((n * .618 + .27) % 1) * seconds + 's';
    light.style.animationDuration = seconds + 's';
    nodes.push(light);
  }
  return nodes;
}

// Keep the lights on their own composited plane behind the SVG. Panning moves
// the whole plane, while a travelling glint never repaints thousands of paths.
export function illuminate(map) {
  const { state, svg, svgEl, path, view, mapPane, viewport, routeLayer, legend,
    transmissionLayer, bandState, data } = map;
  const item = ATLAS[data.marketId];
  const { width, height } = svg.viewBox.baseVal;
  const plane = h('div', { class:'geo-night-plane' });
  const field = h('div', { class:'geo-night-field', 'aria-hidden':'true' }, plane);
  mapPane.prepend(field);
  const glints = h('div', { class:'geo-glints' });
  plane.append(glints);
  const corridors = svgEl('g', { class:'geo-corridors', 'aria-hidden':'true' });
  viewport.insertBefore(corridors, routeLayer);
  const places = svgEl('g', { class:'geo-place-layer', 'aria-hidden':'true' });
  viewport.insertBefore(places, routeLayer);
  // On sparse maps, the same city names as the globe orient the reader.
  // Leave them unmarked so they cannot be mistaken for project locations.
  if (item && data.points.length <= 6) {
    for (const [location, en, zh] of item.nodes) {
      const [x,y] = map.projection(location);
      const node = svgEl('text', { class:'geo-region-label geo-place-label', x, y:y-12, 'text-anchor':'middle' });
      node.textContent = L([en, zh]);
      places.append(node);
    }
  }
  const sources = h('div', { class:'geo-light-sources' });
  const source = h('span', {});
  const caption = h('span', { class:'geo-light-caption' }, L(['Illustrative flow', '潮流示意']));
  const toggle = h('button', { type:'button', class:'geo-flow-toggle' });
  function pause(paused) {
    field.classList.toggle('is-paused', paused);
    toggle.textContent = paused ? L(['Play','播放']) : L(['Pause','暂停']);
    toggle.setAttribute('aria-label', paused
      ? L(['Play illustrative flow', '播放潮流示意']) : L(['Pause illustrative flow', '暂停潮流示意']));
  }
  toggle.addEventListener('click', () => pause(!field.classList.contains('is-paused')));
  pause(false);
  caption.append(toggle);
  sources.append(source, caption);
  mapPane.append(sources);
  const review = gridReviews[data.marketId];
  const evidence = h('div', { class:'geo-review' },
    link(review.url, L(['Grid review · ', '资料核对 · ']) + (review.checkedOn || gridReviewDate) + ' ↗'),
    h('span', {}, L(review.note)),
    ...(review.checks || []).map(([label,url]) => link(url, label + ' ↗')));
  mapPane.parentElement.after(evidence);
  backdrop(map, plane, sources).catch(() => { /* Keep the vector map. */ });

  let fit, left, top;
  function place() {
    if (!fit) return;
    const k = fit * view.zoom;
    plane.style.transform = `translate(${left + view.x * fit}px,${top + view.y * fit}px) scale(${k})`;
    plane.style.setProperty('--geo-glint-size', 1 / k);
  }
  const visible = new IntersectionObserver(([entry]) => {
    field.classList.toggle('in-view', entry.isIntersecting);
  });
  visible.observe(field);
  const resize = new ResizeObserver(([{ contentRect:box }]) => {
    if (!svg.isConnected) {
      resize.disconnect();
      visible.disconnect();
      return;
    }
    fit = Math.min(box.width / width, box.height / height);
    left = (box.width - width * fit) / 2;
    top = (box.height - height * fit) / 2;
    place();
  });
  resize.observe(svg);

  const routeKey = legend.querySelector('.geo-route-key');
  const wireKey = h('span', {}, h('i', { class:'geo-symbol wire' }), L(['Mapped line', '输电线路']));
  const areaKey = h('span', {}, h('i', { class:'geo-symbol footprint' }), L(['Market scope', '市场范围']));
  routeKey.before(wireKey, areaKey);
  const routes = data.routes.map(r => path({ type:'LineString', coordinates:r.coords }));
  const schematic = item?.manifest ? [] : item?.lines.map(coordinates =>
    path({ type:'LineString', coordinates })) || [];
  let lineCount = 0, sampled = [];
  function refresh() {
    corridors.replaceChildren();
    const lines = [...transmissionLayer.querySelectorAll('.geo-transmission-line[data-band="bulk"]')];
    const current = state.period === 'current';
    evidence.hidden = !current;
    places.style.display = current ? '' : 'none';
    const show = current && state.layers.route && schematic.length;
    const active = new Set([...routeLayer.querySelectorAll('.geo-route:not(.plan,.geo-footprint)')].map(p => p.getAttribute('d')));
    const lit = [];
    if (show) {
      for (const d of schematic) {
        if (!d || (routes.includes(d) && !active.has(d))) continue;
        if (!active.has(d)) corridors.append(svgEl('path', { class:'geo-corridor', d }));
        lit.push(d);
      }
    }
    routeKey.hidden = !active.size && !corridors.childElementCount;
    areaKey.hidden = !routeLayer.querySelector('.geo-footprint');
    wireKey.hidden = !lines.length;
    const manifest = bandState.manifest;
    source.replaceChildren();
    if (lines.length && manifest?.licence?.url) {
      source.append(link(manifest.licence.url, manifest.licence.attribution + ' · ' + manifest.fetchedAt));
      if (current) {
        if (lineCount !== lines.length) sampled = backbonePaths(transmissionLayer);
        lineCount = lines.length;
        lit.push(...sampled);
      }
    } else if (show && item.url) {
      source.append(link(item.url, L(['Corridors · ', '通道 · ']) + L(item.source)));
    }
    glints.replaceChildren(...lightSpecks(lit));
    caption.hidden = !glints.childElementCount;
  }
  refresh();
  return { refresh, place };
}
