import { geoEquirectangular,geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import topology from 'world-atlas/countries-110m.json';
import { L } from '../app/i18n.js';
import { h } from '../utils/dom.js';
const CENTRES={DE:[10,51],GB:[-2,54],IT:[12,42],IE:[-8,53],FI:[26,64],PL:[20,52],RO:[25,46],ES:[-4,40],PT:[-8,40],GR:[23,39],CL:[-71,-30],SA:[45,24],'AU-NEM':[145,-28],'AU-WA':[118,-27],EU:[7,47],US:[-99,39],JP:[138,37],CA:[-105,57],NZ:[173,-41],KZ:[67,48],NL:[5,52],SE:[16,62],DK:[9.5,56.1],FR:[2.4,46.6],CD:[23,-3],MX:[-102,24],CN:[104,35],HR:[16,45],TR:[35,39]};
// The satellite composite is equirectangular. Fit its edges to the same
// projection as the national outlines, even after changing the SVG viewBox.
const NS = 'http://www.w3.org/2000/svg';
const project = geoEquirectangular().scale(900 / (2 * Math.PI)).translate([450,225]);
const shape = geoPath(project);
const coastlines = feature(topology,topology.objects.countries).features.map(shape);
function graphic(tag, attrs, ...children) {
  const node = document.createElementNS(NS,tag);
  for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
  node.append(...children);
  return node;
}

export function renderPolicyMap(parent,{jurisdictions,selected,scope,onSelect}){
  const svg = graphic('svg',{
    role:'group',viewBox:'0 0 900 450',
    'aria-label':L(['Global intelligence coverage. Select a location or use the region buttons below.','全球情报覆盖。选择地图上的标记或下方地区按钮。']),
  });
  svg.append(graphic('g',{'aria-hidden':'true'},
    graphic('image',{href:'/orbit/night.jpg',width:900,height:450,class:'policy-night-layer'}),
    ...coastlines.map(d=>graphic('path',{d,class:'policy-land'}))));
  const home = [selected,scope].find(id=>Object.hasOwn(CENTRES,id));
  const focus = home ? project(CENTRES[home]) : project([14,42]);
  const start = home && jurisdictions.find(j=>j.id===home);
  const describe = row => L(row.label)+' · '+(row.pendingCount ? row.pendingCount+' '+L(['awaiting review','条待审']) :
    row.policyCount+' '+L(['policy','条政策'])+' / '+row.newsCount+' '+L(['news','条新闻'])+
    (row.observationCount ? ' / '+row.observationCount+' '+L(['observations','条观察']) : ''));
  const hint = start ? describe(start) : L(['Select a region to filter','选择区域筛选']);
  const caption = h('span',{class:'policy-map-caption'},hint);
  const pins=[];
  const dots = jurisdictions.filter(row=>Object.hasOwn(CENTRES,row.id)&&(row.count||row.id===selected));
  // Draw the selected point last so that other European markers cannot obscure it.
  for(const row of dots.sort((a,b)=>Number(a.id===selected)-Number(b.id===selected))){
    const [x,y]=project(CENTRES[row.id]);
    const label=describe(row);
    const pin=graphic('g',{
      class:'policy-pin'+(selected===row.id?' is-selected':'')+(row.count?' is-covered':''),
      role:'button',tabindex:'0','data-map-jurisdiction':row.id,
      'aria-pressed':String(selected===row.id),'aria-label':label,
    },graphic('circle',{r:12,class:'intelligence-map-hit'}));
    if(row.newsCount)pin.append(graphic('circle',{r:7.5,class:'intelligence-map-news'}));
    if(row.policyCount||!row.count)pin.append(graphic('circle',{r:4.7,class:row.policyCount?'intelligence-map-policy':'intelligence-map-empty'}));
    if(row.observationCount||row.pendingCount)pin.append(graphic('path',{
      d:'M0 -5 L5 0 L0 5 L-5 0 Z',transform:row.policyCount||row.newsCount?'translate(7 -7)':'',class:'intelligence-map-note'}));
    for(const event of ['pointerenter','focus'])pin.addEventListener(event,()=>{caption.textContent=label;});
    for(const event of ['pointerleave','blur'])pin.addEventListener(event,()=>{caption.textContent=hint;});
    pin.addEventListener('click',()=>onSelect(row.id));
    pin.addEventListener('keydown',event=>{
      if(event.key==='Enter'||event.key===' '){event.preventDefault();onSelect(row.id);}
    });
    svg.append(pin);
    pins.push({pin,x,y});
  }
  let zoom=1, target=1, frame;
  function draw(value){
    zoom=value;
    const w=900/value, height=450/value;
    const left=Math.max(0,Math.min(900-w,focus[0]-w/2));
    const top=Math.max(0,Math.min(450-height,focus[1]-height/2));
    svg.setAttribute('viewBox',[left,top,w,height].join(' '));
    for(const {pin,x,y} of pins){
      pin.setAttribute('transform',`translate(${x} ${y}) scale(${1/value})`);
      pin.style.visibility=x<left||x>left+w||y<top||y>top+height?'hidden':'';
    }
  }
  function changeZoom(next){
    target=Math.min(4,Math.max(1,next));
    zoomIn.disabled=target===4;
    zoomOut.disabled=target===1;
    cancelAnimationFrame(frame);
    if(target===zoom||matchMedia('(prefers-reduced-motion: reduce)').matches)return draw(target);
    const from=zoom, startAt=performance.now();
    function step(time){
      if(!parent.isConnected)return;
      const t=Math.max(0,Math.min(1,(time-startAt)/480));
      draw(from+(target-from)*(t*t*(3-2*t)));
      if(t<1)frame=requestAnimationFrame(step);
    }
    frame=requestAnimationFrame(step);
  }
  const zoomIn=h('button',{type:'button','aria-label':L(['Zoom in','放大地图']),onclick:()=>changeZoom(target*2)},'+');
  const zoomOut=h('button',{type:'button','aria-label':L(['Zoom out','缩小地图']),onclick:()=>changeZoom(target/2)},'−');
  parent.replaceChildren(svg,h('div',{class:'intelligence-map-controls'},caption,zoomIn,zoomOut,
    h('button',{type:'button',onclick:()=>changeZoom(1)},L(['World view','全球视图']))));
  draw(1);
  changeZoom(home ? 4 : 1);
}
