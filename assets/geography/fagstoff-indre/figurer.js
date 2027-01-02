/* Figurene i temaene. Bildene er tegnet av skriptene i sources/ og har ingen skrift. Navn, streker, piler og tall ligger oppå som HTML og SVG.
   Hver funksjon i FIGUR får elementet den skal fylle, og svarer med side(id) som viser den delen av temaet som er valgt. */
import { GRENSER, NORGE, TYPER } from './temaer.js?v=3';
import { B as STOR } from './snitt.js?v=3';
const her = f => new URL(f, import.meta.url).href, rund = v => Math.round(v * 100) / 100, sti = n => her(`bilder/${n}.webp?v=2`);
export const bilde = (n, b, h, alt = '') => `<img src="${sti(n)}" width="${b}" height="${h}" alt="${alt}" decoding="async">`;

// ---- byggeklosser ----
/** Et navn i figuren: [tekst, x, y, x og y det peker på, { ord, k, m, kort }]. Tallene er prosent av bildet. Med ord kan man trykke på det.
    På telefon kan navnet få et annet sted (m) og en kortere tekst (kort). Tekst som begynner med et tall, blir et nummer, og på telefon et nummer uten strek og en liste under bildet. */
const merke = ([t, x, y, , , o = {}]) => {
  const s = `style="left:${rund(x)}%;top:${rund(y)}%${o.m ? `;--mx:${rund(o.m[0])}%;--my:${rund(o.m[1])}%` : ''}"`, n = /^(\d) (.+)$/.exec(t), inn = n ? `<i>${n[1]}</i><span>${n[2]}</span>` : o.kort ? `<span class="pc">${t}</span><span class="mob">${o.kort}</span>` : t, k = `merke ${o.k || ''}${o.m ? ' flytt' : ''}${n ? ' nr' : ''}`;
  return o.ord ? `<button type="button" class="${k} ord-merke" data-ord="${o.ord}" aria-expanded="false" ${s}>${inn}</button>` : `<span class="${k}" ${s}>${inn}</span>`;
};
const strek = (x, y, u, v) => { const d = `M${rund(x)} ${rund(y)}L${rund(u)} ${rund(v)}`, p = `M${rund(u)} ${rund(v)}h0`; return `<path class="under" d="${d}"/><path d="${d}"/><path class="under prikk" d="${p}"/><path class="prikk" d="${p}"/>`; };
const streker = navn => `<svg class="streker" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${navn.filter(n => n[3] != null).map(([t, x, y, u, v, o = {}]) => /^\d /.test(t) ? `<g class="pc">${strek(x, y, u, v)}</g>` : o.m ? `<g class="pc">${strek(x, y, u, v)}</g><g class="mob">${strek(...o.m, u, v)}</g>` : strek(x, y, u, v)).join('')}</svg>`;
const nummer = navn => `<ol class="nummer">${navn.map(n => /^(\d) (.+)$/.exec(n[0])).filter(Boolean).map(n => `<li><i>${n[1]}</i>${n[2]}</li>`).join('')}</ol>`;
/** Skyver navn som stikker utenfor bildet, inn igjen. */
function innenfor(f) { for (const s of f.querySelectorAll('.scene')) { const r = s.getBoundingClientRect(); if (r.width) for (const m of s.querySelectorAll('.merke')) { m.style.removeProperty('--dx'); const q = m.getBoundingClientRect(), d = Math.max(0, r.left + 4 - q.left) - Math.max(0, q.right - r.right + 4); if (Math.abs(d) > .5) m.style.setProperty('--dx', d + 'px'); } } }
/** Hvor x ligger i elementet i, også mens x er forstørret eller flyttet av en overgang. */
const plassI = (x, i) => { const r = { x: 0, y: 0, b: x.offsetWidth, h: x.offsetHeight }; for (let n = x; n && n !== i; n = n.offsetParent) { r.x += n.offsetLeft; r.y += n.offsetTop; } return r; };
const passPaa = f => new ResizeObserver(() => innenfor(f)).observe(f);
const tegn = (b, h, t, x = 0, y = 0) => t ? `<svg class="tegn" viewBox="${x} ${y} ${b} ${h}" aria-hidden="true">${t}</svg>` : '';
/** En pil som bøyer av: fra a mot b, trukket mot c. */
function pil(a, c, b, { br = 7, k = '', flyt = 1 } = {}) {
  const l = Math.hypot(b[0] - c[0], b[1] - c[1]), u = [(b[0] - c[0]) / l, (b[1] - c[1]) / l], n = [-u[1], u[0]], h = br * 2.5, r = [b[0] - u[0] * h, b[1] - u[1] * h], p = (v, w) => `${rund(r[0] + u[0] * v + n[0] * w)} ${rund(r[1] + u[1] * v + n[1] * w)}`, d = `M${a.map(rund).join(' ')}Q${c.map(rund).join(' ')} ${p(1, 0)}`;
  return `<g class="pil ${k}"><path class="skaft" stroke-width="${br}" d="${d}"/>${flyt ? `<path class="flyt" stroke-width="${rund(br * .42)}" stroke-dasharray="${br * 1.3} ${br * 2.6}" d="${d}" style="--l:${br * 3.9}px"/>` : ''}<path class="hode" d="M${p(0, br * 1.45)}L${p(h, 0)}L${p(0, -br * 1.45)}Z"/></g>`;
}
/** En vanndråpe med spissen i (x, y). */
const drape = (x, y, r = 1) => `<path class="drape" transform="translate(${rund(x)} ${rund(y)}) scale(${r})" d="M0 0C3 8 8.500 12 8.500 18.500a8.500 8.500 0 1 1-17 0C-8.500 12-3 8 0 0z"/>`;
/** Et bilde med navn oppå. */
const scene = ({ fil, b, h, alt, navn = [], t = '', k = '' }) => `<div class="scene ${k}" style="--a:${rund(b / h)}">${bilde(fil, b, h, alt)}${tegn(b, h, t)}${streker(navn)}${navn.map(merke).join('')}</div>`;
/** Et utsnitt av det store bildet på åpningssiden. Navn og piler bruker enhetene i det store bildet. */
function utsnitt({ x, y, b, h, alt, navn = [], t = '', k = '' }) {
  const N = navn.map(([n, u, v, p, q, o]) => [n, (u - x) / b * 100, (v - y) / h * 100, p == null ? null : (p - x) / b * 100, q == null ? null : (q - y) / h * 100, o?.m ? { ...o, m: [(o.m[0] - x) / b * 100, (o.m[1] - y) / h * 100] } : o]);
  return `<div class="scene utsnitt ${k}" style="--a:${rund(b / h)}"><div class="klipp"><img src="${sti('snitt')}" alt="${alt}" style="width:${rund(STOR[0] / b * 100)}%;left:${rund(-x / b * 100)}%;top:${rund(-y / h * 100)}%"></div>${tegn(b, h, t, x, y)}${streker(N)}${N.map(merke).join('')}</div>`;
}
/** Flere visninger i samme figur. Hver av dem lages første gang den trengs. overgang(fra, til, id) kan lage en egen overgang mellom to av dem.
    straks viser den nye med en gang. Det brukes når man kommer fra et annet tema, for da skal ikke den forrige visningen henge igjen. */
function visninger(f, V, overgang) {
  const laget = {}; let naa; new ResizeObserver(() => naa && innenfor(laget[naa].e)).observe(f);
  return { side(id, straks) { if (straks) f.classList.add('uten'); if (!laget[id]) { const e = document.createElement('div'); e.className = 'visning'; e.dataset.v = id; f.append(e); laget[id] = { e, d: V[id](e) || {} }; void e.offsetWidth; } const fra = naa !== id && laget[naa]; if (fra) fra.d.stopp?.(); naa = id; for (const [k, v] of Object.entries(laget)) { v.e.classList.toggle('paa', k === id); v.e.inert = k !== id; } laget[id].d.start?.(); innenfor(laget[id].e); if (straks) { void f.offsetWidth; f.classList.remove('uten'); } else if (fra) overgang?.(fra.e, laget[id].e, id); }, stopp() { laget[naa]?.d.stopp?.(); }, start() { laget[naa]?.d.start?.(); } };
}

// ---- 1. Jorda innenfra. Kloden er tegnet av kloden.py og sett fra (52° øst, 22° nord). Stykket mellom 21° og 120° øst er tatt bort. ----
const RAD = Math.PI / 180, KL = { lo: 52 * RAD, la: 22 * RAD, snitt: [21 * RAD, 120 * RAD], k: 478.5 };
const LAG = [['Skorpe', '5–70 km tykk', 'fast', .989, 1, '#5d6b75', 'skorpe'], ['Øvre mantel', 'ned til 660 km', 'fast', .8964, .989, '#8d5440', 'mantel'], ['Nedre mantel', '660–2 890 km', 'fast', .5463, .8964, '#a8603f', 'mantel'], ['Ytre kjerne', '2 890–5 150 km', 'flytende jern og nikkel', .1917, .5463, '#f0812c', 'kjerne'], ['Indre kjerne', '5 150–6 371 km', 'fast jern og nikkel, varmest av alt', 0, .1917, '#ffe7ad', 'kjerne']];
/** Hvor et punkt i jorda havner i bildet: i snittflata med lengdegrad lo, med breddegrad fi og avstand r fra midten. */
function iKloden(lo, fi, r) { const { la, lo: L, k } = KL, h = r * Math.cos(fi), z = r * Math.sin(fi), x = h * Math.cos(lo), y = h * Math.sin(lo), w = [Math.cos(la) * Math.cos(L), Math.cos(la) * Math.sin(L), Math.sin(la)], a = [-Math.sin(L), Math.cos(L), 0], u = [w[1] * a[2] - w[2] * a[1], w[2] * a[0] - w[0] * a[2], w[0] * a[1] - w[1] * a[0]]; return [rund(500 + k * (x * a[0] + y * a[1])), rund(500 - k * (x * u[0] + y * u[1] + z * u[2]))]; }
const lagform = (r1, r2) => KL.snitt.map(lo => { const bue = (r, a, b) => Array.from({ length: 41 }, (_, i) => iKloden(lo, (a + (b - a) * i / 40) * RAD, r).join(' ')).join('L'); return `M${bue(r2, 90, -90)}L${r1 ? bue(r1, -90, 90) : iKloden(lo, 0, 0).join(' ')}Z`; }).join('');
const PEK = [[80.6, 22.9], [85.5, 34], [82, 41], [71, 50], [54, 54]];      // der strekene fra lista ender i kloden
/** Kameraet går inn i kanten av kloden til det bare er de ytterste 200 km igjen, og ut igjen når man går tilbake. Bildet vris så «opp» blir opp.
    Det nye bildet har myke kanter til det fyller figuren. Ombestemmer man seg underveis, går kameraet samme vei tilbake. */
let zoom = null;
function innIKanten(fra, til, id) {
  if (zoom) return zoom.snu(); if (matchMedia('(prefers-reduced-motion: reduce), (max-width: 940px)').matches) return;
  const inn = id === 'ytterst', kl = (inn ? fra : til).querySelector('.klode'), lu = (inn ? til : fra).querySelector('.lupe'), a = kl?.getBoundingClientRect(), b = lu?.getBoundingClientRect(); if (!a?.width || !b?.width) return;
  const P = [80.5, 22.4], M = [50, 17.5], S = 34, V = 48, d = [b.left + b.width * M[0] / 100 - a.left - a.width * P[0] / 100, b.top + b.height * M[1] / 100 - a.top - a.height * P[1] / 100], N = 24, mjuk = u => u * u * (3 - 2 * u), kant = (v, p, q) => Math.max(0, Math.min(1, (v - p) / (q - p))), bilder = lag => Array.from({ length: N + 1 }, (_, i) => lag(mjuk(i / N)));
  const valg = { duration: 1300, direction: inn ? 'normal' : 'reverse', fill: 'both' }, f = fra.parentElement, E = [fra, til]; for (const e of [...E, f]) e.classList.add('zoomer'); til.classList.add('ny');
  const A = [kl.animate(bilder(t => ({ transformOrigin: P.map(v => v + '%').join(' '), transform: `translate(${rund(d[0] * t)}px,${rund(d[1] * t)}px) rotate(${rund(-V * t)}deg) scale(${S ** t})`, opacity: 1 - kant(t, .88, .99) })), valg), lu.animate(bilder(t => ({ transformOrigin: M.map(v => v + '%').join(' '), transform: `translate(${rund(-d[0] * (1 - t))}px,${rund(-d[1] * (1 - t))}px) rotate(${rund(V * (1 - t))}deg) scale(${S ** (t - 1)})`, opacity: kant(t, .1, .45) })), valg), lu.animate(bilder(t => ({ '--myk': rund(38 * (1 - kant(t, .55, 1))) + '%' })), valg)];
  // til slutt skjules det gamle bildet uten overgang. Ellers hadde det kommet tilbake for fullt og tonet ut en gang til.
  const naa = zoom = { snu() { for (const v of A) v.reverse(); }, ferdig() { if (zoom !== naa) return; zoom = null; for (const e of E) e.style.transition = 'none'; for (const v of A) v.cancel(); for (const e of [...E, f]) e.classList.remove('zoomer', 'ny'); void f.offsetWidth; for (const e of E) e.style.transition = ''; } };
  Promise.allSettled(A.map(v => v.finished)).then(naa.ferdig);
}
function jorda(f) {
  f.classList.add('jordfigur'); for (const n of ['klode', 'lupe']) new Image().src = sti(n);      // zoomen trenger begge bildene fra første stund
  const v = visninger(f, {
    lagene(e) {
      e.innerHTML = `<div class="klodevis"><div class="scene klode" style="--a:1">${bilde('klode', 1000, 1000, 'Jorda med et stykke skåret ut, så vi ser lagene helt inn til midten')}<svg class="tegn" viewBox="0 0 1000 1000" aria-hidden="true">${LAG.map((l, i) => `<path class="lagform" data-lag="${i}" d="${lagform(l[3], l[4])}"/>`).join('')}</svg></div><svg class="tilnavn" aria-hidden="true"></svg><ol class="lag">${LAG.map((l, i) => `<li data-lag="${i}"><i style="background:${l[5]}"></i><b>${l[0]}</b><span>${l[1].replace(/ /g, '\u00a0').replace('ned\u00a0til', 'ned til')}</span><span>${l[2]}</span></li>`).join('')}</ol></div>`;
      // strekene fra lista til lagene må regnes ut på nytt når figuren endrer størrelse
      const k = e.querySelector('.klode'), s = e.querySelector('.tilnavn'), L = [...e.querySelectorAll('.lag li')], m = () => { const v = e.querySelector('.klodevis'), b = plassI(k, v), under = plassI(L[0], v).y > b.y + b.h - 8; s.innerHTML = under ? '' : L.map((l, i) => { const r = plassI(l, v), x = r.x + 2, y = r.y + 11, p = [b.x + PEK[i][0] / 100 * b.b, b.y + PEK[i][1] / 100 * b.h], d = `M${rund(x)} ${rund(y)}H${rund(x - 12)}L${p.map(rund).join(' ')}`, o = `M${p.map(rund).join(' ')}h0`; return `<g data-lag="${i}"><path class="under" d="${d}"/><path d="${d}"/><path class="under prikk" d="${o}"/><path class="prikk" d="${o}"/></g>`; }).join(''); };
      new ResizeObserver(m).observe(e);
      const vis = i => { for (const x of e.querySelectorAll('[data-lag]')) x.classList.toggle('paa', x.dataset.lag === i); e.classList.toggle('valgt', i != null); };
      e.addEventListener('pointerover', v => vis(v.target.closest('[data-lag]')?.dataset.lag)); e.addEventListener('pointerleave', () => vis()); e.addEventListener('click', v => vis(v.target.closest('[data-lag]')?.dataset.lag));
    },
    ytterst(e) {
      e.innerHTML = `<div class="scene lupe" style="--a:1.16">${bilde('lupe', 720, 720, 'De ytterste 200 kilometerne av jorda: skorpa, den stive delen av mantelen og den seige delen under')}${streker([[0, 17.5, 14, 17.5, 21.6], [0, 74, 30, 74, 22]].map(v => [0, v[1], v[2], v[3], v[4]]))}<div class="klamme" style="top:17.5%;height:45.6%"></div>${[['Havbunnsskorpe', 17.5, 12], ['Kontinentalskorpe', 74, 33], ['Stiv del av mantelen', 31, 45, , , { m: [21, 42] }], ['<b>Litosfæren: dette er platene</b>Rundt 100 km tykk', 96.5, 52, , , { k: 'hoyre stor', m: [95, 54] }], ['<b>Astenosfæren</b>Varm og seig, men fast', 50, 80, , , { k: 'stor' }]].map(merke).join('')}</div>`;
    },
  }, innIKanten);
  return { ...v, stopp() { zoom?.ferdig(); v.stopp(); } };
}

// ---- 2. Platene ----
/* Navnene med 1 til slutt får ikke plass på telefon. To tall til slutt er et eget sted på telefon, der pilene er større. */
/* Platene på hver side av grensen går hver sin vei. Tallet til slutt sier hvilken side den første plata ligger på når platene glir forbi hverandre. */
const KARTNAVN = [['Stillehavet', 9, 43], ['Nord-Amerika', 23.5, 17, [25, 12.6]], ['Sør-Amerika', 32, 54], ['Nazca', 21, 72.5, 1], ['Afrika', 52.5, 50], ['Eurasia', 66, 15, [64, 11.5]], ['Arabia', 60.2, 34, 1], ['India', 68.6, 41, [68.6, 43.5]], ['Australia', 82.5, 68], ['Filippinene', 84.6, 37.6, 1], ['Antarktis', 57, 95]];
/* Punktene ligger tvers over Nord-Atlanteren, der fargen sier rundt 170, 0 og 170 millioner år. */
const ALDER = [['Eldst', 21.6, 20.5, 28.1, 26.6, { m: [20, 17] }], ['Yngst', 29.8, 50.5, 34.5, 36, { m: [29, 53] }], ['Eldst', 48.6, 31, 41.9, 35.4, { m: [50.5, 30] }]];
/* Pilene med 1 til slutt får ikke plass på telefon, for der er de tegnet større. */
const BRUK = [[443.4, 25, 1], [434.9, 282.6], [357, 140.2], [165.7, 288.7], [652.8, 233.3, 1], [702.1, 410.3], [165.3, 436, 1], [433.8, 343.6, 1], [276.9, 316.1], [197.1, 186.8, 1], [828, 100.3], [912.8, 284.2], [770.1, 282.1], [721.8, 196.6, 1], [684.5, 140.8], [166.8, 117.5], [874.2, 400.6]];
let plater; const hentPlater = () => plater ??= fetch(her('plater.json?v=2')).then(r => { if (!r.ok) throw Error('Platene kunne ikke hentes'); return r.json(); });
function toPiler([type, x, y, v, fart], pc) {
  const a = v * RAD, c = Math.cos(a), s = Math.sin(a), l = 13 + Math.sqrt(fart) * 1.9, P = (p, q) => `${rund(x + c * p - s * q)} ${rund(y + s * p + c * q)}`, en = (p, q, r) => `<path d="M${P(p, q)}L${P(p + r * l, q)}M${P(p + r * (l - 6), q - 5)}L${P(p + r * l, q)}L${P(p + r * (l - 6), q + 5)}"/>`;
  const ut = type === 'spr' ? en(4.5, 0, 1) + en(-4.5, 0, -1) : type === 'kol' ? en(-l - 5, 0, 1) + en(l + 5, 0, -1) : en(-l / 2, -7, 1) + en(l / 2, 7, -1); return `<g class="platepil${pc ? ' pc' : ''}">${ut}</g>`;
}
function platene(f) {
  return visninger(f, {
    idag(e) {
      e.innerHTML = `<div class="kartfigur"><div class="scene kart" style="--a:${rund(1000 / 486.7)}">${bilde('verden', 1400, 681, 'Verdenskart med jordas plater, grensene mellom dem og piler som viser hvilken vei platene går')}<svg class="tegn plater" viewBox="0 0 1000 486.7" aria-hidden="true"></svg>${KARTNAVN.map(([n, x, y, m]) => `<span class="kartnavn${m === 1 ? ' pc' : m ? ' flytt' : ''}" style="left:${x}%;top:${y}%${m?.length ? `;--mx:${m[0]}%;--my:${m[1]}%` : ''}">${n}</span>`).join('')}</div><ul class="forklar">${[['M23 3V21', '#53e9ff', 'M18 12H7m4-4-4 4 4 4M28 12H39m-4-4 4 4-4 4', 'Fra hverandre'], ['M23 3V21', '#ff6a4d', 'M6 12H17m-4-4 4 4-4 4M40 12H29m4-4-4 4 4 4', 'Mot hverandre'], ['M5 12H41', '#ffd557', 'M12 6H32m-3-3 3 3-3 3M34 18H14m3-3-3 3 3 3', 'Forbi hverandre']].map(v => `<li><svg viewBox="0 0 46 24" aria-hidden="true"><path d="${v[0]}" stroke="${v[1]}" stroke-width="3"/><path d="${v[2]}"/></svg>${v[3]}</li>`).join('')}</ul></div>`;
      hentPlater().then(P => { e.querySelector('.plater').innerHTML = ['gli', 'spr', 'kol'].map(k => `<path class="kant" d="${P[k]}"/>`).join('') + ['gli', 'spr', 'kol'].map(k => `<path class="${k}" d="${P[k]}"/>`).join('') + '<g class="platepiler">' + BRUK.map(([x, y, pc]) => toPiler(P.piler.find(p => p[1] === x && p[2] === y), pc)).join('') + '</g>'; }).catch(() => { });
    },
    hvorfor(e) {
      e.innerHTML = utsnitt({ x: 262, y: 452, b: 800, h: 640, alt: 'Snitt gjennom havbunnen fra midthavsryggen til dyphavsgropa, der plata synker ned i mantelen', navn: [['Midthavsrygg', 396, 500, 396, 556, { m: [384, 481] }], ['Ryggskyv', 486, 660, , , { ord: 'ryggskyv', k: 'stor' }], ['Kald og tung havbunn', 546, 545, 570, 585, { kort: 'Kald havbunn' }], ['Dyphavsgrop', 712, 500, 639, 588, { m: [706, 481] }], ['Platedrag', 968, 800, , , { ord: 'platedrag', k: 'stor' }], ['Mantelen er fast, men seig', 500, 930]],
        t: pil([425, 592], [500, 600], [585, 612], { br: 7 }) + pil([738, 686], [800, 755], [944, 930], { br: 14 }) });
    },
    havbunnen(e) {
      e.innerHTML = `<div class="kartfigur"><div class="scene kart" style="--a:${rund(1000 / 486.7)}">${bilde('alder', 1100, 535, 'Verdenskart der havbunnen har farge etter alder. Den er yngst langs midthavsryggene og eldst nær kontinentene')}${streker(ALDER)}${ALDER.map(merke).join('')}</div><div class="skala"><span>Helt ny</span><i></i><span>180 millioner år</span></div></div>`;
    },
    pangea(e) { let v; import('./pangea.js?v=3').then(m => v = m.pangea(e)); return { start: () => v?.start(), stopp: () => v?.stopp() }; },
  });
}

// ---- 3. Havbunn og kontinent ----
function skorpa(f) {
  const s = (fil, alt, navn, km, fra, til, kube, vekt, t) => `<div class="soyle"><h3>${navn}</h3><div class="scene" style="--a:${rund(520 / 680)}">${bilde(fil, 520, 680, alt)}<div class="maal smal" style="top:${fra}%;height:${rund(til - fra)}%"><span>${km}</span></div><div class="maal hele"></div>${streker(t)}${t.map(merke).join('')}</div><div class="liter">${bilde('liter-' + kube, 260, 260)}<p>1 liter ${kube}<b>${vekt}</b></p></div></div>`;
  f.innerHTML = `<div class="soyler">${s('soyle-hav', 'Søyle gjennom havbunnen: 7 kilometer skorpe over stiv mantel', 'Havbunn', '7 km', 24.1, 28.1, 'basalt', '3,0 kg', [['<b>Skorpe</b>basalt', 44, 46, 44, 32.2, { kort: 'Basalt' }], ['Stiv mantel', 37, 64]])}<div class="plata"><span>Plata er rundt 100&nbsp;km tykk</span></div>${s('soyle-land', 'Søyle gjennom et kontinent: 35 kilometer skorpe over stiv mantel', 'Kontinent', '35 km', 21.6, 40.9, 'granitt', '2,7 kg', [['<b>Skorpe</b>granitt og gneis', 49, 41.8, , , { kort: 'Mest granitt', m: [43, 48] }], ['Stiv mantel', 37, 64]])}</div>`; passPaa(f);
}

// ---- 4. Plategrensene: sju kort, og ett stort bilde når man velger et av dem ----
const SK = '<svg class="t" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h4l2-5 3 11 3-14 3 11 2-3h3"/></svg>', VU = '<svg class="t" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20 9.5 8h5L21 20zM12 8V3M8.5 5 7 3.5M15.5 5 17 3.5"/></svg>';
export const TEGN = `<p class="tegnene" aria-hidden="true"><span>${SK}Jordskjelv</span><span>${VU}Vulkaner</span></p>`;
export const fakta = (g, alt) => `<dl class="fakta"><div><dt>${SK}Jordskjelv</dt><dd>${alt && g.mer || g.skjelv}</dd></div><div><dt>${VU}Vulkaner</dt><dd>${g.vulkan}</dd></div></dl>`;
/* Navn og piler i de store bildene. Tallene er prosent av bildet (918 × 612). */
const P = (x, y) => [x * 9.18, y * 6.12], rett = (a, b, br = 10, k) => pil(P(...a), P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), P(...b), { br, k }), bue = (a, c, b, br = 11, k) => pil(P(...a), P(...c), P(...b), { br, k }), vann = (...p) => p.map(v => drape(...P(...v))).join('');
const STORE = {
  havkont: { alt: 'Havbunnsplate som synker under et kontinent med vulkan og fjell', navn: [['Dyphavsgrop', 20, 40.5, 29.8, 51.5], ['Havbunnsplate', 11.5, 56.3], ['Vulkan', 62.2, 4.8, 62.2, 12.6, { m: [62.2, 5.8] }], ['Fjellkjede', 90.5, 7, 80, 13.2, { m: [87.5, 6.2] }], ['Magmakammer', 80, 44, 67.5, 43.8, { ord: 'magmakammer' }], ['Kontinent', 88, 35.5, , , { m: [88, 33] }], ['Vann fra plata får<br>litt av mantelen til å smelte', 82, 79, 64.5, 82, { kort: 'Vann får litt<br>til å smelte' }]], t: bue([27, 58.5], [34, 61.5], [47.5, 86]) + vann([48.6, 73.5], [53, 80], [57.4, 86.5]) },
  havhav: { alt: 'Havbunnsplate som synker under en annen havbunnsplate med en vulkanøy', navn: [['Dyphavsgrop', 20, 42, 30, 53.5], ['Gammel, kald plate', 13.5, 57.8, , , { kort: 'Kald plate' }], ['Vulkanøy', 74, 14, 61.4, 25], ['Yngre plate', 87, 54.5], ['Vann fra plata får<br>litt av mantelen til å smelte', 80.5, 79, 63, 80, { kort: 'Vann får litt<br>til å smelte' }]], t: bue([27, 60.8], [34, 64], [47, 87]) + vann([47.5, 73], [51.9, 79.5], [56.3, 86]) },
  kontkont: { alt: 'To kontinenter som presses sammen til en høy fjellkjede med tykk skorpe', navn: [['Lagene foldes', 79, 13, 62.5, 20.5], ['Flak skyves<br>over hverandre', 21, 57.5, 43, 42], ['Kontinent', 9, 38.5], ['Kontinent', 91, 38.5], ['Skorpa blir opptil 70 km tykk', 52, 54, , , { m: [66, 55.5], kort: 'Opptil 70 km tykk' }]], t: rett([3, 45.5], [18, 45.5], 11) + rett([97, 45.5], [82, 45.5], 11) },
  rygg: { alt: 'Midthavsrygg der platene glir fra hverandre og magma stiger opp imellom', navn: [['Midthavsrygg', 50, 26, 50, 42.5], ['Magma', 66, 66, 52, 55], ['Ny havbunn', 33, 39.5, 45, 45.5], ['Eldre havbunn', 9.5, 45, , , { kort: 'Eldre' }], ['Eldre havbunn', 90.5, 45, , , { kort: 'Eldre' }], ['Varmt berg stiger', 63.5, 84, , , { m: [72, 84] }]], t: rett([37, 56], [19, 60], 11) + rett([63, 56], [81, 60], 11) + rett([50, 95], [50, 70], 14, 'varm') },
  rift: { alt: 'Et kontinent som sprekker opp, med en dal der blokkene har sunket inn', navn: [['Riftdal', 50, 9.5], ['Blokker synker', 21, 40, 39, 37.5], ['Skorpa blir tynnere', 81, 40, 62.5, 44], ['Magma', 66, 62, 52.5, 54], ['Varmt berg stiger', 63.5, 84, , , { m: [72, 84] }]], t: rett([30, 55.5], [12, 55.5], 11) + rett([70, 55.5], [88, 55.5], 11) + rett([50, 95], [50, 70], 14, 'varm') },
  glide: { alt: 'To plater som glir sidelengs forbi hverandre. En vei og en elv er blitt forskjøvet', navn: [['Forkastning', 62, 80, 50.1, 80, { m: [66, 80] }], ['Elva er forskjøvet', 31, 40.6, 49.8, 40.6, { m: [27, 41] }]], t: rett([37.6, 64.5], [38.2, 50], 12) + rett([62.4, 50.5], [61.8, 65], 12) },
  hotspot: { alt: 'Skjoldvulkan over et hotspot, med eldre og lavere øyer bortover', navn: [['Yngst, med utbrudd', 87, 13, 70.8, 24.6], ['Eldre og slitt ned', 26, 14, 40.5, 30], ['Havbunnsplate', 12, 56.3], ['<b>Hotspot</b>Varmt berg stiger', 86, 80, 74, 80, { kort: 'Hotspot' }]], t: rett([48, 56.3], [30, 56.3], 11) + rett([69.5, 97], [69.5, 71], 14, 'varm') },
};
function grenser(f, tema) {
  f.innerHTML = `<div class="sju">${GRENSER.map(g => `<a class="kortet ${g.type}" href="#grenser-${g.id}"><div class="utklipp">${bilde('grense-' + g.id, 918, 612)}<span class="tag">${TYPER[g.type]}</span></div><h3>${g.t}</h3><p>${g.form}</p><p class="sted">${g.sted}</p>${fakta(g)}</a>`).join('')}</div><div class="ett"></div><nav class="stripe" aria-label="De sju tilfellene">${GRENSER.map(g => `<a href="#grenser-${g.id}" title="${g.t}" aria-label="${g.t}" class="${g.type}">${bilde('grense-' + g.id, 918, 612)}</a>`).join('')}</nav>`;
  const V = visninger(f.querySelector('.ett'), Object.fromEntries(GRENSER.map(g => [g.id, e => { const s = STORE[g.id]; e.innerHTML = scene({ fil: 'grense-' + g.id, b: 918, h: 612, k: 'snittbilde', ...s }); }])));
  return { side(id, straks) { straks ||= !tema.classList.contains('stort'); tema.classList.toggle('stort', !!id); if (id) V.side(id, straks); for (const a of f.querySelectorAll('.stripe a')) a.hash === '#grenser-' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); } };
}

// ---- 5. Vulkaner. Omrissene er ekte profiler fra vest mot øst gjennom toppen, i kilometer. ----
const LOA = '-36,-.26 -34.5,0 -31.5,.23 -27.8,.9 -13.5,2.13 -7.5,2.96 -.8,4.04 0,4.1 1.5,3.99 4.5,3.94 14.2,2.73 24,1.83 28.5,1.57 48,.7 63.8,.34 75.8,.19 81.8,0 82.5,-.15', FUJI = '-14.7,.68 -10.9,.72 -9.2,.86 -7.5,1.03 -4.2,1.57 -3.1,1.94 -1.9,2.5 0,3.74 .6,3.69 2,2.88 3.4,2.28 5.2,1.76 7,1.37 10.4,.94 12.7,.78 14.5,.76 15.3,.65';
const omriss = (s, x, y0 = 0) => { const p = s.split(' ').map(v => v.split(',').map(Number)).filter(v => v[1] >= 0); return `M${rund(p[0][0] + x)} 0L${p.map(v => `${rund(v[0] + x)} ${rund(-(v[1] - y0))}`).join('L')}L${rund(p.at(-1)[0] + x)} 0Z`; };
function vulkaner(f) {
  return visninger(f, {
    typer(e) {
      const v = (o, n, t, s) => `<figure>${scene(o)}<figcaption><h3>${n}</h3><p>${t}</p><p class="sted">Eksempel: ${s}</p></figcaption></figure>`;
      e.innerHTML = `<div class="tovulkaner">${v({ fil: 'skjold', b: 884, h: 398, k: 'snittbilde', alt: 'Skjoldvulkan skåret over: slak og bred, bygd av mange lag lava', navn: [['Lavaen renner langt', 20, 27, 32, 39], ['Lag på lag av lava', 77, 73], ['Magmakammer', 24, 83, 42, 76, { ord: 'magmakammer' }]] }, 'Skjoldvulkan', 'Tynn lava. Slake sider og rolige utbrudd.', 'Mauna Loa, Hawaii')}${v({ fil: 'strato', b: 884, h: 398, k: 'snittbilde', alt: 'Stratovulkan skåret over: bratt, med lag av lava og aske', navn: [['Krater', 64, 16, 52, 26], ['Lag av lava og aske', 21, 42, 40, 53], ['Magmakammer', 77, 86, 58.5, 85, { ord: 'magmakammer' }]] }, 'Stratovulkan', 'Seig lava. Bratte sider og eksplosive utbrudd.', 'Fuji, Japan')}<div class="ekte"><div class="omriss"><svg viewBox="-36 -5.2 156 5.6" aria-label="Omrisset av Mauna Loa og Fuji i samme målestokk" role="img"><path d="${omriss(LOA, 0)}"/><path d="${omriss(FUJI, 103.5, .68)}"/><path class="bakke" d="M-36 0H120"/></svg><span style="left:23%">Mauna Loa</span><span style="left:89.4%">Fuji</span></div><p>Slik er de i virkeligheten, i samme målestokk. Mauna Loa er rundt 100 km bred.</p></div></div>`;
    },
    magma(e) {
      e.innerHTML = utsnitt({ x: 58, y: 400, b: 980, h: 690, alt: 'Snitt som viser tre steder der berg smelter: under et hotspot, under en midthavsrygg og over en plate som synker', navn: [['Hotspot', 150, 466], ['Midthavsrygg', 396, 500, 396, 556], ['Dyphavsgrop', 620, 470, 637, 588, { m: [672, 454] }], ['<b>Trykket synker</b>når varmt berg stiger', 273, 1036, , , { k: 'varm', kort: 'Trykket synker', m: [273, 1048] }], ['<b>Vann</b>følger med plata ned', 610, 800, 750, 690, { k: 'stor kald', m: [706, 885] }], ['Litt av mantelen<br>smelter', 938, 672, 829, 711, { kort: 'Smelter', m: [945, 692] }]],
        t: pil([150, 1006], [150, 880], [150, 712], { br: 13, k: 'varm' }) + pil([396, 1006], [396, 860], [396, 652], { br: 13, k: 'varm' }) + [[696, 591], [728, 620], [778, 681]].map(v => drape(...v, 1.1)).join('') });
    },
    // Tallene er det vanlige. Store utbrudd når lenger.
    utbrudd(e) {
      e.innerHTML = scene({ fil: 'utbrudd', b: 1020, h: 689, k: 'snittbilde', alt: 'En stratovulkan i utbrudd: aske driver med vinden, en pyroklastisk strøm velter ned siden, lava renner et lite stykke og en lahar følger dalen', navn: [['<b>Aske</b>100–1 000 km', 74, 9, , , { ord: 'aske', k: 'stor' }], ['<b>Pyroklastisk strøm</b>5–15 km', 76, 52, 66, 69, { ord: 'pyroklastisk', k: 'stor', m: [74, 50] }], ['<b>Lava</b>noen få km', 12.5, 61, 29.3, 68, { ord: 'lava', k: 'stor' }], ['<b>Lahar</b>10–100 km', 40, 90, 57, 82.5, { ord: 'lahar', k: 'stor' }]] });
    },
  });
}

// ---- 6. Jordskjelv og tsunami. Plasseringene er skrevet ut av skjelv.py. ----
const HYP = [497.5, 447.8], EPI = [497.5, 187.8], KONTAKT = 'M286 327L346 354 404 387 460 422 541 477 596 512';
function jordskjelv(f) {
  const TS = [['1 Havbunnen løftes', 42, 60], ['2 Vannet løftes', 38, 20], ['3 Lav og rask', 10.5, 24], ['4 Høy og langsommere', 62, 5.2, , , { m: [62, 7.4] }], ['Havbunnen før', 64, 52, 53.3, 42.7]];
  const ringer = [60, 120, 180, 240].map((r, i) => `<circle class="ring" cx="${HYP[0]}" cy="${HYP[1]}" r="${r}" style="--i:${i}"/>`).join('');
  return visninger(f, {
    skjelv(e) {
      e.innerHTML = `<div class="skjelvfigur">${scene({ fil: 'skjelv', b: 1007, h: 559, k: 'snittbilde', alt: 'Snitt gjennom en kyst der en havbunnsplate synker. Skjelvet starter nede i grensen mellom platene', navn: [['Episenter', 60, 26, 49.4, 33.6, { ord: 'episenter', k: 'stor' }], ['Hyposenter', 65, 86, 49.4, 80.1, { ord: 'hyposenter', k: 'stor' }], ['Her satt platene fast', 22, 83, 37, 66.5], ['Bølgene brer seg', 82, 47, 68.4, 56.5, { ord: 'bølger' }]],
        t: `<defs><clipPath id="berg"><path d="M0 300L205 302 330 262 560 236 740 205 860 168 1007 110V559H0z"/></clipPath></defs><g clip-path="url(#berg)">${ringer}</g><path class="brudd" d="${KONTAKT}"/><path class="lodd" d="M${HYP.join(' ')}L${EPI.join(' ')}"/><circle class="hyp" cx="${HYP[0]}" cy="${HYP[1]}" r="11"/><circle class="epi" cx="${EPI[0]}" cy="${EPI[1]}" r="8"/>` })}<div class="energi"><p><b>Energien i et jordskjelv</b>ved magnitude 5, 6 og 7</p><svg viewBox="0 0 330 112" role="img" aria-label="Tre sirkler med areal etter energien: magnitude 5, 6 og 7"><circle cx="40" cy="82" r="1.7"/><circle cx="120" cy="74" r="9.300"/><circle cx="252" cy="56" r="52.500"/><text x="40" y="106">5</text><text x="120" y="106">6</text><text class="inni" x="252" y="62">7</text></svg></div></div>`;
    },
    tsunami(e) {
      e.innerHTML = `<div class="skjelvfigur">${scene({ fil: 'tsunami', b: 1007, h: 559, k: 'snittbilde', alt: 'Havbunnen er løftet og har løftet vannet. En lav bølge går utover havet, og en høy bølge er på vei inn mot en by ved kysten', navn: TS,
        t: `<path class="forbunn" d="M235 292L269 273 302 268 352 259 403 250 453 243 503 238 537 233"/>` + pil([330, 330], [330, 305], [330, 262], { br: 11 }) + pil([390, 322], [390, 298], [390, 254], { br: 11 }) + pil([450, 312], [450, 290], [450, 250], { br: 11 }) })}${nummer(TS)}<ol class="fart"><li><b>Rundt 700 km/t</b>der havet er 4&nbsp;000 m dypt</li><li><b>Rundt 110 km/t</b>der det er 100 m dypt</li><li><b>Rundt 36 km/t</b>der det er 10 m dypt</li></ol></div>`;
    },
  });
}

// ---- 7. Bergarter ----
/* Gruppe, så [bilde, navn, hvordan den ble til, sted i Norge]. Stedene er kontrollert i docs/indre-krefter-fakta/norge-1.md og norge-2.md. */
const STEIN = [['Størkningsbergart', [['granitt', 'Granitt', 'Størknet sakte i dypet', 'Monolitten i Oslo'], ['basalt', 'Basalt', 'Størknet raskt på overflata', 'Kolsås']]], ['Avsetningsbergart', [['sandstein', 'Sandstein', 'Sand som er presset sammen', 'Ringerike'], ['kalkstein', 'Kalkstein', 'Skall av dyr fra havet', 'Hovedøya']]], ['Omdannet bergart', [['gneis', 'Gneis', 'Presset og varmet opp i dypet', 'Geiranger'], ['marmor', 'Marmor', 'Kalkstein som er gjort om', 'Fauske']]]];
const KR = [['1 Magma stivner', 41.5, 59.5, 28.6, 62.5, { m: [25.4, 62.5] }], ['2 Fjellet slites ned', 64, 9], ['3 Sand og leire presses sammen', 79, 36], ['4 Trykk og varme gjør om steinen', 78, 84], ['5 Noe smelter', 51, 95.3]];
function bergarter(f) {
  return visninger(f, {
    typer(e) { e.innerHTML = `<div class="steiner">${STEIN.map(([t, l]) => `<section><h3>${t}</h3><ul>${l.map(s => `<li>${bilde(s[0], 360, 360)}<b>${s[1]}</b><span>${s[2]}</span><span class="sted">${s[3]}</span></li>`).join('')}</ul></section>`).join('')}</div>`; },
    kretslopet(e) {
      e.innerHTML = scene({ fil: 'kretslop', b: 1118, h: 700, k: 'snittbilde', alt: 'Landskap skåret over: vulkan, fjell, elv, hav og lag av stein som presses ned, omdannes og smelter', navn: KR,
        t: pil([232, 470], [250, 400], [222, 290], { br: 11, k: 'varm' }) + pil([520, 130], [640, 150], [690, 228], { br: 11 }) + pil([742, 300], [850, 306], [912, 366], { br: 11 }) + pil([880, 452], [760, 470], [668, 548], { br: 11 }) + pil([600, 612], [500, 655], [396, 640], { br: 11 }) + pil([262, 650], [212, 600], [196, 500], { br: 11, k: 'varm' }) }) + nummer(KR);
    },
  });
}

// ---- 8. Norge ----
function norge(f, tema, sats) {
  f.innerHTML = `<ol class="tidslinje">${NORGE.map(([b, tid, mill, t, s]) => `<li class="${b}">${bilde('norge-' + b, 600, 232)}<p class="tid"><b>${tid}</b>${mill ? ' mill. år siden' : ''}</p><h3>${t}</h3><p>${sats(s)}</p></li>`).join('')}</ol>`;
}
export const FIGUR = { jorda, platene, skorpa, grenser, vulkaner, jordskjelv, bergarter, norge };
