// Reisen til det dypeste hullet i verden: kart over Nordkalotten, lokket, ned i hullet og helt ut igjen til hele jorda synes.
import { bl, el, klem, myk, rolig, skriv } from './figur.js?v=1';
import { tall } from '../kartoppgaver/kart.js?v=k9';
import { GRENSE } from './jordas-indre-data.js?v=1';

const TAU = Math.PI * 2, JORDM = 6371e3, DYP = 12262, BREDT = .23, SKORPE = 35e3, EVEREST = 8849, LYS = '#eaf2f8', ROD = '#ff5a43';
// Kartlagene i Web Mercator [x0, x1, y0, y1], fra scripts/indreoppgaver/jordas-indre.py kola. Hullet ligger midt i de fire innerste.
const LAG = [['kola-0', .47238, .674842, .171765, .302385], ['kola-1', .566591, .603464, .216341, .240923], ['kola-2', .57971, .590346, .225087, .232178], ['kola-3', .583432, .586623, .227568, .229696], ['kola-4', .584549, .585506, .228313, .228951]];
const HULL = [.585028, .228632], KM = 14097, NORGE = [30.755, 69.521]; // KM: kilometer rundt jorda på denne bredden. NORGE: der grensa er nærmest hullet, 15 km unna
const NAVN = [['Norge', 69.72, 24.2], ['Sverige', 67.3, 20.1], ['Finland', 67.45, 26.6], ['Russland', 67.6, 35.6], ['Barentshavet', 71.3, 35.5]];
const mx = lo => (lo + 180) / 360, my = la => (1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2, jevnt = (a, b, x) => { const u = klem((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const grenser = GRENSE.map(l => Array.from({ length: l.length / 2 }, (_, i) => [mx(l[2 * i] / 1000), my(l[2 * i + 1] / 1000)]));
const NAER = 19200, START = -.2, DYBDE = 120; // meter fra øverst til nederst i figuren når hele hullet synes, verdien av «ut» når vi står ved bunnen, og hvor dypt det tegnede hullet er (i hullradier)

let bilder = null;
const last = () => bilder ??= (() => { const navn = Object.fromEntries([...LAG.map(l => l[0]), 'lokk', 'stein'].map(n => { const b = new Image(); b.src = new URL(`./bilder/jordas-indre-${n}.webp?v=1`, import.meta.url).href; return [n, b]; })); return { navn, klar: Promise.all(Object.values(navn).map(b => b.decode().catch(() => {}))) }; })();

/* Reisen styres av noen verdier i figuren: reise 0–1–2 (kartet: til grensa, og så helt inn), lokk 0–1–2 (kommer, og skyves vekk), fall 0–1 (ned i hullet), over 0–1 (fra hullet til snittet) og ut 0–1 (fra hele hullet til hele jorda).
   scene: kart, lokk, fall, ut. Etter reisen kan eleven zoome selv med glideren. */
export class Kola {
  constructor(figur) {
    this.f = figur; this.b = last(); this.scene = 'ut'; Object.assign(figur.v, { reise: 0, lokk: 0, fall: 0, over: 0, ut: 1 }); for (const b of Object.values(this.b.navn)) b.addEventListener('load', () => figur.be(), { once: true });
    this.knapp = el('button', { type: 'button', class: 'jordas-hopp', hidden: true }, 'Hopp over'); this.knapp.addEventListener('click', () => this.hopp?.()); figur.ruter[0].rot.append(this.knapp);
  }
  rydd() { this.knapp.hidden = true; this.hopp = null; }
  start() { this.scene = 'kart'; Object.assign(this.f.v, { reise: 0, lokk: 0, fall: 0, over: 0 }); }
  // Glideren under figuren zoomer mellom hele jorda og hele hullet.
  klar(state, mal) { const { f } = this; this.scene = 'ut'; f.maks = 1; f.tid.hidden = false; f.tid.classList.add('bare-zoom'); f.felt.max = 1; f.felt.setAttribute('aria-label', 'Zoom'); mal.ut = f.v.ut = state.ut ?? 1; this.visZoom(); }
  // En annen deloppgave tar over: hele jorda skal stå klar under.
  bort() { if (this.scene !== 'ut') { if (this.scene !== 'kart') this.f.v.ut = 1; if (this.scene === 'fall') this.scene = 'ut'; } }
  visZoom() { const { f } = this, { ut } = f.v, h = this.hoyde(ut) / 1000; f.felt.value = 1 - ut; f.felt.style.setProperty('--u', (1 - ut) * 100 + '%'); f.felt.setAttribute('aria-valuetext', `Du ser ${h < 100 ? tall(Math.round(h)) : tall(Math.round(h / 100) * 100)} kilometer fra øverst til nederst`); f.utfelt.textContent = ''; }
  settZoom(u) { const { f } = this; f.slipp('ut'); f.v.ut = f.state.ut = u; this.visZoom(); f.be(); }

  async reise(ok) {
    const { f } = this, { v } = f; let slutt, hoppet = false; const avbrutt = new Promise(r => { slutt = r; }), vent = ms => Promise.race([avbrutt, new Promise(r => setTimeout(r, ms))]), jevn = u => u;
    if (!rolig.matches) {
      this.hopp = () => { hoppet = true; slutt(); f.stans(); }; this.knapp.hidden = false;
      for (const steg of [
        () => Promise.race([this.b.klar, vent(3000)]), () => f.til({ reise: 1 }, 1500), () => vent(800), () => f.til({ reise: 2 }, 900),
        () => { this.scene = 'lokk'; return f.til({ lokk: 1 }, 500, u => 1 - (1 - u) ** 3); }, () => vent(900), () => f.til({ lokk: 2 }, 600),
        () => { this.scene = 'fall'; return f.til({ fall: 1 }, 2400, jevn); }, () => vent(700), () => { v.ut = START; return f.til({ over: 1 }, 300, jevn); },
        () => { this.scene = 'ut'; f.sistGl = ''; return f.til({ ut: 0 }, 700); }, () => vent(1300), () => f.til({ ut: 1 }, 2400, u => bl(myk(u), u, .35)),
      ]) { if (!ok() || hoppet) break; await steg(); }
    }
    if (!ok()) return; this.rydd(); f.stans(); this.scene = 'ut'; f.sistGl = ''; v.ut = f.state.ut = 1;
  }

  // ── Mål ───────────────────────────────────────────────────────────────────
  hoyde(u, S = this.f.skive(), H = this.f.H || 460) { return NAER * (u < 0 ? (60 / NAER) ** (-u / .35) : (JORDM / S.r * H / NAER) ** u); } // meter fra øverst til nederst
  // Hvor overflata over hullet ligger i figuren, og piksler per meter.
  plass(S, H) { const { ut: u } = this.f.v, s = H / this.hoyde(u, S, H), topp = .2 * H; return { s, y: u < 0 ? bl(.5 * H, topp + DYP * H / NAER, myk(1 - u / START)) - DYP * s : bl(topp, S.y - S.r, jevnt(.1, .95, u)) }; }
  skive(S, H) { if (this.scene !== 'ut') return S; const { s, y } = this.plass(S, H), r = JORDM * s; return { x: S.x, y: y + r, r, q: S.q }; }
  dekker() { return this.scene !== 'ut'; }

  tegn(c, B, H, S) { c.save(); if (this.scene === 'kart' || this.scene === 'lokk') { this.kart(c, B, H); if (this.scene === 'lokk') this.lokk(c, B, H); } else if (this.scene === 'fall') { this.fall(c, B, H); if (this.f.v.over > 0) { c.globalAlpha *= this.f.v.over; this.ut(c, B, H, S); } } else this.ut(c, B, H, S); c.restore(); }

  // ── Kartet ────────────────────────────────────────────────────────────────
  kart(c, B, H) {
    const u = this.f.v.reise, ute = Math.max(B / 1750, H / 900) * KM, naer = Math.max(B / 95, H / 48) * KM, inne = Math.max(B / 8.4, H / 5.6) * KM, s = u < 1 ? ute * (naer / ute) ** u : naer * (inne / naer) ** (u - 1), igjen = u < 1 ? (1 - myk(u)) * ute / s : 0, midt = [HULL[0] + (mx(25.5) - HULL[0]) * igjen, HULL[1] + (my(68.9) - HULL[1]) * igjen];
    const X = x => (x - midt[0]) * s + B / 2, Y = y => (y - midt[1]) * s + H / 2, med = (a, f) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; f(); c.restore(); }, liten = B < 430, hx = X(HULL[0]), hy = Y(HULL[1]); c.fillStyle = '#1b5a80'; c.fillRect(0, 0, B, H); c.imageSmoothingQuality = 'high';
    LAG.forEach(([n, x0, x1, y0, y1], i) => { const b = this.b.navn[n]; if (!b.naturalWidth) return; const br = (x1 - x0) * s, ho = (y1 - y0) * s, neste = LAG[i + 1]; if (neste && this.b.navn[neste[0]].naturalWidth && Math.min((neste[2] - neste[1]) * s / B, (neste[4] - neste[3]) * s / H) > 1.3) return; med(i ? jevnt(.42, .8, Math.min(br / B, ho / H)) : 1, () => c.drawImage(i ? kantlos(b) : b, X(x0), Y(y0), br, ho)); });
    med(1 - jevnt(1.2, 1.6, u), () => { const sti = new Path2D(); for (const l of grenser) l.forEach(([x, y], i) => sti[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); c.lineJoin = c.lineCap = 'round'; const b = bl(1.3, 2.4, Math.min(1, u)); c.setLineDash([b * 3.4, b * 2.8]); for (const [f, k] of [['rgba(10,20,30,.55)', 2.4], ['#fff', 0]]) { c.strokeStyle = f; c.lineWidth = b + k; c.stroke(sti); } c.setLineDash([]); });
    const px = liten ? 13 : klem(H * .036, 16, 26); med(1 - jevnt(.05, .35, u), () => { for (const [t, la, lo] of NAVN) { const x = X(mx(lo)), y = Y(my(la)); if (x > 34 && x < B - 30 && y > 12 && y < H - 12) skriv(c, t, Math.min(x, B - px * t.length * .32), y, { px, just: 'center', f: t === 'Barentshavet' ? '#d6ecfa' : '#fff' }); } });
    med(1 - jevnt(.65, .9, u), () => { const q = bl(17, 40, u); for (const [f, b] of [['rgba(255,255,255,.92)', 6], ['#e3262b', 3]]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.roundRect(hx - q, hy - q, 2 * q, 2 * q, 3); c.stroke(); } });
    // Nær grensa: så langt er det til Norge.
    med(jevnt(.78, 1, u) * (1 - jevnt(1.02, 1.3, u)), () => { const gx = X(mx(NORGE[0])), gy = Y(my(NORGE[1])), k = klem((u - .8) / .2, 0, 1); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx, hy); c.lineTo(bl(hx, gx, k), bl(hy, gy, k)); c.stroke(); skriv(c, '15 km', (hx + gx) / 2 + 12, (hy + gy) / 2, { px: px + 2 }); skriv(c, 'Norge', hx - B * .16, Y(my(69.585)), { px: px + 3, just: 'center' }); skriv(c, 'Russland', hx + B * .26, hy + H * .2, { px: px + 3, just: 'center' }); });
    med(jevnt(.8, 1, u) * (1 - jevnt(1.5, 1.95, u)), () => { c.fillStyle = ROD; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(hx, hy, 7, 0, TAU); c.fill(); c.stroke(); skriv(c, 'Hullet', hx + 14, hy + 4, { px }); });
  }

  // ── Lokket ────────────────────────────────────────────────────────────────
  // Ligger i mørket med lys på seg, og skyves til side. Under er hullet, og der ser vi rett ned.
  lokk(c, B, H) {
    const { f } = this, l = f.v.lokk, inn = Math.min(1, l), vekk = Math.max(0, l - 1); if (vekk > 0 && f.klode.gl) { const { rh, F } = this.lokkmaal(B, H); f.klode.tunnel(B, H, -F / rh, DYBDE + F / rh, 0); f.sistGl = ''; } const px = B < 430 ? 15 : klem(H * .042, 18, 30); c.fillStyle = `rgba(7,10,14,${jevnt(0, .55, inn)})`; c.fillRect(0, 0, B, H); this.ramme(c, B, H, bl(.5, 1, inn), jevnt(0, .5, inn), vekk);
    const a = jevnt(.6, 1, inn) * (1 - jevnt(0, .3, vekk)); if (a > 0) { c.save(); c.globalAlpha *= a; skriv(c, 'Under lokket: et hull på 23 cm', B / 2, H - px * 1.5, { px, just: 'center' }); c.restore(); }
  }
  lokkmaal(B, H) { const str = Math.min(H * 1.14, B * 1.1); return { str, rl: str * .4, rh: str * .4 * .6, F: .31 * H }; }
  // Betongen, ringen rundt hullet og lokket. k: hvor nær vi er.
  ramme(c, B, H, k, alfa, vekk) {
    const b = this.b.navn.lokk; if (!b.naturalWidth || alfa <= 0) return; const { str, rl, rh } = this.lokkmaal(B, H), x = B / 2, y = H / 2, s = str * k, sirkel = r => { c.beginPath(); c.arc(x, y, r, 0, TAU); }; c.save(); c.globalAlpha *= alfa; c.imageSmoothingQuality = 'high'; c.drawImage(rundt(b, .8, 1), x - s / 2, y - s / 2, s, s);
    if (vekk > 0) {
      const r = rl * k, h = rh * k, g = c.createRadialGradient(x - r * .3, y - r * .35, r * .2, x, y, r); g.addColorStop(0, '#8d8379'); g.addColorStop(.6, '#665a50'); g.addColorStop(1, '#3d332c'); c.fillStyle = g; sirkel(r * .99); c.fill(); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = r * .03; c.stroke();
      c.fillStyle = '#1a1512'; for (let i = 0; i < 12; i++) { const a = (i + .5) * TAU / 12; c.beginPath(); c.arc(x + Math.cos(a) * r * .83, y + Math.sin(a) * r * .83, r * .045, 0, TAU); c.fill(); }
      if (this.f.klode.gl) { c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; sirkel(h); c.fill(); c.restore(); } else { c.fillStyle = '#07090c'; sirkel(h); c.fill(); }
      c.strokeStyle = '#1b1613'; c.lineWidth = r * .05; sirkel(h); c.stroke(); c.strokeStyle = 'rgba(225,205,180,.55)'; c.lineWidth = r * .012; c.beginPath(); c.arc(x, y, h * 1.05, .1 * Math.PI, .75 * Math.PI); c.stroke();
      const e = myk(vekk) * vekk, dx = B * .82 * e, dy = -H * .1 * e; if (vekk < 1) { const sk = c.createRadialGradient(x + dx - r * .05, y + dy + r * .07, r * .85, x + dx - r * .05, y + dy + r * .07, r * 1.13); sk.addColorStop(0, 'rgba(0,0,0,.6)'); sk.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sk; c.beginPath(); c.arc(x + dx, y + dy, r * 1.15, 0, TAU); c.fill(); c.translate(x + dx, y + dy); c.rotate(e * .9); c.drawImage(rundt(b, .795, .805), -s / 2, -s / 2, s, s); }
    } c.restore();
  }

  // ── Ned i hullet ──────────────────────────────────────────────────────────
  // Kameraet faller midt i hullet. Uten WebGL ser vi det fra siden.
  fall(c, B, H) {
    const { f } = this, u = f.v.fall, d = DYP * ned(u), sakte = jevnt(.93, 1, u); if (!f.klode.gl) this.fraSiden(c, B, H, u, d);
    else {
      const { rh, F } = this.lokkmaal(B, H), L = DYBDE - 1.9, z0 = F / rh, sted = q => -z0 * (1 - myk(klem(q / .2, 0, 1))) + L * ned(q), z = sted(u); f.klode.tunnel(B, H, z, DYBDE - z, Math.min(4, Math.abs(sted(Math.min(1, u + .004)) - z) * .9)); f.sistGl = '';
      if (z < 0) { const k = z0 / -z; if (k < 9) { const r = this.lokkmaal(B, H).str * .5 * k; c.fillStyle = '#07090c'; c.beginPath(); c.rect(0, 0, B, H); c.arc(B / 2, H / 2, Math.min(r * .78, 4e3), 0, TAU, true); c.fill(); this.ramme(c, B, H, k, 1, 1); } }
    }
    const a = jevnt(.12, .2, u), px = klem(H * .12, 32, 84), rund = u < .999 ? 10 : 1; if (a <= 0) return; c.save(); c.globalAlpha *= a; const g = c.createRadialGradient(B / 2, H / 2, 0, B / 2, H / 2, px * 3.4); g.addColorStop(0, 'rgba(5,7,10,.72)'); g.addColorStop(1, 'rgba(5,7,10,0)'); c.fillStyle = g; c.fillRect(0, 0, B, H);
    skriv(c, tall(Math.round(d / rund) * rund) + ' m', B / 2, H / 2 - px * .2, { px, vekt: 750, just: 'center' }); skriv(c, 'under bakken', B / 2, H / 2 + px * .52, { px: px * .36, f: '#d3dfe9', just: 'center' });
    if (sakte > 0) { c.globalAlpha *= sakte; skriv(c, 'Her er det 180 °C', B / 2, H / 2 + px * 1.05, { px: px * .36, f: '#ffb38a', just: 'center' }); } c.restore();
  }
  fraSiden(c, B, H, u, d) {
    const fart = Math.sin(Math.PI * u) ** 1.5, s = H / (7 * (1150 / 7) ** fart * (60 / 7) ** u), x = B * .3, y = H * .5 - d * s; c.fillStyle = '#6f97b5'; c.fillRect(0, 0, B, H); this.berg(c, x, y, s, () => c.fillRect(0, Math.max(0, y), B, H)); this.hull(c, x, Math.max(-2, y), Math.min(H + 2, y + DYP * s), Math.max(7, BREDT * s));
    const g = c.createRadialGradient(B / 2, H / 2, H * .12, B / 2, H / 2, Math.max(B, H) * .68); g.addColorStop(0, 'rgba(6,8,12,.02)'); g.addColorStop(1, 'rgba(6,8,12,.72)'); c.fillStyle = g; c.fillRect(0, 0, B, H);
  }
  // Berget er samme bilde i flere størrelser, så det ser ut som stein uansett hvor langt ute vi er.
  berg(c, x, y, s, form) {
    const b = this.b.navn.stein; if (!b.naturalWidth) { c.fillStyle = '#625950'; form(); return; } const m = (this.monster ??= c.createPattern(b, 'repeat')), n = Math.log2(340 / (3 * s)), k0 = Math.floor(n), u = n - k0, a0 = c.globalAlpha;
    for (const [k, a] of [[k0 + 1, 1], [k0, 1 - u]]) { const str = 3 * 2 ** k * s, q = str / 512; if (a <= .01) continue; m.setTransform(new DOMMatrix([q, 0, 0, q, ((x % str) + str) % str, ((y % str) + str) % str])); c.globalAlpha = a0 * a; c.fillStyle = m; form(); } c.globalAlpha = a0;
  }
  hull(c, x, y0, y1, b) { const g = c.createLinearGradient(x - b / 2, 0, x + b / 2, 0); g.addColorStop(0, '#1a1613'); g.addColorStop(.5, '#050608'); g.addColorStop(1, '#2a241f'); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - b / 2 - 2, y0, b + 4, y1 - y0 + 1); c.fillStyle = b > 6 ? g : '#050608'; c.fillRect(x - b / 2, y0, b, y1 - y0); c.fillStyle = 'rgba(255,240,220,.3)'; c.fillRect(x - b / 2 - 1, y0, 1, y1 - y0); c.fillRect(x + b / 2, y0, 1, y1 - y0); }

  // ── Ut igjen ──────────────────────────────────────────────────────────────
  ut(c, B, H, S) {
    const { s, y } = this.plass(S, H), x = S.x, r = JORDM * s, v = this.f.v, liten = B < 430, flat = r > 2e6, kant = jevnt(3.2, 1.6, r / S.r), bunn = SKORPE * s, l = DYP * s, px = liten ? 14 : klem(H * .037, 16, 26), med = (a, f) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; f(); c.restore(); };
    // Himmelen er lys nær bakken og svart utenfor lufta.
    const luft = 9e4 * s, toner = [[0, 'rgba(172,208,228,.95)'], [.4, 'rgba(104,164,208,.62)'], [1, 'rgba(90,150,200,0)']]; if (luft > 12 && y > 0) { const g = flat ? c.createLinearGradient(0, y, 0, y - luft) : c.createRadialGradient(x, y + r, r, x, y + r, r + luft); for (const [u, f] of toner) g.addColorStop(u, f); c.fillStyle = g; if (flat) c.fillRect(0, Math.max(0, y - luft), B, Math.min(y, luft) + 1); else { const p = new Path2D(); p.arc(x, y + r, r + luft, 0, TAU); p.arc(x, y + r, r, 0, TAU, true); c.fill(p); } }
    med(1 - kant, () => {
      const p = new Path2D(), gr = new Path2D(), u = new Path2D(); if (flat) { p.rect(-20, Math.max(-20, y), B + 40, Math.min(H + 40, y + Math.max(1.5, bunn)) - Math.max(-20, y)); gr.moveTo(-9, y); gr.lineTo(B + 9, y); u.moveTo(-9, y + bunn); u.lineTo(B + 9, y + bunn); } else { p.arc(x, y + r, r, 0, TAU); p.arc(x, y + r, r - Math.max(1.5, bunn), 0, TAU, true); gr.arc(x, y + r, r, 0, TAU); u.arc(x, y + r, r - bunn, 0, TAU); }
      this.berg(c, x, y, s, () => c.fill(p)); c.strokeStyle = 'rgba(12,16,22,.85)'; c.lineWidth = Math.min(3, bunn * .1); c.stroke(u); c.strokeStyle = '#7f9a63'; c.lineWidth = 3; c.stroke(gr);
      if (v.ut < .02) { const g = c.createRadialGradient(x, H / 2, H * .2, x, H / 2, Math.max(B, H) * .75); g.addColorStop(0, 'rgba(6,8,12,0)'); g.addColorStop(1, 'rgba(6,8,12,.5)'); c.globalAlpha *= 1 - jevnt(-.1, .02, v.ut); c.fillStyle = g; c.fillRect(0, 0, B, H); }
    });
    med((v.ut < -.01 ? jevnt(-.09, -.01, v.ut) : 1) * jevnt(70, 130, EVEREST * s), () => this.everest(c, x, y, s, B, px));
    // Hullet har nesten alltid en strek som er tykkere enn i virkeligheten. Lengden er riktig hele tida.
    const tykk = klem(l * .05, 1.6, 5); if (l > 14) this.hull(c, x, Math.max(-9, y), y + l, Math.max(tykk, BREDT * s)); else if (l > .5) { c.fillStyle = ROD; c.fillRect(x - tykk / 2, y, tykk, l); }
    med(jevnt(44, 76, l) * (v.ut < -.01 ? jevnt(-.12, -.01, v.ut) : 1), () => { c.fillStyle = ROD; c.beginPath(); c.arc(x, y + l, 5.5, 0, TAU); c.fill(); skriv(c, 'Bunnen av hullet', x + 15, y + l - px * .55, { px }); skriv(c, tall(DYP) + ' m', x + 15, y + l + px * .7, { px, f: '#ffd0c5' }); });
    med(jevnt(4, 12, bunn) * (1 - jevnt(H * .68, H * .95, bunn)) * (1 - kant), () => { const w = x - (liten ? 92 : B * .2), m = y + (x - w) ** 2 / (2 * r) + Math.max(bunn / 2, px * 1.3); skriv(c, 'Skorpa', w, m - px * .58, { px, just: 'center' }); skriv(c, 'rundt 35 km tykk', w, m + px * .62, { px: px * .88, just: 'center', f: '#dbe4eb' }); });
    med(jevnt(70, 24, l), () => { const q = 7; c.fillStyle = ROD; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x - q, y - 14); c.lineTo(x + q, y - 14); c.closePath(); c.fill(); c.stroke(); skriv(c, 'Hullet', x + 14, y - 13, { px }); });
    med(jevnt(.97, 1, v.ut), () => this.midten(c, S)); med(this.f.fas('hull') * jevnt(.9, 1, v.ut), () => this.lupe(c, S));
  }
  // Verdens høyeste fjell i samme målestokk, med foten ved bunnen av hullet.
  everest(c, x, y, s, B, px) {
    const h = EVEREST * s, w = Math.min(h * .86, (x - 50) / 2), m = x - 26 - w, fot = y + DYP * s, P = [[-1, 0], [-.8, .13], [-.62, .33], [-.45, .41], [-.3, .66], [-.16, .76], [-.05, .96], [0, 1], [.07, .93], [.19, .7], [.33, .56], [.47, .34], [.68, .22], [1, 0]], sno = [[-.3, .66], [-.16, .76], [-.05, .96], [0, 1], [.07, .93], [.19, .7], [.33, .56], [.21, .6], [.13, .52], [.05, .67], [-.05, .55], [-.14, .66], [-.22, .57]], form = l => { c.beginPath(); l.forEach(([u, q], i) => c[i ? 'lineTo' : 'moveTo'](m + u * w, fot - q * h)); c.closePath(); c.fill(); };
    const g = c.createLinearGradient(m - w, 0, m + w, 0); g.addColorStop(0, 'rgba(176,192,206,.82)'); g.addColorStop(.48, 'rgba(146,164,180,.82)'); g.addColorStop(.52, 'rgba(92,108,124,.82)'); g.addColorStop(1, 'rgba(78,92,106,.82)'); c.fillStyle = g; form(P); c.fillStyle = 'rgba(247,251,254,.95)'; form(sno); skriv(c, 'Mount Everest', m, fot - h - px * .95, { px, just: 'center' });
  }
  // Veien fra overflata til midten.
  midten(c, S) { const px = klem(S.r * .088, 13, 24); c.strokeStyle = 'rgba(234,242,248,.9)'; c.lineWidth = 2; c.lineCap = 'round'; c.setLineDash([.1, 6]); c.beginPath(); c.moveTo(S.x, S.y - S.r + 5); c.lineTo(S.x, S.y); c.stroke(); c.setLineDash([]); c.fillStyle = LYS; c.beginPath(); c.arc(S.x, S.y, 4.5, 0, TAU); c.fill(); skriv(c, 'Jordas sentrum', S.x + 12, S.y, { px }); skriv(c, tall(6371) + ' km', S.x + 12, S.y - S.r * .5, { px, f: '#d5e3ee' }); }
  // Skorpa under forstørrelsesglass: hullet når bare en tredel av veien gjennom.
  lupe(c, S) {
    const q = S.r * .4, X = S.x - S.r * .45, Y = S.y + S.r * .3, m = q * 1.3 / SKORPE, topp = Y - q * .6, hx = X - q * .3, x = S.x, y = S.y - S.r + 2, dx = X - x, dy = Y - y, L = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + Math.PI, b = Math.acos(Math.min(1, q / L)), px = klem(q * .2, 12, 22); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.3; for (const t of [a - b, a + b]) { c.beginPath(); c.moveTo(x, y); c.lineTo(X + Math.cos(t) * q, Y + Math.sin(t) * q); c.stroke(); }
    c.save(); c.beginPath(); c.arc(X, Y, q, 0, TAU); c.clip(); c.fillStyle = '#9dc4dc'; c.fillRect(X - q, Y - q, 2 * q, 2 * q); this.berg(c, X, topp, m, () => c.fillRect(X - q, topp, 2 * q, SKORPE * m)); c.fillStyle = '#131c25'; c.fillRect(X - q, topp + SKORPE * m, 2 * q, q); c.fillStyle = '#7f9a63'; c.fillRect(X - q, topp - 2, 2 * q, 3.5); this.hull(c, hx, topp, topp + DYP * m, 4); c.fillStyle = ROD; c.beginPath(); c.arc(hx, topp + DYP * m, 4.5, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, q, 0, TAU); c.stroke(); skriv(c, '12 km', hx + 10, topp + DYP * m, { px }); skriv(c, 'Skorpa: 35 km', X, topp + SKORPE * m * .76, { px, just: 'center' });
  }
}
const ned = u => u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2; // så langt ned vi er kommet, 0–1

// Bilder med myke kanter. Kartlagene tones ut mot sidene, og lokket klippes rundt.
const myke = new Map(), lagret = (n, b, f) => { const k = n + b.src; if (!myke.has(k)) { const l = document.createElement('canvas'), w = l.width = b.naturalWidth, h = l.height = b.naturalHeight, c = l.getContext('2d'); c.drawImage(b, 0, 0); c.globalCompositeOperation = 'destination-in'; f(c, w, h); myke.set(k, l); } return myke.get(k); };
const kantlos = b => lagret('kant', b, (c, w, h) => { for (const [x, y, n] of [[1, 0, w], [0, 1, h]]) { const g = c.createLinearGradient(0, 0, x * n, y * n); for (const [s, a] of [[0, 0], [.14, 1], [.86, 1], [1, 0]]) g.addColorStop(s, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); } });
const rundt = (b, r0, r1) => lagret('rund' + r0, b, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, r0 * w / 2, w / 2, h / 2, r1 * w / 2); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
