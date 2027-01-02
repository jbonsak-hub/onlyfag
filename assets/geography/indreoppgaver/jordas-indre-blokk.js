// Stein, vann og stein på rekke. Eleven dytter eller rister i enden, og bølgen brer seg fra korn til korn.
import { el, klem, rolig, skriv } from './figur.js?v=1';
import { PF, SF } from './jordas-indre-baner.js?v=1';

const TAU = Math.PI * 2, LYS = '#eaf2f8', TAKT = 120, PLASS = TAKT * 16; // målinger i sekundet av hvordan enden har beveget seg
const tilf = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), STEIN = ['#8b7f74', '#7c7168', '#97897b', '#6f665f', '#a29384', '#85786b'].map(hex), P = hex(PF), S = hex(SF), DRAPE = hex('#5fb2e4');
const blandet = (a, b, u) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join()})`;
const VANN = .45, SAKTE = .56, TP = .44, TS = .52; // P går saktere i vann, og S saktere enn P. Varigheten av én svingning i sekunder.
const puls = (t, T) => t <= 0 || t >= 2 * T ? 0 : Math.sin(t / T * TAU) * Math.sin(t / (2 * T) * Math.PI) ** 2 * 1.25;

export class Blokk {
  constructor(figur) {
    this.f = figur; this.hx = new Float32Array(PLASS); this.hy = new Float32Array(PLASS); this.n = 0; this.slag = []; this.hand = [0, 0]; this.mal = [0, 0]; this.lamper = { p: 0, s: 0 };
    const knapp = (slag, tegn, tekst) => { const b = el('button', { type: 'button', class: 'jordas-knapp ' + slag }, el('span', { 'aria-hidden': 'true' }, tegn), tekst); b.addEventListener('click', () => this.send(slag)); return b; };
    this.knapper = el('div', { class: 'jordas-knapper', role: 'group', 'aria-label': 'Send en bølge', hidden: true }, knapp('p', '↔', 'P-bølge: dytt'), knapp('s', '↕', 'S-bølge: rist')); this.grep = el('div', { class: 'jordas-grep hand', 'aria-hidden': 'true', hidden: true });
    figur.ruter[0].rot.append(this.knapper, this.grep); this.knapper.addEventListener('pointerdown', e => e.stopPropagation());
    this.grep.addEventListener('pointerdown', e => {
      if (e.button) return; e.preventDefault(); e.stopPropagation(); const x = e.clientX, y = e.clientY, a = this.maal().a * 1.25; this.grep.setPointerCapture(e.pointerId); this.holdt = true; this.slag = [];
      const flytt = h => { this.mal = [klem(h.clientX - x, -a, a), klem(h.clientY - y, -a, a)]; }, slipp = () => { this.grep.removeEventListener('pointermove', flytt); this.holdt = false; this.mal = [0, 0]; }; this.grep.addEventListener('pointermove', flytt); for (const n of ['pointerup', 'pointercancel']) this.grep.addEventListener(n, slipp, { once: true });
    });
  }
  vis(paa, state) { this.knapper.hidden = this.grep.hidden = !paa; if (!paa) { this.slag = []; this.mal = [0, 0]; return; } this.state = state; state.sendt ??= {}; this.lamper = { p: state.sendt.p ? 1 : 0, s: 0 }; this.hx.fill(0); this.hy.fill(0); this.slag = []; this.sist = null; }
  // Mål i figuren: kantene mellom stein og vann, høyden, farten og utslaget.
  maal(B = this.f.B, H = this.f.H) { const liten = B < 430, x0 = liten ? 46 : B * .085 + 10, x3 = B - (liten ? 12 : B * .05), L = x3 - x0, h = Math.min(H * .5, L * .42), y0 = (H - h) * .44 + 8; return { x0, x1: x0 + L * .39, x2: x0 + L * .63, x3, y0, y1: y0 + h, L, c: L * .4, a: klem(L * .0165, 6.5, 19), k: klem(L * .0175, 8.5, 20), liten }; }
  send(slag) {
    const { state, f } = this; state.sendt[slag] = true; f.vedSendt?.(slag); const M = this.maal(), vei = slag === 'p' ? this.tp(M, M.x3) : 99; this.lamper[slag] = 0;
    if (rolig.matches) { this.frys = { slag, t: slag === 'p' ? this.tp(M, M.x3) * .5 : (M.x1 - M.x0) / (M.c * SAKTE) * .62 }; if (slag === 'p') this.lamper.p = 1; f.be(); return; }
    this.slag = this.slag.filter(s => s.slag !== slag || this.tid - s.t0 > .9); this.slag.push({ slag, t0: this.tid ?? 0, vei }); f.be();
  }
  // Når bølgen er framme i x, målt fra enden.
  tp(M, x) { const { x0, x1, x2, c } = M; return (Math.min(x, x1) - x0) / c + Math.max(0, Math.min(x, x2) - x1) / (c * VANN) + Math.max(0, x - x2) / c; }
  // Hvor mye enden har flyttet seg for t sekunder siden.
  for_(h, t) { if (this.frys) return 0; const i = this.n - t * TAKT; if (t < 0 || i < 1 || t * TAKT > PLASS - 3) return 0; const a = Math.floor(i), u = i - a, n = PLASS; return h[a % n] * (1 - u) + h[(a + 1) % n] * u; }
  flyttP(M, x) { const t = this.tp(M, x), h = this.frys ? this.frys.slag === 'p' ? puls(this.frys.t + TP - t, TP) * M.a : 0 : this.for_(this.hx, t); return h * (x <= M.x1 ? 1 : x >= M.x2 ? .8 : .58 + .42 * Math.exp((M.x1 - x) / 14) + .22 * Math.exp((x - M.x2) / 14)); }
  flyttS(M, x) {
    if (x >= M.x2) return 0; const cs = M.c * SAKTE, ut = (M.x1 - M.x0) / cs, les = t => this.frys ? this.frys.slag === 's' ? puls(this.frys.t + TS - t, TS) * M.a * 1.1 : 0 : this.for_(this.hy, t); if (x > M.x1) return les(ut) * 1.5 * Math.exp((M.x1 - x) / 7);
    return les((x - M.x0) / cs) + .5 * les(2 * ut - (x - M.x0) / cs);
  }
  // Tida går, og stillingen til enden skrives ned.
  steg(na, M) {
    const d = this.sist === null || this.sist === undefined ? 0 : Math.min(.05, (na - this.sist) / 1000); this.sist = na; this.tid = (this.tid ?? 0) + d; for (let i = 0; i < 2; i++) this.hand[i] += (this.mal[i] - this.hand[i]) * (1 - Math.exp(-d * (this.holdt ? 26 : 13)));
    const naa = [this.hand[0], this.hand[1]]; for (const s of this.slag) naa[s.slag === 'p' ? 0 : 1] += puls(this.tid - s.t0, s.slag === 'p' ? TP : TS) * M.a * (s.slag === 'p' ? 1 : 1.1);
    const til = Math.floor(this.tid * TAKT), fra = this.n; for (let i = Math.max(fra + 1, til - PLASS); i <= til; i++) { const u = (i - fra) / (til - fra); this.hx[i % PLASS] = this.ende[0] + (naa[0] - this.ende[0]) * u; this.hy[i % PLASS] = this.ende[1] + (naa[1] - this.ende[1]) * u; } if (til > fra) { this.n = til; this.ende = naa; }
    for (const s of this.slag) if (this.tid - s.t0 > s.vei + TP * .6) this.lamper.p = 1; if (Math.abs(this.flyttP(M, M.x3)) > M.a * .3) this.lamper.p = 1; this.slag = this.slag.filter(s => this.tid - s.t0 < 9);
  }
  ende = [0, 0];

  // Korn med skjeve kanter, som deler hjørner. De går litt utenfor endene og ned under gulvet, og klippes der. Lages på nytt når figuren endrer størrelse.
  lagKorn(M) {
    const nokkel = [M.x0, M.x3, M.y0, M.y1].join(); if (this.korn?.nokkel === nokkel) return this.korn; const { k, x0, x1, x2, x3, y0, y1 } = M, w = k * Math.sqrt(3), hjorner = [], kart = new Map(), stein = [], drape = [], bunn = y1 + M.a * 2;
    [[x0, x1], [x2, x3]].forEach(([fra, til], del) => {
      const n = Math.round((til - fra) / w), b = (til - fra) / n, hjorne = (X, Y) => { const navn = [del, X, Y].join(), a = X + del * 97; if (!kart.has(navn)) { kart.set(navn, hjorner.length); hjorner.push([klem(fra + X * b / 2 + (tilf(a, Y) - .5) * k * .55, x0, x3), Math.max(y0, y0 + Y * k / 2 + (tilf(Y, a + 9) - .5) * k * .55)]); } return kart.get(navn); };
      for (let r = 0; y0 + r * k * 1.5 - k < bunn; r++) for (let i = -1; i <= n + 1; i++) {
        const X = 2 * i + r % 2, x = fra + X * b / 2; if (del ? x < x2 + b * .2 : x > x1 - b * .2) continue; const h = [[0, -2], [1, -1], [1, 1], [0, 2], [-1, 1], [-1, -1]].map(([u, v]) => hjorne(X + u, 3 * r + v)); if (h.every(q => hjorner[q][0] <= x0) || h.every(q => hjorner[q][0] >= x3)) continue;
        stein.push({ h, x: klem(x, x0, x3), farge: STEIN[Math.floor(tilf(X + del * 31, r) * STEIN.length)], lys: .86 + .28 * tilf(r, X) });
      }
    });
    const d = k * 1.02; for (let y = y0 + d * 1.1, r = 0; y < y1 + d; y += d, r++) for (let x = x1 - d; x < x2 + d; x += d * 1.1) drape.push([x + (tilf(x, y) - .5) * d * .8 + (r % 2) * d * .5, y + (tilf(y, x) - .5) * d * .7, tilf(x + 3, y) * TAU, .8 + .4 * tilf(x, y + 5)]);
    return this.korn = { nokkel, hjorner, stein, drape };
  }

  tegn(c, B, H, na) {
    const M = this.maal(B, H), { x0, x1, x2, x3, y0, y1, a, liten } = M, K = this.lagKorn(M), fasit = this.f.fas('blokk'); if (!rolig.matches) { this.frys = null; this.steg(na, M); } const px = liten ? 14 : klem(H * .037, 16, 26), t = na / 1000;
    const bak = c.createLinearGradient(0, 0, 0, H); bak.addColorStop(0, '#122231'); bak.addColorStop(1, '#0b1520'); c.fillStyle = bak; c.fillRect(0, 0, B, H); c.save(); c.beginPath(); c.rect(0, 0, B, y1); c.clip();
    // Vannet fyller rommet mellom steinene.
    const v = c.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, '#2b83bd'); v.addColorStop(1, '#154f7e'); c.fillStyle = v; c.fillRect(x1 - M.k - 2 * a, y0 + M.k * .7, x2 - x1 + 2 * M.k + 4 * a, y1 - y0 - M.k * .7);
    for (const [x, y, f, s] of K.drape) { const e = M.a * .9, u = (this.flyttP(M, x - 5) - this.flyttP(M, x + 5)) / 10, dx = this.flyttP(M, x), dy = x > x1 && x < x2 ? this.flyttS(M, x) : 0, X = x + dx + (rolig.matches ? 0 : Math.sin(t * .7 + f * 3) * 1.6), Y = y + dy + (rolig.matches ? 0 : Math.cos(t * .6 + f * 5) * 1.6); c.fillStyle = blandet(DRAPE, [226, 245, 255], klem(u * 1.5, 0, 1)); c.globalAlpha = this.f.v.blokk * (.5 + .5 * klem(u * 2, 0, 1)); c.beginPath(); c.arc(X, Y, M.k * .29 * s, 0, TAU); c.fill(); } c.globalAlpha = this.f.v.blokk;
    // Steinene: hvert hjørne følger bølgen.
    const h = K.hjorner.map(([x, y]) => [x + this.flyttP(M, x), y + this.flyttS(M, x)]); c.lineWidth = liten ? 1 : 1.3; c.lineJoin = 'round'; c.strokeStyle = '#3a322c';
    for (const s of K.stein) { const p = klem((this.flyttP(M, s.x - 6) - this.flyttP(M, s.x + 6)) / 12 * 1.7, -.55, 1), q = s.x < x1 + 1 ? klem(Math.abs(this.flyttS(M, s.x - 6) - this.flyttS(M, Math.min(x1, s.x + 6))) / 12 * 1.25, 0, 1) : 0, g = s.farge.map(w => w * s.lys * (p < 0 ? 1 + p * .5 : 1)); c.fillStyle = q > .04 ? blandet(g, S, q * .72) : blandet(g, P, Math.max(0, p) * .72); c.beginPath(); s.h.forEach((i, n) => c[n ? 'lineTo' : 'moveTo'](...h[i])); c.closePath(); c.fill(); c.stroke(); }
    c.restore(); c.fillStyle = '#26333e'; c.fillRect(x0 - 26, y1, x3 - x0 + 52, 9); c.fillStyle = '#4b5c69'; c.fillRect(x0 - 26, y1, x3 - x0 + 52, 2);
    // Plata eleven dytter med.
    const [hx, hy] = this.frys ? [0, 0] : this.ende, mx = x0 + hx - 9, my = (y0 + y1) / 2 + hy; c.fillStyle = '#c9d4dc'; c.beginPath(); c.roundRect(mx - 5, y0 - 4 + hy, 12, y1 - y0 + 2, 4); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(mx, my, liten ? 15 : 18, 0, TAU); c.fill(); c.fillStyle = '#14324a'; const r = liten ? 9.5 : 11.5; for (let i = 0; i < 4; i++) { c.save(); c.translate(mx, my); c.rotate(i * TAU / 4); c.beginPath(); c.moveTo(0, -r); c.lineTo(-4.2, -r + 5); c.lineTo(4.2, -r + 5); c.closePath(); c.fill(); c.fillRect(-1, -r + 5, 2, r - 5); c.restore(); } this.grep.style.left = mx + 'px'; this.grep.style.top = my + 'px';
    // Målestasjonen på den andre siden.
    const m = klem(H / 460, .95, 1.7), sx = x3 - (liten ? 26 : 40 * m) + this.flyttP(M, x3 - 30), sy = y0, sl = this.lamper, mp = liten ? 12.5 : 14.5 * m; c.fillStyle = '#dfe7ec'; c.beginPath(); c.roundRect(sx - 15 * m, sy - 50 * m, 30 * m, 50 * m, [7 * m, 7 * m, 2, 2]); c.fill(); for (const [i, n, f] of [[0, 'p', PF], [1, 's', SF]]) { const y = sy - (36 - i * 21) * m; if (sl[n]) { c.fillStyle = f; c.globalAlpha = this.f.v.blokk * .35; c.beginPath(); c.arc(sx, y, 17 * m, 0, TAU); c.fill(); c.globalAlpha = this.f.v.blokk; } c.beginPath(); c.arc(sx, y, 8 * m, 0, TAU); c.fillStyle = sl[n] ? f : '#18242f'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = sl[n] ? '#fff' : '#51626f'; c.stroke(); skriv(c, n.toUpperCase(), sx - 25 * m, y, { px: 14.5 * m, f: n === 'p' ? PF : SF, just: 'center' }); } skriv(c, 'Målestasjon', Math.min(sx, B - mp * 3.6), sy - 50 * m - mp, { px: mp, just: 'center', f: LYS });
    for (const [x, n] of [[(x0 + x1) / 2, 'Stein'], [(x1 + x2) / 2, 'Vann'], [(x2 + x3) / 2, 'Stein']]) skriv(c, n, x, y1 + 12 + px, { px, just: 'center', f: LYS });
    if (fasit > 0) { c.save(); c.globalAlpha *= fasit; c.strokeStyle = SF; c.lineWidth = 3; c.setLineDash([6, 6]); const o = y0 - 12 - px * 2.5; c.beginPath(); c.moveTo(x1, o + px * .8); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]); skriv(c, 'S stopper her', x1, o, { px, f: SF, just: 'center' }); c.restore(); } // over navnene som følger bølgene
    // Navnet følger bølgen. Det stopper før bokstavene på målestasjonen, og navnet på S viker når P går forbi.
    const navn = (this.frys ? [[this.frys.slag, this.frys.t]] : this.slag.map(s => [s.slag, this.tid - s.t0 - (s.slag === 'p' ? TP : TS)])).flatMap(([slag, tt]) => {
      const pb = slag === 'p', naadd = (x1 - x0) / (M.c * SAKTE); let x = Math.min(x1, x0 + tt * M.c * SAKTE); if (tt > (pb ? this.tp(M, x3) + .25 : naadd + .9)) return []; if (pb) for (let i = 0, lo = x0, hi = x3; i < 18; i++) { x = (lo + hi) / 2; if (this.tp(M, x) < tt) lo = x; else hi = x; }
      return [{ pb, x: klem(x, x0 + 24, x3 - (liten ? 26 : 40 * m) - 38 * m - px * 1.9 - a * .9), ut: klem(tt * 4, 0, 1) * (pb ? 1 : klem(1 - (tt - naadd) / .9, 0, 1)) }];
    });
    for (const { pb, x, ut } of navn) { c.save(); c.globalAlpha *= ut * (pb ? 1 : Math.min(1, ...navn.filter(q => q.pb).map(q => klem(Math.abs(q.x - x) / px - 3.9, 0, 1)))); skriv(c, pb ? 'P-bølge' : 'S-bølge', x, y0 - 10 - px * .7, { px, just: 'center', f: pb ? PF : SF }); c.restore(); }
  }
}
