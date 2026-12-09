import {chartArtwork, stellarRegion, starAppearance} from './hr-chart-style.js?v=20261201-layout2';
import {evolutionTrack, starWikipedia, clusterAtAge, clusterEpochs, clusterStarCount, evolutionSourceLinks} from './hr-evolution.js?v=20261208-regulus-bellatrix';

const namedStars = [
  {name: "Solen", t: 5772, l: 1, spec: "G2 V", group: "main", source: "types-of-stars"},
  {name: "TW Hydrae", t: 4000, l: 0.25, spec: "K7", group: "pre", sourceUrl: "https://www.aanda.org/articles/aa/full_html/2014/04/aa22961-13/aa22961-13.html"},
  {name: "Sirius A", t: 9850, l: 24.7, spec: "A1 V", group: "main", source: "sirius"},
  {name: "Sirius B", t: 25000, l: 0.0245, spec: "DA2", group: "white", source: "sirius"},
  {name: "Procyon A", t: 6530, l: 6.93, spec: "F5 IV-V", group: "subgiant", source: "procyon"},
  {name: "Procyon B", t: 7740, l: 0.00049, spec: "DQZ", group: "white", source: "procyon"},
  {name: "Proxima Centauri", t: 2990, l: 0.00157, spec: "M5.5 Ve", group: "main", source: "alpha-centauri"},
  {name: "Alfa Centauri A", t: 5800, l: 1.51, spec: "G2 V", group: "main", source: "alpha-centauri"},
  {name: "Alfa Centauri B", t: 5210, l: 0.498, spec: "K1 V", group: "main", source: "alpha-centauri"},
  {name: "Barnards stjerne", t: 3200, l: 0.0034, spec: "M4 V", group: "main", source: "barnards-star"},
  {name: "Wolf 359", t: 2800, l: 0.0014, spec: "M6.5 Ve", group: "main", source: "wolf-359"},
  {name: "Tau Ceti", t: 5320, l: 0.488, spec: "G8 V", group: "main", source: "tau-ceti"},
  {name: "Epsilon Eridani", t: 5080, l: 0.34, spec: "K2 V", group: "main", source: "epsilon-eridani-ran"},
  {name: "Vega", t: 9600, l: 40.1, spec: "A0 V", group: "main", source: "vega"},
  {name: "Altair", t: 7700, l: 10.6, spec: "A7 V", group: "main", source: "altair"},
  {name: "Fomalhaut", t: 8590, l: 16.6, spec: "A4 V", group: "main", source: "fomalhaut"},
  {name: "Regulus A", t: 12600, l: 341, spec: "B7 V", group: "main", sourceUrl: "https://doi.org/10.1088/0004-637X/732/2/68"},
  {name: "Haedus", t: 17200, l: 955, spec: "B3 V", group: "main", source: "haedus-eta-aurigae"},
  {name: "Spica B", t: 20900, l: 2250, spec: "B2 V", group: "main", source: "spica"},
  {name: "Bellatrix", t: 21750, l: 7100, spec: "B2 III", group: "main", sourceUrl: "https://stars.astro.illinois.edu/sow/bellatrix.html"},
  {name: "Spica A", t: 25300, l: 20500, spec: "B1 III-IV", group: "giant", source: "spica"},
  {name: "Arcturus", t: 4290, l: 180, spec: "K1.5 III", group: "giant", source: "arcturus"},
  {name: "Pollux", t: 4670, l: 43, spec: "K0 IIIb", group: "giant", source: "pollux"},
  {name: "Aldebaran", t: 3900, l: 439, spec: "K5 III", group: "giant", source: "aldebaran"},
  {name: "Capella Aa", t: 4970, l: 78.7, spec: "G8 III", group: "giant", source: "capella"},
  {name: "Capella Ab", t: 5730, l: 72.7, spec: "G0 III", group: "giant", source: "capella"},
  {name: "Rigel", t: 12100, l: 120000, spec: "B8 Ia", group: "super", source: "rigel"},
  {name: "Betelgeuse", t: 3650, l: 85000, spec: "M1-2 Ia-ab", group: "super", source: "betelgeuse"},
  {name: "Antares A", t: 3660, l: 76000, spec: "M1.5 Iab", group: "super", source: "antares"},
  {name: "Deneb", t: 8530, l: 196000, spec: "A2 Ia", group: "super", source: "deneb"},
  {name: "Naos", t: 40000, l: 813000, spec: "O4 If(n)p", group: "super", source: "naos"}
];

// Syntetisk undervisningsutvalg. Antallet stjerner i hver gruppe er valgt for lesbarhet.
// Hovedseriens avrundede holdepunkter bygger på Pecaut & Mamajeks temperatursekvens:
// https://www.pas.rochester.edu/~emamajek/EEM_dwarf_UBVIJHK_colors_Teff.txt
const { population, hrRegions } = (() => {
  const stars = [];
  const regions = [];
  let seed = 314159265;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed + 0.5) / 4294967296;
  }
  function normal() {
    return Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
  }
  // Each anchor is [effective temperature in K, log10(L/Lsun)].
  const main = [[2500,-3.40],[2800,-3.00],[3100,-2.55],[3250,-2.15],
    [3450,-1.70],[3700,-1.28],[4100,-0.94],[4700,-0.62],[5270,-0.34],
    [5772,0],[6500,0.53],[7400,0.89],[8500,1.20],[9700,1.58],
    [14500,2.50],[20500,3.4],[31400,4.65],[44000,5.76]];
  const giant = [[3300,3.33],[3500,3.06],[3800,2.63],[4100,2.22],
    [4400,1.90],[4750,1.65],[5050,1.48],[5300,1.33],[5600,1.20]];
  const supergiant = [[3350,4.69],[3700,4.91],[4500,4.76],[6500,4.65],
    [9500,4.69],[15000,4.87],[23500,5.13],[30000,5.38]];
  const white = [4800,6500,9000,13500,21000,36000].map(t =>
    [t, Math.log10(0.0125 ** 2 * (t / 5772) ** 4)]);

  function interpolate(anchors, t) {
    const end = anchors.findIndex(anchor => anchor[0] >= t);
    if (end <= 0) return anchors[end === 0 ? 0 : anchors.length - 1][1];
    const [t0, l0] = anchors[end - 1];
    const [t1, l1] = anchors[end];
    return l0 + (l1 - l0) * Math.log(t / t0) / Math.log(t1 / t0);
  }
  function logBetween(low, high, u) {
    return low * (high / low) ** u;
  }
  function fillBand(group, anchors, count, sampleT, width, label) {
    for (let i = 0; i < count; i++) {
      const t = sampleT();
      const offset = Math.max(-2.65, Math.min(2.65, normal())) * width(t);
      stars.push({t, l: 10 ** (interpolate(anchors,t) + offset), group});
    }
    const edge = sign => anchors.map(([t, logL]) =>
      [t, 10 ** (logL + sign * 2.4 * width(t))]);
    regions.push({group, polygon: [...edge(1), ...edge(-1).reverse()], label});
  }
  fillBand('main', main, 1090, () => {
    // Include hot, short-lived stars for teaching, with more points towards cooler stars.
    const u = random();
    if (u < 0.54) return logBetween(2500,6000,random());
    if (u < 0.85) return logBetween(5500,16500,random());
    return logBetween(14500,44000,random());
  }, t => t < 4000 ? 0.16 : 0.13, [8400,15]);
  fillBand('giant', giant, 220, () => {
    // A concentration near the red clump, plus a sparser upper red-giant branch.
    if (random() < 0.40) return Math.max(4050,Math.min(5250,4750 + 180 * normal()));
    return logBetween(3300,5600,random());
  }, () => 0.18, [4020,190]);
  fillBand('super', supergiant, 94, () => {
    if (random() < 0.34) return logBetween(3350,4300,random());
    return logBetween(3600,30000,random());
  }, () => 0.28, [7500,48000]);
  fillBand('white', white, 190, () => logBetween(4800,36000,random() ** 1.35),
    () => 0.15, [12500,0.0035]);
  return {population: stars, hrRegions: regions};
})();

const root = document.getElementById('of-hr');
const byId = id => document.getElementById(id);
const svg = byId('hr-svg');
const wrap = byId('hr-plotwrap');
const picker = byId('hr-picker');
const tooltip = byId('hr-tip');
const controls = Object.fromEntries(['regions','radii','sizes','labels','grid','scale','units','area','colour','field','named'].map(k => [k,byId('hr-'+k)]));
const groupInfo = {
  main: ['Hovedserien','Hovedseriestjerne','#a9b9fc'],
  giant: ['Kjemper','Kjempe','#ffc184'],
  super: ['Superkjemper','Superkjempe','#fc98ab'],
  white: ['Hvite dverger','Hvit dverg','#8fd8ef'],
  subgiant: ['Underkjemper','Underkjempe','#c9a9f4'],
  pre: ['Før hovedserien','Før hovedserien','#e8b3a8']
};
const spectrum = [
  ['O',50000,30000,'#708ce0'],['B',30000,10000,'#84a3de'],
  ['A',10000,7500,'#a9bdd9'],['F',7500,6000,'#c5c3a7'],
  ['G',6000,5200,'#dcaf62'],['K',5200,3700,'#da965a'],['M',3700,2400,'#c7715d']
];
const priority = ['Solen','Sirius B','Betelgeuse','Rigel','Proxima Centauri','Sirius A','Aldebaran','Deneb','Naos','TW Hydrae','Procyon B','Vega','Arcturus','Bellatrix','Regulus A','Spica B','Altair'];
const namedByName = new Map(namedStars.map(s => [s.name,s]));
const fmt = (n,d=3) => new Intl.NumberFormat('nb-NO',{maximumSignificantDigits:d}).format(n);
const temperatureText = n => Math.round(n).toLocaleString('nb-NO');
const symbols = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const power = n => '10'+String(n).split('').map(d => d==='-'?'⁻':symbols[Number(d)]).join('');
const lightGroupColours = {main:'#445da3',giant:'#a65617',super:'#ae3856',white:'#187497',subgiant:'#78518c',pre:'#925446'};
const groupColour = (group,light) => light ? lightGroupColours[group] : groupInfo[group][2];
function pointColour(star,light){
  if(controls.colour.value==='group')return groupColour(star.group,light);
  if(controls.colour.value==='mono')return light?'#68538f':'#d9d1fc';
  return starAppearance(star.t,light);
}
const radius = (t,l) => Math.sqrt(l) * (5772/t)**2;
const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
const markerRadius = star => 2 + 13 * clamp((Math.log10(radius(star.t,star.l))+2)/5,0,1);
const solarWatts = 3.828e26;
const sunSource = 'https://www.iau.org/common/Uploaded%20files/IAUGA2015-Resolution-B3-recommended-nominal-conversion.pdf';
const T_HOT=50000, T_COOL=2400, L_HIGH=1e6, L_LOW=1e-5;
const domains = {
  all: [T_HOT,T_COOL,L_LOW,L_HIGH],
  main: [T_HOT,T_COOL,L_LOW,L_HIGH],
  giant: [30000,2800,1,1e5],
  super: [T_HOT,2800,1000,L_HIGH],
  white: [T_HOT,4000,L_LOW,1],
  subgiant: [10000,3500,.3,100]
};
let selected=namedByName.get('Solen'), geometry, screenPoints=[];
let fieldSelection=selected, track=null, clusterMode=false;
const ageSlider=byId('hr-cluster-age');
const ageOutput=byId('hr-cluster-time');
const clusterNote=byId('hr-cluster-note');
const playButton=byId('hr-cluster-play');
const ageMin=clusterEpochs[0].years;
const ageMax=clusterEpochs.at(-1).years;
const ageAtStep=step=>ageMin*(ageMax/ageMin)**(step/1000);
const stepAtAge=age=>Math.round(1000*Math.log(age/ageMin)/Math.log(ageMax/ageMin));
let clusterAge=ageMin, playbackFrame=0;
let model=null;

function makeScale(domain,range,logarithmic) {
  const transform = logarithmic ? Math.log : x => x;
  const undo = logarithmic ? Math.exp : x => x;
  const [a,b]=domain.map(transform),[c,d]=range;
  const scale = x => c+(d-c)*(transform(x)-a)/(b-a);
  scale.invert = y => undo(a+(b-a)*(y-c)/(d-c));
  return scale;
}
function setReadout(){
  const hasName = Boolean(selected && selected.name);
  picker.value = hasName ? selected.name : '';
  byId('hr-selected').textContent = selected ? selected.name || (selected.group?'Simulert stjerne':'Tenkt stjerne') : 'Velg et punkt';
  byId('hr-type').textContent = !selected ? 'Klikk i diagrammet' : selected.group ? [groupInfo[selected.group][1],selected.spec].filter(Boolean).join(' · ') : 'Avlest i diagrammet';
  byId('hr-temperature').textContent = selected ? temperatureText(selected.t)+' K' : '–';
  byId('hr-luminosity').textContent = selected ? fmt(selected.l)+' L☉' : '–';
  byId('hr-radius').textContent = selected ? fmt(radius(selected.t,selected.l))+' R☉' : '–';
  byId('hr-sourcewrap').hidden = !hasName;
  byId('hr-star-actions').hidden = !hasName;
  if(hasName){
    const wiki = byId('hr-wikipedia');
    wiki.href = starWikipedia(selected);
    wiki.setAttribute('aria-label',selected.name+' på Wikipedia');
    const source = byId('hr-source');
    source.textContent = 'Stjernedata for '+selected.name;
    source.href = selected.sourceUrl ?? (selected.name==='Solen' ? sunSource : 'https://www.star-facts.com/'+selected.source+'/');
  }
}
function setTrack(next){
  track=next;
  byId('hr-track-info').hidden=!track;
  byId('hr-evolution').textContent=track?'Skjul utvikling':'Vis utvikling';
  byId('hr-evolution').setAttribute('aria-expanded',String(Boolean(track)));
  if(!track)return;
  byId('hr-track-note').textContent=track.note;
  const detail=byId('hr-track-detail');
  detail.textContent=track.detail||'';
  detail.hidden=!track.detail;
  const stages=track.points.flatMap(({phase},index)=>{
    const isCurrent=index===track.current;
    if(!phase && !isCurrent)return [];
    const item=document.createElement('li');
    item.textContent=isCurrent?'Nå':phase;
    if(isCurrent)item.setAttribute('aria-current','step');
    return [item];
  });
  byId('hr-stages').replaceChildren(...stages);
}
function selectStar(next){
  if(selected!==next)setTrack(null);
  selected=next;
  setReadout();
}
function inArea(star){return clusterMode||controls.area.value==='all'||star.group===controls.area.value;}
function clearHiddenSelection(){
  if(!selected)return;
  const invalidLogValue=selected.l<=0 && controls.scale.checked;
  if(invalidLogValue || (selected.group && !inArea(selected)) || (selected.name && !controls.named.checked) || (!clusterMode && !selected.name && selected.group && !controls.field.checked))selectStar(null);
}
function syncControls(){
  controls.labels.disabled=clusterMode||!controls.named.checked;
  if(!controls.scale.checked && controls.units.value==='mag')controls.units.value='solar';
  controls.units.querySelector('[value="mag"]').disabled=!controls.scale.checked;
  byId('hr-axisnote').hidden=controls.units.value!=='mag';
  byId('hr-size-legend').hidden=!controls.sizes.checked;
}
// The live view and printable SVG use the same artwork, typography and controls.
function chartStyles(light){
  const colors=light?{
    grid:'#cbd2de',axis:'#737f92',ink:'#1c273b',muted:'#46566b',halo:'#f6f7fa',
    region:'#35465a',radius:'#7e521e',ring:'#9b5310',outline:'#465168',past:'#3a5d9b',next:'#994910'
  }:{
    grid:'#334362',axis:'#60708c',ink:'#eff5ff',muted:'#bac9df',halo:'#10182c',
    region:'#d7def2',radius:'#e9cca0',ring:'#ffe2a3',outline:'#edf5ff',past:'#bad0ff',next:'#ffd99a'
  };
  return `<style>
    .hr-chart[data-theme="${light?'light':'dark'}"]{${Object.entries(colors).map(([key,value])=>'--chart-'+key+':'+value).join(';')}}
    .hr-chart text{font:12px Inter,system-ui,sans-serif;fill:var(--chart-ink);user-select:none;pointer-events:none}
    .hr-chart .hr-tick{fill:var(--chart-muted)}
    .hr-chart .hr-axis{font-weight:650}
    .hr-chart .hr-sp{fill:#111726;font-weight:750}
    .hr-chart .hr-annotation{paint-order:stroke fill;stroke:var(--chart-halo);stroke-width:3.5px;stroke-linejoin:round}
    .hr-chart .hr-regionname{fill:var(--chart-region);font-style:italic;font-weight:650;letter-spacing:.04em}
    .hr-chart .hr-rlabel{font-size:11px;fill:var(--chart-radius)}
    .hr-chart .hr-phase-label{font-size:11px;fill:var(--chart-next);font-weight:650}
    .hr-chart .hr-ring{fill:none;stroke:var(--chart-ring);stroke-width:1.8}
  </style>`;
}
function draw(){
  const bounds=wrap.getBoundingClientRect();
  if(!bounds.width||!bounds.height)return;
  const w=Math.max(240,Math.round(bounds.width)),h=Math.max(160,Math.round(bounds.height));
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  svg.dataset.theme=root.dataset.theme;
  svg.innerHTML=renderChart(w,h,root.dataset.theme==='light',true);
}
function renderChart(w,h,light,live=false){
  let [hot,cool,minL,maxL]=domains[clusterMode?'all':controls.area.value];
  if(track){
    hot=Math.max(hot,...track.points.map(point=>point.t*1.07));
    cool=Math.min(cool,...track.points.map(point=>point.t*.95));
    minL=Math.min(minL,...track.points.map(point=>point.l*.85));
    maxL=Math.max(maxL,...track.points.map(point=>point.l*1.2));
  }
  const axis=controls.units.value;
  const logLuminosity=controls.scale.checked;
  const left=!logLuminosity?(w<450?75:91):w<450?49:64, right=w-15, top=43, bottom=h-43;
  const X=makeScale([hot,cool],[left,right],true);
  // Magnitude is already logarithmic in L, including negative magnitude values.
  // Mapping positive L with a log transform preserves its usual brighter-at-top direction.
  const Y=makeScale([logLuminosity?minL:0,maxL],[bottom,top],logLuminosity);
  if(live){geometry={w,h,left,right,top,bottom,X,Y};screenPoints=[];}
  const c = v=>Number(v.toFixed(2));
  const line=(x1,y1,x2,y2,stroke,extra='')=>'<line x1="'+c(x1)+'" y1="'+c(y1)+'" x2="'+c(x2)+'" y2="'+c(y2)+'" stroke="'+stroke+'" '+extra+'/>';
  const rect=(x,y,rw,rh,attrs)=>'<rect x="'+c(x)+'" y="'+c(y)+'" width="'+c(rw)+'" height="'+c(rh)+'" '+attrs+'/>';
  const txt=(x,y,s,cl='',anchor='middle',attrs='')=>'<text x="'+c(x)+'" y="'+c(y)+'" text-anchor="'+anchor+'" class="'+cl+'" '+attrs+'>'+s+'</text>';
  const dot=(x,y,r,attrs)=>'<circle cx="'+c(x)+'" cy="'+c(y)+'" r="'+r+'" '+attrs+'/>';
  const chart=[], grid=[], regions=[], fields=[], markups=[], annotations=[], occupied=[];
  const inFrame=(x,y,margin=0)=>x>=left+margin && x<=right-margin && y>=top+margin && y<=bottom-margin;
  const boxesTouch=(a,b)=>a.x<b.x+b.w+3 && a.x+a.w+3>b.x && a.y<b.y+b.h+2 && a.y+a.h+2>b.y;
  function placeLabel(s,px,py,offsets,cls){
    const sw=[...s].reduce((n,ch)=>n+('ilI t.,'.includes(ch)?3.5:'MWm'.includes(ch)?9:6.6),0)+2;
    for(const [dx,dy,anchor] of offsets){
      const x=px+dx,y=py+dy, x0=anchor==='middle'?x-sw/2:anchor==='end'?x-sw:x;
      const box={x:x0,y:y-10,w:sw,h:13};
      if(!inFrame(x0,box.y,1)||!inFrame(x0+sw,box.y+box.h,1)||occupied.some(other=>boxesTouch(box,other)))continue;
      occupied.push(box);
      annotations.push(txt(x,y,s,'hr-annotation '+cls,anchor));return true;
    }
    return false;
  }
  if(live){svg.dataset.xScale='log';svg.dataset.yScale=logLuminosity?'log':'linear';}
  chart.push(chartStyles(light));
  chart.push('<title>Hertzsprung–Russell-diagram</title><desc>Temperaturen avtar mot høyre på en logaritmisk skala. Luminositeten øker oppover. Velg en kjent stjerne fra listen, eller klikk i diagrammet.</desc>');
  chart.push(chartArtwork({w,h,left,right,top,bottom},light));
  chart.push('<defs><clipPath id="hr-clip">'+rect(left,top,right-left,bottom-top,'rx="8"')+'</clipPath><clipPath id="hr-spectrum-clip">'+rect(left,17,right-left,19,'rx="4"')+'</clipPath><marker id="hr-track-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1 L 8 5 L 1 9" fill="none" stroke="var(--chart-next)" stroke-width="1.5"/></marker><radialGradient id="hr-star-shade" cx=".32" cy=".28" r=".78"><stop stop-color="#fff" stop-opacity=".62"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#050915" stop-opacity=".68"/></radialGradient></defs>');
  chart.push(txt(left,12,'Spektralklasse','hr-tick','start'));
  let lastClassX=-Infinity;
  for(const [sp,upper,lower,col] of spectrum){
    const xa=clamp(X(sp==='O'?Math.max(hot,upper):upper),left,right);
    const xb=clamp(X(sp==='M'?Math.min(cool,lower):lower),left,right);
    const mid=(xa+xb)/2;
    if(xb-xa<.1)continue;
    chart.push(rect(xa,17,xb-xa,19,'fill="'+col+'" clip-path="url(#hr-spectrum-clip)"'));
    if(mid-lastClassX>12 && xb-xa>10) {chart.push(txt(mid,32,sp,'hr-sp'));lastClassX=mid;}
  }
  const temperatures=[2500,3000,3500,4000,4500,5000,5500,6000,7500,10000,15000,20000,30000,40000,50000,75000,100000,150000];
  const temperatureTicks=temperatures.filter(t=>t>=cool&&t<=hot).map(t=>{
    const x=X(t), label=temperatureText(t), width=label.length*7;
    const anchor=x+width/2>w-2?'end':'middle';
    const start=anchor==='end'?x-width:x-width/2;
    return {t,x,label,anchor,start,end:start+width};
  });
  // Reserve the hottest label and fit the rest from the cool end of the axis.
  const hottestTick=temperatureTicks.pop();
  const xTicks=hottestTick?[hottestTick]:[];
  let nextLabelStart=Infinity;
  for(const tick of temperatureTicks){
    if(tick.start<hottestTick.end+6||tick.end>nextLabelStart-6)continue;
    xTicks.push(tick);
    nextLabelStart=tick.start;
  }
  for(const {t,x,label,anchor} of xTicks){
    if(controls.grid.checked)grid.push(line(x,top,x,bottom,'var(--chart-grid)'));
    chart.push(line(x,bottom,x,bottom+4,'var(--chart-axis)'));
    chart.push(txt(x,bottom+17,label,'hr-tick',anchor,'data-temperature-tick="'+t+'"'));
  }
  const yTicks=[];
  if(axis==='mag'){
    for(let m=-12;m<=18;m+=2) yTicks.push([10**((4.74-m)/2.5),String(m).replace('-','−')]);
  }else if(!logLuminosity){
    // Work in solar units for the geometry. W only changes tick labels.
    const intervals=Math.max(2,Math.min(6,Math.floor((bottom-top)/60)));
    for(let i=0;i<=intervals;i++){
      const l=maxL*i/intervals;
      const value=axis==='watts'?l*solarWatts:l;
      const exponent=value>0?Math.floor(Math.log10(value)):0;
      const scientific=fmt(value/10**exponent,2)+' × '+power(exponent);
      yTicks.push([l,value===0?'0':axis==='watts'||value>=1e4?scientific:fmt(value,2)]);
    }
  }else if(axis==='watts'){
    for(let p=Math.ceil(Math.log10(minL*solarWatts));p<=Math.floor(Math.log10(maxL*solarWatts));p++)yTicks.push([10**p/solarWatts,power(p)]);
  }else{
    for(let p=Math.ceil(Math.log10(minL));p<=Math.floor(Math.log10(maxL));p++)yTicks.push([10**p,p===0?'1':power(p)]);
  }
  let lastTickY=-Infinity;
  yTicks.sort((a,b)=>Y(a[0])-Y(b[0]));
  for(const [l,label] of yTicks){
    const y=Y(l);if(y<top-.001||y>bottom+.001)continue;
    if(y-lastTickY<25)continue;
    lastTickY=y;
    if(controls.grid.checked)grid.push(line(left,y,right,y,'var(--chart-grid)'));
    chart.push(line(left-4,y,left,y,'var(--chart-axis)'));chart.push(txt(left-7,y+4,label,'hr-tick','end'));
  }
  const yTitle=axis==='solar'?'Luminositet (L☉)':axis==='watts'?'Utstrålt effekt (W)':'Absolutt bolometrisk magnitude';
  const midY=(top+bottom)/2;
  chart.push(txt(13,midY,yTitle,'hr-axis axis-title','middle','data-axis="y" transform="rotate(-90 13 '+c(midY)+')"'));
  chart.push(txt((left+right)/2,h-5,'Effektiv temperatur (K, logaritmisk skala)','hr-axis axis-title','middle','data-axis="x"'));
  if(controls.regions.checked){
    for(const region of hrRegions){
      if(!inArea(region))continue;
      regions.push(stellarRegion(region,X,Y,light));
    }
  }
  const visibleNamed=!clusterMode&&controls.named.checked?namedStars.filter(inArea):[];
  const visibleField=!clusterMode&&controls.field.checked?population.filter(inArea):[];
  if(live){
    const legend=controls.colour.value==='group'?Object.keys(groupInfo)
      .filter(key=>inArea({group:key}) && (key!=='pre'||clusterMode||visibleNamed.some(star=>star.group==='pre')))
      .map(key=>'<span><i style="background:'+groupColour(key,light)+'"></i>'+groupInfo[key][0]+'</span>').join('')
      :'';
    const legendBar=byId('hr-legend');
    legendBar.hidden=!legend;
    if(legendBar.innerHTML!==legend)legendBar.innerHTML=legend;
  }
  if(visibleField.length && controls.sizes.checked){
    const representative=visibleField.filter((_,index)=>index%12===0);
    for(const star of representative.sort((a,b)=>markerRadius(b)-markerRadius(a))){
      const x=X(star.t),y=Y(star.l),r=markerRadius(star);
      if(live&&inFrame(x,y))screenPoints.push({x,y,r,star});
      fields.push(dot(x,y,r,'data-field="true" fill="'+pointColour(star,light)+'" opacity=".35"'));
    }
  }else if(visibleField.length){
    const grouped=new Map();
    for(const star of visibleField){
      const x=X(star.t),y=Y(star.l);
      const col=pointColour({...star,t:Math.exp(Math.round(Math.log(star.t)*24)/24)},light);
      if(!grouped.has(col))grouped.set(col,[]);
      grouped.get(col).push('M'+c(x)+','+c(y)+'h.01');
      if(live&&inFrame(x,y))screenPoints.push({x,y,r:1.5,star});
    }
    for(const [col,path] of grouped)fields.push('<path data-field="true" d="'+path.join(' ')+'" fill="none" stroke="'+col+'" stroke-width="'+(w<450?1.8:2.2)+'" stroke-linecap="round" opacity="'+(track?'.26':light?'.84':'.68')+'"/>');
  }
  const radii=[];
  if(controls.radii.checked){
    for(const r of [.001,.01,.1,1,10,100,1000]){
      const low=Math.max(cool,logLuminosity?5772*(minL/(r*r))**.25:cool);
      const high=Math.min(hot,5772*(maxL/(r*r))**.25);
      if(low>=high)continue;
      const curve=[];
      for(let i=0;i<=55;i++){
        const t=high*(low/high)**(i/55);curve.push(c(X(t))+','+c(Y(r*r*(t/5772)**4)));
      }
      radii.push('<polyline data-radius="'+r+'" points="'+curve.join(' ')+'" fill="none" stroke="var(--chart-radius)" stroke-opacity=".68" stroke-width="1" stroke-dasharray="4 4"/>');
      const rtxt=fmt(r)+' R☉';
      for(const u of [.18,.63,.36,.78]){
        const t=high*(low/high)**u;
        if(placeLabel(rtxt,X(t),Y(r*r*(t/5772)**4),[[0,-4,'middle'],[0,12,'middle']],'hr-rlabel'))break;
      }
    }
  }
  function drawStar(star,marked=false){
    const x=X(star.t),y=Y(star.l);
    const r=controls.sizes.checked?markerRadius(star):marked?4.1:2.25;
    if(!inFrame(x,y))return;
    if(live)screenPoints.push({x,y,r,star});
    const hook=marked?'data-star="'+star.name+'"':'data-cluster-star="'+star.id+'"';
    const opacity=marked?(track&&star!==selected?'.43':'1'):(star.opacity??1);
    markups.push(dot(x,y,r,hook+' fill="'+pointColour(star,light)+'" stroke="var(--chart-outline)" stroke-opacity="'+(marked?'.83':'.24')+'" stroke-width=".8" opacity="'+opacity+'"'));
    if(controls.sizes.checked && r>4)markups.push(dot(x,y,r,'fill="url(#hr-star-shade)" opacity="'+opacity+'"'));
  }
  const starLayer=clusterMode?model.stars:visibleNamed;
  const orderedStars=controls.sizes.checked?[...starLayer].sort((a,b)=>markerRadius(b)-markerRadius(a)):starLayer;
  for(const star of orderedStars)drawStar(star,!clusterMode);

  const trackLines=[];
  if(track){
    const [past,next]=[track.points.slice(0,track.current+1),track.points.slice(track.current)];
    for(const [points,kind,stroke] of [[past,'past','var(--chart-past)'],[next,'future','var(--chart-next)']]){
      if(points.length<2)continue;
      const coordinates=points.map(({t,l})=>c(X(t))+','+c(Y(l)));
      const path='M'+coordinates.join(' L');
      const dash=kind==='past'?' stroke-dasharray="5 4"':' marker-end="url(#hr-track-arrow)"';
      trackLines.push('<path d="'+path+'" fill="none" stroke="var(--chart-halo)" stroke-width="5" stroke-linejoin="round"/>');
      trackLines.push('<path data-track="'+kind+'" d="'+path+'" fill="none" stroke="'+stroke+'" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"'+dash+'/>');
    }
    let stage=0;
    track.points.forEach(({t,l,phase},index)=>{
      if(index===track.current){stage++;return;}
      if(!phase)return;
      stage++;
      const x=X(t),y=Y(l);
      trackLines.push(dot(x,y,2.9,'fill="var(--chart-halo)" stroke="'+(index<track.current?'var(--chart-past)':'var(--chart-next)')+'" stroke-width="1.4"'));
      placeLabel(String(stage),x,y,[[7,-6,'start'],[-7,11,'end'],[7,13,'start']],'hr-phase-label');
    });
  }
  const preferred=[selected?.name,...priority,...visibleNamed.map(s=>s.name)].filter(Boolean);
  const starOffsets=[[7,-6,'start'],[7,14,'start'],[-7,-6,'end'],[-7,14,'end'],[0,-10,'middle'],[0,19,'middle']];
  function starLabel(name){
    if(!controls.labels.checked || !controls.named.checked)return false;
    const s=namedByName.get(name);
    if(!s || !inArea(s))return false;
    const distance=controls.sizes.checked?markerRadius(s):0;
    const offsets=starOffsets.map(([dx,dy,anchor])=>[dx+Math.sign(dx)*distance,dy+Math.sign(dy)*distance*.4,anchor]);
    return placeLabel(name,X(s.t),Y(s.l),offsets,'hr-starname');
  }
  if(selected?.name){
    starLabel(selected.name);
    if(track)placeLabel('Nå',X(selected.t),Y(selected.l),[[9,15,'start'],[-9,-9,'end'],[0,20,'middle']],'hr-phase-label');
  }
  if(controls.regions.checked){
    for(const reg of hrRegions){
      if(!inArea(reg))continue;
      const [t,l]=reg.label;
      placeLabel(groupInfo[reg.group][0],X(t),Y(l),[[0,-13,'middle'],[0,19,'middle'],[-5,-4,'end'],[5,-4,'start'],[0,3,'middle']],'hr-regionname');
    }
  }
  if(visibleNamed.length && !track && controls.labels.checked){
    const limit=w<450?4:w<650?9:16;
    let labelled=selected?.name?1:0;
    for(const n of new Set(preferred)){
      if(n!==selected?.name && labelled<limit && starLabel(n))labelled++;
    }
  }
  if(selected && !clusterMode){
    const r=controls.sizes.checked?markerRadius(selected)+3.7:7.7;
    markups.push(dot(X(selected.t),Y(selected.l),r,'class="hr-ring"'));
  }
  chart.push('<g clip-path="url(#hr-clip)">'+regions.join('')+grid.join('')+fields.join('')+radii.join('')+markups.join('')+trackLines.join('')+annotations.join('')+'</g>');
  chart.push(rect(left,top,right-left,bottom-top,'data-chart-frame="true" rx="8" fill="none" stroke="var(--chart-axis)"'));
  chart.push(rect(left,top,right-left,bottom-top,'data-chart-hit="true" fill="transparent" style="cursor:crosshair"'));
  return chart.join('');
}

// Same-origin formula sheets can embed this string without a live iframe or external styles.
window.onlyfagHrSnapshot=(width=1056,height=744,theme='light')=>{
  const w=Math.max(240,Math.round(width)),h=Math.max(160,Math.round(height));
  const light=theme!=='dark';
  const content=renderChart(w,h,light).replace(/(id="|url\(#)hr-/g,'$1hr-print-');
  return `<svg xmlns="http://www.w3.org/2000/svg" class="hr-chart" data-theme="${light?'light':'dark'}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">${content}</svg>`;
};
window.addEventListener('beforeprint',()=>{
  byId('hr-printout').innerHTML=window.onlyfagHrSnapshot(1080,750,root.dataset.theme);
});
window.addEventListener('afterprint',()=>byId('hr-printout').replaceChildren());
byId('hr-print').addEventListener('click',()=>window.print());

function pointerData(event){
  if(!geometry)return null;
  const box=svg.getBoundingClientRect();
  if(!box.width || !box.height)return null;
  const {w,h,left,right,top,bottom,X,Y}=geometry;
  const x=(event.clientX-box.left)*w/box.width;
  const y=(event.clientY-box.top)*h/box.height;
  if(x<left || x>right || y<top || y>bottom)return null;
  // Give the outlined named stars a larger target than the dense synthetic field.
  let bestNamed=null,bestField=null,nd=Infinity,fd=Infinity;
  for(const p of screenPoints){
    const d=(p.x-x)**2+(p.y-y)**2;
    const touch=event.pointerType==='touch';
    if(p.star.name && d<nd && d<Math.max(p.r,touch?16:9)**2){nd=d;bestNamed=p.star;}
    if(!p.star.name && d<fd && d<Math.max(p.r,touch?7:4)**2){fd=d;bestField=p.star;}
  }
  return {x,y,star:bestNamed||bestField,probe:{t:X.invert(x),l:Math.max(0,Y.invert(y))}};
}
svg.addEventListener('pointermove',event=>{
  if(event.pointerType==='touch')return;
  const p=pointerData(event);
  if(!p || !p.star){tooltip.hidden=true;return;}
  const s=p.star;
  tooltip.textContent=(s.name||groupInfo[s.group][1])+' · '+temperatureText(s.t)+' K · '+fmt(s.l)+' L☉';
  tooltip.hidden=false;
  const tw=tooltip.offsetWidth||170;
  tooltip.style.left=Math.max(0,Math.min(geometry.w-tw-3,p.x+12))+'px';
  tooltip.style.top=(p.y>48 ? p.y-34 : p.y+13)+'px';
});
svg.addEventListener('pointerleave',()=>{tooltip.hidden=true;});
svg.addEventListener('click',event=>{
  if(clusterMode)return;
  const p=pointerData(event);if(!p)return;
  tooltip.hidden=true;selectStar(p.star||p.probe);draw();
});
for(const control of Object.values(controls))control.addEventListener('change',()=>{
  tooltip.hidden=true;syncControls();clearHiddenSelection();setReadout();draw();
});
picker.innerHTML='<option value="">Velg stjerne …</option>'+[...namedStars].sort((a,b)=>a.name.localeCompare(b.name,'nb')).map(s=>'<option value="'+s.name+'">'+s.name+'</option>').join('');
picker.addEventListener('change',()=>{
  const next=namedByName.get(picker.value)||null;
  if(next){
    controls.named.checked=true;
    if(!inArea(next))controls.area.value='all';
  }
  syncControls();
  selectStar(next);draw();
});
byId('hr-evolution').addEventListener('click',()=>{
  if(!selected?.name)return;
  if(track)setTrack(null);
  else{
    controls.area.value='all';
    setTrack(evolutionTrack(selected));
  }
  draw();
});

function ageText(years){
  if(years>=1e9)return fmt(years/1e9)+' mrd. år';
  if(years>=1e6)return fmt(years/1e6)+' mill. år';
  return temperatureText(Math.round(years/1000)*1000)+' år';
}
const epochButtons=clusterEpochs.map(({years,label})=>{
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.addEventListener('click',()=>{
    pauseCluster();
    updateCluster(years);
  });
  return [years,button];
});
byId('hr-epochs').replaceChildren(...epochButtons.map(([,button])=>button));

function updateCluster(years){
  clusterAge=years;
  model=clusterAtAge(years);
  const label=ageText(years);
  ageSlider.value=stepAtAge(years);
  ageSlider.setAttribute('aria-valuetext',label);
  if(ageOutput.value!==label)ageOutput.value=label;
  if(clusterNote.textContent!==model.note)clusterNote.textContent=model.note;
  for(const [epoch,button] of epochButtons){
    const pressed=String(stepAtAge(epoch)===Number(ageSlider.value));
    if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
  }
  draw();
}
function pauseCluster(){
  if(playbackFrame)cancelAnimationFrame(playbackFrame);
  playbackFrame=0;
  playButton.textContent=clusterAge>=ageMax?'Spill igjen':'Spill av';
}
function playCluster(){
  if(clusterAge>=ageMax)updateCluster(ageMin);
  const startStep=stepAtAge(clusterAge);
  let started, lastDraw=-Infinity;
  playButton.textContent='Pause';
  function advance(time){
    started??=time;
    const step=clamp(startStep+(time-started)*1000/26000,0,1000);
    if(time-lastDraw>=42 || step>=1000){
      updateCluster(step===1000?ageMax:ageAtStep(step));
      lastDraw=time;
    }
    if(step>=1000)pauseCluster();
    else playbackFrame=requestAnimationFrame(advance);
  }
  playbackFrame=requestAnimationFrame(advance);
}
ageSlider.addEventListener('input',()=>{
  const step=Number(ageSlider.value);
  updateCluster(step===1000?ageMax:ageAtStep(step));
  pauseCluster();
});
playButton.addEventListener('click',()=>{
  if(playbackFrame)pauseCluster();
  else playCluster();
});

const compactMode=matchMedia('(max-width:720px)');
const touchOnly=matchMedia('(hover:none)');
const clusterModeButton=byId('hr-cluster-mode');
const clusterHelp=byId('hr-cluster-help');
const clusterModeControl=clusterModeButton.parentElement;
byId('hr-cluster-count').textContent=temperatureText(clusterStarCount);

function setMenu(open){
  byId('hr-side').hidden=!open;
  byId('hr-layout').classList.toggle('hr-closed',!open);
  byId('hr-fold').setAttribute('aria-expanded',String(open));
  byId('hr-foldsign').textContent=open?'−':'+';
}
function setClusterMode(active){
  if(active===clusterMode)return;
  if(active){
    fieldSelection=selected;
    selectStar(null);
  }
  clusterMode=active;
  tooltip.hidden=true;
  byId('hr-field-options').hidden=active;
  byId('hr-readout').hidden=active;
  byId('hr-cluster').hidden=!active;
  byId('hr-field-mode').setAttribute('aria-pressed',String(!active));
  clusterModeButton.setAttribute('aria-pressed',String(active));
  if(compactMode.matches)setMenu(false);
  syncControls();
  if(active)updateCluster(clusterAge);
  else{
    pauseCluster();
    selectStar(fieldSelection);
    draw();
  }
}
byId('hr-field-mode').addEventListener('click',()=>setClusterMode(false));
clusterModeButton.addEventListener('click',event=>{
  setClusterMode(true);
  if(event.pointerType==='touch'||(!event.pointerType&&event.detail&&touchOnly.matches)){
    clusterHelp.hidden=!clusterHelp.hidden;
  }
});
clusterModeControl.addEventListener('pointerenter',event=>{
  if(event.pointerType!=='touch')clusterHelp.hidden=false;
});
clusterModeControl.addEventListener('pointerleave',event=>{
  if(event.pointerType!=='touch'&&!clusterModeButton.matches(':focus-visible'))clusterHelp.hidden=true;
});
clusterModeButton.addEventListener('focus',()=>{
  if(clusterModeButton.matches(':focus-visible'))clusterHelp.hidden=false;
});
clusterModeButton.addEventListener('blur',()=>{
  if(!clusterModeControl.matches(':hover'))clusterHelp.hidden=true;
});
document.addEventListener('pointerdown',event=>{
  if(!clusterModeControl.contains(event.target))clusterHelp.hidden=true;
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseCluster();});
byId('hr-fold').addEventListener('click',()=>{
  setMenu(byId('hr-side').hidden);
  draw();
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  if(!clusterHelp.hidden){
    clusterHelp.hidden=true;
  }else if(!byId('hr-side').hidden){
    setMenu(false);
    byId('hr-fold').focus();
  }
});
byId('hr-reset').addEventListener('click',()=>{
  for(const key of ['regions','labels','grid','scale','field','named'])controls[key].checked=true;
  controls.radii.checked=controls.sizes.checked=false;
  controls.units.value='solar';controls.area.value='all';
  controls.colour.value='temperature';
  setTrack(null);
  if(clusterMode){
    fieldSelection=namedByName.get('Solen');
    pauseCluster();
    updateCluster(ageMin);
    playButton.textContent='Spill av';
  }else selectStar(namedByName.get('Solen'));
  tooltip.hidden=true;
  syncControls();draw();
});
const fullscreenButton=byId('hr-fullscreen');
fullscreenButton.hidden=!document.documentElement.requestFullscreen;
fullscreenButton.addEventListener('click',async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await root.requestFullscreen();
  }catch{
    fullscreenButton.textContent='Fullskjerm utilgjengelig';
  }
});
document.addEventListener('fullscreenchange',()=>{
  const active=Boolean(document.fullscreenElement);
  fullscreenButton.textContent=active?'Avslutt fullskjerm':'Fullskjerm';
  fullscreenButton.setAttribute('aria-pressed',String(active));
  draw();
});
const themeToggle=byId('hr-theme-toggle');
const embedded=window.parent!==window && new URLSearchParams(location.search).get('embed')==='1';
function setTheme(theme){
  const dark=theme==='dark';
  root.dataset.theme=dark?'dark':'light';
  document.documentElement.dataset.theme=root.dataset.theme;
  themeToggle.textContent=dark?'☀':'◐';
  const label=dark?'Bruk lys modus':'Bruk mørk modus';
  themeToggle.title=label;
  themeToggle.setAttribute('aria-label',label);
  themeToggle.setAttribute('aria-pressed',String(dark));
  if(geometry)draw();
}
let savedTheme='light';
try{savedTheme=localStorage.getItem('fys2-theme');}catch(error){}
const requestedTheme=new URLSearchParams(location.search).get('theme');
const fixedTheme=['light','dark'].includes(requestedTheme)?requestedTheme:null;
setTheme(fixedTheme||savedTheme);
if(embedded){
  byId('hr-back').hidden=true;
  themeToggle.hidden=true;
  window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==window.parent)return;
    const type=event.data?.type;
    if(type==='fys2-theme'&&!fixedTheme)setTheme(event.data.theme);
    if(type==='fys2-hr-deactivate')pauseCluster();
    if(type==='fys2-hr-deactivate'||type==='fys2-hr-dismiss-help')clusterHelp.hidden=true;
  });
}else{
  themeToggle.addEventListener('click',()=>{
    setTheme(root.dataset.theme==='dark'?'light':'dark');
    try{localStorage.setItem('fys2-theme',root.dataset.theme);}catch(error){}
  });
}
const sourceParts=evolutionSourceLinks.flatMap(({label,url},index)=>{
  const link=document.createElement('a');
  link.href=url;
  link.target='_blank';
  link.rel='noopener noreferrer';
  link.textContent=label;
  return index?[' · ',link]:[link];
});
byId('hr-model-sources').replaceChildren(...sourceParts);
syncControls();setReadout();draw();
if(typeof ResizeObserver==='function'){
  let lastBounds=wrap.getBoundingClientRect();
  let lastWidth=Math.round(lastBounds.width),lastHeight=Math.round(lastBounds.height);
  new ResizeObserver(()=>{
    const bounds=wrap.getBoundingClientRect();
    const width=Math.round(bounds.width),height=Math.round(bounds.height);
    if(width!==lastWidth || height!==lastHeight){
      lastWidth=width;lastHeight=height;tooltip.hidden=true;draw();
    }
  }).observe(wrap);
}else{window.addEventListener('resize',draw);}
