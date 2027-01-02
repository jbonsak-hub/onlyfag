/* Folden: én figur som viser hvordan lange, parallelle rygger blir til. Lag på lag, sammenstøt, folding, slitasje, og til slutt folder som heller (Appalachene) eller hav i dalene (Oslofjorden).
   fold:app og fold:oslo er hele historien i fem trinn. fold:app:1-3 er bare de tre første trinnene, og fold:app:5 starter på trinn 5. fold:gjett er bare den brettede blokka, og slitasjen kommer når eleven har svart.
   Alt som vises, er bestemt av trinnet og hvor langt det har kommet (tilstand). Derfor kan eleven bytte trinn når som helst uten at noe blir hengende igjen.
   Blokka tegnes av fold-gl.js og kloden av fold-klode.js. Begge lastes først når figuren åpnes, og deles av alle figurene. */
import { FORM, form, kamera, klem, mix, myk } from './fold-form.js?v=1';
const { B: DYP, bunn, hard, topp } = FORM, rolig = globalThis.matchMedia?.('(prefers-reduced-motion:reduce)') || { matches: false }, inn = t => { t = klem(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const LAG = 'Laget i midten er hardt. Den myke steinen over og under smuldrer lettere.', SLITT = 'slet bort toppen av folden. Under var steinen myk, og der ble det dal. Det harde laget står igjen som en rygg på hver side.';
const SLIT = { navn: 'Slitasje', ender: ['Nettopp foldet', 'I dag'], felt: 'slit', fra: 0, til: 1 };
const SLAG = {
  app: {
    side: 1, lag: ['mykt: leirskifer', 'hardt: sandstein', 'mykt: leirskifer og kalkstein'], dytt: 'Afrika dytter', alt: 'Blokk med foldede lag, slik ryggene i Pennsylvania ble til',
    trinn: [
      { ms: 900, kam: [22, 27], tekst: 'Leire, sand og kalk la seg lag på lag på havbunnen og ble til stein. ' + LAG },
      { ms: 6000, kam: [22, 27], tekst: 'For rundt 300 millioner år siden støtte Afrika mot Nord-Amerika. Det reiste seg fjell der de møttes.' },
      { ms: 5200, kam: [22, 30], tekst: 'Dyttet presset lagene sammen, som et teppe du skyver fra den ene enden. Steinen var fast, men den bøyde seg sakte.' },
      { ms: 9000, kam: [22, 35], tekst: 'Vær og elver ' + SLITT, glid: SLIT },
      { ms: 4200, kam: [16, 52], tekst: 'Mange folder heller også på langs. Da møtes de to ryggene i en spiss. Flere folder ved siden av hverandre gir sikksakk.', glid: { navn: 'Hvor mye foldene heller', ender: ['Vannrett', 'Heller'], felt: 'hell', fra: 0, til: 1 } },
    ],
  },
  oslo: {
    side: -1, lag: ['mykt: skifer', 'hardt: kalkstein og kalkrik sandstein', 'mykt: skifer med litt kalk'], dytt: 'Grønland dytter', alt: 'Blokk med foldede lag, slik øyene i Oslofjorden ble til',
    trinn: [
      { ms: 900, kam: [-22, 27], tekst: 'Leire, kalk og sand la seg lag på lag på havbunnen og ble til stein. ' + LAG },
      { ms: 6000, kam: [-22, 27], tekst: 'For rundt 400 millioner år siden støtte Grønland mot Skandinavia. Det skjedde langt nordvest for Oslo, men dyttet nådde helt hit.' },
      { ms: 5200, kam: [-22, 30], tekst: 'Dyttet presset lagene sammen, som et teppe du skyver fra den ene enden. Steinen var fast, men den bøyde seg sakte.' },
      { ms: 9000, kam: [-22, 35], tekst: 'Vær, elver og is ' + SLITT, glid: { ...SLIT, ender: ['Nettopp foldet', 'Nedslitt'] } },
      { ms: 4200, kam: [-22, 42], tekst: 'Havet fyller dalene. Bare ryggene stikker opp, og de er blitt til lange øyer på rad.', glid: { navn: 'Havnivå', ender: ['Uten hav', 'I dag'], felt: 'hav', fra: -.46, til: .06 } },
    ],
  },
};
SLAG.gjett = { ...SLAG.app, gjett: true, alt: 'Blokk med lag som er bøyd i folder' };
export const FOLDER = Object.keys(SLAG).map(k => 'fold:' + k);

if (globalThis.document) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('fold.css?v=1', import.meta.url).href }));

/** Alt figuren viser når trinn k (1–5) har kommet u (0–1) på vei. fri: verdien eleven har dratt glideren til. */
export function tilstand(slag, k, u, fri) {
  const s = SLAG[slag], oslo = slag === 'oslo', v = { fold: 0, slit: 0, hell: 0, hav: .64, puls: -9, spok: 1, oyer: +oslo, klode: 0, pil: 0, plass: 0, rygg: 0, k, u }; // plass: hvor mye rom kameraet gir pila. Det går roligere enn pila selv
  if (k === 2) v.klode = myk(0, .07, u);
  if (k === 3) Object.assign(v, { klode: 1 - myk(0, .1, u), fold: inn((u - .17) / .78), hav: mix(.64, -1, myk(.04, .4, u)), pil: myk(.1, .22, u), plass: myk(0, .24, u) });
  if (k > 3) Object.assign(v, { fold: 1, hav: -1, slit: 1, pil: k === 4 ? 1 - myk(0, .08, u) : 0, plass: k === 4 ? 1 - myk(0, .36, u) : 0, rygg: 1 });
  if (k === 4) { v.slit = inn(u / .74) * .35 + .65 * klem(u / .74) ** 1.5; if (u > .7) v.puls = mix(-.8, 8.6, (u - .7) / .3); }
  if (k === 5) { if (oslo) v.hav = mix(-.46, .06, inn(u)); else v.hell = inn(u); v.spok = 1 - myk(0, .14, u); v.rygg = 1 - myk(0, .14, u); }
  const g = s.trinn[k - 1].glid; if (fri != null && g) { v[g.felt] = fri; v.puls = -9; if (k === 5) v.spok = v.rygg = 1 - myk(.02, .14, (fri - g.fra) / (g.til - g.fra)); }
  v.gro = myk(.7, 1, v.slit); v.spok *= myk(.10, .42, v.slit); v.rygg *= myk(.86, .97, v.slit); return v;
}

// ---- det som deles av alle figurene ----
let gl, glLov, enkel; // gl: { L: lerretet, K: tegneren }, eller null når skjermkortet ikke strekker til. Da tegner enkel blokka.
const hentGL = () => glLov ??= import('./fold-gl.js?v=1').then(async m => { const L = document.createElement('canvas'); L.className = 'fgl'; let K = null; try { K = m.foldGL(L); } catch (e) { console.warn(e); } if (!K) ({ enkel } = await import('./fold-enkel.js?v=1')); return gl = K && { L, K }; });
let sakte = 0, treg = false; // På trege maskiner er bildet grovere mens noe beveger seg. Flere bilder på rad må være trege, så ett hakk teller ikke. Når det står stille, tegnes det alltid fint.
let klode, klodeLov; const hentKlode = () => klodeLov ??= import('./fold-klode.js?v=1').then(async m => (klode = await m.hent() ? m : null)).catch(() => klode = null);
const SKRIFT = 'system-ui,-apple-system,"Segoe UI",sans-serif', BLEKK = '#16293a';

class Fold {
  constructor(e, slag, start = 1, siste = 5) {
    const s = this.s = SLAG[slag]; Object.assign(this, { e, slag, siste, k: s.gjett ? 4 : start, u: s.gjett ? 0 : rolig.matches ? 1 : 0, fri: null, vri: 0, gaar: false, sett: false }); e.classList.add('fold');
    e.innerHTML = `<div class="fscene" role="img" aria-label="${s.alt}"><div class="fklode"></div><canvas class="fnavn" aria-hidden="true"></canvas><canvas class="fbilde" aria-hidden="true"></canvas></div><div class="fstyr">${s.gjett ? '' : `<span role="group" aria-label="Trinn">${s.trinn.slice(0, siste).map((_, i) => `<button type="button" aria-label="Trinn ${i + 1}">${i + 1}</button>`).join('')}</span>`}<label class="fglid"><input type="range" min="0" max="1000" value="0" aria-label="Slitasje"><i></i><i></i></label>${s.gjett ? '' : '<button type="button" class="fneste" aria-label="Neste trinn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>'}</div>${s.gjett ? '' : `<div class="ftekst"><p aria-live="polite"></p>${s.trinn.slice(0, siste).map(t => `<i aria-hidden="true">${t.tekst}</i>`).join('')}</div>`}`;
    const q = k => e.querySelector(k); Object.assign(this, { scene: q('.fscene'), lag: q('.fklode'), navn: q('.fnavn'), bilde: q('.fbilde'), glid: q('.fglid'), inp: q('.fglid input'), tekst: q('.ftekst p'), neste: q('.fneste'), knapper: [...e.querySelectorAll('.fstyr span button')] });
    this.knapper.forEach((b, i) => b.addEventListener('click', () => this.spill(i + 1))); let sist = -999; this.neste?.addEventListener('click', e => { if (e.detail === 2 || e.timeStamp - sist < 300) return; sist = e.timeStamp; this.spill(Math.min(this.siste, this.k + 1)); }); // et dobbeltklikk går bare ett trinn fram
    this.inp.addEventListener('input', () => { const g = this.steg.glid; this.gaar = false; this.u = 1; this.fri = mix(g.fra, g.til, this.inp.value / 1000); this.dra(); });
    this.inp.addEventListener('keydown', e => { const d = { ArrowRight: 40, ArrowUp: 40, ArrowLeft: -40, ArrowDown: -40 }[e.key]; if (d) { e.preventDefault(); this.inp.value = +this.inp.value + d; this.inp.dispatchEvent(new Event('input')); } }); // et trykk på en piltast skal synes
    let x0, v0; this.scene.addEventListener('pointerdown', p => { if (p.button) return; x0 = p.clientX; v0 = this.vri; this.scene.setPointerCapture(p.pointerId); }); this.scene.addEventListener('pointermove', p => { if (x0 == null) return; this.vri = klem(v0 - (p.clientX - x0) * .16, -34, 24); this.dra(); }); for (const t of ['pointerup', 'pointercancel']) this.scene.addEventListener(t, () => { x0 = null; });
    new IntersectionObserver(l => this.synlig(l.at(-1).isIntersecting)).observe(this.scene); new ResizeObserver(() => this.paa && this.be()).observe(this.scene);
    if (s.gjett) new MutationObserver(() => e.classList.contains('vis') && !this.sett && (this.sett = true, this.styr(), this.paa && this.start(+rolig.matches))).observe(e, { attributes: true, attributeFilter: ['class'] });
    this.styr(); e.fold = this; // så testene kan stille figuren
  }
  get steg() { return this.s.trinn[this.k - 1]; }
  /** Knapper, glider og tekst for trinnet. */
  styr() { const { s, k } = this, g = (!s.gjett || this.sett) && this.steg.glid; this.knapper.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === k))); this.glid.classList.toggle('av', !g); this.inp.disabled = !g; if (g) { this.inp.setAttribute('aria-label', g.navn); [...this.glid.querySelectorAll('i')].forEach((i, n) => { i.textContent = g.ender[n]; }); } if (this.neste) { this.neste.disabled = k === this.siste; this.neste.classList.remove('klar'); } if (this.tekst) this.tekst.textContent = this.steg.tekst; }
  synlig(paa) { if (paa === !!this.paa) return; this.paa = paa; if (!paa) { this.gaar = false; return; } hentGL().then(() => { if (!this.paa) return; if (gl && gl.L.parentNode !== this.scene) this.scene.prepend(gl.L); if (this.u < 1 && (!this.s.gjett || this.sett)) this.start(this.u); else this.be(); if (!this.s.gjett && !rolig.matches) setTimeout(() => this.paa && hentKlode(), 900); }); }
  /** Går til trinn k. Kommer eleven fra trinnet før, fortsetter bildet. Ellers tones det gamle bildet ut. */
  spill(k) { const rett = k === this.k + 1 && this.u >= 1 && this.fri == null; if (!rett && this.paa) this.ton(); this.fra2 = rett && k === 3; this.k = k; this.fri = null; this.styr(); this.start(rolig.matches ? 1 : 0); }
  start(u) { this.u = u; this.t = null; this.gaar = u < 1; this.be(); }
  ton() { const b = this.bilde, c = b.getContext('2d'); if (!this.W) return; this.tegn(); b.width = this.navn.width; b.height = this.navn.height; if (gl && gl.L.parentNode === this.scene) c.drawImage(gl.L, 0, 0, b.width, b.height); c.drawImage(this.navn, 0, 0); b.classList.remove('ut'); void b.offsetWidth; b.classList.add('ut'); }
  /** Eleven drar i glideren eller dreier blokka. */
  dra() { if (treg) { this.drar = true; clearTimeout(this.ro); this.ro = setTimeout(() => { this.drar = false; this.be(); }, 160); } this.be(); }
  /** Neste bilde. Bevegelsen følger klokka, så den varer like lenge på en treg maskin. */
  be() {
    if (this.paa) this.raf ||= requestAnimationFrame(t => {
      this.raf = 0; if (!this.paa) return; if (this.k === 2 && klode === undefined) { hentKlode().then(() => this.be()); this.t = null; return this.tegn(); } // vent til kloden er klar
      if (this.gaar) {
        const d = this.t == null ? 0 : t - this.t, n = this.bilder = this.t == null ? 0 : this.bilder + 1, dt = Math.min(n > 3 ? 240 : 50, d); this.t = t; if (n > 3) { sakte = d > 45 ? sakte + (d > 150 ? 2 : 1) : Math.max(0, sakte - 1); treg ||= sakte > 5; }
        this.u = Math.min(1, this.u + dt / this.steg.ms); if (this.vri) this.vri *= Math.exp(-dt / 260); if (this.u >= 1) { this.gaar = false; this.neste?.classList.add('klar'); } // knappen blinker rolig når det er mer å se
      }
      this.tegn(); if (this.gaar) this.be();
    });
  }

  // ---- tegningen ----
  /** Kameraet: så stort som mulig, med hele blokka, pila og plass til navnene. */
  kamera(v, F) {
    const T = this.s.trinn, [a, b] = [T[Math.max(0, this.k - 2)].kam, this.steg.kam], m = v.u >= 1 ? 1 : inn(this.k === 4 ? v.u / .7 : v.u), navn = this.k === 4 ? m : this.k === 5 ? 1 - m : 0; if (this.k === 2) return this.ramme({ sving: a[0], hoyde: a[1] * (this.B > 1.7 * this.H ? .84 : 1) }, this.punkter({ ...v, klode: 0 }, F));
    const P = this.punkter(v, F); if (navn) for (const X of [-4.5, -3, -1.5]) { const x = F.ved(X * this.s.side); P.push([x, DYP * .8, F.land(x, DYP * .8).h, navn * (this.B < 420 ? 18 : 26)]); } // rygg, dal og rygg skal få plass over blokka
    return this.ramme({ sving: klem(mix(a[0], b[0], m) + this.vri, -48, 48), hoyde: mix(a[1], b[1], m) * (this.B > 1.7 * this.H ? .84 : 1) }, P);
  }
  punkter(v, F) { const P = [], n = 8, pil = 2.7 * v.plass; for (const x of [F.a, F.b]) for (const y of [0, DYP]) P.push([x, y, bunn]); for (let i = 0; i <= n; i++) { const x = mix(F.a, F.b, i / n); for (const y of [0, DYP]) P.push([x, y, Math.max(v.hav, F.land(x, y).h)]); } if (v.spok > 0) for (const X of [-3, 3]) { const x = F.ved(X); P.push([x, 0, mix(0, F.lag(x, 0).z + topp, v.spok)]); } if (pil) P.push([this.s.side > 0 ? F.b + pil : F.a - pil, 3.4, -.6]); return P; }
  ramme(k, P) {
    const { B, H } = this, [o, h, u, v] = B < 420 ? [14, 8, 8, 8] : [22, 14, 12, 14]; let mot = [0, 3, -.6], b = 13, K;
    for (let i = 0; i < 5; i++) { K = kamera({ ...k, mot, b, B, H }); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of P) { const [x, y] = K.pro(...p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y - (p[3] || 0)); y1 = Math.max(y1, y); } const f = Math.max((x1 - x0) / (B - h - v), (y1 - y0) / (H - o - u)), e = b / B, dx = ((x0 + x1) / 2 - (v + B - h) / 2) * e, dy = ((y0 + y1) / 2 - (o + H - u) / 2) * e; mot = mot.map((m, j) => m + K.hx[j] * dx - K.op[j] * dy); b *= f; }
    return kamera({ ...k, mot, b, B, H });
  }
  tegn() {
    const S = this.scene, B = this.B = S.clientWidth, H = this.H = S.clientHeight, D = Math.min(2, Math.max(1, devicePixelRatio || 1)); if (!B || !H) return; this.W = B;
    const v = tilstand(this.slag, this.k, this.u, this.fri); if (this.k === 3 && !(this.fra2 && klode) || this.k === 2 && !klode) v.klode = 0; if (this.k === 2 && klode === null) v.pil = v.plass = myk(.1, .4, this.u); const F = form(v, this.s.side), K = this.kamera(v, F), n = this.navn, W = Math.round(B * D), W2 = Math.round(H * D); if (n.width !== W || n.height !== W2) { n.width = W; n.height = W2; }
    const c = this.c = n.getContext('2d'); c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, B, H); this.px = klem(B / 36, B < 420 ? 12 : 13, 17);
    if (v.klode < 1) { const sg = Math.sign(K.oye[0]) || 1, l = [-.60 * this.s.side, -.36, .66], m = Math.hypot(...l); if (gl) { const grov = treg && (this.gaar || this.drar), q = grov ? .8 : D, w = Math.round(B * q), h = Math.round(H * q); if (gl.L.width !== w || gl.L.height !== h) { gl.L.width = w; gl.L.height = h; } gl.K.tegn({ v, M: K.M, oye: K.oye, sol: l.map(x => x / m), side: this.s.side, W: w, H: h, px: q, grov }); } else enkel?.(c, v, F, K); this.paaBlokka(v, F, K); }
    this.lag.style.opacity = v.klode; this.lag.style.visibility = v.klode ? 'visible' : 'hidden'; if (v.klode > 0) this.paaKloden(v);
    const g = this.steg.glid; if (g) { const x = Math.round((v[g.felt] - g.fra) / (g.til - g.fra) * 1000); if (document.activeElement !== this.inp || this.fri == null) this.inp.value = x; this.inp.style.setProperty('--f', x / 10 + '%'); this.inp.setAttribute('aria-valuetext', Math.round(x / 10) + ' prosent'); }
  }
  skriv(t, x, y, { a = 1, f = BLEKK, k = '#fffffff0', midt = 'center', fet = 650, px = this.px } = {}) { if (a < .02) return; const c = this.c; c.save(); c.globalAlpha = a; c.font = `${fet} ${px}px ${SKRIFT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; const w = c.measureText(t).width; x = klem(midt === 'center' ? x - w / 2 : midt === 'right' ? x - w : x, 6, this.B - w - 6); c.lineJoin = 'round'; c.lineWidth = 3.6; c.strokeStyle = k; c.strokeText(t, x, y); c.fillStyle = f; c.fillText(t, x, y); c.restore(); }
  bredde(t) { this.c.font = `650 ${this.px}px ${SKRIFT}`; return this.c.measureText(t).width; }
  strek(p, q, a, f = BLEKK) { if (a < .02) return; const c = this.c; c.save(); c.globalAlpha = a; c.lineCap = 'round'; for (const [s, w] of [['#ffffffd0', 3.4], [f, 1.5]]) { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); } c.beginPath(); c.arc(q[0], q[1], 2.6, 0, 7); c.fillStyle = f; c.strokeStyle = '#ffffffd0'; c.lineWidth = 1.2; c.fill(); c.stroke(); c.restore(); }
  /** Tekst som ligger på laget og bøyer seg med det. X0: midten av teksten langs laget, n: nivået i lagpakka, k: lagets egen farge rundt bokstavene når laget er tynt. */
  langs(t, X0, n, F, K, { a = 1, f = BLEKK, k } = {}) {
    if (a < .02) return; const c = this.c, px = this.px * .96; c.save(); c.globalAlpha = a; c.font = `650 ${px}px ${SKRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; const z = (x, q) => { const h = hard / q.c; return q.z + (n > 1 ? h + (topp - h) * (n - 1) : n < -1 ? -h - (q.z - h - bunn) * (-n - 1) : n * h); };
    const P = []; let l = 0; for (let X = X0 - 4.5; X <= X0 + 4.5; X += .06) { const x = F.ved(X), p = K.pro(x, 0, z(x, F.lag(x, 0))); if (P.length) l += Math.hypot(p[0] - P.at(-1)[0], p[1] - P.at(-1)[1]); P.push([p[0], p[1], l]); }
    const W = [...t].map(x => c.measureText(x).width), n0 = (P.length - 1) / 2, ved = l => { let i = 1; while (i < P.length - 1 && P[i][2] < l) i++; const [a, b] = [P[i - 1], P[i]], t = (l - a[2]) / (b[2] - a[2] || 1); return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; }; l = P[Math.round(n0)][2] - W.reduce((a, b) => a + b, 0) / 2;
    const B = [...t].map((b, i) => { const m = l + W[i] / 2, p = ved(m), q = ved(m + 5), o = ved(m - 5); l += W[i]; return [b, p[0], p[1], Math.atan2(q[1] - o[1], q[0] - o[0])]; }); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = k;
    for (const i of k ? ['strokeText', 'fillText'] : ['fillText']) for (const [b, x, y, v] of B) { c.save(); c.translate(x, y); c.rotate(v); c[i](b, 0, 0); c.restore(); } c.restore();
  }
  pil(v, F, K) {
    if (v.pil < .02) return; const c = this.c, g = this.s.side, x = (g > 0 ? F.b : F.a) + g * (.3 + .5 * (1 - v.pil)), L = 2.1, f = [[0, 0], [1, 1.35], [1, .62], [L, .62], [L, -.62], [1, -.62], [1, -1.35]].map(([a, b]) => [x + g * a, 3.1 + b]), sti = z => { c.beginPath(); f.forEach(([a, b], i) => { const p = K.pro(a, b, z); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); }; c.save(); c.globalAlpha = v.pil; c.lineJoin = 'round';
    sti(-1.75); c.fillStyle = 'rgba(20,34,46,.16)'; c.fill(); for (let i = 0; i < 9; i++) { sti(-1.35 + i * .035); c.fillStyle = '#9c2f1d'; c.fill(); } sti(-1.02); c.fillStyle = '#e2553a'; c.fill(); c.strokeStyle = '#ffffffb0'; c.lineWidth = 1.2; c.stroke(); c.restore();
    // Teksten står under pila på to linjer. Der er det plass til den ved siden av blokka.
    const T = this.s.dytt.split(' '), w = Math.max(...T.map(t => this.bredde(t))) / 2 + 8, y = Math.max(...f.map(([a, b]) => K.pro(a, b, -1.35)[1])) + this.px * 1.1, [bak, foran] = [DYP, 0].map(b => K.pro(g > 0 ? F.b : F.a, b, bunn)), kant = mix(bak[0], foran[0], klem((y - this.px * .6 - bak[1]) / (foran[1] - bak[1]))), m = K.pro(x + g * 1.05, 3.1, -1.2)[0];
    T.forEach((t, i) => this.skriv(t, klem(g > 0 ? Math.max(m, kant + w) : Math.min(m, kant - w), w, this.B - w), y + i * this.px * 1.16, { a: v.pil }));
  }
  paaBlokka(v, F, K) {
    const s = this.s, smal = this.B < 420, P = (x, y, z = Math.max(v.hav, F.land(x, y).h)) => K.pro(x, y, z); this.pil(v, F, K);
    if (v.hav > 0 && this.k < 4) { const a = myk(.3, .5, v.hav - F.lag(F.ved(0), 0).z - topp + .02); const p = P(mix(F.a, F.b, .5), DYP * .5, v.hav); this.skriv('hav', p[0], p[1], { a: a * (1 - v.klode), f: '#0d3f5e', k: '#ffffff66' }); }
    // Hva steinen heter, står i trinn 1. Etterpå er det nok å se hva som er hardt og mykt.
    const a = 1 - v.klode, hele = this.k < 3 && !s.lag.some(t => this.bredde(t) > (K.pro(F.b, 0, 0)[0] - K.pro(F.a, 0, 0)[0]) * .72), [o, h, u] = hele ? s.lag : ['mykt', 'hardt lag', 'mykt'], m = this.k < 4 ? 1 : 1 - myk(.05, .3, v.slit);
    this.langs(o, 0, 1.52, F, K, { a: a * m }); this.langs(h, 0, 0, F, K, { a, f: '#3a2405', k: '#dfb64e' }); this.langs(u, 0, -1.72, F, K, { a: a * (this.k < 5 ? 1 : v.rygg), f: '#fff' });
    if (s.gjett && !this.sett) for (const [t, X, dy] of [['toppen', -3, 30], ['siden', -1.5, 44], ['bunnen', 0, 52]]) { const x = F.ved(X), p = P(x, 0); this.strek([p[0], p[1] - dy], [p[0], p[1] - 2], 1); this.skriv(t, p[0], p[1] - dy - this.px * .7, { fet: 700 }); }
    if (v.rygg > 0) { // navnene peker på det harde laget der det kommer fram i dagen
      const y = DYP * .8, g = s.side, kant = X => { let b = [9]; for (let t = -1.35; t < 1.35; t += .03) { const x = F.ved(X + t), q = F.lag(x, y), d = Math.abs(F.land(x, y).h - q.z); if (d < b[0]) b = [d, x]; } return b[1]; }, l = kant(-4.5 * g), h = kant(-1.5 * g), p = [l, (l + h) / 2, h].map(x => P(x, y)), yy = Math.min(...p.map(q => q[1])) - (smal ? 22 : 32);
      p.sort((a, b) => a[0] - b[0]).forEach((q, i) => { const x = i === 1 ? q[0] : i ? Math.max(q[0], p[1][0] + this.px * 3.5) : Math.min(q[0], p[1][0] - this.px * 3.5); this.strek([x, yy + this.px * .75], [q[0], q[1]], v.rygg); this.skriv(i === 1 ? 'dal' : 'rygg', x, yy, { a: v.rygg, fet: 700 }); });
    }
    if (v.spok * v.rygg > 0) { const X = 3 * s.side, x = F.ved(X), p = K.pro(x, 0, F.lag(x, 0).z + hard * .6), e = this.px; this.strek([p[0], p[1] - e * 2.1], [p[0], p[1]], v.spok * v.rygg, '#9a5b12'); this.skriv('slitt bort', p[0], p[1] - e * 2.8, { a: v.spok * v.rygg, f: '#7a430a' }); }
  }
  paaKloden(v) {
    const { B, H } = this, r = klode?.tegn(this.lag, this.slag === 'gjett' ? 'app' : this.slag, this.k === 2 ? klem((v.u - .05) / .75) : 1, B, H), a = v.klode, hvit = { a, f: '#fff', k: '#07131fd0' }; if (!r) return;
    for (const m of r.navn) if (m.synlig) { if (m.pinne) { const c = this.c; c.save(); c.globalAlpha = a; c.fillStyle = '#ffcb3d'; c.strokeStyle = '#07131f'; c.lineWidth = 1.6; c.beginPath(); c.arc(m.x, m.y, 4.6, 0, 7); c.fill(); c.stroke(); c.restore(); this.skriv(m.t, m.x + (m.pinne > 1 ? 10 : -10), m.y + 1, { ...hvit, f: '#ffe08a', midt: m.pinne > 1 ? 'left' : 'right' }); } else this.skriv(m.t, m.x, m.y, { ...hvit, px: this.px * 1.08, fet: 700 }); }
    const [fra, til] = [1, 2].map(i => r.navn[this.slag === 'oslo' ? [0, 0, 2][i] : i]); if (fra.synlig) { const dx = til.x - fra.x, dy = til.y - fra.y, l = Math.hypot(dx, dy) || 1, c = this.c, e = this.px * 1.5, n = Math.min(4.4 * e, l - e * 2.1); c.save(); c.globalAlpha = a; c.translate(fra.x + dx / l * e * 1.3, fra.y + dy / l * e * 1.3); c.rotate(Math.atan2(dy, dx)); c.beginPath(); for (const [x, y] of [[0, -.36], [n / e - 1, -.36], [n / e - 1, -.85], [n / e, 0], [n / e - 1, .85], [n / e - 1, .36], [0, .36]]) c.lineTo(x * e, y * e); c.closePath(); c.fillStyle = '#e2553a'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.lineJoin = 'round'; c.fill(); c.stroke(); c.restore(); }
    const ma = Math.round(r.ma / 5) * 5; this.skriv(`For ${ma} millioner år siden`, 12, 10 + this.px * .7, { ...hvit, midt: 'left' });
  }
}
/** Bygger figuren i e. navn: fold:app, fold:oslo eller fold:gjett, eventuelt med trinn: fold:app:1-3 eller fold:app:5. */
export function fold(e, navn) { const [, slag, d] = navn.split(':'), [start, siste] = (d || '1').split('-').map(Number); return new Fold(e, slag, start, siste); }
