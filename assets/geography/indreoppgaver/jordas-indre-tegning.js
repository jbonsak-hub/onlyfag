// Tegningen av jorda i snitt: kanten med hav og land, bølgefronter, stråler, målestasjoner og navn. Verdiene i this.v styres fra jordas-indre-figur.js.
import { klem, Lerretsfigur, myk, rolig, skriv } from './figur.js?v=1';
import { tall } from '../kartoppgaver/kart.js?v=k9';
import { ankomst, front, GRAD, INDRE, JORD, KJERNE, PF, SF, stans, velg, vifte } from './jordas-indre-baner.js?v=1';
import { mellomBlikk, paaKloden } from './jordas-indre-klode.js?v=1';
import { KANT, LEHMANN, STASJONER } from './jordas-indre-data.js?v=1';

const TAU = Math.PI * 2, LYS = '#eaf2f8', DUS = '#a9bccb', FEIL = '#ff6b5e';
export const GAPER = 99.2, KM = grader => grader * GRAD * JORD; // GAPER: der de siste S-bølgene rett fra skjelvet kommer opp (grader)
export const TOPP = { haiti: 'Haiti', lehmann: 'New Zealand' };

// Bølgene regnes ut første gang de trengs.
const lager = new Map(), hent = (navn, lag) => { if (!lager.has(navn)) lager.set(navn, lag()); return lager.get(navn); };
const rekke = (a, b, steg) => Array.from({ length: Math.floor((b - a) / steg) + 1 }, (_, i) => a + i * steg), jevnt = (l, n) => rekke(0, n - 1, 1).map(i => l[Math.round((i + .5) / n * l.length - .5)]), utenfor = s => !s.gjennom;
export const bolger = {
  p: () => hent('p', () => vifte({ bolge: 'p' })), s: () => hent('s', () => vifte({ bolge: 's' })), sFast: () => hent('sf', () => vifte({ bolge: 's', fast: 1.75, n: 110 })), helS: () => hent('hs', () => vifte({ bolge: 's', kjerne: 300, n: 150, dt: 12 })),
  tider: () => hent('tider', () => STASJONER.map(([, g]) => ({ p: ankomst(bolger.p(), Math.abs(g)), s: ankomst(bolger.s(), Math.abs(g)) }))),
};
// Strålene som tegnes: noen få av veiene, jevnt fordelt.
const veier = {
  s: () => hent('vs', () => velg(bolger.helS(), rekke(5, 173, 6), s => !s.stopp)),
  sFast: () => hent('vsf', () => { const v = bolger.sFast(); return { ...v, straaler: [...velg(v, rekke(7, v.sist, 9.2), utenfor).straaler, ...jevnt(v.straaler.filter(s => s.gjennom), 9)] }; }),
  p: (kjerne, indre) => hent(`vp${kjerne}-${indre}`, () => { const v = vifte({ bolge: 'p', kjerne, indre, n: 120 }); return { ...v, straaler: [...velg(v, rekke(6, v.sist, 7.1), utenfor).straaler, ...jevnt(v.straaler.filter(s => s.gjennom && !s.inne), indre ? 8 : 11)], svake: indre ? velg(v, [118.5, 126, 135, 143, 152, 164, 175], s => s.inne).straaler : [] }; }),
  norge: () => hent('vn', () => { const v = vifte({ bolge: 'p', n: 120 }); return [{ ...v, straaler: [...velg(v, rekke(9.5, v.sist, 14.2), utenfor).straaler, ...jevnt(v.straaler.filter(s => s.gjennom), 11)] }, velg(bolger.s(), rekke(16.6, 98.5, 14.2), s => !s.gjennom && !s.stopp)]; }),
};

export class Jordtegning extends Lerretsfigur {
  // ── Plassering ────────────────────────────────────────────────────────────
  get B() { return this.ruter[0].rot.clientWidth; }
  get H() { return this.ruter[0].rot.clientHeight; }
  get liten() { return this.B < 430; }
  skive(B = this.B, H = this.H) { const stor = klem((H - 461) / 400, 0, 1), topp = 36 + 20 * stor ** .7, bunn = this.v.bunn + 28 * stor, r = Math.max(60, Math.min((H - topp - bunn) / 2, B / 2 - (B < 430 ? 40 : 66))); return { x: B / 2, y: topp + (H - topp - bunn) / 2, r, q: klem(r / 34, 4.6, 9.5), bred: B / 2 - r > 150 }; }
  // Et punkt på kanten: grader med klokka fra toppen, og hvor langt utenfor overflata.
  rund(grader, ute = 0, S = this.skive()) { const a = grader * GRAD; return [S.x + Math.sin(a) * (S.r + ute), S.y - Math.cos(a) * (S.r + ute)]; }
  punkt(grader, ute = this.skive().q * 3.3) { return this.prosent(...this.rund(grader, ute)); } // til testene
  grepsted() { const S = this.skive(); return this.scene === 'norge' ? this.rund(this.v.vinkel, 0, S) : [S.x, S.y + S.r * this.v.kule]; }

  // Hvor mye av fasiten som vises i denne scenen. Scenen eleven nettopp forlot, beholder sin mens den tones ut.
  fas(scene) { return scene === this.scene ? this.v.fasit : scene === this.gammel?.scene ? this.gammel.fasit : 0; }

  // ── Hele bildet ───────────────────────────────────────────────────────────
  tegn(c, B, H, na) {
    const { v } = this, S = this.skive(B, H); this.tikk(na);
    if (!(v.hull >= 1 && this.kola.dekker()) && v.blokk < 1) this.tegnJord(c, B, H, S, na);
    if (v.hull > 0) { c.save(); c.globalAlpha = v.hull; this.kola.tegn(c, B, H, S, na); c.restore(); }
    if (v.blokk > 0) { c.save(); c.globalAlpha = v.blokk; this.blokk.tegn(c, B, H, na); c.restore(); }
    if (!this.grep.hidden) { const [x, y] = this.grepsted(); this.grep.style.left = x + 'px'; this.grep.style.top = y + 'px'; }
    if (!this.stknapper.hidden && this.knappnokkel !== S.r + ',' + S.y) { this.knappnokkel = S.r + ',' + S.y; for (const b of this.stknapper.children) { const [x, y] = this.rund(STASJONER[b.dataset.st][1], S.q * 3.3, S); b.style.left = x + 'px'; b.style.top = y + 'px'; } }
  }
  tegnJord(c, B, H, S, na) {
    const { v } = this, hull = v.hull > 0 && this.kola.skive(S, H), K = hull || S, flyter = v.flyt > 0 || v.mv > 0 || v.kv > 0, takt = this.klode.treg ? 4 : flyter ? 24 : 5;
    const j = { x: K.x, y: K.y, r: K.r, blikk: mellomBlikk(this.blikkFra, this.blikkTil, myk(v.dreid)), snitt: v.snitt, stein: v.stein, kule: v.kule, kuleA: v.kuleA, flyt: v.flyt, indre: v.indre, demp: v.demp, prov: [v.mf, v.mv, v.kf, v.kv], tid: rolig.matches ? 8 : Math.floor(na / 1000 * takt) / takt };
    const nokkel = this.klode.gl && [B, H, ...Object.values(j).flat(2), devicePixelRatio, this.klode.treg].join(); if (!nokkel || nokkel !== this.sistGl) { this.klode.tegn(c, B, H, j); this.sistGl = nokkel; }
    if (v.ramme > 0) this.tegnRamme(c, S, j.blikk);
    if (v.snitt > .999) return; c.save(); c.globalAlpha *= 1 - v.snitt ** 3;
    const kant = v.kant * (hull ? klem(2 - K.r / S.r, 0, 1) : 1); if (this.forrigeSnitt && v.kant < 1) this.tegnKant(c, K, this.forrigeSnitt, (1 - v.kant) * (hull ? 0 : 1)); this.tegnKant(c, K, this.snitt, kant);
    if (v.spm > 0) skriv(c, '?', S.x, S.y + S.r * .03, { f: `rgba(150,180,205,${.34 * v.spm})`, px: S.r * .62, vekt: 700, just: 'center', halo: null });
    if (v.skygge > 0) this.tegnSkygge(c, S, v.skygge);
    c.save(); c.translate(S.x, S.y); c.rotate(v.vinkel * GRAD); this.tegnBolger(c, S, na); c.restore();
    if (v.kuleA > 0) this.tegnKule(c, S); if (v.maal > 0) this.tegnMaal(c, S, v.maal); if (v.belte > 0) this.tegnBelte(c, S, v.belte * Math.max(v.v0, v.v3));
    if (v.st > 0) this.tegnStasjoner(c, B, S, na); if (v.norge > 0) this.tegnNorge(c, S);
    if (v.hull < 1 && v.skjelv > 0) this.tegnSkjelv(c, S, na);
    if (v.navn > 0) this.tegnNavn(c, S); this.tegnTekst(c, B, S); c.restore();
  }
  // Rød ramme rundt stedet på kloden.
  tegnRamme(c, S, blikk) {
    const [x, y, z] = paaKloden(blikk, this.sted); if (z < 0) return; const k = klem(S.r * .085, 15, 26), X = S.x + x * S.r, Y = S.y - y * S.r; c.save(); c.globalAlpha *= this.v.ramme;
    for (const [f, b] of [['rgba(255,255,255,.92)', 6], ['#e3262b', 3]]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.roundRect(X - k, Y - k, 2 * k, 2 * k, 3); c.stroke(); } skriv(c, this.stednavn, X, Y - k - 15, { px: klem(S.r * .085, 15, 22), just: 'center' }); c.restore();
  }
  // Hav, land og skorpe langs kanten av snittet. Høydene er sterkt overdrevet.
  tegnKant(c, S, snitt, alfa) {
    if (alfa <= 0) return; const { r } = S, lag = this.kantlager ??= {}, k = lag[snitt]?.r === r ? lag[snitt] : lag[snitt] = lagKant(KANT[snitt], r); c.save(); c.globalAlpha *= alfa; c.translate(S.x, S.y);
    c.fillStyle = '#2f7fb6'; c.fill(k.hav); c.fillStyle = '#62534a'; c.fill(k.skorpe, 'evenodd'); c.lineJoin = c.lineCap = 'round'; for (const [f, sti] of k.land) { c.strokeStyle = f; c.lineWidth = Math.max(2.4, r * .0175); c.stroke(sti); } c.strokeStyle = 'rgba(190,225,250,.5)'; c.lineWidth = 1; c.stroke(k.flate); c.restore();
  }
  // Mørket der ingen S-bølger kommer opp rett fra skjelvet.
  tegnSkygge(c, S, alfa) { c.save(); c.globalAlpha *= alfa; const g = c.createRadialGradient(S.x, S.y, S.r * .5, S.x, S.y, S.r * .95); g.addColorStop(0, 'rgba(1,3,7,0)'); g.addColorStop(1, 'rgba(1,3,7,.78)'); c.fillStyle = g; c.beginPath(); c.moveTo(S.x, S.y); c.arc(S.x, S.y, S.r * .945, (GAPER - 90) * GRAD, (270 - GAPER) * GRAD); c.closePath(); c.fill(); c.restore(); }

  // ── Bølgefronter og stråler, tegnet som om skjelvet var øverst ────────────
  tegnBolger(c, S, na) {
    const { v } = this, { r } = S, gar = !rolig.matches, omgang = (fart, maks) => na / 1000 * fart % maks, med = (alfa, f) => { if (alfa <= 0) return; c.save(); c.globalAlpha *= alfa; f(); c.restore(); }; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, r * 1.004, 0, TAU); c.clip();
    if (this.levende && this.t > 0) med(v.fr, () => { this.tegnFront(c, bolger.s(), this.t, SF, r, 30); this.tegnFront(c, bolger.p(), this.t, PF, r, 24); });
    if (this.stoff) med(v.fr * v.stoff, () => {
      const { mantel, kule } = this.stoff, n = na - this.stoff.fra; if (mantel === 1) { this.tegnDoed(c, r, gar ? n / 2600 % 1 : .3); return; }
      const V = kule === 0 ? bolger.sFast() : bolger.s(), maks = kule === 0 ? 2360 : 1560; this.tegnStraaler(c, kule === 0 ? veier.sFast() : this.klipt(KJERNE / JORD), SF, r, .34, 1.2); this.tegnFront(c, V, gar ? n / 1000 * 205 % (maks + 260) : 1400, SF, r, 34);
    });
    med(v.str, () => { const V = this.klipt(v.kule), hel = stans(bolger.helS(), v.kule); this.tegnSkyggeflate(c, hel, r); this.tegnStraaler(c, V, SF, r, .62, 1.3); if (gar) this.tegnFront(c, hel, omgang(190, 1800), SF, r, 34, 3, .8); });
    for (const [alfa, kjerne, indre, lys, bred] of [[v.v0, KJERNE, 0, .6, 1.3], [v.v1, KJERNE, INDRE, .6, 1.3], [v.v2, 2800, 0, .6, 1.3], [v.v3, KJERNE, 0, 1, 2.8]]) med(alfa, () => { const V = veier.p(kjerne, indre); this.tegnStraaler(c, V, PF, r, lys, bred); if (V.svake.length) this.tegnStraaler(c, { straaler: V.svake }, '#d9f2ff', r, .95, 1.6, [1.5, 4.5]); if (gar) this.tegnPrikker(c, V, omgang(190, 1500), r, PF); });
    med(v.norge, () => { const [P, Q] = veier.norge(), t = omgang(190, 1700); this.tegnStraaler(c, P, PF, r, .55, 1.3); this.tegnStraaler(c, Q, SF, r, .55, 1.3); if (gar) { this.tegnFront(c, bolger.s(), t, SF, r, 34, 2, .7); this.tegnFront(c, bolger.p(), t, PF, r, 24, 2, .7); } });
    if (gar) med(v.navn * .8, () => { c.rotate(-v.vinkel * GRAD); const t = omgang(105, 1900); this.tegnFront(c, bolger.s(), t, SF, r, 30, 3, .8); this.tegnFront(c, bolger.p(), t, PF, r, 24, 3, .8); });
  }
  klipt(kule) { if (this.klipp?.kule !== kule) this.klipp = { kule, v: stans(veier.s(), kule) }; return this.klipp.v; }
  // En bølgefront med noen svakere bølger bak. tau: sekunder mellom dem.
  tegnFront(c, V, t, farge, r, tau, hale = 5, styrke = 1) {
    const a0 = c.globalAlpha * styrke; c.globalCompositeOperation = 'lighter'; c.strokeStyle = farge;
    for (let k = hale; k >= 0; k--) {
      const T = t - k * tau; if (T <= 0) continue; const sti = new Path2D(); for (const l of front(V, T)) { const midt = l[0][0] < .035; for (const s of [-1, 1]) { if (s === 1 && midt) { for (const [x, y] of l) sti.lineTo(x * r, -y * r); continue; } (s === -1 && midt ? [...l].reverse() : l).forEach(([x, y], i) => sti[i ? 'lineTo' : 'moveTo'](s * x * r, -y * r)); } }
      if (k) { c.globalAlpha = a0 * .46 * (1 - k / (hale + 1)) ** 1.3; c.lineWidth = 1.5; c.stroke(sti); } else for (const [b, a] of [[11, .13], [5.5, .3], [2.3, 1]]) { c.globalAlpha = a0 * a; c.lineWidth = b; c.stroke(sti); }
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = a0 / styrke;
  }
  tegnStraaler(c, { straaler }, farge, r, lys, bredde, stiplet = []) {
    const lagret = (this.stier ??= new WeakMap()).get(straaler); let sti = lagret?.r === r && lagret.sti;
    if (!sti) { sti = new Path2D(); for (const s of straaler) for (const m of [-1, 1]) { const n = s.biter ?? s.X.length; for (let i = 0; i < n; i++) sti[i ? 'lineTo' : 'moveTo'](m * s.X[i] * r, -s.Y[i] * r); if (s.biter) sti.lineTo(m * s.slutt[0] * r, -s.slutt[1] * r); } this.stier.set(straaler, { r, sti }); }
    const a = c.globalAlpha; c.strokeStyle = farge; c.setLineDash(stiplet); if (!stiplet.length) { c.globalAlpha = a * lys * .25; c.lineWidth = bredde * 3.2; c.stroke(sti); } c.globalAlpha = a * lys; c.lineWidth = bredde; c.stroke(sti); c.setLineDash([]); c.globalAlpha = a;
  }
  // Lysende prikker som følger strålene.
  tegnPrikker(c, V, t, r, farge) { c.fillStyle = farge; c.beginPath(); for (const s of V.straaler) for (const d of [0, 750]) { const j = (t + d) % 1500 / V.dt, i = Math.floor(j); if (i + 1 >= s.X.length) continue; const u = j - i, x = (s.X[i] + (s.X[i + 1] - s.X[i]) * u) * r, y = -(s.Y[i] + (s.Y[i + 1] - s.Y[i]) * u) * r; for (const m of [-1, 1]) { c.moveTo(m * x + 2.2, y); c.arc(m * x, y, 2.2, 0, TAU); } } c.fill(); }
  // Området ingen stråler når fram til når kula er så stor som eleven har valgt.
  tegnSkyggeflate(c, V, r) { const s = V.straaler.find(q => !q.stopp); if (!s) return; let k = 0; s.X.forEach((x, i) => { if (Math.hypot(x, s.Y[i]) < Math.hypot(s.X[k], s.Y[k])) k = i; }); const sti = new Path2D(), n = s.X.length, a = s.D * GRAD - Math.PI / 2; for (let i = k; i < n; i++) sti.lineTo(s.X[i] * r, -s.Y[i] * r); sti.arc(0, 0, r, a, Math.PI - a); for (let i = n - 1; i >= k; i--) sti.lineTo(-s.X[i] * r, -s.Y[i] * r); sti.closePath(); c.fillStyle = 'rgba(2,6,12,.55)'; c.fill(sti); }
  // I noe flytende kommer S-bølgen ingen vei: den dør ut like ved skjelvet.
  tegnDoed(c, r, u) { c.strokeStyle = SF; const a = c.globalAlpha; for (const k of [0, .16, .32]) { const x = (u - k) / .68; if (x <= 0 || x >= 1) continue; c.globalAlpha = a * (1 - x) ** 1.4; c.lineWidth = 2.6; c.beginPath(); c.arc(0, -r, r * (.02 + .12 * x ** .7), 0, TAU); c.stroke(); } c.globalAlpha = a; }

  // ── Kula i midten ─────────────────────────────────────────────────────────
  tegnKule(c, S) {
    const { v } = this, r = S.r * v.kule, varm = v.flyt > .5; c.save(); c.globalAlpha *= v.kuleA; c.strokeStyle = varm ? 'rgba(255,214,150,.55)' : 'rgba(214,232,245,.9)'; c.lineWidth = varm ? 1.3 : 2; c.beginPath(); c.arc(S.x, S.y, r, 0, TAU); c.stroke();
    if (this.scene === 'storrelse') {
      const [x, y] = this.grepsted(), px = klem(S.r * .09, 15, 24); c.setLineDash([3, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(S.x, S.y); c.lineTo(S.x, S.y + r); c.stroke(); c.setLineDash([]); c.fillStyle = LYS; c.beginPath(); c.arc(S.x, S.y, 3, 0, TAU); c.fill(); skriv(c, tall(Math.round(v.kule * JORD / 10) * 10) + ' km', S.x, S.y - (r > 60 ? px : r + px), { px, just: 'center' });
      if (v.fasit > 0) { c.save(); c.globalAlpha *= v.fasit; skriv(c, 'Jordas kjerne', S.x, S.y - px * 2.2, { px, just: 'center' }); c.restore(); } if (v.fasit < 1) { c.globalAlpha *= 1 - v.fasit; knapp(c, x, y, this.drar ? 17 : 15, 0, 11); }
    }
    c.restore();
  }
  // Det stasjonene målte av S-bølger: gul kant der de kom fram, prikker der de ikke gjorde det.
  tegnMaal(c, S, alfa) {
    const { v } = this, r = S.r + S.q * .5, a0 = c.globalAlpha * alfa, bue = (a, b, f) => { c.strokeStyle = f; c.beginPath(); c.arc(S.x, S.y, r, (a - 90) * GRAD, (b - 90) * GRAD); c.stroke(); }; c.save(); c.lineCap = 'butt';
    for (const [b, a] of [[S.q * 1.7, .22], [S.q * .62, 1]]) { c.lineWidth = b; c.globalAlpha = a0 * a; bue(-96.5, 96.5, SF); for (const m of [1, -1]) for (let i = 0; i < 6; i++) { c.globalAlpha = a0 * a * (1 - (i + .5) / 6); bue(...[m * (96.5 + i), m * (97.6 + i)].sort((p, q) => p - q), SF); } }
    c.globalAlpha = a0; c.lineCap = 'round'; c.lineWidth = Math.max(2.4, S.q * .42); c.setLineDash([.1, S.q * 1.15]); bue(103, 257, 'rgba(206,222,234,.85)'); c.setLineDash([]);
    const px = klem(S.r * .083, 12.5, 19), y = S.y + S.r * (.66 + .14 * v.kuleA), fasit = ['storrelse', 'stoff'].includes(this.scene) ? v.fasit : this.gammel?.fasit ?? 0, ja = this.scene === 'merket' && this.fasitvist || S.r * .8 - px * 1.3 > S.r * v.kule + (this.scene === 'storrelse' ? 15 : 3) && fasit < .5 && v.mf * v.kf < .5, vis = this.rom = rolig.matches ? Number(ja) : klem((this.rom ?? 1) + (ja ? .12 : -.12), 0, 1); if (vis > 0) { c.globalAlpha = a0 * vis; for (const [t, d] of [['Ingen S-bølger', -.62], ['rett fra skjelvet', .62]]) skriv(c, t, S.x, y + px * d, { px, f: LYS, just: 'center' }); } c.restore();
  }
  // Beltet der ingen P-bølger kommer opp hvis kjernen er like flytende helt inn.
  tegnBelte(c, S, alfa) {
    if (alfa <= 0) return; c.save(); c.globalAlpha *= alfa; c.lineCap = 'round'; c.strokeStyle = 'rgba(206,222,234,.9)'; c.lineWidth = Math.max(2.4, S.q * .42); c.setLineDash([.1, S.q * 1.15]); for (const [a, b] of [[101, 142], [218, 259]]) { c.beginPath(); c.arc(S.x, S.y, S.r + S.q * .5, (a - 90) * GRAD, (b - 90) * GRAD); c.stroke(); } c.setLineDash([]);
    const [x, y] = this.rund(-121, -S.r * .235, S), px = klem(S.r * .075, 12.5, 18); skriv(c, 'Tomt', x, y - px * .6, { px, just: 'center', f: LYS }); skriv(c, 'belte', x, y + px * .6, { px, just: 'center', f: LYS }); c.restore();
  }

  // ── Målestasjonene ────────────────────────────────────────────────────────
  // En stasjon er to lamper: blå for P innerst, gul for S ytterst.
  tegnLamper(c, S, grader, { p = 0, s = 0, lp = 1, ls = 1, slag = 0, na = 0, farge } = {}) {
    const a = grader * GRAD, q = S.q * .84, x = Math.sin(a), y = -Math.cos(a), rist = slag > 0 ? Math.sin(na / 28) * slag * 2.4 : 0, ved = d => [S.x + x * (S.r + d) - y * rist, S.y + y * (S.r + d) + x * rist], dp = S.q * 2.1, ds = S.q * 4.5, alfa = c.globalAlpha, ute = ls > 0 ? ds : dp, inne = lp > 0 ? dp : ds;
    c.lineCap = 'round'; c.strokeStyle = 'rgba(200,216,228,.8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(...ved(-1)); c.lineTo(...ved(ute)); c.stroke();
    if (farge) { const [u, w] = ved((inne + ute) / 2), h = (ute - inne) / 2 + q + 3.5; c.save(); c.translate(u, w); c.rotate(a); c.strokeStyle = farge; c.lineWidth = 2.8; c.beginPath(); c.roundRect(-q - 3.5, -h, 2 * q + 7, 2 * h, q + 3.5); c.stroke(); c.restore(); }
    for (const [d, paa, vis, f] of [[dp, p, lp, PF], [ds, s, ls, SF]]) { if (vis <= 0) continue; const [u, w] = ved(d), sirkel = k => { c.beginPath(); c.arc(u, w, k, 0, TAU); }; if (paa > 0) { c.fillStyle = f; c.globalAlpha = alfa * vis * .24 * paa; sirkel(q * (2 + slag)); c.fill(); } c.globalAlpha = alfa * vis; c.fillStyle = '#0b1622'; sirkel(q); c.fill(); if (paa > 0) { c.globalAlpha = alfa * vis * paa; c.fillStyle = f; c.fill(); c.globalAlpha = alfa * vis; } c.strokeStyle = paa > .5 ? '#fff' : 'rgba(176,196,212,.95)'; c.lineWidth = paa > .5 ? 1.3 : 1.6; c.stroke(); }
    c.globalAlpha = alfa;
  }
  tegnStasjoner(c, B, S, na) {
    const { v, liten } = this; c.save(); c.globalAlpha *= v.st;
    if (this.sett === 'lehmann') {
      LEHMANN.forEach(([n, g], i) => {
        const svak = i < 2, blink = rolig.matches ? .5 : .5 + .5 * Math.sin(na / 420); this.tegnLamper(c, S, g, { p: svak ? .2 + .5 * blink : 1, ls: 0 }); const px = liten ? 12 : klem(S.r * .075, 13.5, 20);
        if (B / 2 - S.r > 120) { const [x, y] = this.rund(g, S.q * 4, S); skriv(c, n, x, y + (svak ? -px * .5 : px * .3), { px, f: LYS }); if (svak) skriv(c, 'svak P-bølge', x, y + px * .68, { px: px - .5, f: PF }); }
        else { const x = B - 8, [, y] = this.rund(g, S.q * 4, S); skriv(c, n, x, y + px * (i === 0 ? 1.5 : 1.3), { px, f: LYS, just: 'right' }); if (svak) skriv(c, 'svak P', x, y + px * (i === 0 ? 2.7 : 2.5), { px, f: PF, just: 'right' }); }
      }); c.restore(); return;
    }
    const T = bolger.tider(), { levende } = this, px = klem(S.r * .068, 13, 18);
    STASJONER.forEach(([, g], i) => { const { p, s } = T[i], paa = t => t !== null && (!levende || this.t >= t) ? 1 : 0, nylig = t => levende && this.gar && t !== null && this.t >= t ? klem(1 - (this.t - t) / 75, 0, 1) : 0, feil = this.domt?.feil.includes(i), valgt = levende && (this.stasjon === i || this.fokus === i), riktig = levende && this.domt?.ok && this.domt.svar === i; this.tegnLamper(c, S, g, { p: paa(p), s: paa(s), lp: v.lp, ls: v.ls, slag: Math.max(nylig(p), nylig(s)), na, farge: feil ? FEIL : riktig ? '#6fe0a5' : valgt ? '#fff' : null }); });
    this.navneruter = []; // navnene kan klikkes på, akkurat som lampene
    for (const [n, g] of STASJONER) { const norge = n === 'Norge', a = Math.sin(g * GRAD); if (S.bred) { const [x, y] = this.rund(g, S.q * 6.1 + 1, S), just = Math.abs(a) < .12 ? 'center' : a > 0 ? 'left' : 'right', u = x + Math.sign(a) * 4, w = y - Math.cos(g * GRAD) * 3, b = skriv(c, n, u, w, { px: norge ? px + 1.5 : px, f: norge ? '#fff' : DUS, vekt: norge ? 750 : 600, just }); this.navneruter.push([just === 'left' ? u : just === 'right' ? u - b : u - b / 2, w, b]); } else if (norge || n === this.domt?.navn) { const nederst = Math.cos(g * GRAD) < -.9, [x, y] = this.rund(g, nederst ? S.q * 4.5 + 15 : -S.r * .07 - 4, S); skriv(c, n, x, y, { px: liten ? 12.5 : 14, just: nederst ? 'center' : a > 0 ? 'right' : 'left' }); } }
    c.restore();
  }
  // Norge øverst. Lampene lyser når bølgene rett fra skjelvet når hit.
  tegnNorge(c, S) { c.save(); c.globalAlpha *= this.v.norge; const g = Math.abs(((this.v.vinkel + 180) % 360 + 360) % 360 - 180), p = ankomst(bolger.p(), g) !== null ? 1 : 0, s = ankomst(bolger.s(), g) !== null ? 1 : 0; this.norge = { grader: g, p, s }; this.tegnLamper(c, S, 0, { p, s }); skriv(c, 'Norge', S.x + S.q * 2.4, S.y - S.r - S.q * 3.3, { px: klem(S.r * .085, 15, 22) }); c.restore(); }
  tegnSkjelv(c, S, na) {
    const { v } = this, flytt = this.skjelvsted === 'norge', g = v.vinkel, [x, y] = this.rund(g, 0, S), q = S.q * 1.25, px = klem(S.r * .085, 15, 22), skalv = this.scene === 'merket' ? this.gar && this.t < 260 : !flytt, svar = this.fas('norge'), grep = flytt ? v.norge * (1 - svar) : 0; c.save(); c.globalAlpha *= v.skjelv;
    if (skalv && !rolig.matches) for (const d of [0, .5]) { const u = (na / 1300 + d) % 1; c.strokeStyle = `rgba(255,120,80,${.7 * (1 - u)})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, q * (1 + u * 1.9), 0, TAU); c.stroke(); }
    if (grep > 0) { c.save(); c.globalAlpha *= grep; knapp(c, x, y, this.drar ? 19 : 17, g * GRAD + Math.PI / 2, this.drar ? 36 : 33); c.restore(); }
    c.translate(x, y); c.rotate(g * GRAD); c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = (i % 2 ? .52 : 1.12) * (grep > .5 ? 10 : q); c[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, -Math.cos(a) * r); } c.closePath(); c.fillStyle = '#ff4f38'; c.strokeStyle = '#fff'; c.lineWidth = 1.7; c.lineJoin = 'round'; c.fill(); if (grep < .5) c.stroke(); c.restore(); c.save(); c.globalAlpha *= v.skjelv;
    if (flytt) {
      const km = Math.round(KM(this.norge?.grader ?? 0) / 500) * 500, sida = Math.sin(g * GRAD), under = Math.cos(g * GRAD) < -.86, over = Math.cos(g * GRAD) > .91, [u, w, just] = under || over ? [x, y + (over ? 1 : -1) * (24 + px * 1.25), 'center'] : S.bred ? [...this.rund(g, 30, S), sida > 0 ? 'left' : 'right'] : [x - Math.sign(sida || 1) * 30, y, sida < 0 ? 'left' : 'right'];
      for (const [t, d, f] of [[svar > .5 ? 'Chile' : 'Skjelvet', -.58, '#fff'], [tall(km) + ' km', .66, '#cfdde8']]) skriv(c, t, u, w + px * d, { px: px - (d > 0 ? 1 : 0), f, just });
    } else { c.globalAlpha *= klem(1 - Math.abs(g) / 8, 0, 1); skriv(c, TOPP[this.skjelvsted], x, y - q - px * .85, { px, just: 'center' }); }
    c.restore();
  }

  // ── Navn og faste tekster ─────────────────────────────────────────────────
  tegnNavn(c, S) {
    c.save(); c.globalAlpha *= this.v.navn; const px = klem(S.r * .092, 13, 23), f = this.fas('spor'), liten = Math.max(12, px * .78), par = (navn, hva, x, y, just = 'center') => { skriv(c, navn, x, y - px * .58 * f, { px, just }); if (f > 0) { c.save(); c.globalAlpha *= f; skriv(c, hva, x, y + px * .62, { px: liten, just, vekt: 600, f: '#f4f8fb' }); c.restore(); } };
    par('Mantel', 'fast stein', S.x, S.y - S.r * .75); par('Ytre kjerne', 'flytende jern', S.x, S.y - S.r * .36); par('Indre kjerne', 'fast jern', S.x, S.y);
    const [x, y] = this.rund(48, -S.r * .03, S), [u, w] = this.rund(48, S.r * .12, S); c.strokeStyle = LYS; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(u, w); c.stroke(); const b = this.B - u < 78; par('Skorpe', 'fast stein', b ? this.B - 8 : u + 5, w - (b ? px : 3), b ? 'right' : 'left'); c.restore();
  }
  tegnTekst(c, B, S) {
    const { v, liten, scene } = this, px = liten ? 12.5 : klem(S.r * .074, 14, 19), vis = (alfa, f) => { if (alfa <= 0) return; c.save(); c.globalAlpha *= alfa; f(); c.restore(); };
    // Hva fargene betyr.
    const merke = (i, f, t) => { const y = 20 + i * (px + 8); skriv(c, t, B - 14, y, { px, just: 'right', f: LYS }); const b = c.measureText(t).width; c.fillStyle = f; c.beginPath(); c.arc(B - 14 - b - 12, y, px * .37, 0, TAU); c.fill(); }, p = Math.min(1, v.lp * v.st + v.norge), s = Math.min(1, v.ls * v.st + v.norge); vis(2 * p - 1, () => merke(0, PF, 'P-bølge')); vis(s, () => merke(Math.min(1, 2 * p), SF, 'S-bølge')); // S flytter seg først når P er borte
    // Stasjonen eleven har valgt.
    if (scene === 'merket' && this.stasjon !== null) vis(v.st, () => { const [n] = STASJONER[this.stasjon], tid = bolger.tider()[this.stasjon], ferdig = this.t >= this.maks - 1, hva = (b, t) => t !== null && this.t >= t ? `${b}${liten ? ':' : ' etter'} ${Math.floor(t / 60)} min` : !ferdig ? `${b}: ikke ennå` : b === 'P' ? 'Ingen tydelig P' : 'Ingen S'; skriv(c, n, 14, 20, { px: px + 2 }); skriv(c, hva('P', tid.p), 14, 21 + px * 1.45, { px, f: PF }); skriv(c, hva('S', tid.s), 14, 21 + px * 2.85, { px, f: SF }); });
    // Hva eleven har valgt at mantelen og kjernen er laget av.
    vis(v.stoff, () => { const { mantel, kule } = this.valgt ?? {}, vist = this.fas('stoff') > .5, ord = ['fast', 'flytende'], stor = klem(S.r * .09, 14, 22), linje = (navn, i, ekte, y) => skriv(c, vist ? `${navn}: ${ekte}` : `${navn}: ${ord[i] ?? '?'}`, S.x, y, { px: stor, just: 'center' }); linje('Mantelen', mantel, 'fast stein', S.y - S.r * .74); linje('Kjernen', kule, v.kule * S.r > 105 ? 'flytende jern' : 'flytende', S.y); });
    vis(this.fas('lehmann') * v.v1, () => skriv(c, 'Indre kjerne', S.x, S.y, { px: klem(S.r * .08, 12.5, 19), just: 'center' }));
  }
}

// Hvit knapp å dra i, med to piler. vinkel: retningen den kan dras i (0 er opp og ned).
function knapp(c, x, y, r, vinkel, ut) {
  c.save(); c.translate(x, y); c.rotate(vinkel); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 7; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); const ytre = ut > r, s = ytre ? 9 : 6.5; c.shadowBlur = ytre ? 5 : 0; c.fillStyle = ytre ? '#fff' : '#14324a';
  for (const m of [-1, 1]) { c.beginPath(); c.moveTo(0, m * ut); c.lineTo(-s * .85, m * (ut - s)); c.lineTo(s * .85, m * (ut - s)); c.closePath(); c.fill(); } c.restore();
}

// Kanten av snittet som ferdige stier, sentrert i origo. Høyden er i hundre meter for hver halve grad.
function lagKant(h, r) {
  const k = r * .052 / 80, n = h.length, glatt = h.map((v, i) => (h[(i + n - 1) % n] + 2 * v + h[(i + 1) % n]) / 4), ved = i => { const a = i / n * TAU, q = r + klem(glatt[(i + n) % n] * k, -r * .042, r * .05); return [Math.sin(a) * q, -Math.cos(a) * q]; };
  const hav = new Path2D(), skorpe = new Path2D(), flate = new Path2D(); for (const sti of [hav, flate]) sti.arc(0, 0, r, 0, TAU); hav.arc(0, 0, r * .95, 0, TAU, true); for (let i = 0; i < n; i++) skorpe[i ? 'lineTo' : 'moveTo'](...ved(i)); skorpe.closePath(); skorpe.moveTo(r * .935, 0); skorpe.arc(0, 0, r * .935, 0, TAU);
  const farger = [[4, '#6fa05a'], [12, '#9aa763'], [28, '#b99a66'], [999, '#ece7dc']], land = farger.map(([, f]) => [f, new Path2D()]); let for_ = -1; for (let i = 0; i <= n; i++) { const v = glatt[i % n]; if (v <= .3) { for_ = -1; continue; } const j = farger.findIndex(([m]) => v < m); if (for_ >= 0) { land[j][1].moveTo(...ved(i - 1)); land[j][1].lineTo(...ved(i)); } for_ = j; }
  return { r, skorpe, flate, land, hav };
}
