/* Tegnebrettet: SVG-laget alle tegningene ligger i, med kamera, navn og et lerret for røyk, dråper og bølger.
   En tegning er { bygg(b, S), liv(k, S, t, T), lever(S) }. bygg går gjennom delene i samme rekkefølge hver gang, og brettet endrer bare det som er nytt. Da koster en tegning i ro ingenting.
   Lerretet over tegner det som rører seg hele tida. Alt der regnes ut fra tida, så et stillbilde blir likt hver gang. */
import { klem, skala } from '../trinn/trinn.js?v=3';
import { lagDel } from '../trinn/rigg.js?v=3';
const NS = 'http://www.w3.org/2000/svg', el = n => document.createElementNS(NS, n), r1 = v => Math.round(v * 10) / 10;
export const mobil = innerWidth < 700;

/* ---------- tall og linjer ---------- */
export const fro = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const myk = (a, b, x) => { const u = klem((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const blend = (a, b, u) => a + (b - a) * u;
/** Jevn støy mellom −1 og 1 */
export const ru = (x, f = 0) => { const i = Math.floor(x), u = x - i, v = u * u * (3 - 2 * u); return (fro(i + f * 57) * (1 - v) + fro(i + 1 + f * 57) * v) * 2 - 1; };
export const ru3 = (x, f = 0) => .57 * ru(x, f) + .28 * ru(x * 2.1, f + 1) + .15 * ru(x * 4.3, f + 2);
export const linje = (ps, m = 'M') => { let s = ''; for (let i = 0; i < ps.length; i++) s += (i ? 'L' : m) + r1(ps[i][0]) + ' ' + r1(ps[i][1]); return s; };
/** Myk kurve gjennom punktene */
export const kurve = (ps, m = 'M') => { let s = m + r1(ps[0][0]) + ' ' + r1(ps[0][1]); for (let i = 0; i < ps.length - 1; i++) { const a = ps[i - 1] || ps[i], b = ps[i], c = ps[i + 1], d = ps[i + 2] || c; s += `C${r1(b[0] + (c[0] - a[0]) / 6)} ${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (d[0] - b[0]) / 6)} ${r1(c[1] - (d[1] - b[1]) / 6)} ${r1(c[0])} ${r1(c[1])}`; } return s; };
/** Høyden i x på en linje med punkter sortert etter x */
export const ved = (ps, x) => { let i = 1; while (i < ps.length - 1 && ps[i][0] < x) i++; const a = ps[i - 1], b = ps[i]; return blend(a[1], b[1], klem((x - a[0]) / (b[0] - a[0]))); };
export const rekke = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const bland = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(blend(v, B[i], klem(u))).toString(16).padStart(2, '0')).join(''); };

/* ---------- brettet ---------- */
let brettNr = 0;
class Brett {
  constructor(rot) { this.mor = rot; this.n = new Map(); this.nr = 'b' + ++brettNr + '-'; } // nr står foran navnet på hvert utsnitt: tegningene i de ulike fanene ligger i samme SVG, så to like navn ville gitt den ene tegningen utsnittet til den andre
  e(navn, id, a) { let n = this.n.get(id); if (!n) { n = { e: el(navn), a: {} }; this.mor.append(n.e); this.n.set(id, n); } if (a) for (const k in a) { const v = a[k]; if (n.a[k] === v) continue; n.a[k] = v; if (k === 'o') { const skjult = v < .004; if (skjult !== !!n.skjult) { n.skjult = skjult; n.e.style.display = skjult ? 'none' : ''; } if (!skjult) n.e.setAttribute('opacity', Math.round(v * 1000) / 1000); } else n.e.setAttribute(k === 'f' ? 'data-feature' : k, k === 'clip-path' ? v.replace('#', '#' + this.nr) : v); } return n; }
  /** En strek eller flate. d kan være en funksjon, som bare kjøres når delen er synlig. */
  p(id, d, a) { const n = this.e('path', id, a); if (n.skjult) return n.e; if (typeof d === 'function') d = d(); if (n.d !== d) n.e.setAttribute('d', n.d = d); return n.e; }
  /** En gruppe. Innholdet bygges bare når gruppa er synlig. */
  g(id, a, f) { const n = this.e('g', id, a); if (n.skjult || !f) return n.e; const m = this.mor; this.mor = n.e; f(n.e); this.mor = m; return n.e; }
  /** Noe som aldri endrer seg */
  fast(id, f, a) { const n = this.e('g', id, a); if (n.ferdig) return n.e; n.ferdig = true; const m = this.mor; this.mor = n.e; const h = f(n.e); if (typeof h === 'string') n.e.innerHTML = h; this.mor = m; return n.e; }
  /** Utsnitt: alt i grupper med clip-path="url(#id)" klippes til d */
  klipp(id, d) { let n = this.n.get(id); if (!n) { const c = el('clipPath'), p = el('path'); c.id = this.nr + id; c.append(p); this.mor.append(c); this.n.set(id, n = { e: c, p }); } if (n.d !== d) n.p.setAttribute('d', n.d = d); }
}

/* ---------- mønstre, farger og glød ---------- */
const flis = (s, f) => { const c = document.createElement('canvas'); c.width = c.height = s; f(c.getContext('2d'), s); return c.toDataURL(); };
const korn = (n, farger, st, a) => flis(240, (k, s) => { for (let i = 0; i < n; i++) { const x = fro(i * 1.3) * s, y = fro(i * 2.1 + 9) * s, r = st * (.35 + fro(i * 3.7) ** 2 * 1.6); k.fillStyle = farger[i % farger.length]; k.globalAlpha = a * (.4 + .6 * fro(i + .5)); for (const dx of [0, -s, s]) for (const dy of [0, -s, s]) if (x + dx > -9 && x + dx < s + 9 && y + dy > -9 && y + dy < s + 9) { k.beginPath(); k.ellipse(x + dx, y + dy, r * 1.5, r, fro(i * 5) * 3, 0, 7); k.fill(); } } });
const strok = (n, farger, l, v, a) => flis(240, (k, s) => { k.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = fro(i * 1.9) * s, y = fro(i * 2.7 + 4) * s, L = l * (.4 + fro(i * 3.1)), w = v + (fro(i * 7) - .5) * .5; k.strokeStyle = farger[i % farger.length]; k.globalAlpha = a * (.4 + .6 * fro(i + .2)); k.lineWidth = .7 + 1.1 * fro(i * 4.4); for (const dx of [0, -s, s]) for (const dy of [0, -s, s]) { k.beginPath(); k.moveTo(x + dx, y + dy); k.quadraticCurveTo(x + dx + L * .5 * Math.cos(w) + 3, y + dy + L * .5 * Math.sin(w) - 3, x + dx + L * Math.cos(w), y + dy + L * Math.sin(w)); k.stroke(); } } });
const lin = (id, st, b = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${b}>${st.map(([o, c, a]) => `<stop offset="${o}" ${c.startsWith('var') ? `style="stop-color:${c}"` : `stop-color="${c}"`}${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rund = (id, st) => `<radialGradient id="${id}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
const loddrett = (a, b) => `gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${a}" y2="${b}"`;
const monster = (id, url, s) => `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><image href="${url}" width="${s}" height="${s}"/></pattern>`;
const defs = () => lin('pl-himmel', [[0, 'var(--h1)'], [.55, 'var(--h2)'], [.88, 'var(--h3)'], [1, 'var(--h4)']], loddrett(-620, -40))
  + lin('pl-sjo', [[0, '#a8ced8'], [.16, '#78b2c4'], [1, '#3f8ba8']], loddrett(-64, 0)) + lin('pl-vann', [[0, '#57a5bb', .95], [.3, '#347d9c', .96], [1, '#123a58', .98]], loddrett(0, 116))
  + lin('pl-mantel', [[0, '#7b5d53'], [.35, '#5f4b4c'], [1, '#332f3b']], loddrett(60, 620)) + lin('pl-skorpe', [[0, '#e0c493'], [.45, '#c79d74'], [1, '#a57a5f']], loddrett(-60, 84)) + lin('pl-stiv', [[0, '#8d7465'], [1, '#685750']], loddrett(50, 124))
  + rund('pl-smelte', [[0, '#ffd88a'], [.28, '#f7a251', .92], [.62, '#d8683a', .45], [1, '#b04a30', 0]]) + rund('pl-glo', [[0, '#ffcf7d', .9], [.4, '#f08a45', .5], [1, '#e06a35', 0]]) + rund('pl-sol', [[0, '#fff6dd', .9], [.3, '#fff0cf', .34], [1, '#fff0cf', 0]])
  + lin('pl-dis', [[0, '#d5e2e4', .9], [1, '#d5e2e4', 0]], loddrett(-62, -32)) + lin('pl-magma', [[0, '#ffe09a'], [.5, '#ffab57'], [1, '#e8703a']])
  + monster('pl-korn', korn(1500, ['#fff6e0', '#3c2a22', '#2b211f'], 1.1, .34), 150) + monster('pl-stein', korn(420, ['#fff1d8', '#4a352b'], 2.2, .3), 190) + monster('pl-drag', strok(260, ['#f3d9bd', '#1f1a22'], 34, .12, .2), 240) + monster('pl-seig', strok(230, ['#dff2ef', '#0d2a33'], 22, .5, .26), 170);

/* ---------- røyk og glød på lerretet ---------- */
const PUFF = [0, 1, 2].map(n => { const c = document.createElement('canvas'), s = c.width = c.height = 128, k = c.getContext('2d'); for (let i = 0; i < 26; i++) { const a = fro(i + n * 40) * 6.28, d = 34 * Math.sqrt(fro(i * 3 + n * 17)), x = 64 + d * Math.cos(a), y = 64 + d * Math.sin(a), r = 15 + 17 * fro(i * 5 + n), lys = klem(.62 - (y - 64) / 95 - (x - 64) / 190), g = k.createRadialGradient(x, y, 0, x, y, r), v = Math.round(150 + 105 * lys); g.addColorStop(0, `rgba(${v},${v},${v + 2},.34)`); g.addColorStop(1, `rgba(${v},${v},${v + 2},0)`); k.fillStyle = g; k.fillRect(0, 0, s, s); } return c; });
const GNIST = (() => { const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = 64; const g = k.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff3c4'); g.addColorStop(.25, 'rgba(255,190,92,.9)'); g.addColorStop(1, 'rgba(240,110,50,0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64); return c; })();
/** Røyk som stiger, vokser og driver med vinden */
export function royk(k, x, y, t, { n = 24, h = 90, b = 15, vind = 46, a = 1, fart = .07, f = 0 } = {}) { if (a < .01) return; for (let i = 0; i < n; i++) { const u = ((t * fart + i / n + f) % 1 + 1) % 1, r = b * (.24 + 1.35 * u ** .8), px = x + vind * u ** 1.7 + b * .5 * u * Math.sin(i * 2.4 + t * .5), py = y - h * u ** .72 + 3 * Math.sin(i * 5.1); k.globalAlpha = a * Math.min(1, u * 8) * (1 - u) ** 1.25 * .62; k.drawImage(PUFF[i % 3], px - r, py - r, 2 * r, 2 * r); } k.globalAlpha = 1; }
export const gnist = (k, x, y, r, a = 1) => { if (a < .01) return; k.globalAlpha = a; k.drawImage(GNIST, x - r, y - r, 2 * r, 2 * r); k.globalAlpha = 1; };
/** Bølger langs vannflata fra x0 til x1 */
export function bolger(k, x0, x1, t, { y = 0, a = 1, h = 1.5, bredde = 1.6 } = {}) { k.beginPath(); for (let x = x0; x <= x1 + .1; x += (x1 - x0) / Math.max(8, Math.ceil((x1 - x0) / 9))) { const v = y + h * (.6 * Math.sin(x * .05 - t * 1.1) + .4 * Math.sin(x * .093 + t * .8)); x === x0 ? k.moveTo(x, v) : k.lineTo(x, v); } k.strokeStyle = `rgba(226,246,248,${.8 * a})`; k.lineWidth = bredde; k.lineCap = 'round'; k.stroke(); }

/* ---------- skyer ---------- */
const SKY = [0, 1, 2].map(n => { const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 420; c.height = 130; for (let i = 0; i < 90; i++) { const u = fro(i + n * 91), x = 50 + 320 * u, hoy = Math.sin(u * Math.PI) ** .7 * (.55 + .45 * Math.sin(u * 9 + n * 2)), y = 96 - 62 * hoy * fro(i * 3 + n), r = 12 + 24 * fro(i * 5 + n) * hoy + 5, g = k.createRadialGradient(x, y - r * .2, 0, x, y, r), v = Math.round(226 + 29 * klem((100 - y) / 60)); g.addColorStop(0, `rgba(${v},${v + 1 > 255 ? 255 : v + 1},255,.3)`); g.addColorStop(1, 'rgba(240,246,252,0)'); k.fillStyle = g; k.fillRect(x - r, y - r, 2 * r, 2 * r); } return c.toDataURL(); });
/** Spredte godværsskyer over horisonten (y) */
export const skyer = (b, y, n = 13, f = 0) => { for (let i = 0; i < n; i++) { const o = .5 + 3.2 * fro(i * 1.3 + f) ** 1.6, w = 130 + 150 * o * (.6 + .4 * fro(i + 8 + f)), x = -1150 + 2900 * ((i * .381 + .07 * f) % 1); b.e('image', 'sky' + i, { href: SKY[i % 3], x: Math.round(x), y: Math.round(y - 60 * o - w * .31), width: Math.round(w), height: Math.round(w * .31), opacity: .5 + .4 * fro(i + 2), class: 'pl-sky' }); } };

/* ---------- tavla ---------- */
export class Tavle {
  constructor(rigg) {
    this.R = rigg; this.el = rigg.lagEl('tegn', 'pl'); this.svg = el('svg'); this.svg.setAttribute('class', 'pl-bilde'); this.svg.setAttribute('aria-hidden', 'true'); this.svg.innerHTML = `<defs>${defs()}</defs>`;
    this.c = document.createElement('canvas'); this.c.className = 'pl-liv'; this.k = this.c.getContext('2d'); this.strek = el('svg'); this.strek.setAttribute('class', 'b3-strek'); this.lag = document.createElement('div'); this.lag.className = 'b3-merker'; this.el.append(this.svg, this.c, this.strek, this.lag);
    this.merker = new Map(); this.brett = new Map(); new ResizeObserver(() => { this.maal(); rigg.ctx.be(); }).observe(this.el); this.maal();
  }
  maal() { this.W = this.el.clientWidth || 1; this.H = this.el.clientHeight || 1; const d = this.d = Math.min(devicePixelRatio || 1, 1.75); this.c.width = Math.round(this.W * d); this.c.height = Math.round(this.H * d); this.s = 0; this.sk = skala(); for (const g of this.merker.values()) g.w = g.h = null; }
  /** K: midten av utsnittet (x, y), bredden (d) og høyden i forhold til bredden (a). Utsnittet legges i den ledige delen ved siden av kortet. */
  kamera(K) { const [v, t, h, b] = this.R.f || [0, 0, 0, 0], { W, H } = this, fw = Math.max(60, W - v - h), fh = Math.max(60, H - t - b), s = Math.min(fw / K.d, fh / (K.d * K.a)), vx = K.x - (v + fw / 2) / s, vy = K.y - (t + fh / 2) / s; if (s === this.s && vx === this.vx && vy === this.vy) return; Object.assign(this, { s, vx, vy }); this.svg.setAttribute('viewBox', `${vx.toFixed(2)} ${vy.toFixed(2)} ${(W / s).toFixed(2)} ${(H / s).toFixed(2)}`); }
  /** Viser tegningen D med tilstanden S. Bygges bare på nytt når tallene i S endrer seg. Er D.speil satt, vises alt speilvendt, også navnene: høyre blir venstre. */
  bilde(D, S, t, K) {
    const m = this.m = D.speil ? -1 : 1; this.kamera(m < 0 ? { ...K, x: -K.x } : K); if (this.D !== D) { this.D?.b && (this.D.b.rot.style.display = 'none'); this.D = D; for (const g of this.merker.values()) if (g.ut) g.m = { ...g.m, p: g.p }; // navn på vei ut hører til den forrige tegningen
      if (!D.b) { const g = el('g'); if (m < 0) g.setAttribute('transform', 'scale(-1 1)'); this.svg.append(g); D.b = new Brett(g); D.b.rot = g; } D.b.rot.style.display = ''; D.sig = ''; }
    const sig = JSON.stringify(S); if (sig !== D.sig) { D.sig = sig; D.bygg(D.b, S, this); }
    const { k, d, s } = this; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, this.c.width, this.c.height); k.setTransform(m * s * d, 0, 0, s * d, -this.vx * s * d, -this.vy * s * d); D.liv?.(k, S, t, this); this.tegnNavn(S);
  }
  /** Det utsnittet som synes, i tegningens mål: [venstre, topp, høyre, bunn] */
  get ser() { const a = this.vx, c = a + this.W / this.s, n = this.vy + this.H / this.s; return this.m < 0 ? [-c, this.vy, -a, n] : [a, this.vy, c, n]; }
  // ---- navn: [{ t, p: [x, y] eller S => [x, y], d: [dx, dy] i skjermpunkter, klasse, vent: ms før navnet kommer, over: navnet kan stå over kortet }] ----
  navn(liste) { const nye = new Set(liste.map(m => m.id ?? m.t)); for (const [k, g] of this.merker) if (!nye.has(k) && !g.ut) { g.e.classList.remove('inne'); g.l?.classList.remove('inne'); g.ut = performance.now(); setTimeout(() => { if (g.ut) { g.e.remove(); g.l?.remove(); if (this.merker.get(k) === g) this.merker.delete(k); } }, 340); }
    for (const m of liste) { const k = m.id ?? m.t; let g = this.merker.get(k); if (g?.ut) { g.e.remove(); g.l?.remove(); g = null; } if (!g) { const e = document.createElement('div'), s = document.createElement('span'); e.className = 'b3-merke ' + (m.klasse || ''); s.innerHTML = m.t; e.append(s); this.lag.append(e); let l = null; if (m.d && !/\bfri\b/.test(m.klasse)) { l = el('g'); l.innerHTML = '<path class="u"/><path class="o"/><circle r="3.4"/>'; this.strek.append(l); } g = { e, l, s }; this.merker.set(k, g); requestAnimationFrame(() => requestAnimationFrame(() => { if (!g.ut) { e.classList.add('inne'); l?.classList.add('inne'); } })); } g.m = m; } }
  /** Navnene slipper taket: De blir stående der de er mens de toner ut, også om tegningen flytter seg. */
  slipp() { for (const g of this.merker.values()) for (const e of [g.e, g.l]) if (e) { e.classList.remove('inne'); this.R.ctx.rolig.matches ? e.remove() : setTimeout(() => e.remove(), 340); } this.merker.clear(); }
  tegnNavn(S) { const [v, t0, h, b] = this.R.f || [0, 0, 0, 0], { W, H, sk } = this, t = t0 * sk, [fx, fy] = mobil ? [.72, .8] : [sk, sk]; for (const g of this.merker.values()) { const m = g.m, p = g.p = typeof m.p === 'function' ? m.p(S) : m.p; if (!p) { g.e.style.visibility = 'hidden'; if (g.l) g.l.style.visibility = 'hidden'; continue; } g.w ??= g.s.offsetWidth; g.h ??= g.s.offsetHeight; const q = this.m, x = (p[0] * q - this.vx) * this.s, y = (p[1] - this.vy) * this.s, d = m.d ? [m.d[0] * q, m.d[1]] : [0, 0], a = (m.over ? 0 : v) + g.w / 2 + 8, X = klem(x + d[0] * fx, a, Math.max(a, W - h - g.w / 2 - 8)), Y = klem(y + d[1] * fy, t + g.h / 2 + 4, Math.max(t + g.h / 2 + 4, H - b - g.h / 2 - 8)); g.e.style.visibility = ''; const tr = `translate(${r1(X)}px,${r1(Y)}px)`; if (g.tr !== tr) g.e.style.transform = g.tr = tr; if (g.l) { g.l.style.visibility = ''; const D = [X - x, Y - y], L = Math.hypot(...D) || 1, e = `M${r1(x)} ${r1(y)}L${r1(X - D[0] / L * 4)} ${r1(Y - D[1] / L * 4)}`; if (g.d !== e) { g.d = e; g.l.children[0].setAttribute('d', e); g.l.children[1].setAttribute('d', e); g.l.children[2].setAttribute('cx', r1(x)); g.l.children[2].setAttribute('cy', r1(y)); } } } }
}

/** Flybilder helt nær for et kartsteg med skarpt: { p, km, maks }. Må settes før kartet flytter seg, for ellers stopper zoomen for langt ute. */
const flybilde = (rigg, v) => { if (v || rigg.K) rigg.kart().then(K => { if (!v && !K.naer) return; K.skarpt(v ? { foto: 15, ...v } : null); if (v?.maks) K.maks = v.maks; }); };
/* ---------- kartstegene ---------- */
/** Kartene viser terrenget, over og under vann. Navn som har avstand til stedet (d) får strek og prikk, som i tegningene, og alle navn holder seg i den ledige delen av kartet.
    v er kartet i et steg. fri på et navn gir ingen strek. m kan være en funksjon når navnene avhenger av hva eleven har svart. */
// Navnene leses på nytt når kartet er framme. På Hawaii kan eleven ha svart i mellomtiden, og da skal alderen være med.
const kartvis = (rigg, v) => { const navn = () => typeof v.m === 'function' ? v.m() : v.m || [], m = navn(); const ut = { visning: 't', ...v, get m() { return navn(); }, over(k, pro, S, t, K) {
  if (!K.m) return; v.over?.(k, pro, S, t, K); const G = rigg.kml || [], sk = skala(), [fv, ft, fh, fb] = rigg.f || [0, 0, 0, 0], W = K.el.clientWidth, H = K.el.clientHeight; let nytt = false; k.globalAlpha = 1; k.lineCap = 'round'; k.setLineDash([]);
  m.forEach((n, i) => { const g = G[i], e = g?.e.firstChild; if (!e) return; if (g.W !== W || g.H !== H) { g.W = W; g.H = H; g.w = e.offsetWidth; g.h = e.offsetHeight; } g.t0 ??= performance.now(); const [x, y, syn] = pro(...n.p), f = mobil ? .8 : sk, d = n.d || [0, 0], a = fv + g.w / 2 + 8, c = ft + g.h / 2 + 6, X = klem(x + d[0] * f, a, Math.max(a, W - fh - g.w / 2 - 8)), Y = klem(y + d[1] * f, c, Math.max(c, H - fb - g.h / 2 - 8)), dx = X - x, dy = Y - y; if (Math.abs(dx - g.d[0]) + Math.abs(dy - g.d[1]) > .4) { g.d = [dx, dy]; g.egen = nytt = true; }
    if (!syn || !n.d || n.klasse || n.fri || Math.abs(dx) < g.w / 2 + 6 && Math.abs(dy) < g.h / 2 + 12) return; k.globalAlpha = rigg.ctx.rolig.matches ? 1 : klem((performance.now() - g.t0) / 400); for (const [s, b] of [['#06131fb0', 4], ['#fff', 1.7]]) { k.strokeStyle = s; k.lineWidth = b * sk; k.beginPath(); k.moveTo(x, y); k.lineTo(X, Y); k.stroke(); } k.fillStyle = '#fff'; k.strokeStyle = '#06131f'; k.lineWidth = 1.4 * sk; k.beginPath(); k.arc(x, y, 3.6 * sk, 0, 7); k.fill(); k.stroke(); });
  if (nytt) rigg.tegnKartmerker(); } }; ut.over.egen = true; return ut; };
/** En fane: tegningen D og stegene. Navnene i et steg (m) kommer når kameraet nesten er framme, eller etter mms (alle) eller vent (ett navn), så de ikke peker på noe som ikke er der ennå. */
export function lagFane(rigg, D, { steg, s0, k0, mer = {} }) {
  const T = rigg.tavle ??= new Tavle(rigg); for (const x of steg) if (x.kart) x.kart = kartvis(rigg, x.kart);
  const del = lagDel({ rigg, lag: 'tegn', steg, s0, k0: { x: 0, y: 0, d: 900, a: mobil ? .8 : .66, ...k0 },
    scene(S, t, dt, K) { T.bilde(D, S, t, K); }, lever: (S, i) => D.lever?.(S, steg[i]) ?? true,
    vedSteg(x, n, o) { const m = x.m || [], naar = v => o.tilbake ? 500 : v.vent ?? x.mms ?? 950, alt = m.filter(v => T.merker.has(v.id ?? v.t)); if (o.hopp || rigg.ctx.rolig.matches) { T.navn(m); return; } T.navn(alt); for (const t of new Set(m.map(naar))) rigg.etter(t, () => { T.navn(m.filter(v => alt.includes(v) || naar(v) <= t)); rigg.ctx.be(); }); },
    slipp() { T.slipp(); }, ut() { T.slipp(); flybilde(rigg, null); }, ...mer }), inn = del.inn;
  // Riggen må kjenne tilstanden før kartet tegnes første gang. Ellers havner ikke navnene på plass når bevegelse er slått av
  del.inn = function (x, n, o) { flybilde(rigg, x.skarpt); inn.call(this, x, n, o); if (x.kart) rigg.sS = rigg.ctx.s; }; return del;
}
/** Lar tegningen gli fra det eleven ser, til det steget begynner med. Stegmotoren setter tallene rett på plass når man går tilbake, bruker prikkene eller spiller av igjen, og da ville bildet ha hoppet.
    Er tallet `fart` i bevegelse når eleven går videre, tar det farten med seg, så plata ikke stopper og begynner på nytt. */
export function glatt(del, rigg, { ms = 900, fart: F } = {}) {
  const { inn, tegn } = del; let vist, fart = 0, sist = 0, fra, start, staar, t0 = 0, f0 = 0;
  del.inn = function (x, n, o) {
    const glid = vist && rigg.paa === 'tegn' && !o.hopp && !rigg.ctx.rolig.matches; fra = glid ? vist : null; if (glid) { start = { ...rigg.ctx.s }; t0 = performance.now(); f0 = t0 - sist < 150 ? fart : 0; }
    staar = glid ? Object.keys(x.spor || {}).filter(k => x.s[k] === vist[k] && x.spor[k][0] + x.spor[k][1] < ms) : []; // noe som er borte alt, skal ikke blinke fram når steget spilles av igjen
    inn.call(this, x, n, o);
  };
  del.tegn = function (S, t, dt, K, i) {
    const nu = performance.now(), u = (nu - t0) / ms, V = { ...S };
    if (fra && u < 1) { for (const k in S) if (staar.includes(k)) V[k] = fra[k]; else if (typeof S[k] === 'number' && fra[k] !== start[k]) V[k] = blend(fra[k], S[k], myk(0, 1, u)); if (F) V[F] = klem(V[F] + f0 * ms * u * (1 - u) ** 2); } else fra = null;
    if (F) fart = vist && nu > sist ? (V[F] - vist[F]) / (nu - sist) : 0; sist = nu; tegn.call(this, vist = V, t, dt, K, i);
  }; return del;
}
/** Brukes som inn på et kartsteg: kartet vises først bredt (steget sitt eget kart), og så kommer ett rolig zoom inn til naer. */
export const zoomTil = (rigg, naer, vent = 2600) => (ctx, o) => { if (o.tilbake || ctx.rolig.matches) rigg.visKart(kartvis(rigg, naer), ctx.rolig.matches); else { const nr = rigg.kartNr; rigg.kart().then(() => { if (nr === rigg.kartNr) rigg.etter(vent, () => rigg.visKart(kartvis(rigg, { ms: 2800, ...naer }))); }, () => {}); } };
