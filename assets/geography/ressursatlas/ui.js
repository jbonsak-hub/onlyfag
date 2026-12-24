const icons = {
  Energy: 'M13.8 2 4.4 13h6.8L10 22l9.6-11h-7L13.8 2Z',
  Mineral: 'M3 9 7 4h10l4 5-9 12L3 9Zm0 0h18M12 4 8 9l4 12L16 9l-4-5Z',
  Nature: 'M4 20 15 9M8 16C1 5 15 6 20.5 3.5 21 16 14 21 8 16Z',
  Work: 'M3 21V9l6 3V9l6 3 1-9h3l2 18H3Zm4-5v1m5-1v1m5-1v1',
  Trade: 'M3 13 12 10l9 3-2 5M3 13l2 5m1-6V6h12v6M10 6V3h4v3M2 20q2.5 2 5 0 2.5-2 5 0t5 0q2.5-2 5 0',
  Explore: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-5.5-4.5-3 6-6 3 3-6Z',
  source: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM11.9 7.3h.2m-1.3 4H12v5.4h1.3',
  share: 'M8.5 14.8 15.5 8m-5.2-.7 3.1-3.1a4.5 4.5 0 0 1 6.4 6.4l-3.1 3.1m-3 3-3.1 3.1a4.5 4.5 0 0 1-6.4-6.4l3.1-3.1',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  reset: 'M3.6 10a8.6 8.6 0 1 1 1 7M3 4v6h6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  down: 'm6 9 6 6 6-6',
  next: 'm9 6 6 6-6 6',
  prev: 'm15 6-6 6 6 6',
  play: 'M6 4v16l13-8Z',
  pause: 'M6 5h3v14H6zm9 0h3v14h-3z',
  layers: 'm2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  compare: 'M3 7h17m-5-5 5 5-5 5M21 17H4m5-5-5 5 5 5',
  close: 'M6 6l12 12M6 18 18 6',
  arrow: 'M4 12h16m-6-6 6 6-6 6'
};
const cargo = {Olje:'#c75535',Gass:'#7657b0',Metaller:'#af7315',Varer:'#0b719a',Strøm:'#317957',Mat:'#009079',Kull:'#50576b'};
const fuelNames = {
  Hydro:'Vannkraft', Solar:'Solkraft', Gas:'Gass', Other:'Annet', Oil:'Olje', Wind:'Vindkraft',
  Nuclear:'Kjernekraft', Coal:'Kull', Biomass:'Bioenergi', Geothermal:'Geotermisk kraft',
  Waste:'Avfall', 'Petcoke':'Petroleumskoks', Cogeneration:'Kraftvarme', Storage:'Lagring', 'Wave and Tidal':'Bølge- og tidevannskraft'
};
const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
const safe = s => String(s ?? '').replace(/[&<>"']/g, c => entities[c]);
const keyText = s => String(s ?? '').toLocaleLowerCase('nb').normalize('NFD').replace(/\p{M}/gu,'')
  .replaceAll('ø','o').replaceAll('æ','ae').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const format = new Intl.NumberFormat('nb-NO', {maximumFractionDigits:2, useGrouping:true});
function fmt(n) {
  if (!Number.isFinite(n)) return '–';
  if (n && Math.abs(n)<.005) return n > 0 ? '<0,01' : '>−0,01';
  return format.format(n || 0);
}
function icon(id,size=18) {
  return `<svg viewBox="0 0 24 24" width="${safe(size)}" height="${safe(size)}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[id] || ''}"/></svg>`;
}
function src({url,source}) {
  if (!/^https?:\/\//i.test(url)) return safe(source);
  return `<a class="source" target="_blank" rel="noopener noreferrer" href="${safe(url)}">${safe(source)} ↗</a>`;
}

const ramps = {
  sea:    ['#ddf4eb','#a6dfcc','#62c0ad','#259987','#0b6c64','#094640'],
  green:  ['#ecf4d5','#c9e5ae','#92cd84','#5baa62','#308448','#175936'],
  gold:   ['#fff1cd','#fbd88e','#f5b655','#db892e','#ac5b19','#773510'],
  heat:   ['#ffebd6','#ffc994','#f79762','#de6443','#af3736','#761c33'],
  blue:   ['#e1f2fd','#b1d9f9','#71b5e7','#378dcb','#1d609a','#143f71'],
  slate:  ['#e7ecf3','#c3cede','#98abc7','#6e83a4','#485c7d','#263650'],
  violet: ['#f2e9fb','#dcc4f4','#b99ee2','#9273cd','#6747a4','#432e70'],
  div:    ['#075849','#22997e','#98d6c6','#f4f3e7','#f5be8b','#da7a41','#9e4128']
};
function palette(layer,vals=[]) {
  const colors = ramps[layer.theme] || ramps.sea;
  let cuts = layer.cuts;
  if (!cuts) {
    const sorted = [...vals].filter(Number.isFinite).sort(d3.ascending);
    const bounds = colors.slice(1).map((_,i) => d3.quantileSorted(sorted,(i+1)/colors.length));
    cuts = [...new Set(bounds.filter(n => n > sorted[0]))];
  }
  const ramp = cuts.length
    ? Array.from({length:cuts.length+1}, (_,i) => colors[Math.round(i*(colors.length-1)/cuts.length)])
    : [colors[Math.floor(colors.length/2)]];
  return {ramp,cuts,scale:d3.scaleThreshold(cuts,ramp)};
}

function spark(sets,years,selected,labels=[]) {
  const valid = sets.flat().filter(Number.isFinite);
  if (!valid.length || !years.length) return '';
  const inks = ['#087e75','#be6235'];
  const [lo,hi] = d3.extent(valid);
  const x = d3.scalePoint().domain(years).range([50,245]);
  const y = d3.scaleLinear().domain([lo,hi]).range([54,9]);
  const line = d3.line().defined(Number.isFinite).x((_,i) => x(years[i])).y(y);
  const ticks = lo === hi ? [lo] : lo<0 && hi>0 ? [lo,0,hi] : [lo,hi];
  const axis = ticks.map(n => {
    const mark = n !== 0 || n === lo || n === hi;
    const limited = fmt(n).length > 7 ? ' textLength="42" lengthAdjust="spacingAndGlyphs"' : '';
    return `<path d="M50 ${y(n)}H245" stroke="${mark?'#c8dbd8':'#8ca9a4'}" stroke-dasharray="${mark?'2 3':'0'}"/>`
      + (mark ? `<text x="44" y="${y(n)+3}" text-anchor="end"${limited}>${safe(fmt(n))}</text>` : '');
  }).join('');
  const pick = years.findIndex(v => +v === +selected);
  const yearX = x(years[pick]);
  const cursor = pick < 0 ? '' : `<path stroke="#91aba6" stroke-dasharray="3 2" d="M${yearX} 4V58"/>`;
  const times = [...new Set([years[0],years[pick],years.at(-1)])].filter(t => t != null).map(t => {
    if (t !== years[pick] && Math.abs(x(t)-yearX)<29) return '';
    return `<text x="${x(t)}" y="72" text-anchor="middle" font-weight="${t === years[pick]?700:400}">${safe(t)}</text>`;
  }).join('');
  const curves = sets.map((row,j) => {
    const dots = row.map((n,i) => {
      if (!Number.isFinite(n)) return '';
      if (i !== pick && (Number.isFinite(row[i-1]) || Number.isFinite(row[i+1]))) return '';
      return `<circle cx="${x(years[i])}" cy="${y(n)}" r="${i===pick?3.6:2}" fill="currentColor" stroke="#fff" stroke-width="1.4"/>`;
    }).join('');
    return `<g color="${inks[j]}"><title>${safe(labels[j])}</title><path d="${line(row)||''}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${dots}</g>`;
  }).join('');
  const summary = sets.map((s,i) => `${labels[i] || ''} ${fmt(s[pick])}`).join(', ');
  return `<div class="plot"><svg viewBox="0 0 260 77" width="100%" role="img" aria-label="${safe(selected)} ${safe(summary)}" fill="#4d6966" font-size="10">${axis}${cursor}${curves}${times}</svg></div>`;
}

function barList(data) {
  const max = d3.max(data,d => Number.isFinite(d.value) ? Math.abs(d.value) : 0) || 1;
  const rows = data.map(({id,name,color,value,text,do:action}) => {
    const tag = action ? 'button' : 'div';
    const attrs = action ? ` type="button" data-do="${safe(action)}" data-id="${safe(id)}"` : '';
    const width = Number.isFinite(value) ? 100*Math.abs(value)/max : 0;
    const ink = safe(color || '#087e75');
    return `<${tag} class="bar"${attrs}><i class="dot" style="background:${ink}"></i><span>${safe(name)}</span><em><i style="width:${width}%;background:${ink}"></i></em><b>${safe(text || fmt(value))}</b></${tag}>`;
  }).join('');
  return `<div class="bars">${rows}</div>`;
}

export {icon,cargo,palette,fuelNames,safe,fmt,keyText,src,spark,barList};
