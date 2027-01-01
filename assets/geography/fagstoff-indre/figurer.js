/* Figurene i temaene. Bildene er tegnet av skriptene i sources/ og har ingen skrift. Navn, streker, piler og tall ligger oppå som HTML og SVG.
   Hver funksjon i FIGUR får elementet den skal fylle, og svarer med side(id) som viser den delen av temaet som er valgt. */
import { GRENSER, NORGE, TYPER } from './temaer.js?v=1';
import { B as STOR } from './snitt.js?v=1';
const her = f => new URL(f, import.meta.url).href, rund = v => Math.round(v * 100) / 100;
export const bilde = (fil, b, h, alt = '') => `<img src="${her(`bilder/${fil}.webp?v=1`)}" width="${b}" height="${h}" alt="${alt}" decoding="async">`;

// ---- byggeklosser ----
/** Et navn i figuren: [tekst, x, y, (x, y det peker på), { ord, k }]. Tallene er prosent av bildet. Med ord kan man trykke på det. */
const merke = ([t, x, y, , , o = {}]) => { const s = `style="left:${rund(x)}%;top:${rund(y)}%"`; return o.ord ? `<button type="button" class="merke ord-merke ${o.k || ''}" data-ord="${o.ord}" aria-expanded="false" ${s}>${t}</button>` : `<span class="merke ${o.k || ''}" ${s}>${t}</span>`; };
const streker = navn => `<svg class="streker" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${navn.filter(n => n[3] != null).map(n => { const d = `M${rund(n[1])} ${rund(n[2])}L${rund(n[3])} ${rund(n[4])}`, p = `M${rund(n[3])} ${rund(n[4])}h0`; return `<path class="under" d="${d}"/><path d="${d}"/><path class="under prikk" d="${p}"/><path class="prikk" d="${p}"/>`; }).join('')}</svg>`;
const tegn = (b, h, t, x = 0, y = 0) => t ? `<svg class="tegn" viewBox="${x} ${y} ${b} ${h}" aria-hidden="true">${t}</svg>` : '';
/** En pil som bøyer av: fra a mot b, trukket mot c. */
function pil(a, c, b, { br = 7, k = '', flyt = 1 } = {}) {
  const l = Math.hypot(b[0] - c[0], b[1] - c[1]), u = [(b[0] - c[0]) / l, (b[1] - c[1]) / l], n = [-u[1], u[0]], h = br * 2.5, r = [b[0] - u[0] * h, b[1] - u[1] * h], p = (v, w) => `${rund(r[0] + u[0] * v + n[0] * w)} ${rund(r[1] + u[1] * v + n[1] * w)}`, d = `M${a.map(rund).join(' ')}Q${c.map(rund).join(' ')} ${p(1, 0)}`;
  return `<g class="pil ${k}"><path class="skaft" stroke-width="${br}" d="${d}"/>${flyt ? `<path class="flyt" stroke-width="${rund(br * .42)}" stroke-dasharray="${br * 1.3} ${br * 2.6}" d="${d}" style="--l:${br * 3.9}px"/>` : ''}<path class="hode" d="M${p(0, br * 1.45)}L${p(h, 0)}L${p(0, -br * 1.45)}Z"/></g>`;
}
/** Et bilde med navn oppå. */
const scene = ({ fil, b, h, alt, navn = [], t = '', k = '' }) => `<div class="scene ${k}" style="--a:${rund(b / h)}">${bilde(fil, b, h, alt)}${tegn(b, h, t)}${streker(navn)}${navn.map(merke).join('')}</div>`;
/** Et utsnitt av det store bildet på åpningssiden. Navn og piler bruker enhetene i det store bildet. */
function utsnitt({ x, y, b, h, alt, navn = [], t = '', k = '' }) {
  const N = navn.map(([n, u, v, p, q, o]) => [n, (u - x) / b * 100, (v - y) / h * 100, p == null ? null : (p - x) / b * 100, q == null ? null : (q - y) / h * 100, o]);
  return `<div class="scene utsnitt ${k}" style="--a:${rund(b / h)}"><div class="klipp"><img src="${her('bilder/snitt.webp?v=1')}" alt="${alt}" style="width:${rund(STOR[0] / b * 100)}%;left:${rund(-x / b * 100)}%;top:${rund(-y / h * 100)}%"></div>${tegn(b, h, t, x, y)}${streker(N)}${N.map(merke).join('')}</div>`;
}
/** Flere visninger i samme figur. Hver av dem lages første gang den trengs. */
function visninger(f, V) {
  const laget = {}; let naa;
  return { side(id) { if (!laget[id]) { const e = document.createElement('div'); e.className = 'visning'; e.dataset.v = id; f.append(e); laget[id] = { e, d: V[id](e) || {} }; void e.offsetWidth; } if (naa && naa !== id) laget[naa].d.stopp?.(); naa = id; for (const [k, v] of Object.entries(laget)) { v.e.classList.toggle('paa', k === id); v.e.inert = k !== id; } laget[id].d.start?.(); }, stopp() { laget[naa]?.d.stopp?.(); }, start() { laget[naa]?.d.start?.(); } };
}

// ---- 1. Jorda innenfra. Kloden er tegnet av kloden.py og sett fra (52° øst, 22° nord). Stykket mellom 21° og 120° øst er tatt bort. ----
const RAD = Math.PI / 180, KL = { lo: 52 * RAD, la: 22 * RAD, snitt: [21 * RAD, 120 * RAD], k: 478.5 };
const LAG = [['Skorpe', '5–70 km tykk', 'fast', .989, 1, '#5d6b75', 'skorpe'], ['Øvre mantel', 'ned til 660 km', 'fast', .8964, .989, '#8d5440', 'mantel'], ['Nedre mantel', '660–2 890 km', 'fast', .5463, .8964, '#a8603f', 'mantel'], ['Ytre kjerne', '2 890–5 150 km', 'flytende jern og nikkel', .1917, .5463, '#f0812c', 'kjerne'], ['Indre kjerne', '5 150–6 371 km', 'fast jern og nikkel, varmest av alt', 0, .1917, '#ffe7ad', 'kjerne']];
/** Hvor et punkt i jorda havner i bildet: i snittflata med lengdegrad lo, med breddegrad fi og avstand r fra midten. */
function iKloden(lo, fi, r) { const { la, lo: L, k } = KL, h = r * Math.cos(fi), z = r * Math.sin(fi), x = h * Math.cos(lo), y = h * Math.sin(lo), w = [Math.cos(la) * Math.cos(L), Math.cos(la) * Math.sin(L), Math.sin(la)], a = [-Math.sin(L), Math.cos(L), 0], u = [w[1] * a[2] - w[2] * a[1], w[2] * a[0] - w[0] * a[2], w[0] * a[1] - w[1] * a[0]]; return [rund(500 + k * (x * a[0] + y * a[1])), rund(500 - k * (x * u[0] + y * u[1] + z * u[2]))]; }
const lagform = (r1, r2) => KL.snitt.map(lo => { const bue = (r, a, b) => Array.from({ length: 41 }, (_, i) => iKloden(lo, (a + (b - a) * i / 40) * RAD, r).join(' ')).join('L'); return `M${bue(r2, 90, -90)}L${r1 ? bue(r1, -90, 90) : iKloden(lo, 0, 0).join(' ')}Z`; }).join('');
const PEK = [[80.5, 22.4], [88.3, 33], [82, 41], [71, 50], [54, 54]];
function jorda(f) {
  f.classList.add('jordfigur');
  return visninger(f, {
    lagene(e) {
      e.innerHTML = `<div class="klodevis"><div class="scene klode" style="--a:1">${bilde('klode', 1000, 1000, 'Jorda med et stykke skåret ut, så vi ser lagene helt inn til midten')}<svg class="tegn" viewBox="0 0 1000 1000" aria-hidden="true">${LAG.map((l, i) => `<path class="lagform" data-lag="${i}" d="${lagform(l[3], l[4])}"/>`).join('')}</svg></div><svg class="tilnavn" aria-hidden="true"></svg><ol class="lag">${LAG.map((l, i) => `<li data-lag="${i}"><i style="background:${l[5]}"></i><b>${l[0]}</b><span>${l[1].replace(/ /g, '\u00a0').replace('ned\u00a0til', 'ned til')}</span><span>${l[2]}</span></li>`).join('')}</ol></div>`;
      // strekene fra lista til lagene må regnes ut på nytt når figuren endrer størrelse
      const k = e.querySelector('.klode'), s = e.querySelector('.tilnavn'), L = [...e.querySelectorAll('.lag li')], m = () => { const a = e.querySelector('.klodevis').getBoundingClientRect(), b = k.getBoundingClientRect(), under = L[0].getBoundingClientRect().top > b.bottom - 8; s.innerHTML = under ? '' : L.map((l, i) => { const r = l.getBoundingClientRect(), x = r.left - a.left + 2, y = r.top - a.top + 11, p = [b.left - a.left + PEK[i][0] / 100 * b.width, b.top - a.top + PEK[i][1] / 100 * b.height], d = `M${rund(x)} ${rund(y)}H${rund(x - 12)}L${p.map(rund).join(' ')}`, o = `M${p.map(rund).join(' ')}h0`; return `<g data-lag="${i}"><path class="under" d="${d}"/><path d="${d}"/><path class="under prikk" d="${o}"/><path class="prikk" d="${o}"/></g>`; }).join(''); };
      new ResizeObserver(m).observe(e);
      const vis = i => { for (const x of e.querySelectorAll('[data-lag]')) x.classList.toggle('paa', x.dataset.lag === i); e.classList.toggle('valgt', i != null); };
      e.addEventListener('pointerover', v => vis(v.target.closest('[data-lag]')?.dataset.lag)); e.addEventListener('pointerleave', () => vis()); e.addEventListener('click', v => vis(v.target.closest('[data-lag]')?.dataset.lag));
    },
    ytterst(e) {
      e.innerHTML = `<div class="scene lupe" style="--a:1.16">${bilde('lupe', 720, 720, 'De ytterste 200 kilometerne av jorda: skorpa, den stive delen av mantelen og den seige delen under')}${streker([[0, 17.5, 14, 17.5, 21.6], [0, 74, 30, 74, 22]].map(v => [0, v[1], v[2], v[3], v[4]]))}<div class="klamme" style="top:17.5%;height:45.6%"></div>${[['Havbunnsskorpe', 17.5, 12], ['Kontinentalskorpe', 74, 33], ['Stiv del av mantelen', 31, 45], ['<b>Litosfæren: dette er platene</b>Rundt 100 km tykk', 96.5, 52, , , { k: 'hoyre stor' }], ['<b>Astenosfæren</b>Varm og seig, men fast', 50, 80, , , { k: 'stor' }]].map(merke).join('')}</div>`;
    },
  });
}

// ---- 2. Platene ----
/* Platene på hver side av grensen går hver sin vei. Tallet til slutt sier hvilken side den første plata ligger på når platene glir forbi hverandre. */
const KARTNAVN = [['Stillehavsplata', 8.6, 44], ['Nord-Amerika', 23.5, 17], ['Sør-Amerika', 34, 61], ['Nazca', 22.8, 65], ['Afrika', 52.5, 50], ['Eurasia', 66, 15], ['Arabia', 60.2, 34], ['India', 68.6, 41], ['Australia', 82.5, 68], ['Filippinene', 84.6, 37.6], ['Antarktis', 57, 95]];
const BRUK = [[443.4, 25], [434.9, 282.6], [357, 140.2], [165.7, 288.7], [652.8, 233.3], [702.1, 410.3], [165.3, 436], [433.8, 343.6], [276.9, 316.1], [197.1, 186.8], [828, 100.3], [963.9, 332.2], [770.1, 282.1], [721.8, 196.6], [684.5, 140.8], [166.8, 117.5], [874.2, 400.6]];
let plater; const hentPlater = () => plater ??= fetch(her('plater.json?v=1')).then(r => { if (!r.ok) throw Error('Platene kunne ikke hentes'); return r.json(); });
function toPiler([type, x, y, v, fart]) {
  const a = v * RAD, c = Math.cos(a), s = Math.sin(a), l = 13 + Math.sqrt(fart) * 1.9, P = (p, q) => `${rund(x + c * p - s * q)} ${rund(y + s * p + c * q)}`, en = (p, q, r) => `<path d="M${P(p, q)}L${P(p + r * l, q)}M${P(p + r * (l - 6), q - 5)}L${P(p + r * l, q)}L${P(p + r * (l - 6), q + 5)}"/>`;
  const ut = type === 'spr' ? en(4.5, 0, 1) + en(-4.5, 0, -1) : type === 'kol' ? en(-l - 5, 0, 1) + en(l + 5, 0, -1) : en(-l / 2, -7, 1) + en(l / 2, 7, -1); return `<g class="platepil">${ut}</g>`;
}
function platene(f) {
  return visninger(f, {
    idag(e) {
      e.innerHTML = `<div class="kartfigur"><div class="scene kart" style="--a:${rund(1000 / 486.7)}">${bilde('verden', 1400, 681, 'Verdenskart med jordas plater, grensene mellom dem og piler som viser hvilken vei platene går')}<svg class="tegn plater" viewBox="0 0 1000 486.7" aria-hidden="true"></svg>${KARTNAVN.map(n => `<span class="kartnavn" style="left:${n[1]}%;top:${n[2]}%">${n[0]}</span>`).join('')}</div><ul class="forklar">${[['M23 3V21', '#53e9ff', 'M18 12H7m4-4-4 4 4 4M28 12H39m-4-4 4 4-4 4', 'Fra hverandre'], ['M23 3V21', '#ff6a4d', 'M6 12H17m-4-4 4 4-4 4M40 12H29m4-4-4 4 4 4', 'Mot hverandre'], ['M5 12H41', '#ffd557', 'M12 6H32m-3-3 3 3-3 3M34 18H14m3-3-3 3 3 3', 'Forbi hverandre']].map(v => `<li><svg viewBox="0 0 46 24" aria-hidden="true"><path d="${v[0]}" stroke="${v[1]}" stroke-width="3"/><path d="${v[2]}"/></svg>${v[3]}</li>`).join('')}</ul></div>`;
      hentPlater().then(P => { e.querySelector('.plater').innerHTML = ['gli', 'spr', 'kol'].map(k => `<path class="kant" d="${P[k]}"/>`).join('') + ['gli', 'spr', 'kol'].map(k => `<path class="${k}" d="${P[k]}"/>`).join('') + '<g class="platepiler">' + BRUK.map(([x, y]) => P.piler.find(p => p[1] === x && p[2] === y)).filter(Boolean).map(toPiler).join('') + '</g>'; }).catch(() => { });
    },
    hvorfor(e) {
      e.innerHTML = utsnitt({ x: 262, y: 452, b: 800, h: 640, alt: 'Snitt gjennom havbunnen fra midthavsryggen til dyphavsgropa, der plata synker ned i mantelen', navn: [['Midthavsrygg', 396, 502, 396, 556], ['Ryggskyv', 470, 655], ['Kald og tung havbunn', 585, 557, 585, 582], ['Dyphavsgrop', 668, 502, 638, 588], ['Platedrag', 890, 985, , , { k: 'stor' }], ['Mantelen er fast, men seig', 480, 905]],
        t: pil([425, 592], [500, 600], [585, 612], { br: 7 }) + pil([742, 690], [800, 755], [940, 925], { br: 13 }) });
    },
    havbunnen(e) {
      e.innerHTML = `<div class="kartfigur"><div class="scene kart" style="--a:${rund(1000 / 486.7)}">${bilde('alder', 1100, 535, 'Verdenskart der havbunnen har farge etter alder. Den er yngst langs midthavsryggene og eldst nær kontinentene')}${[['Yngst', 43.6, 62, , , { k: 'lys' }], ['Eldst', 38.2, 75, , , { k: 'liten' }], ['Eldst', 48.6, 69, , , { k: 'liten' }]].map(merke).join('')}</div><div class="skala"><span>Helt ny</span><i></i><span>180 millioner år</span></div></div>`;
    },
    pangea(e) { let v; import('./pangea.js?v=1').then(m => v = m.pangea(e)); return { start: () => v?.start(), stopp: () => v?.stopp() }; },
  });
}

// ---- 3. Havbunn og kontinent ----
function skorpa(f) {
  const s = (fil, alt, navn, km, til, kube, vekt, t) => `<div class="soyle"><h3>${navn}</h3><div class="scene" style="--a:${rund(520 / 680)}">${bilde(fil, 520, 680, alt)}<div class="maal smal" style="top:21.6%;height:${til - 21.6}%"><span>${km}</span></div><div class="maal hele" style="top:21.6%;height:53.1%"></div>${t.map(merke).join('')}</div><div class="liter">${bilde('liter-' + kube, 260, 260)}<p>1 liter ${kube}<b>${vekt}</b></p></div></div>`;
  f.innerHTML = `<div class="soyler">${s('soyle-hav', 'Søyle gjennom havbunnen: 7 kilometer skorpe over stiv mantel', 'Havbunn', '7 km', 26.9, 'basalt', '3,0 kg', [['Skorpe av basalt', 51, 33, , , { k: 'mork' }], ['Stiv mantel', 38, 58]])}<div class="plata"><span>Plata er rundt 100&nbsp;km tykk</span></div>${s('soyle-land', 'Søyle gjennom et kontinent: 35 kilometer skorpe over stiv mantel', 'Kontinent', '35 km', 39.8, 'granitt', '2,7 kg', [['Skorpe, mest granitt og gneis', 40, 34.5], ['Stiv mantel', 38, 62]])}</div>`;
}

// ---- 4. Plategrensene: sju kort, og ett stort bilde når man velger et av dem ----
const SK = '<svg class="t" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h4l2-5 3 11 3-14 3 11 2-3h3"/></svg>', VU = '<svg class="t" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20 9.5 8h5L21 20zM12 8V3M8.5 5 7 3.5M15.5 5 17 3.5"/></svg>';
export const fakta = g => `<dl class="fakta"><div><dt>${SK}Jordskjelv</dt><dd>${g.skjelv}</dd></div><div><dt>${VU}Vulkaner</dt><dd>${g.vulkan}</dd></div></dl>`;
/* Navn og piler i de store bildene. Tallene er prosent av bildet, og pilene er i piksler (918 × 436). */
const P = (x, y) => [x * 9.18, y * 4.36], rett = (a, b, br = 9, k) => pil(P(...a), P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), P(...b), { br, k });
const STORE = {
  havkont: { alt: 'Havbunnsplate som synker under et kontinent med vulkan og fjell', navn: [['Dyphavsgrop', 24, 55, 30, 71], ['Havbunnsplate', 11, 77], ['Vulkan', 52, 15, 61, 11], ['Fjellkjede', 85, 7], ['Magmakammer', 77, 62, 66, 62, { ord: 'magmakammer' }], ['Kontinent', 85, 50], ['Vann fra plata får litt til å smelte', 73, 92, 63.5, 91]], t: rett([6, 88], [20, 88], 8) },
  havhav: { alt: 'Havbunnsplate som synker under en annen havbunnsplate med en vulkanøy', navn: [['Dyphavsgrop', 24, 56, 29.8, 75], ['Gammel, kald plate', 12, 79], ['Vulkanøy', 72, 24, 62, 27], ['Yngre plate', 84, 73], ['Magma', 70, 90, 62, 89]], t: rett([5, 91], [18, 91], 8) },
  kontkont: { alt: 'To kontinenter som presses sammen til en høy fjellkjede med tykk skorpe', navn: [['Lagene foldes', 74, 21, 64, 27], ['Flak skyves over hverandre', 25, 54, 42, 57], ['Kontinent', 9, 50], ['Kontinent', 91, 50], ['Tykk skorpe', 52, 76]], t: rett([5, 62], [20, 62], 10) + rett([95, 62], [80, 62], 10) },
  rygg: { alt: 'Midthavsrygg der platene glir fra hverandre og magma stiger opp imellom', navn: [['Midthavsrygg', 50, 42, 50, 58], ['Magma', 62, 79, 52, 78], ['Yngst', 42, 66], ['Eldre havbunn', 11, 68], ['Eldre havbunn', 89, 68], ['Varmt berg stiger', 50, 95]], t: rett([27, 82], [13, 84.5], 9) + rett([73, 82], [87, 84.5], 9) },
  rift: { alt: 'Et kontinent som sprekker opp, med en dal der blokkene har sunket inn', navn: [['Riftdal', 50, 12], ['Blokker synker', 26, 56, 41, 52], ['Tynnere skorpe', 72, 55, 58, 57], ['Magma', 61, 75, 52, 74]], t: rett([24, 72], [9, 72], 9) + rett([76, 72], [91, 72], 9) },
  glide: { alt: 'To plater som glir sidelengs forbi hverandre. En elv er blitt forskjøvet', navn: [['Forkastning', 50, 90], ['Elva er forskjøvet', 66, 62, 52, 48]], t: pil(P(40, 76), P(39, 62), P(38, 46), { br: 10 }) + pil(P(62, 30), P(63, 42), P(64, 54), { br: 10 }) },
  hotspot: { alt: 'Skjoldvulkan over et hotspot, med eldre og lavere øyer bortover', navn: [['Yngst, med utbrudd', 84, 33, 73, 36], ['Eldre og slitt ned', 29, 36, 29, 50], ['Havbunnsplate', 30, 76], ['Hotspot', 80, 92, 72, 93]], t: rett([52, 91], [36, 91], 9) },
};
function grenser(f, tema) {
  f.innerHTML = `<div class="sju">${GRENSER.map(g => `<a class="kortet ${g.type}" href="#grenser-${g.id}"><div class="utklipp">${bilde('grense-' + g.id, 918, 436)}<span class="tag">${TYPER[g.type]}</span></div><h3>${g.t}</h3><p>${g.form}</p><p class="sted">${g.sted}</p>${fakta(g)}</a>`).join('')}</div><div class="ett"></div><nav class="stripe" aria-label="De sju tilfellene">${GRENSER.map(g => `<a href="#grenser-${g.id}" title="${g.t}" aria-label="${g.t}" class="${g.type}">${bilde('grense-' + g.id, 918, 436)}</a>`).join('')}</nav>`;
  const V = visninger(f.querySelector('.ett'), Object.fromEntries(GRENSER.map(g => [g.id, e => { const s = STORE[g.id]; e.innerHTML = scene({ fil: 'grense-' + g.id, b: 918, h: 436, k: 'snittbilde', ...s }); }])));
  return { side(id) { tema.classList.toggle('stort', !!id); if (id) V.side(id); for (const a of f.querySelectorAll('.stripe a')) a.hash === '#grenser-' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); } };
}

// ---- 5. Vulkaner. Omrissene er ekte profiler fra vest mot øst gjennom toppen, i kilometer. ----
const LOA = '-36,-.26 -34.5,0 -31.5,.23 -27.8,.9 -13.5,2.13 -7.5,2.96 -.8,4.04 0,4.1 1.5,3.99 4.5,3.94 14.2,2.73 24,1.83 28.5,1.57 48,.7 63.8,.34 75.8,.19 81.8,0 82.5,-.15', FUJI = '-14.7,.68 -10.9,.72 -9.2,.86 -7.5,1.03 -4.2,1.57 -3.1,1.94 -1.9,2.5 0,3.74 .6,3.69 2,2.88 3.4,2.28 5.2,1.76 7,1.37 10.4,.94 12.7,.78 14.5,.76 15.3,.65';
const omriss = (s, x, y0 = 0) => { const p = s.split(' ').map(v => v.split(',').map(Number)).filter(v => v[1] >= 0); return `M${rund(p[0][0] + x)} 0L${p.map(v => `${rund(v[0] + x)} ${rund(-(v[1] - y0))}`).join('L')}L${rund(p.at(-1)[0] + x)} 0Z`; };
const REKKE = [['Lava', 'noen få km, tynn lava noen titalls', 1, 8, 40, 'lava'], ['Pyroklastisk strøm', '5–15 km, i store utbrudd 30', 1, 15, 30, 'pyro', 'pyroklastisk'], ['Lahar', '10–100 km', 1, 100, 100, 'lahar', 'lahar'], ['Aske', '100–1 000 km, litt rundt hele jorda', 1, 1000, 1700, 'aske', 'aske']];
function vulkaner(f) {
  return visninger(f, {
    typer(e) {
      const v = (o, n, t, s) => `<figure>${scene(o)}<figcaption><h3>${n}</h3><p>${t}</p><p class="sted">${s}</p></figcaption></figure>`;
      e.innerHTML = `<div class="tovulkaner">${v({ fil: 'skjold', b: 884, h: 398, k: 'snittbilde', alt: 'Skjoldvulkan skåret over: slak og bred, bygd av mange lag lava', navn: [['Lavaen renner langt', 20, 30, 32, 39], ['Lag på lag av lava', 73, 72], ['Magmakammer', 27, 81, 42, 76, { ord: 'magmakammer' }]] }, 'Skjoldvulkan', 'Tynn lava. Slake sider og rolige utbrudd.', 'Mauna Loa, Hawaii')}${v({ fil: 'strato', b: 884, h: 433, k: 'snittbilde', alt: 'Stratovulkan skåret over: bratt, med lag av lava og aske', navn: [['Krater', 62, 22, 52, 28], ['Lag av lava og aske', 24, 42, 41, 52], ['Magmakammer', 72, 83, 58, 82, { ord: 'magmakammer' }]] }, 'Stratovulkan', 'Seig lava. Bratte sider og eksplosive utbrudd.', 'Fuji, Japan')}<div class="ekte"><svg viewBox="-36 -6.2 156 7" aria-label="Omrisset av Mauna Loa og Fuji i samme målestokk" role="img"><path d="${omriss(LOA, 0)}"/><path d="${omriss(FUJI, 102.5, .68)}"/><path class="bakke" d="M-36 0H120"/></svg><p>Slik er de i virkeligheten, i samme målestokk. Mauna Loa er over ti mil bred.</p></div></div>`;
    },
    magma(e) {
      e.innerHTML = utsnitt({ x: 20, y: 400, b: 980, h: 560, alt: 'Snitt som viser tre steder der berg smelter: under et hotspot, under en midthavsrygg og over en plate som synker', navn: [['Hotspot', 150, 470], ['Midthavsrygg', 396, 502, 396, 556], ['Dyphavsgrop', 625, 475, 637, 588], ['Trykket synker', 268, 830, , , { k: 'stor varm' }], ['Plata tar med vann ned', 585, 755, 742, 672, { k: 'stor kald' }], ['Litt av mantelen smelter', 905, 745, 822, 712]],
        t: pil([150, 905], [150, 840], [150, 690], { br: 11, k: 'varm' }) + pil([396, 820], [396, 760], [396, 640], { br: 11, k: 'varm' }) + [[752, 640], [786, 682], [818, 722]].map(([x, y]) => `<path class="drape" d="M${x} ${y}c5-7 8-12 8-17 0 5 3 10 8 17a8.500 8.500 0 1 1-16 0z"/>`).join('') });
    },
    utbrudd(e) {
      const X = km => Math.log10(km) / 3.25 * 100;
      e.innerHTML = `<div class="rekkevidde">${scene({ fil: 'strato', b: 884, h: 300, k: 'snittbilde kutt', alt: 'En stratovulkan' })}<h3>Hvor langt fra vulkanen når det?</h3><div class="rader">${REKKE.map(([n, t, a, b, c, k, o]) => `<div class="rad ${k}"><div class="om">${o ? `<button type="button" class="ord" data-ord="${o}" aria-expanded="false">${n}</button>` : `<b>${n}</b>`}<span>${t}</span></div><div class="bane"><i class="kan" style="width:${rund(Math.min(100, X(c)))}%"></i><i style="width:${rund(X(b))}%"></i></div></div>`).join('')}<div class="akse" aria-hidden="true">${[1, 10, 100, 1000].map(k => `<span style="left:${rund(X(k))}%">${k === 1000 ? '1 000' : k} km</span>`).join('')}</div></div></div>`;
    },
  });
}

// ---- 6. Jordskjelv og tsunami. Plasseringene er skrevet ut av skjelv.py. ----
const HYP = [497.5, 447.8], EPI = [497.5, 187.8], KONTAKT = 'M286 327L346 354 404 387 460 422 541 477 596 512';
function jordskjelv(f) {
  const ringer = [60, 120, 180, 240].map((r, i) => `<circle class="ring" cx="${HYP[0]}" cy="${HYP[1]}" r="${r}" style="--i:${i}"/>`).join('');
  return visninger(f, {
    skjelv(e) {
      e.innerHTML = `<div class="skjelvfigur">${scene({ fil: 'skjelv', b: 1007, h: 559, k: 'snittbilde', alt: 'Snitt gjennom en kyst der en havbunnsplate synker. Skjelvet starter nede i grensen mellom platene', navn: [['Episenter', 60, 26, 49.4, 33.6, { ord: 'episenter', k: 'stor' }], ['Hyposenter', 64, 84, 49.4, 80.1, { ord: 'hyposenter', k: 'stor' }], ['Her satt platene fast', 22, 83, 37, 66.5], ['Bølgene brer seg', 78, 58, 73, 62, { ord: 'bølger' }]],
        t: `<defs><clipPath id="berg"><path d="M0 300L205 302 330 262 560 236 740 205 860 168 1007 110V559H0z"/></clipPath></defs><g clip-path="url(#berg)">${ringer}</g><path class="brudd" d="${KONTAKT}"/><path class="lodd" d="M${HYP.join(' ')}L${EPI.join(' ')}"/><circle class="hyp" cx="${HYP[0]}" cy="${HYP[1]}" r="11"/><circle class="epi" cx="${EPI[0]}" cy="${EPI[1]}" r="8"/>` })}<div class="energi"><p><b>Energien i et jordskjelv</b>Ett tall høyere er 32 ganger så mye.</p><svg viewBox="0 0 330 112" role="img" aria-label="Tre sirkler med areal etter energien: magnitude 5, 6 og 7"><circle cx="40" cy="82" r="1.7"/><circle cx="120" cy="74" r="9.300"/><circle cx="252" cy="56" r="52.500"/><text x="40" y="106">5</text><text x="120" y="106">6</text><text class="inni" x="252" y="62">7</text></svg></div></div>`;
    },
    tsunami(e) {
      e.innerHTML = `<div class="skjelvfigur">${scene({ fil: 'tsunami', b: 1007, h: 559, k: 'snittbilde', alt: 'Havbunnen er løftet og har løftet vannet. En lav bølge går utover havet, og en høy bølge er på vei inn mot en by ved kysten', navn: [['<i>1</i>Havbunnen løftes', 42, 60], ['<i>2</i>Vannet løftes', 38, 20], ['<i>3</i>Lav og rask', 9.5, 24], ['<i>4</i>Høy og langsommere', 66, 5]],
        t: `<path class="forbunn" d="M235 292L269 273 302 268 352 259 403 250 453 243 503 238 537 233"/>` + pil([330, 330], [330, 305], [330, 262], { br: 11 }) + pil([390, 322], [390, 298], [390, 254], { br: 11 }) + pil([450, 312], [450, 290], [450, 250], { br: 11 }) })}<ol class="fart"><li><b>Rundt 700 km/t</b>der havet er 4&nbsp;000 m dypt</li><li><b>Rundt 110 km/t</b>der det er 100 m dypt</li><li><b>Rundt 36 km/t</b>der det er 10 m dypt</li></ol></div>`;
    },
  });
}

// ---- 7. Bergarter ----
const STEIN = [['granitt', 'Granitt', 'Magma som størknet langsomt i dypet'], ['basalt', 'Basalt', 'Lava som størknet raskt'], ['sandstein', 'Sandstein', 'Sand som er presset sammen'], ['kalkstein', 'Kalkstein', 'Skall og skjeletter fra havet'], ['gneis', 'Gneis', 'Omdannet av trykk og varme']];
function bergarter(f) {
  f.innerHTML = `<div class="kretslop">${scene({ fil: 'kretslop', b: 1118, h: 700, k: 'snittbilde', alt: 'Landskap skåret over: vulkan, fjell, elv, hav og lag av stein som presses ned, omdannes og smelter', navn: [['<i>1</i>Magma stivner', 11, 50], ['<i>2</i>Fjellet slites ned', 62, 10], ['<i>3</i>Sand og leire presses sammen', 81, 37], ['<i>4</i>Trykk og varme gjør om steinen', 72, 88], ['<i>5</i>Noe smelter', 44, 95.5]],
    t: pil([232, 470], [250, 400], [222, 290], { br: 11, k: 'varm' }) + pil([520, 130], [640, 150], [690, 228], { br: 11 }) + pil([742, 300], [850, 306], [912, 366], { br: 11 }) + pil([880, 452], [760, 470], [668, 548], { br: 11 }) + pil([600, 612], [500, 655], [396, 640], { br: 11 }) + pil([262, 650], [212, 600], [196, 500], { br: 11, k: 'varm' }) })}<ul class="steiner">${STEIN.map(s => `<li>${bilde(s[0], 300, 300)}<b>${s[1]}</b><span>${s[2]}</span></li>`).join('')}</ul></div>`;
}

// ---- 8. Norge ----
function norge(f, tema, sats) {
  f.innerHTML = `<ol class="tidslinje">${NORGE.map(([b, tid, mill, t, s]) => `<li>${bilde('norge-' + b, 600, 232)}<p class="tid"><b>${tid}</b>${mill ? ' mill. år siden' : ''}</p><h3>${t}</h3><p>${sats(s)}</p></li>`).join('')}</ol>`;
}
export const FIGUR = { jorda, platene, skorpa, grenser, vulkaner, jordskjelv, bergarter, norge };
