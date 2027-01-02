// Figuren i «Skjelvene avslører plata». Eleven løfter et kart på høykant, ser de ekte skjelvene fra siden, legger en linje langs dem og finner plata. Alle deloppgavene bruker den samme figuren.
import { bl, el, jevn, klem, Lerretsfigur, myk, rolig, skriv, sv, ut } from './figur.js?v=1';
import { BIT, css, glatt, hent, kamera, KLODE, Kuler, MIDT, RAD, RAMPE, rgb, RUTE, se, under, vinkel } from './plata-data.js?v=1';
import { lagGL } from './plata-gl.js?v=1';
import { avstand, FASITLINJE, GRENSE, kurve, NAER, STARTLINJE } from './plata-linje.js?v=1';
import { Sjokolade } from './plata-sjokolade.js?v=1';
import { dypVed, FORM, platenavn, svingt, tegnHav, tegnLuft, tegnMantel, tegnOverplate, tegnPlate, tegnSiging, tegnSky, tegnSmelte, tegnVulkan } from './plata-snitt.js?v=1';

const TOPP = 50, AAR = [1994, 30], ALLE = AAR[1] + 2; // der havflata ligger når kartet er løftet helt, og årene skjelvene er fra
const DUS = .74, DEMPET = .36; // hvor mørkt kartet er bak skjelvene, og hvor mørkt det er utenfor biten
export const VULKAN = { tonga: 198, marianene: 235, japan: 295 }, VULKANSTART = 75; // avstanden fra dyphavsgropa til de ekte vulkanene
// Navn i kartet: sted, og om teksten står før (-1) eller etter (1) stedet.
const NAVN = [['Dyphavsgropa', 300, -205, 1], ['Tonga', 172, 238, -1], ['Fiji', -560, 300, 1]], TRANG = 640; // på figurer smalere enn dette står navnet på gropa høyere opp, fri for dybdeskalaen
const PIL = { opp: 'M10 3.2v13.6M5.6 7.4 10 3l4.4 4.4M5.6 12.6 10 17l4.4-4.4', ned: 'M10 3v13.4M4.8 11.4 10 16.6l5.2-5.2', side: 'M3.2 10h13.6M7.4 5.6 3 10l4.4 4.4M12.6 5.6 17 10l-4.4 4.4', igjen: 'M15.6 7.2A6.4 6.4 0 1 0 16.4 11M16.2 3.2v4.4h-4.4' };

/* Alt som kan endre seg i figuren. Hver deloppgave sier bare det som er annerledes, så ingenting blir hengende igjen fra den forrige.
   inn: fra hele jorda til kartbiten · e, az: kameraet · omg: kartet rundt biten · skive: bare skjelvene nær snittet · dyp: bare de dypeste lyser · plate: hvor langt plata har tonet fram */
const GRUNN = { inn: 1, e: 90, az: 0, omg: 0, aar: 0, ramme: 0, navn: 1, sted: 1, dyp: 0, loft: 0, skive: 0, strek: 0, plate: 0, platenavn: 0, mantel: 0, sjoko: 0, siger: 0, vulkan: 0, vann: 0, smelte: 0, sky: 0, vifte: 0, rekker: 0 };
const SNITT = { e: 0, az: 4, skive: 1 };
const SCENE = {
  kart: { slag: 'kart', fast: () => ({ omg: 1 }), fasit: { dyp: 1 } },
  vipp: { slag: 'kart', fast: s => ({ e: s.e ?? 90, loft: 1 }), fasit: { e: 9, az: -34 } },
  linje: { slag: 'snitt', fast: () => ({ ...SNITT, strek: 1 }), fasit: { plate: 1, platenavn: 1, strek: 0 } },
  sjokolade: { slag: 'sjoko', fast: () => ({ ...SNITT, plate: 1, sjoko: 1 }), fasit: { sjoko: 0, mantel: 1, siger: 1 } },
  vulkan: { slag: 'snitt', utsnitt: 'topp', fast: () => ({ ...SNITT, plate: 1, mantel: 1, sted: 0, vulkan: 1 }), fasit: { vann: 1, smelte: 1, sky: 1 } },
  vifte: { slag: 'vifte', utsnitt: 'vifte', fast: () => ({ ...SNITT, plate: 1, sted: 0, vifte: 1 }), fasit: { rekker: 1 } },
};
// Overgangene som går mykt fra det ene bildet til det andre. Ellers tones det gamle bildet ut over det nye.
const MYKE = new Set(['kart>kart', 'kart>snitt', 'snitt>snitt', 'snitt>sjoko', 'sjoko>snitt', 'snitt>vifte', 'vifte>snitt']);

export class Platefigur extends Lerretsfigur {
  constructor(spec) {
    super({ fyll: true, fast: false, kilde: 'Skjelv: USGS. Kilder', ...spec, v: { ...GRUNN, omg: 1, tid: ALLE, z: 1 } });
    this.surface.classList.add('plata'); this.flatenavn = 'kartet'; this.kuler = new Kuler(); this.sjoko = new Sjokolade(); this.syn2 = ['hel', 'hel']; this.runde = 0; this.klokke = 0; this.lagGrep();
    this.klar = hent().then(d => { if (this.borte) return; this.d = d; this.lesSkjelv(d); this.gl = lagGL(d.bilder); if (this.gl) this.ruter[0].bilde.prepend(this.gl.lerret); this.be(); }); this.klar.catch(() => this.feil());
  }
  lesSkjelv(d) {
    const S = d.skjelv, n = S.length, F = () => new Float32Array(n); Object.assign(this, { n, U: F(), V: F(), D: F(), M: F(), T: F(), IN: new Uint8Array(n), L: F().fill(1), X: F(), Y: F(), R: F(), W: F(), A: F(), orden: new Uint16Array(n) });
    S.forEach(([u, v, dyp, m, t, x], i) => { this.U[i] = u; this.V[i] = v; this.D[i] = dyp; this.M[i] = m / 10; this.T[i] = t; this.IN[i] = x !== null; this.orden[i] = i; });
    this.snitt = S.filter(q => q[5] !== null).map(q => [q[5], q[2], q[3] / 10]); this.store = [...this.M.keys()].filter(i => this.M[i] >= 6);
    const [u, v] = d.snitt.fra, a = (d.snitt.drei - d.drei) * RAD; this.fra = [u, v]; this.skiva = [u, v, Math.sin(a), Math.cos(a), 0];
  }

  // ── Mål ───────────────────────────────────────────────────────────────────
  get B() { return this.ruter[0].rot.clientWidth; }
  get H() { return this.ruter[0].rot.clientHeight; }
  get liten() { return this.B < 520; }
  kam(B = this.B, H = this.H) { const { e, az } = this.v; return kamera(B, H, e, az, TOPP); }
  // Kloden under innzoomingen: midten, radien og hvor mye den er dreid, i piksler og radianer.
  kule(B, H) {
    const u = this.v.inn, k = kamera(B, H, 90, 0, TOPP), R0 = Math.min(B * .46, H * .455) / (this.gl ? 1 : 1.45), R = R0 * (k.s * 6371 / R0) ** u, [mx, my] = se(k, 0, 0), t = (1 - u) ** 1.6, d = [R0 * .3 * t, R0 * .2 * t], a = Math.asin(d[0] / R), b = Math.asin(d[1] / R);
    return { R, x: bl(B / 2, mx, glatt(0, 1, u)), y: bl(H / 2, my, glatt(0, 1, u)), a, b };
  }
  // Fra kartet til kloden slik den er dreid nå. Gir null når stedet er på baksiden.
  paaKula(q, u, v) { const r = Math.hypot(u, v), o = r / 6371, n = r ? [Math.sin(o) * u / r, Math.sin(o) * v / r, Math.cos(o)] : [0, 0, 1], M = dreining(q.a, q.b), w = [0, 1, 2].map(i => M[i * 3] * n[0] + M[i * 3 + 1] * n[1] + M[i * 3 + 2] * n[2]); return w[2] < .05 ? null : [q.x + w[0] * q.R, q.y - w[1] * q.R]; }

  /* Utsnittet når jorda ses fra siden: [piksler per km, x for dyphavsgropa, y for havflata].
     hel: så stort som kameraet viser det når kartet er løftet · topp: de øverste 200 kilometerne, med plass til askeskya · vifte: helt inn til de dypeste skjelvene under Japan */
  utsnitt(navn, B, H) {
    if (Array.isArray(navn)) return [navn[0] * B, navn[1] * B, navn[2] * H];
    if (navn === 'topp') { const s = Math.min((B - 70) / (this.liten ? 340 : 410), (H - 20) / 285); return [s, B - 62 - (this.liten ? 30 : 62) * s, Math.min(72 * s + 12, H * .36)]; }
    if (navn === 'vifte') { const kant = this.liten ? 64 : 122, topp = this.liten ? 76 : 82, s = Math.min((B - kant - 4) / (this.liten ? 930 : B < TRANG ? 1000 : 1270), (H - topp - 22) / 690); return [s, B - kant, topp + Math.max(0, H - topp - 22 - 690 * s) * (this.liten ? .8 : .4)]; }
    const k = kamera(B, H, 0, 4, TOPP); return [k.s, this.gropX(k), k.oy];
  }
  gropX(k) { const [u, v] = this.fra; return k.ox + ((u - MIDT[0]) * k.ca - (v - MIDT[1]) * k.sa) * k.s; }
  // Fra km til piksler i snittet slik det står nå.
  snittkam(B = this.B, H = this.H) {
    const [a, b] = this.syn2, z = this.v.z, p = this.utsnitt(a, B, H), q = z > 0 ? this.utsnitt(b, B, H) : p, s = p[0] ** (1 - z) * q[0] ** z, u = Math.abs(q[0] / p[0] - 1) < .03 ? z : (s - p[0]) / (q[0] - p[0]), X0 = bl(p[1], q[1], u), Y0 = bl(p[2], q[2], u);
    return { s, X0, Y0, B, H, x: x => X0 - x * s, y: d => Y0 + d * s, hel: z === 1 && b === 'hel' || z === 0 && a === 'hel' };
  }
  zoomTil(navn, ms) { if (this.syn2[1] === navn && this.v.z === 1) return Promise.resolve(true); const { B, H } = this, K = this.snittkam(); this.syn2 = [[K.s / B, K.X0 / B, K.Y0 / H], navn]; this.v.z = 0; return this.til({ z: 1 }, ms); }

  // ── Deloppgavene ──────────────────────────────────────────────────────────
  get slag() { const { v } = this; return v.vifte > .5 ? 'vifte' : v.sjoko > .5 ? 'sjoko' : v.skive > .5 ? 'snitt' : 'kart'; }
  stand(apen = this.apen) { const s = SCENE[this.scene]; return { ...GRUNN, ...s.fast(this.state), ...(apen && s.fasit) }; }
  rydd() { super.rydd(); this.runde++; this.apen = this.fri = this.lever = false; this.vedGrep = null; this.visGrep(null); }
  // Setter alt rett på plass.
  sett(maal) { this.stans(); Object.assign(this.v, maal, { z: 1 }); this.syn2 = ['hel', SCENE[this.scene].utsnitt ?? 'hel']; this.be(); }

  deloppgave(del, state) {
    // Sto fasiten åpen sist, vises den ferdig med en gang.
    const S = SCENE[del.scene], fra = this.slag, apen = Boolean(state.revealed), mykt = this.vist && !apen && this.v.inn === 1 && MYKE.has(fra + '>' + S.slag), { v } = this, tones = !mykt && this.vist && v.inn === 1 && !rolig.matches, rest = mykt && v.tid > 0 && v.tid < ALLE; if (tones) this.stillbilde(); this.felt.classList.toggle('ny', Boolean(tones));
    Object.assign(this, { del, state, scene: del.scene, apen }); const runde = this.runde, her = () => runde === this.runde; this.nyss = true; requestAnimationFrame(() => { this.nyss = false; }); this.visGrep(del.scene); this.kors(del.scene === 'kart'); if (del.scene === 'kart' && !state.sett && !apen) v.tid = -1; else if (rest) this.til({ tid: ALLE }, 700, jevn); else v.tid = ALLE;
    if (del.scene === 'sjokolade') this.sjoko = new Sjokolade(); if (del.scene === 'linje') { this.linje = state.linje ??= STARTLINJE.map(p => [...p]); this.klar.then(() => this.lysLangs(this.linje)).catch(() => {}); } if (del.scene === 'vulkan') v.vx = state.x ?? VULKANSTART;
    const M = this.stand(); if (!mykt) this.sett(M); if (apen) return;
    ({
      kart: () => { if (mykt) this.til(M, 900); if (!state.sett) this.klar.then(() => her() && this.tell(state)).catch(() => {}); },
      vipp: () => (mykt ? this.til(M, 1000) : this.klar).then(() => her() && state.e === undefined && !rolig.matches && this.nikk(runde)).catch(() => {}),
      linje: () => { if (mykt) fra === 'kart' ? this.skjaer(M, state, her) : (this.zoomTil('hel', 1100), this.til(M, 900)); },
      sjokolade: () => { if (mykt) this.zoomTil('hel', 900), this.til({ ...M, plate: v.plate }, 750).then(ok => { if (ok && her()) v.plate = M.plate; }); },
      vulkan: () => { if (mykt) this.zoomTil('topp', 1700), this.til(M, 1100); },
      vifte: () => { if (mykt) this.zoomTil('vifte', 1400), this.til({ ...M, vifte: 0 }, 900).then(() => her() && this.til({ vifte: 1 }, 1900)); },
    })[del.scene]();
    this.be();
  }
  // Trådkorset for tastatur hører bare til kartet i a. I de andre delene er det håndtakene som styres.
  kors(pa) {
    const r = this.ruter[0], { rot } = r; if (!this.korset) { if (pa) { r.tastatur(); this.korset = ['tabindex', 'role', 'aria-label'].map(n => [n, rot.getAttribute(n)]); } return; }
    for (const [n, t] of this.korset) pa ? rot.setAttribute(n, t) : rot.removeAttribute(n);
  }
  // Skjelvene kommer i den rekkefølgen de skjedde.
  tell(state) { this.v.tid = 0; this.til({ aar: 1 }, 250); this.til({ tid: ALLE }, 4200, jevn).then(([ferdig]) => { if (!ferdig) return; state.sett = true; this.til({ aar: 0 }, 700); }); }
  // Kanten løfter seg så vidt av seg selv, så eleven ser at kartet er løst.
  async nikk(runde) { for (const e of [76, 90]) { if (!await this.til({ e }, e < 90 ? 620 : 760) || runde !== this.runde || this.state.e !== undefined) return; } }
  // Fra hele kartbiten til en skive tvers over dyphavsgropa: kartet løftes litt, resten tones bort, og så ses skiva rett fra siden.
  async skjaer(M, state, her) {
    const f = state.skaaret ? .55 : 1; if (!await this.til({ ...GRUNN, e: 27, az: 4 }, 1000 * f) || !her()) return; if (!await this.til({ skive: 1 }, 1100 * f) || !her()) return;
    if (!await this.til({ ...M, strek: 0 }, 1000 * f) || !her()) return; state.skaaret = true; this.til({ strek: 1 }, 400);
  }

  // Et stillbilde av det som står der nå, tones ut over det nye.
  stillbilde() {
    if (rolig.matches || !this.d || !this.lerret.width) return; this.gl?.igjen(); this.nyttBilde(performance.now()); this.stille?.remove();
    const s = this.stille = el('canvas', { class: 'plata-stille', 'aria-hidden': 'true' }), c = s.getContext('2d'); s.width = this.lerret.width; s.height = this.lerret.height; const g = c.createLinearGradient(0, 0, 0, s.height); g.addColorStop(0, '#0c1219'); g.addColorStop(1, '#15100f'); c.fillStyle = g; c.fillRect(0, 0, s.width, s.height);
    if (this.gl) c.drawImage(this.gl.lerret, 0, 0); c.drawImage(this.lerret, 0, 0); this.ruter[0].bilde.append(s); s.addEventListener('animationend', () => s.remove()); setTimeout(() => s.remove(), 700);
  }

  // ── Innledningen ──────────────────────────────────────────────────────────
  introduser(ferdig) { this.vedInne = ferdig; this.stans(); this.runde++; this.visGrep(null); Object.assign(this.v, GRUNN, { inn: 0, omg: 1, tid: -1, ramme: 1, navn: 0, z: 1 }); this.syn2 = ['hel', 'hel']; this.zoomer = false; this.be(); }
  async inn() {
    if (this.zoomer) return; this.zoomer = true; const runde = this.runde, { del, state } = this; await Promise.race([this.klar, new Promise(v => setTimeout(v, 4000))]).catch(() => {}); if (runde !== this.runde) return;
    if (!await this.til({ inn: 1 }, 3600) || runde !== this.runde) return; this.zoomer = false; this.runde++; this.v.navn = 1; this.deloppgave(del, state); this.vedInne?.();
  }

  // ── Håndtakene ────────────────────────────────────────────────────────────
  lagGrep() {
    const grep = (navn, pil, mer) => el('div', { class: 'plata-grep' + (pil ? '' : ' liten'), role: 'slider', tabindex: '0', 'aria-label': navn, ...mer }, pil && sv('svg', { viewBox: '0 0 20 20', 'aria-hidden': 'true' }, sv('path', { d: PIL[pil] })));
    this.grep = { vipp: [grep('Løft kartet', 'opp', { class: 'plata-grep kant', 'aria-valuemin': '0', 'aria-valuemax': '90' })], linje: ['Det øverste punktet', 'Det midterste punktet', 'Det nederste punktet'].map(n => grep(n, '', { 'aria-valuemin': '0', 'aria-valuemax': '700' })), sjokolade: this.sjoko.plater.map(p => grep('Trykk ned sjokoladen: ' + p.navn.toLowerCase(), 'ned', { role: 'button' })), vulkan: [grep('Flytt vulkanen', 'side', { 'aria-valuemin': '40', 'aria-valuemax': '430' })] };
    this.felt = el('div', { class: 'plata-felt', hidden: true }, ...Object.values(this.grep).flat()); this.ruter[0].rot.append(this.felt);
    this.felt.addEventListener('pointerdown', e => {
      if (e.button) return; const r = this.felt.getBoundingClientRect(), sted = h => [h.clientX - r.left, h.clientY - r.top], tatt = this.taTak(sted(e), e.target.closest('.plata-grep'), e.pointerType === 'mouse'); if (!tatt) return;
      e.preventDefault(); e.stopPropagation(); tatt.grep?.focus({ preventScroll: true }); this.felt.setPointerCapture(e.pointerId); this.felt.classList.add('drar'); let flyttet = 0; const start = sted(e), runde = this.runde;
      const dra = h => { if (runde !== this.runde && !this.fri) return; const p = sted(h); flyttet = Math.max(flyttet, Math.hypot(p[0] - start[0], p[1] - start[1])); tatt.flytt(p); };
      const slipp = () => { this.felt.removeEventListener('pointermove', dra); for (const n of ['pointerup', 'pointercancel']) this.felt.removeEventListener(n, slipp); this.felt.classList.remove('drar'); if (runde === this.runde || this.fri) tatt.slipp?.(flyttet < 5); };
      this.felt.addEventListener('pointermove', dra); for (const n of ['pointerup', 'pointercancel']) this.felt.addEventListener(n, slipp);
    });
    for (const [scene, liste] of Object.entries(this.grep)) liste.forEach((g, i) => g.addEventListener('keydown', e => { if (this.scene === scene && !this.apen && this.tast(scene, i, e)) { e.preventDefault(); e.stopPropagation(); } }));
  }
  visGrep(scene) { const g = this.grep?.[scene]; if (!this.felt) return; this.felt.hidden = !g; this.felt.classList.toggle('hele', scene === 'vipp'); for (const [n, l] of Object.entries(this.grep)) for (const k of l) k.hidden = n !== scene; }

  // Hva som følger fingeren. Gir null når det ikke er noe å ta tak i her.
  taTak([x, y], g, mus) {
    const { B, H, state } = this;
    if (this.fri) { const { az, e } = this.v; return { flytt: ([a, b]) => this.til({ az: klem(az - (a - x) * .3, -88, 88), e: klem(e + (b - y) * .25, 0, 90) }, 90, ut) }; }
    if (this.apen) return null;
    if (this.scene === 'vipp') { if (!g && !mus) return null; const slark = y - this.kant()[1]; return { grep: this.grep.vipp[0], flytt: p => this.lofte(vinkel(B, H, TOPP, klem(p[1] - slark, TOPP, H)), 110), slipp: () => { const a = state.e; if (a < 8) this.lofte(0, 260); else if (a > 84) this.lofte(90, 260); this.vedGrep?.(true); } }; }
    if (this.scene === 'linje') {
      const K = this.snittkam(), P = this.linje, l = P.map(p => Math.hypot(K.x(p[0]) - x, K.y(p[1]) - y)), i = g ? this.grep.linje.indexOf(g) : mus && Math.min(...l) < 60 ? l.indexOf(Math.min(...l)) : -1; if (i < 0 || this.v.strek < .9) return null; const dx = K.x(P[i][0]) - x, dy = K.y(P[i][1]) - y;
      return { grep: this.grep.linje[i], flytt: p => this.flyttPunkt(i, (K.X0 - p[0] - dx) / K.s, (p[1] + dy - K.Y0) / K.s), slipp: () => this.vedGrep?.(true) };
    }
    if (this.scene === 'vulkan') { const K = this.snittkam(), slark = g ? K.x(this.v.vx) - x : 0, til = (p, ms) => this.flyttVulkan((K.X0 - p[0] - slark) / K.s, ms); if (!g && Math.abs(y - K.Y0) > 90) return null; if (!g) til([x, y], 260); return { grep: this.grep.vulkan[0], flytt: p => til(p, 0), slipp: () => this.vedGrep?.(true) }; }
    if (this.scene === 'sjokolade') {
      const l = this.sjoko.plater.map((_, i) => { const q = this.sjoko.grep(i, B, H); return Math.hypot(q[0] - x, q[1] - y); }), i = g ? this.grep.sjokolade.indexOf(g) : mus && Math.min(...l) < 90 ? l.indexOf(Math.min(...l)) : -1; if (i < 0) return null; const p = this.sjoko.plater[i], { k } = this.sjoko.plass(B, H), b0 = p.boy;
      if (this.sjoko.ferdig(p)) return { grep: this.grep.sjokolade[i], flytt() {}, slipp: () => this.boy(i) };
      if (p.brutt || p.auto) return null; return { grep: this.grep.sjokolade[i], flytt: q => { this.sjoko.trykk(p, b0 + (q[1] - y) / k / .9); this.gaa(); }, slipp: trykk => { if (trykk) this.boy(i); else this.sjoko.slipp(p); this.gaa(); } };
    }
    return null;
  }
  tast(scene, i, { key, shiftKey }) {
    const { state } = this, pil = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
    if (scene === 'vipp') { const d = { ArrowUp: -6, ArrowRight: -6, ArrowDown: 6, ArrowLeft: 6, PageUp: -20, PageDown: 20, Home: 90, End: -90 }[key]; if (!d) return false; const a = klem((state.e ?? 90) + d, 0, 90); this.lofte(a < 4 ? 0 : a > 86 ? 90 : a, 220); this.vedGrep?.(true); return true; }
    if (scene === 'sjokolade') { if (!['Enter', ' ', 'ArrowDown'].includes(key)) return false; this.boy(i); return true; }
    if (!pil) return false; const n = shiftKey ? 40 : 10;
    if (scene === 'linje') { const p = this.linje[i]; this.flyttPunkt(i, p[0] + pil[0] * n, p[1] + pil[1] * n); } else { if (!pil[0]) return false; this.flyttVulkan(this.v.vx + pil[0] * n * .5, 0); } this.vedGrep?.(true); return true;
  }
  kant(k = this.kam()) { return se(k, MIDT[0], -BIT[1]); }
  lofte(e, ms) { this.state.e = e; this.til({ e }, ms, ut); }
  flyttPunkt(i, x, d) { const K = this.snittkam(); this.linje[i] = [klem(x, Math.max(GRENSE[0][0], (K.X0 - K.B + 62) / K.s), Math.min(GRENSE[0][1], (K.X0 - 18) / K.s)), klem(d, GRENSE[1][0], Math.min(GRENSE[1][1], (K.H - K.Y0 - 16) / K.s))]; this.state.rort = true; this.lysLangs(this.linje); this.vedGrep?.(false); this.be(); }
  flyttVulkan(x, ms) { const K = this.snittkam(), m = klem(x, 40, Math.min(430, (K.X0 - 30) / K.s)); this.state.x = m; if (ms) this.til({ vx: m }, ms, ut); else { this.spor.delete('vx'); this.v.vx = m; this.be(); } this.vedGrep?.(false); }
  // Skjelvene nær linja lyser opp.
  lysLangs(P) { const K = kurve(P), { skjelv } = this.d; for (let i = 0; i < this.n; i++) this.L[i] = this.IN[i] ? glatt(NAER + 5, NAER - 5, avstand(K, skjelv[i][5], this.D[i])) : 0; this.be(); }
  // Linja glir dit den skal ligge. Bytter eleven deloppgave underveis, ligger den riktig når hen kommer tilbake.
  glidLinje(maal, ms = 900) {
    const { linje, state, runde } = this, fra = linje.map(p => [...p]), t0 = performance.now(), legg = u => linje.forEach((_, i) => { linje[i] = [0, 1].map(j => bl(fra[i][j], maal[i][j], myk(u))); }); state.rort = true;
    const steg = na => { const u = rolig.matches || runde !== this.runde ? 1 : klem((na - t0) / ms, 0, 1); legg(u); if (this.linje === linje && this.scene === 'linje') this.lysLangs(linje); if (u < 1) requestAnimationFrame(steg); }; steg(t0);
  }
  // Et trykk bøyer plata helt, og et trykk til legger på en ny.
  boy(i) { const p = this.sjoko.plater[i]; if (this.sjoko.ferdig(p)) { this.sjoko.ny(p); this.be(); return; } if (p.brutt || p.auto) return; this.state.boyd = true; if (rolig.matches) { this.sjoko.hopp(p); this.be(); } else { p.auto = true; p.kraft = p.boy / (p.kald ? .13 : 1); this.gaa(); } }
  gaa() { this.lever = true; this.forrige = 0; this.be(); }

  // ── Fasiten ───────────────────────────────────────────────────────────────
  async vedFasit(vis) {
    if (!this.scene) return; this.runde++; this.apen = vis; this.fri = false; this.lever = false; const { v, scene, state, runde } = { v: this.v, scene: this.scene, state: this.state, runde: this.runde }, her = () => runde === this.runde, M = this.stand(vis); this.visGrep(scene); this.spor.delete('tid'); v.tid = ALLE; if (scene === 'kart') state.sett = true; if (this.nyss && vis) this.sett(M);
    else if (!vis) { if (scene === 'linje') this.lysLangs(this.linje); if (scene === 'vulkan') this.til({ vx: state.x ?? VULKANSTART }, 500); this.zoomTil(SCENE[scene].utsnitt ?? 'hel', 700); this.til(M, 650); return; }
    else if (scene === 'vipp') {
      this.til({ loft: 0 }, 300); if (v.e > 3 && !await this.til({ e: 0, aar: 0 }, 500 + v.e * 12)) return; if (!her()) return; await this.til({ ...M, e: 8, az: -74, loft: 0 }, 2800); if (!her()) return; await this.til({ e: 9, az: -34 }, 2300);
    } else if (scene === 'linje') { await this.til({ ...M, plate: 0, strek: 1, platenavn: 0 }, 60); if (!her()) return; this.til({ strek: 0 }, 1500); if (!await this.til({ plate: 1 }, 2600) || !her()) return; await this.til({ platenavn: 1 }, 500); }
    else if (scene === 'sjokolade') { await this.til(M, 900); }
    else if (scene === 'vulkan') { await this.til({ vx: VULKAN.tonga }, 600); if (!her()) return; this.gaa(); await this.til({ vann: 1 }, 1100); if (!her()) return; await this.til({ smelte: 1 }, 1500); if (!her()) return; await this.til({ sky: 1 }, 3600, jevn); }
    else await this.til(M, 1100);
    if (!her()) return; if (scene === 'vipp') this.fri = true; if (scene === 'vulkan') v.vx = VULKAN.tonga; if (scene === 'sjokolade' || scene === 'vulkan') this.gaa(); this.be();
  }

  // ── Tegningen ─────────────────────────────────────────────────────────────
  tegn(c, B, H, na) {
    if (!this.d) return; this.vist = true; const { v } = this, dpr = this.lerret.width / B, dt = this.forrige ? klem((na - this.forrige) / 1000, 0, .05) : 0; this.forrige = this.lever ? na : 0; if (this.lever) this.klokke += dt;
    if (v.inn < 1) { this.tegnKlode(c, B, H, dpr); this.settGrep(B, H); return; }
    if (this.scene === 'sjokolade' && !this.apen && this.lever && !this.sjoko.steg(dt) && dt) this.lever = false;
    if (v.sjoko < 1) {
      // Når bare vannet, smelten og pilene rører seg, ligger resten ferdig tegnet.
      const still = this.lever && !this.spor.size, K = this.snittkam(B, H); if (!still) { this.ferdig = null; this.tegnFast(c, B, H, dpr, K); }
      else { const n = [B, H, dpr, this.scene, this.apen].join(); if (this.ferdig?.n !== n) { const l = this.ferdig?.l ?? document.createElement('canvas'); l.width = this.lerret.width; l.height = this.lerret.height; const g = l.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); this.tegnFast(g, B, H, dpr, K); this.ferdig = { n, l }; } c.drawImage(this.ferdig.l, 0, 0, B, H); }
      this.tegnLiv(c, K);
    } else this.gl?.tegn(B, H, dpr, null, null);
    if (v.sjoko > 0) this.tegnSjokolade(c, B, H, dpr);
    this.settGrep(B, H);
  }
  tegnFast(c, B, H, dpr, K) {
    const { v, d } = this, k = this.kam(B, H), fra = glatt(9, .4, v.e) * (1 - glatt(5, 12, Math.abs(v.az))), F = FORM.tonga; this.k = k;
    if (fra < 1) this.tegnKart(c, B, H, k, dpr); else this.gl?.tegn(B, H, dpr, null, null);
    tegnLuft(c, K, fra * glatt(.6, 1, v.skive)); tegnMantel(c, K, v.mantel); tegnOverplate(c, K, F, v.mantel);
    if (v.vifte > .01) { tegnPlate(c, K, svingt('japan', v.vifte), { a: v.plate }); tegnPlate(c, K, F, { a: v.plate }); tegnPlate(c, K, svingt('marianene', v.vifte), { a: v.plate }); } else tegnPlate(c, K, F, { fram: v.plate, a: glatt(0, .06, v.plate) });
    tegnHav(c, K, d.steder.tonga.bunn, fra, v.skive * glatt(.5, 1, fra)); if (v.sky > 0) tegnSky(c, K, VULKAN.tonga, v.sky);
    this.tegnAkse(c, B, H, k, K); this.tegnSkjelv(c, k, K, dpr); if (v.platenavn > 0) platenavn(c, K, F, 'Stillehavsplata', this.liten ? 400 : 330, v.platenavn, this.liten ? 13 : 15.5);
    if (v.strek > 0) this.tegnStrek(c, K); if (v.vulkan > 0) this.tegnVulkanen(c, K); if (v.vifte > 0) this.tegnVifte(c, K); this.tegnNavn(c, B, H, k, K);
    if (v.aar > 0) { c.globalAlpha = v.aar; skriv(c, String(Math.min(AAR[0] + AAR[1] - 1, AAR[0] + Math.floor(Math.max(0, v.tid)))), 16, this.liten ? 24 : 28, { px: this.liten ? 22 : 28, vekt: 750 }); c.globalAlpha = 1; }
  }
  // Det som rører seg hele tida mens fasiten er åpen.
  tegnLiv(c, K) {
    const { v } = this, px = this.liten ? 12.5 : 14.5; if (v.siger > 0) { const fri = [this.B < TRANG ? 560 : 640, 290, 66 / K.s, 30 / K.s]; tegnSiging(c, K, FORM.tonga, this.klokke + 20, v.siger, fri); this.tegnKnekk(c, K); platenavn(c, K, FORM.tonga, 'Plata: kald og stiv', this.liten ? 400 : 340, v.siger, px); c.globalAlpha = v.siger; ['Mantelen:', 'varm og seig'].forEach((t, i) => skriv(c, t, K.x(fri[0]), K.y(fri[1]) + i * px * 1.35, { px: px + (i ? 0 : 1), just: 'center', vekt: i ? 650 : 750, f: '#ffe6d0', halo: 'rgba(60,24,8,.7)' })); c.globalAlpha = 1; }
    if (v.vann > 0) {
      tegnSmelte(c, K, FORM.tonga, VULKAN.tonga, this.klokke + 20, v.vann, v.smelte); const navn = (t, x, d, x1, d1, f, a) => { if (a < .01) return; c.globalAlpha = a; c.strokeStyle = f; c.lineWidth = 1.5; c.beginPath(); c.moveTo(K.x(x) + 5, K.y(d)); c.lineTo(K.x(x1), K.y(d1)); c.stroke(); skriv(c, t, K.x(x), K.y(d), { px, just: 'right', vekt: 700, f }); c.globalAlpha = 1; };
      navn('vann', 252, 98, 222, 103, '#a9e4ff', v.vann); navn('magma', 244, 47, 205, 47, '#ffc98a', v.smelte);
      tegnVulkan(c, K.x(VULKAN.tonga), K.y(0) + 1, this.vulkanbredde(K), v.vulkan, v.smelte);
    }
  }
  vulkanbredde(K) { return klem(27 * K.s, 30, 46); }

  tegnKlode(c, B, H, dpr) {
    const { v } = this, q = this.kule(B, H), u = v.inn, M = dreining(q.a, q.b), lys = 1 - glatt(.35, .95, u);
    const felles = { uDemp: bl(1, DEMPET, glatt(.7, 1, u)), uDus: bl(1, DUS, glatt(.5, 1, u)) };
    if (!this.gl?.tegn(B, H, dpr, { uSenter: [q.x * dpr, q.y * dpr], uR: q.R * dpr, uRute: RUTE, uBit: BIT, uMaks: KLODE, uAlfa: 1, uKart: glatt(.25, .6, u), uLys: lys, uDrei: M, ...felles }, null)) this.flatKlode(c, B, H, q, felles, u);
    c.globalAlpha = lys; for (const [t, a, b] of [['Australia', -4250, -1560], ['New Zealand', -360, -2330]]) { const p = this.paaKula(q, a, b); if (p) skriv(c, t, p[0], p[1], { px: this.liten ? 12 : 14, just: 'center' }); }
    c.globalAlpha = 1; this.tegnRamme(c, (a, b) => this.paaKula(q, a, b), v.ramme);
    const p = this.paaKula(q, BIT[0], 120); if (p) { c.globalAlpha = lys; skriv(c, 'Tonga', p[0] + 9, p[1], { px: this.liten ? 13 : 15, vekt: 750 }); c.globalAlpha = 1; }
  }
  tegnRamme(c, sted, a) {
    if (a < .01) return; const P = []; for (let i = 0; i <= 40; i++) { const t = i / 10 % 1, s = Math.min(3, i / 10 | 0), h = [[-1, 1], [1, 1], [1, -1], [-1, -1]], [p, q] = [h[s], h[(s + 1) % 4]]; P.push(sted(BIT[0] * bl(p[0], q[0], i === 40 ? 1 : t), BIT[1] * bl(p[1], q[1], i === 40 ? 1 : t))); }
    if (P.some(p => !p)) return; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.lineJoin = 'round'; c.globalAlpha = a; c.strokeStyle = 'rgba(8,20,30,.5)'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = '#ff3b30'; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1;
  }
  tegnKart(c, B, H, k, dpr) {
    const { v } = this, opp = glatt(90, 40, v.e), dus = bl(DUS, .95, opp), [x, y] = se(k, 0, 0);
    const klode = v.omg > .003 ? { uSenter: [x * dpr, y * dpr], uR: k.s * 6371 * dpr, uRute: RUTE, uBit: BIT, uMaks: KLODE, uAlfa: v.omg, uKart: 1, uLys: 0, uDemp: DEMPET, uDus: DUS, uDrei: [1, 0, 0, 0, 1, 0, 0, 0, 1] } : null;
    const ark = v.omg < 1 || v.e < 89.9 ? { uBit: BIT, uRute: RUTE, uMidt: [k.ox * dpr, k.oy * dpr], uMitt: MIDT, uAz: [k.ca, k.sa], uE: [k.ce, k.se], uS: k.s * dpr, uP: k.p, uOv: bl(1, 6.5, glatt(2, 26, v.e)), uTykk: bl(5, 15, glatt(0, 30, v.e)), uDus: dus, uAlfa: 1, uSnitt: v.skive, uStripe: this.skiva.slice(0, 4), uKant: 1 } : null;
    if (!this.gl?.tegn(B, H, dpr, klode, ark)) this.flattKart(c, B, H, k, dus);
  }
  tegnSkjelv(c, k, K, dpr) {
    const { v, n, U, V, D, M, T, IN, L, X, Y, R, W, A, orden } = this, tid = v.tid, { ca, sa, ce, s, p, ox, oy } = k, s_ = k.se, z = K.hel ? 1 : K.s / k.s, gx = this.gropX(k), g = klem((s / .5) ** .5, .86, 1.75) * z ** .4, dekke = glatt(88, 62, v.e) * .66, skive = v.skive > 0 ? [...this.skiva.slice(0, 4), (1 - v.skive) * 500] : null, ute = 1 - v.skive, linje = v.strek * .68, dyp = v.dyp * .84, dis = .42 * ce * ute, grunt = .68 * v.vifte; // dis: de som er lengst unna, er svakest
    for (let i = 0; i < n; i++) {
      let al = IN[i] ? 1 : ute; if (al <= 0) { A[i] = R[i] = 0; continue; }
      const a = U[i] - MIDT[0], b = V[i] - MIDT[1], x = a * ca - b * sa, y = a * sa + b * ca, w = -y * ce - D[i] * s_, f = 1 / (1 - w * p); if (dis) al *= 1 - dis * glatt(-80, 520, -w); let r = (1.35 + (M[i] - 5) * 1.6) * g * f;
      if (tid < ALLE - .01) { const t = (tid - T[i]) / 1.1; r *= t <= 0 ? 0 : t < 1 ? 1 + 2.2 * (1 - t) ** 2 - (1 - Math.min(1, t * 4)) : 1; }
      if (dekke) al *= 1 - dekke * glatt(-6, 34, under(k, U[i], V[i], D[i], skive)); if (linje) al *= 1 - linje * (1 - L[i]); if (dyp) al *= 1 - dyp * glatt(490, 430, D[i]); if (grunt) al *= 1 - grunt * glatt(110, 55, D[i]);
      X[i] = ox + x * s * f; Y[i] = oy - (y * s_ - D[i] * ce) * s * f; if (z !== 1 || !K.hel) { X[i] = K.X0 + (X[i] - gx) * z; Y[i] = K.Y0 + D[i] * K.s; } R[i] = r; W[i] = w; A[i] = al;
    }
    // Tråder fra kartkanten og ned til de største skjelvene, så øyet ser at de henger under kartet.
    const traad = .55 * Math.sin(2 * v.e * RAD) ** 1.3 * (1 - glatt(0, 9, Math.abs(v.az))) * (1 - glatt(0, .5, v.skive)); if (traad > .01) { const kant = this.kant(k)[1]; c.lineWidth = 1; for (const i of this.store) { if (A[i] < .8 || R[i] < .2) continue; const [x0, y0] = se(k, U[i], V[i]), x1 = X[i], y1 = Y[i], u = klem((kant - y0) / (y1 - y0), 0, 1); c.strokeStyle = css(rgb(D[i]), traad); c.beginPath(); c.moveTo(bl(x0, x1, u), bl(y0, y1, u)); c.lineTo(x1, y1); c.stroke(); } }
    const skinn = bl(.5, .28, glatt(20, 80, v.e)); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { if (R[i] < .2 || A[i] < .3) continue; c.globalAlpha = A[i] ** 2 * skinn; this.kuler.glod(c, X[i], Y[i], R[i], D[i]); } c.globalCompositeOperation = 'source-over';
    orden.sort((a, b) => W[a] - W[b]); const ark = this.kuler.hent(dpr); for (const i of orden) { if (R[i] < .2 || A[i] < .01) continue; c.globalAlpha = A[i]; this.kuler.tegn(c, ark, X[i], Y[i], R[i], D[i]); } c.globalAlpha = 1;
    if (v.vifte > 0) { const a = glatt(.92, 1, v.vifte); for (const navn of ['japan', 'marianene']) for (const [x, d, m] of this.d.steder[navn].skjelv) { c.globalAlpha = a * (1 - .68 * glatt(110, 55, d)); this.kuler.tegn(c, ark, K.x(x), K.y(d), (1.2 + (m / 10 - 5) * 1.5) * klem((K.s / .5) ** .5, .75, 1.3), d); } c.globalAlpha = 1; }
  }
  // Fargeskalaen blir til dybdeaksen når kartet løftes.
  tegnAkse(c, B, H, k, K) {
    const { v } = this, t = glatt(46, 6, v.e) * (1 - glatt(4, 18, Math.abs(v.az))), h0 = Math.min(170, H * .36), Y0 = v.skive === 1 ? K.Y0 : k.oy, s = v.skive === 1 ? K.s : k.s, h = bl(h0, 700 * s, t), topp = t < 1 ? bl(H - 22 - h0, Y0, t) : Y0, x = B - (this.liten ? 16 : 26), px = this.liten ? 12 : 13.5, tett = s > .95 ? 50 : s < .33 ? 200 : 100;
    if (t > .01) { c.lineWidth = 1; for (let d = tett; d <= 700; d += tett) { const y = Math.round(topp + d / 700 * h) + .5; if (y > H) break; c.strokeStyle = `rgba(226,234,242,${.13 * t})`; c.beginPath(); c.moveTo(0, y); c.lineTo(x - 8, y); c.stroke(); } }
    const G = c.createLinearGradient(0, topp, 0, topp + h); for (const [d, f] of RAMPE) G.addColorStop(d / 700, css(f)); c.fillStyle = 'rgba(8,16,26,.6)'; rund(c, x - 7.5, topp - 2.5, 13, h + 5, 6.5); c.fill(); c.fillStyle = G; rund(c, x - 5, topp, 8, h, 4); c.fill();
    for (let d = 0; d <= 700; d += 50) { const y = topp + d / 700 * h, fast = t < 1 && d % 200 === 0 || d % tett === 0, a = d === 0 ? 1 - t : d % 200 === 0 && tett <= 200 ? 1 : fast ? t : 0; if (a < .02 || y > H - 8) continue; c.globalAlpha = a; skriv(c, `${d} km`, x - 14, y, { px, just: 'right', vekt: 600, f: '#eef3f7' }); }
    const gx = v.skive === 1 ? K.X0 : this.gropX(k), ledig = Math.max(1 - t, glatt(8, 28, x - 38 - gx - (this.liten ? 76 : 90 + 21 * v.vifte))); if (ledig > .02) { c.globalAlpha = ledig; skriv(c, 'Dybde', x + 5, bl(topp - 18, topp - 21, t), { px, just: 'right', vekt: 700 }); } c.globalAlpha = 1;
  }
  tegnNavn(c, B, H, k, K) {
    const { v } = this, t = glatt(30, 4, v.e) * (1 - glatt(4, 18, Math.abs(v.az))), px = this.liten ? 12.5 : 14.5, Y0 = v.skive === 1 ? K.Y0 : k.oy, gx = this.gropX(k), z = K.hel ? 1 : K.s / k.s;
    for (const [navn, u, w, vei] of NAVN) {
      const a = v.navn * (navn === 'Dyphavsgropa' ? 1 - v.rekker * (this.liten ? 1 : 0) : v.sted * (navn === 'Fiji' ? 1 - v.skive : 1)) * (navn === 'Dyphavsgropa' ? 1 - glatt(5, 20, Math.abs(v.az)) : 1); if (a < .01) continue;
      const grop = navn === 'Dyphavsgropa', loddrett = grop && this.liten; let [x, y] = se(k, u, grop ? bl(B < TRANG ? 60 : w, 50, v.skive) : w);
      // På telefon står navnet langs gropa når kartet ses ovenfra, og over havet når det ses fra siden.
      if (loddrett && v.skive < 1) { const b = a * (1 - glatt(70, 50, v.e)), [p, q] = se(k, 388, 130); if (b > .01) { c.save(); c.globalAlpha = b; c.translate(p, q); c.rotate(-Math.PI / 2); skriv(c, navn, 0, 0, { px, vekt: 700, just: 'center', f: '#f4f8fb' }); c.restore(); } }
      if (v.skive === 1) x = K.X0 + (navn === 'Dyphavsgropa' ? 0 : x - gx) * z; if (x < 6 || x > B - 6) continue; const ly = bl(y, Y0 - 21, t); c.globalAlpha = a * (loddrett ? t : 1);
      if (t > .5) { c.globalAlpha = a * (t - .5) * 2; c.strokeStyle = 'rgba(235,242,248,.75)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, Y0 - 12); c.lineTo(x, Y0 - 3); c.stroke(); c.globalAlpha = a * (loddrett ? t : 1); }
      c.font = `700 ${px}px Inter, system-ui, sans-serif`; const br = c.measureText(navn).width, midt = klem(vei < 0 ? x + 12 - br : x + bl(-12, 9, v.vifte), 6, B - br - 6), lx = bl(vei < 0 ? x - 10 - br : Math.min(x + 10, B - br - 6), midt, t); skriv(c, navn, lx, ly, { px, vekt: 700, f: '#f4f8fb' });
    } c.globalAlpha = 1;
  }

  tegnStrek(c, K) {
    const P = kurve(this.linje); c.save(); c.globalAlpha = this.v.strek; c.lineCap = c.lineJoin = 'round'; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(K.x(p[0]), K.y(p[1])) : c.moveTo(K.x(p[0]), K.y(p[1]))); c.strokeStyle = 'rgba(6,12,20,.55)'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#f3f8fb'; c.lineWidth = 4; c.stroke(); c.restore();
  }
  // Vulkanen eleven flytter, med et lodd rett ned til skjelvene i plata og en strek bort til dybdeskalaen.
  tegnVulkanen(c, K) {
    const { v } = this, x = K.x(v.vx), dyp = dypVed(FORM.tonga, v.vx), y = K.y(dyp), lodd = v.vulkan * (1 - v.vann); c.save(); c.lineCap = 'round';
    if (lodd > .01) { c.globalAlpha = lodd; for (const [f, b] of [['rgba(6,12,20,.5)', 5], ['#fff', 2]]) { c.strokeStyle = f; c.lineWidth = b; c.setLineDash([1, 7]); c.beginPath(); c.moveTo(x, K.y(0) + 4); c.lineTo(x, Math.min(K.H + 10, y)); c.stroke(); } if (y < K.H - 6) { c.setLineDash([5, 6]); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 9, y); c.lineTo(K.B - 34, y); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(x, y, 8, 0, 7); c.strokeStyle = 'rgba(6,12,20,.6)'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); } }
    c.restore(); tegnVulkan(c, x, K.y(0) + 1, this.vulkanbredde(K), v.vulkan, 0);
    if (v.sky > .9) { const a = (v.sky - .9) * 10, xs = K.x(VULKAN.tonga) + 76 * K.s, y1 = K.y(-57), px = this.liten ? 12.5 : 14.5; c.globalAlpha = a; c.strokeStyle = '#eef3f7'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(xs - 5, y1); c.lineTo(xs + 5, y1); c.moveTo(xs, y1); c.lineTo(xs, K.y(0) - 3); c.stroke(); skriv(c, '57 km', xs + 9, K.y(-30), { px, vekt: 700 }); c.globalAlpha = 1; }
  }
  // Tre steder med den samme plata: navn på platene, feltet fra 100 til 150 km og til slutt de ekte vulkanene.
  tegnVifte(c, K) {
    const { v } = this, a = glatt(.75, 1, v.vifte), px = this.liten ? 13 : 16, [y1, y2] = [100, 150].map(K.y), x2 = K.B - (this.liten ? 84 : 102), uttoning = farge => { const G = c.createLinearGradient(x2 - 70, 0, x2, 0); G.addColorStop(0, `rgba(255,255,255,${farge})`); G.addColorStop(1, 'rgba(255,255,255,0)'); return G; }, jp = K.B * (this.liten ? .17 : .28), d = this.liten ? 505 : 590; c.save(); c.globalAlpha = a; c.fillStyle = uttoning(.1); c.fillRect(0, y1, x2, y2 - y1);
    c.setLineDash([7, 6]); c.strokeStyle = uttoning(.6); c.lineWidth = 1.25; c.beginPath(); for (const y of [y1, y2]) { c.moveTo(0, y); c.lineTo(x2, y); } c.stroke(); c.restore();
    c.globalAlpha = a; skriv(c, '100–150 km', 10, (y1 + y2) / 2, { px: this.liten ? 12 : 13.5, vekt: 650 }); for (const [t, x, y, just] of [['Japan', jp, K.y(dypVed(FORM.japan, (K.X0 - jp) / K.s) - 22) - 27, 'center'], ['Tonga', K.x(590) + (this.liten ? 18 : 0), K.y(d), 'right'], ['Marianene', K.x(212), K.y(d), 'left']]) skriv(c, t, x, y, { px, just, vekt: 750 }); c.globalAlpha = 1;
    if (v.rekker < .01) return; const r = v.rekker, b = this.liten ? 20 : 28, p2 = this.liten ? 12 : 13.5, rad = this.liten ? 17 : 18, y0 = K.y(0); c.lineCap = 'round'; c.lineWidth = 1.5;
    [['tonga', 'Tonga 200 km'], ['marianene', 'Marianene 240 km'], ['japan', 'Japan 300 km']].forEach(([n, t], i) => {
      const x = K.x(VULKAN[n]), y = y0 - b * .5 - 12 - i * rad, u = glatt(i * .18, .64 + i * .18, r), x1 = bl(K.X0, x, u); c.globalAlpha = r; c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.8)'; c.setLineDash([.5, 5]); c.beginPath(); c.moveTo(x, y0 + 2); c.lineTo(x, bl(y0, K.y(dypVed(FORM[n], VULKAN[n])), r)); c.stroke(); c.setLineDash([]);
      tegnVulkan(c, x, y0, b, u, 0); c.globalAlpha = Math.min(1, u * 3); c.strokeStyle = '#ffd98a'; c.lineWidth = 2; c.beginPath(); c.moveTo(K.X0, y); c.lineTo(x1, y); c.moveTo(K.X0, y - 4); c.lineTo(K.X0, y + 4); c.moveTo(x1, y - 4); c.lineTo(x1, y + 4); c.stroke(); c.globalAlpha = glatt(.6, 1, u); skriv(c, t, x - 9, y, { px: p2, just: 'right', vekt: 700 });
    });
    c.globalAlpha = 1;
  }
  // Ett og ett skjelv blinker i plata mens mantelen siger.
  tegnKnekk(c, K) { if (rolig.matches) return; const t = this.klokke / .55, { snitt } = this; for (let j = 0; j < 3; j++) { const n = Math.floor(t) - j, u = (t - n) / 2.6; if (u > 1 || n < 0) continue; const [x, d, m] = snitt[n * 97 % snitt.length], f = rgb(d), r = (4 + (m - 5) * 5) * (1 + 2.4 * ut(u)); c.globalAlpha = (1 - u) ** 1.4 * this.v.siger; c.strokeStyle = css(f); c.lineWidth = 2.4 * (1 - u) + .6; c.beginPath(); c.arc(K.x(x), K.y(d), r, 0, 7); c.stroke(); } c.globalAlpha = 1; }
  tegnSjokolade(c, B, H, dpr) {
    const { v } = this, mal = g => { const G = g.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#0f141b'); G.addColorStop(1, '#17120f'); g.fillStyle = G; g.fillRect(0, 0, B, H); this.sjoko.tegn(g, B, H); }; if (v.sjoko >= 1) return mal(c);
    const l = this.lag2 ??= document.createElement('canvas'), W = Math.round(B * dpr), h = Math.round(H * dpr); if (l.width !== W || l.height !== h) { l.width = W; l.height = h; } const g = l.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); mal(g); c.globalAlpha = v.sjoko; c.drawImage(l, 0, 0, B, H); c.globalAlpha = 1;
  }
  settGrep(B, H) {
    if (this.felt.hidden) return; const { v, scene, grep } = this, legg = (g, [x, y], a, tekst, verdi) => { g.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; g.style.opacity = a; g.style.visibility = a < .05 ? 'hidden' : ''; if (tekst !== undefined) { g.setAttribute('aria-valuetext', tekst); g.setAttribute('aria-valuenow', Math.round(verdi)); } };
    if (v.inn < 1) { for (const g of grep[scene]) legg(g, [0, 0], 0); return; }
    if (scene === 'vipp') legg(grep.vipp[0], this.kant(), v.loft, `Løftet ${Math.round(90 - v.e)} av 90 grader`, 90 - v.e);
    if (scene === 'linje') { const K = this.snittkam(B, H); this.linje.forEach((p, i) => legg(grep.linje[i], [K.x(p[0]), K.y(p[1])], v.strek, `${Math.round(p[0])} km fra dyphavsgropa, ${Math.round(p[1])} km ned`, p[1])); }
    if (scene === 'vulkan') { const K = this.snittkam(B, H); legg(grep.vulkan[0], [K.x(v.vx), K.y(0) - this.vulkanbredde(K) * .5 - 30], v.vulkan * (1 - glatt(0, .3, v.vann)) * glatt(.7, 1, v.z), `${Math.round(v.vx)} km fra dyphavsgropa. Skjelvene under er ${Math.round(dypVed(FORM.tonga, v.vx))} km nede`, v.vx); }
    if (scene === 'sjokolade') this.sjoko.plater.forEach((p, i) => { const f = this.sjoko.ferdig(p), g = grep.sjokolade[i]; legg(g, this.sjoko.grep(i, B, H), v.sjoko * (p.brutt && !f || p.auto && p.boy > 2 ? .35 : 1)); if (g.igjen !== f) { g.igjen = f; g.querySelector('path').setAttribute('d', PIL[f ? 'igjen' : 'ned']); g.setAttribute('aria-label', f ? 'Legg på en ny sjokolade: ' + p.navn.toLowerCase() : 'Trykk ned sjokoladen: ' + p.navn.toLowerCase()); } });
  }

  // ── Uten WebGL: de samme bildene, men flate ───────────────────────────────
  flatKlode(c, B, H, q, { uDemp, uDus }, u) {
    const b = this.d.bilder, s = q.R / 6371; c.save(); c.beginPath(); c.arc(q.x, q.y, Math.min(q.R * Math.PI / 2, 1e5), 0, 7); c.clip(); const r = KLODE * s; c.drawImage(b.klode, q.x - r, q.y - r, 2 * r, 2 * r); c.globalAlpha = glatt(.25, .6, u); c.drawImage(b.kart, q.x - RUTE[0] * s, q.y - RUTE[1] * s, 2 * RUTE[0] * s, 2 * RUTE[1] * s); c.globalAlpha = 1; c.fillStyle = `rgba(4,10,18,${1 - uDus})`; c.fillRect(0, 0, B, H); c.fillStyle = `rgba(4,10,18,${1 - uDemp})`; c.beginPath(); c.rect(0, 0, B, H); c.rect(q.x - BIT[0] * s, q.y - BIT[1] * s, 2 * BIT[0] * s, 2 * BIT[1] * s); c.fill('evenodd'); c.restore();
  }
  flattKart(c, B, H, k, dus) {
    const b = this.d.bilder.kart, px = b.width / (2 * RUTE[0]), { v } = this; if (v.omg > .003) { const [x, y] = se(k, 0, 0); c.globalAlpha = v.omg; this.flatKlode(c, B, H, { x, y, R: k.s * 6371 }, { uDemp: DEMPET, uDus: DUS }, 1); c.globalAlpha = 1; }
    if (v.omg === 1 && v.e > 89.9) return; const H4 = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, e]) => se(k, a * BIT[0], e * BIT[1])), omriss = () => { c.beginPath(); H4.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
    // Rett forfra tegnes kartet i smale striper med riktig perspektiv. Dreid er det nok med fargen og omrisset.
    c.save(); if (v.skive > 0) c.globalAlpha = 1 - v.skive * .6; if (Math.abs(v.az) < 5) { const N = 60; for (let i = 0; i < N; i++) { const v0 = BIT[1] * (1 - 2 * i / N), v1 = BIT[1] * (1 - 2 * (i + 1) / N), [x0, y0] = se(k, -BIT[0], v0), [x1] = se(k, BIT[0], v0), [, y1] = se(k, -BIT[0], v1); if (y1 - y0 > .05) c.drawImage(b, (RUTE[0] - BIT[0]) * px, (RUTE[1] - v0) * px, 2 * BIT[0] * px, (v0 - v1) * px, x0, y0, x1 - x0, y1 - y0 + .7); } } else { omriss(); c.fillStyle = '#123a5c'; c.fill(); }
    omriss(); c.fillStyle = `rgba(4,10,18,${1 - dus})`; c.fill(); c.strokeStyle = 'rgba(190,215,235,.55)'; c.lineWidth = 1.5; c.stroke(); c.restore();
  }
  dispose() { this.borte = true; super.dispose(); this.runde++; this.gl?.rydd(); this.gl = null; }
}
// Dreiningen fra det eleven ser, til kartets egen pol. Kolonnevis, slik WebGL vil ha den.
const dreining = (a, b) => { const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return [ca, -sa * sb, sa * cb, 0, cb, sb, -sa, -ca * sb, ca * cb]; };
const rund = (c, x, y, b, h, r) => { c.beginPath(); c.roundRect(x, y, b, h, r); };
