/* Scenen på sidene der man klikker seg fram: et kart (globusen) og en 3D-scene som ligger oppå hverandre.
   Et steg viser ett av lagene. Går man fra kartet til 3D-blokka, ser kameraet først rett ned på samme sted i samme målestokk, og så vippes blokka opp. */
import { GRENSER, Kart, last } from '../fagsamtale/kart.js?v=6';
import { lesLand, vek } from '../geokampen/klode.js?v=6';
import { Motor, THREE } from '../blokk3d/motor.js?v=3';
import { skala } from './trinn.js?v=3';
export { THREE, last };
const RAD = Math.PI / 180, naa = () => performance.now();
// Fagsamtale har én farge for hver type plategrense, med forklaring. Her er alle like, så eleven ikke lurer på hva fargene betyr.
for (const k in GRENSER) GRENSER[k].farge = '#62e3ff';
/** Venter til selve kartbildet er der. Ellers ville navn og rammer stått alene på mørk bunn. */
const bildet = K => new Promise(ok => { const t0 = naa(), f = () => { if (!K.fliser || K.fliser.ready || naa() - t0 > 15e3) return ok(); K.be(); setTimeout(f, 50); }; f(); });
// På storskjerm tegnes streker, prikker og tekst på kartet større. Tegningen får da mål som på en vanlig skjerm, og lerretet forstørrer dem.
const FORST = ['W', 'H', 'cx', 'cy', 'R0', 'vb', 'vh'], mindre = (K, q) => q === 1 ? K : Object.create(K, { ...Object.fromEntries(FORST.map(n => [n, { value: K[n] / q }])), el: { value: { clientWidth: K.el.clientWidth / q, clientHeight: K.el.clientHeight / q } } });
export class Rigg {
  constructor(ctx) { this.ctx = ctx; this.vent = []; this.roter = []; }
  lagEl(id, klasse = '') { const e = document.createElement('div'); e.dataset.lag = id; e.className = klasse; this.ctx.scene.append(e); return e; }
  /** Kartet hentes første gang et steg trenger det. */
  kart() { return this.kartP ??= (async () => { const r = await fetch('/assets/geography/geokampen/data/land.json?v=1'); if (!r.ok) throw Error('land.json: ' + r.status); const verden = lesLand(await r.json()), el = this.lagEl('kart', 'kartlag'), K = this.K = new Kart(el, { verden, klikk: (p, px) => this.kartklikk?.(p, px) }); K.grenser = K.visGrenser = 1; K.etterBilde = () => { this.tegnKartmerker(); this.tegnOver(); }; K.vedFlybilde = paa => { this.kred ??= Object.assign(document.createElement('p'), { className: 'flyfoto', textContent: 'Flybilde: Esri, Maxar, Earthstar Geographics' }); el.append(this.kred); this.kred.hidden = !paa; this.friK(); }; await K.klar; await bildet(K); this.hvil(K); this.friK(); K.kart.addEventListener('webglcontextrestored', () => K.start()); return K; })().catch(e => { this.kartP = null; throw e; }); }
  /** Ligger kartet bak 3D-scenen, tegnes det bare noen ganger i sekundet til bildene er hentet, med mindre kameraet er på vei et sted. Ellers ville en ramme som pulserer, tegnet hele kartet på nytt hele tiden og gjort scenen treg. */
  hvil(K) { const be = K.be.bind(K); let snart = 0; K.be = () => { if (this.paa === 'kart' || K.reise || K.feltmaal) be(); else snart ||= setTimeout(() => { snart = 0; be(); }, 220); }; }
  /** Rota til én del av siden. Alt delen tegner i 3D, skal ligge under den og ikke rett i scenen, for den er bare synlig mens delen er åpen. Da blir ingenting stående igjen når man bytter fane, heller ikke det som lastes ferdig etterpå. */
  rot() { const g = new THREE.Group(); g.visible = false; this.roter.push(g); this.M?.S.add(g); return g; }
  motor() { if (!this.M) { const el = this.lagEl('3d', 'b3'); this.M = new Motor(el, { rolig: this.ctx.rolig.matches }); for (const g of this.roter) this.M.S.add(g); this.M.vedMaal = () => this.ctx.be(); this.M.skala = skala; this.M.grov = innerWidth < 700 ? .8 : 1; this.M.maal(); el.addEventListener('pointermove', () => this.M.skitten && this.ctx.be()); } return this.M; }
  fri(f) { this.f = f; if (this.M) this.M.fri = f; this.friK(); }
  friK(ms = 0) { if (this.K && this.f) { const [v, t, h, b] = this.f; this.K.sett({ v, t, h, b }, ms); if (this.kred) this.kred.style.bottom = (innerWidth < 700 ? b : 0) + 5 + 'px'; } }
  vis(id, straks) { const ny = id !== this.paa; if (ny) this.borteT = naa() + 800; this.paa = id; this.ctx.vis(id, straks); if (!this.K || !ny) return; if (id === 'kart') this.K.be(); else setTimeout(() => { if (this.paa !== 'kart') this.K.boks = null; }, 900); }
  /** Tar det tid å hente kartet, sier bildet fra. Beskjeden blir borte når kartet er der, eller når man går videre. */
  async venter(p) { let ferdig = false; const nr = this.kartNr, fra = setTimeout(() => { if (ferdig || nr !== this.kartNr || this.ctx.app.querySelector('.venter')) return; this.lapp = Object.assign(document.createElement('p'), { className: 'venter', textContent: 'Laster …' }); this.ctx.app.append(this.lapp); }, 350); try { return await p; } finally { ferdig = true; clearTimeout(fra); if (nr === this.kartNr) this.lapp?.remove(); } }
  /** v: { p: [lat, lon], km, ms, straks, lag: { plater: true }, boks, figurer, naaler, grenser, visning } */
  async visKart(v, straks) {
    const nr = this.kartNr = (this.kartNr || 0) + 1, K = await this.venter(this.kart()); if (nr !== this.kartNr) return; this.vis('kart', straks && !this.har); this.har = true; for (const n of ['plater', 'piler', 'vulkaner', 'skjelv']) if (!!v.lag?.[n] !== K.paaLag[n]) K.settLag(n, !!v.lag?.[n]).catch(() => {}); K.grenser = v.grenser === false ? 0 : 1; const vis = v.visning || 'k'; if (vis !== K.visning) K.settKart(vis);
    this.over = null; this.tegnOver(); K.boks = null; K.nål([]); this.kartmerker([]); K.tegnFigurer((v.figurer || []).filter(f => f.straks)); const til = { lat: v.p[0], lon: v.p[1], zoom: v.zoom || K.kmZoom(v.km) }; if (straks) K.fly(til, { ms: 0 }); else await K.fly(til, { ms: v.ms, tak: v.tak || 3200 }); if (nr !== this.kartNr) return; K.visBoks(v.boks || null); K.nål((v.naaler || []).map(n => ({ type: 'nål', farge: '#d8261c', ...n }))); if (v.figurer) K.tegnFigurer(v.figurer); this.kartmerker(v.m || []); this.over = v.over || null; this.tegnOver();
  }
  /** Egen tegning over kartet, for steg med over(k, pro, S, t, K): k er et 2D-lerret i skjermpunkter, pro(lat, lon) gir [x, y, synlig]. */
  tegnOver(S = this.sS, t = this.sT || 0) { this.sS = S; this.sT = t; const { K, over: f } = this; if (!K || !f && !this.oC) return; const c = this.oC ??= (() => { const e = document.createElement('canvas'); e.className = 'kl-over'; e.setAttribute('aria-hidden', 'true'); K.el.append(e); if (this.km) K.el.append(this.km); return e; })(), d = Math.min(devicePixelRatio || 1, 2), W = K.el.clientWidth, H = K.el.clientHeight; if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); } const k = c.getContext('2d'); k.setTransform(d, 0, 0, d, 0, 0); k.clearRect(0, 0, W, H); if (f && S) { const q = f.egen ? 1 : skala(); k.save(); k.scale(q, q); f(k, (lat, lon) => { const [x, y, z] = K.pro(...vek(lon, lat)); return [x / q, y / q, z > .02]; }, S, t, mindre(K, q)); k.restore(); } }
  /** Navn på kartet: [{ t, p: [lat, lon], d: [dx, dy], klasse }] */
  kartmerker(l) { if (!this.K) return; const G = this.km ??= (() => { const e = document.createElement('div'); e.className = 'b3-merker'; this.K.el.append(e); return e; })(); for (const e of [...G.children]) { e.classList.remove('inne'); setTimeout(() => e.remove(), 350); } this.kml = l.map(m => { const e = document.createElement('div'); e.className = 'b3-merke ' + (m.klasse || ''); e.innerHTML = `<span>${m.t}</span>`; G.append(e); const c = Math.cos(m.p[0] * RAD); requestAnimationFrame(() => requestAnimationFrame(() => e.classList.add('inne'))); return { e, d: m.d || [0, 0], v: [c * Math.cos(m.p[1] * RAD), c * Math.sin(m.p[1] * RAD), Math.sin(m.p[0] * RAD)] }; }); this.K.be(); }
  tegnKartmerker() { const s = skala(); for (const m of this.kml || []) { const [x, y, z] = this.K.pro(...m.v), q = m.egen ? 1 : s; m.e.style.visibility = z < .05 ? 'hidden' : ''; m.e.style.transform = `translate(${(x + m.d[0] * q).toFixed(1)}px,${(y + m.d[1] * q).toFixed(1)}px)`; } }
  /** Kameraet rett ovenfra, slik at blokka dekker akkurat det samme på skjermen som på kartet. */
  ovenfra(o, k) { const K = this.K, [v, t, h, b] = this.f, M = this.M, fw = Math.max(80, M.W - v - h), fh = Math.max(80, M.H - t - b), smal = Math.max(1, (k.bredt || 1.5) / (fw / fh)), px = K.R0 * K.zoom / 6371; return { x: 0, y: 0, z: -o.b * o.K / 2, d: o.K * fh / (2 * smal * Math.tan(k.fov / 2 * RAD) * px), az: o.retning - 90, el: 89.4 }; }
  /** Er kartet framme ved stedet og så nær at blokka synes? Klikker man videre før kartet har zoomet inn, tones 3D-bildet heller rett inn. */
  naerNok(o) { const K = this.K; return !!K && Math.abs(K.lat - o.lat) < .6 && Math.abs(K.lon - o.lon) < .8 && o.b * K.R0 * K.zoom / 6371 > .08 * Math.max(80, this.M.H - this.f[1] - this.f[3]); }
  /** Går fra kartet til blokka. o: { lat, lon, b (km), K (enheter per km), retning }
      Kameraet ser først rett ned i samme målestokk som kartet. Så tones blokka inn, vippes ned og dreies korteste vei. */
  overgang(o, mal, ms = 3000) { const { ctx } = this; if (this.paa !== 'kart' || !this.K || ctx.rolig.matches) { this.vis('3d'); return 0; } if (!this.naerNok(o)) { ctx.flytt({ ...mal, d: mal.d * 1.13 }, 0); this.vis('3d'); ctx.flytt(mal, Math.max(ms, 2400)); return 0; } const ned = this.ovenfra(o, { ...ctx.k, ...mal }); ned.az = mal.az + (((ned.az - mal.az) % 360) + 540) % 360 - 180; ctx.flytt({ ...mal, ...ned }, 0); requestAnimationFrame(() => { this.vis('3d'); ctx.be(); }); this.etter(650, () => ctx.flytt(mal, ms)); return 650 + ms; }
  /** Kjører noe senere i steget. Avbrytes når man går videre. */
  etter(ms, f) { if (this.ctx.rolig.matches) ms = Math.min(ms, 60); this.vent.push(setTimeout(f, ms)); }
  nyttSteg() { this.lapp?.remove(); this.vent.forEach(clearTimeout); this.vent = []; this.kartNr = (this.kartNr || 0) + 1; }
  merker(l = [], ms = 0) { const M = this.M; if (!M) return; if (!ms) { M.sett(l); this.ctx.be(); return; } M.sett(l.filter(m => M.merker.has(m.id ?? m.t))); this.etter(ms, () => { M.sett(l); this.ctx.be(); setTimeout(() => this.ctx.be(), 400); }); }
}
/** En del av siden. v: { rigg, rot (fra rigg.rot(), for deler som tegner i 3D), s0, k0, steg, scene(S, t, dt, K, i), lever(S, i), apne(), ut(), lag }.
    lag er laget stegene uten kart vises i: '3d' (standard) eller et eget lag laget med rigg.lagEl('navn').
    Steg kan ha kart: {…} (kartlaget), blokk: {…} (stedet blokka ligger på, for overgangen fra kartet), k (kamera), m (merkelapper) og lys/bak. */
export function lagDel(v) {
  const { rigg: R, lag: L = '3d' } = v; let vist = false; return { // vist: delen har hatt et steg i laget sitt. Til da blir forrige dels bilde stående der, så det ikke blinker fram noe mens kartet hentes
    s0: v.s0 || {}, k0: { x: 0, y: 0, z: 0, d: 900, az: -20, el: 25, fov: 30, bredt: 1.5, ...v.k0 }, steg: v.steg,
    apne() { vist = false; R.M?.nullstill(); if (v.rot) v.rot.visible = true; v.apne?.(); },
    /** Det gamle bildet toner ut med navnene sine. Kalles før tilstanden settes rett til noe annet. */
    slipp() { if (R.paa === '3d') { R.M?.slipp(); R.M?.kryss(450); } v.slipp?.(); }, ut() { R.nyttSteg(); R.merker([]); if (v.rot) v.rot.visible = false; if (R.K?.naer) R.K.skarpt(null); v.ut?.(); }, fri: f => R.fri(f), maal: () => R.M?.maal(),
    inn(x, n, o) { R.nyttSteg(); const fra = R.paa; if (x.kart) { v.slipp?.(); R.sS = R.ctx.s; R.merker([]); R.visKart(x.kart, o.hopp).catch(e => { console.warn(e); if (R.ctx.steg === x) R.ctx.melding('Kartet kunne ikke lastes.', () => R.ctx.gaa(R.ctx.nr, { om: true })); }); return; } if (L !== '3d') { R.vis(L, o.hopp); v.vedSteg?.(x, n, o); return; } const M = R.motor(); M.grenser = x.grenser || v.grenser; M.trykk = x.trykk ? (px, py) => { x.trykk(R.ctx, px, py, M); R.ctx.be(); } : null; M.el.classList.toggle('velg', !!x.trykk); if (!o.om) { M.dra.az = M.dra.el = 0; } if (fra === '3d' && !o.hopp && R.sceneNr !== undefined && R.sceneNr !== R.ctx.s.scene) { M.slipp(); M.kryss(); } R.sceneNr = R.ctx.s.scene; let ms = 0; if (fra === 'kart' && !o.tilbake && !o.hopp && x.blokk) ms = R.overgang(x.blokk, { ...v.steg.slice(0, n + 1).reduce((a, s) => ({ ...a, ...s.k }), { ...this.k0 }) }, x.kms); else R.vis('3d', o.hopp); R.merker(x.m || [], o.hopp ? 0 : o.tilbake ? 500 : x.mms ?? (ms || 900)); },
    tegn(S, t, dt, K, i) { if (R.paa === 'kart') R.tegnOver(S, t); if (R.paa === L && !v.steg[i].kart) vist = true; if (!vist) return; if (L !== '3d') { if (R.paa === L || naa() < R.borteT) v.scene(S, t, dt, K, i); return; } if (R.paa !== '3d' && !R.M?.el.classList.contains('paa')) return; const M = R.M; Object.assign(M.k, K); M.fart(dt); v.scene(S, t, dt, K, i); M.tegn(); },
    levende: (S, i) => R.paa === L ? v.lever ? v.lever(S, i) : true : !!v.steg[i].kart?.lever,
  };
}
