/* Overgangene i tsunamidelen. Kartet og scenene skal kjennes som ett bilde med ett kamera.
   ned: fra kartet til en scene. Kartet flyr til stedet, scenen tones inn sett rett ovenfra i samme målestokk, og så vippes kameraet ned.
   opp: fra en scene til kartet. Kameraet løfter seg til det ser rett ned, og kartet tar over fra samme sted og flyr videre.
   inn: fra én scene til en annen. Kameraet går mot noe i den gamle scenen som ligner det første man ser i den nye.
   via: et kamera å gå innom på vei ned, når steget ender et annet sted. videre: et nytt mål mens kameraet ennå er på vei. Det legges oppå bevegelsen, så farten aldri gjør et hopp.
   Et sted er { scene: nummeret på scenen, lat, lon, retning, K: enheter per km, b: bredde i km, km: hvor mye kartet viser der }. x0 og z0 er midten når den ikke er midt i blokka.
   bilde(): satellittbildet rundt stedet, { bilde, s: bredden i enheter }. Det ligger på kartet mens kartet flyr ned. */
import { klem } from '../trinn/trinn.js?v=3';
const RAD = Math.PI / 180, JORD = 6371, NS = 'http://www.w3.org/2000/svg', myk = u => u * u * (3 - 2 * u), naa = () => performance.now(), GUL = '#ffcb3d', ROD = '#ff3b30';
const midt = o => [o.x0 ?? 0, o.z0 ?? -o.b * o.K / 2];
/** Fra et punkt i scenen til [lengde, bredde] på kartet, og motsatt. */
export function tilKart(o, x, z) { const [mx, mz] = midt(o), a = o.retning * RAD, X = (x - mx) / o.K, Z = (z - mz) / o.K, e = X * Math.sin(a) + Z * Math.cos(a), n = X * Math.cos(a) - Z * Math.sin(a), q = Math.hypot(e, n) || 1e-9, c = q / JORD, f = o.lat * RAD; return [o.lon + Math.atan2(e * Math.sin(c), q * Math.cos(f) * Math.cos(c) - n * Math.sin(f) * Math.sin(c)) / RAD, Math.asin(Math.cos(c) * Math.sin(f) + n * Math.sin(c) * Math.cos(f) / q) / RAD]; }
export function fraKart(o, lat, lon) { const [mx, mz] = midt(o), a = o.retning * RAD, f = o.lat * RAD, g = lat * RAD, d = (lon - o.lon) * RAD, c = Math.acos(klem(Math.sin(f) * Math.sin(g) + Math.cos(f) * Math.cos(g) * Math.cos(d), -1, 1)), q = JORD * (c < 1e-7 ? 1 : c / Math.sin(c)) * o.K, e = q * Math.cos(g) * Math.sin(d), n = q * (Math.cos(f) * Math.sin(g) - Math.sin(f) * Math.cos(g) * Math.cos(d)); return [mx + e * Math.sin(a) + n * Math.cos(a), mz + e * Math.cos(a) - n * Math.sin(a)]; }
/** Kanten rundt blokka: snittet foran (gult) og de tre andre sidene (rødt). y(x, z) er høyden på overflata. */
export function kant(l, b, y) { const P = (a, c, n) => Array.from({ length: n + 1 }, (_, i) => { const x = a[0] + (c[0] - a[0]) * i / n, z = a[1] + (c[1] - a[1]) * i / n; return [x, Math.max(0, y(x, z)) + .3, z]; }), h = l / 2; return { l, b, y, snitt: P([-h, 0], [h, 0], 60), rest: [...P([h, 0], [h, -b], 48), ...P([h, -b], [-h, -b], 60), ...P([-h, -b], [-h, 0], 48)] }; }
/** Ser kameraet i C dette punktet på kanten, eller ligger det et fjell foran? */
function synlig(k, [x, h, z], C) { const X = C.x - x, Y = C.y - h, Z = C.z - z, D = Math.hypot(X, Y, Z); for (let s = 6; s < D; s = s * 1.14 + 2) { const u = s / D, px = x + X * u, pz = z + Z * u; if (Math.abs(px) > k.l / 2 || pz > 0 || pz < -k.b) return true; if (k.y(px, pz) > h + Y * u + 1.5) return false; } return true; }
/** Den samme kanten som streker på kartet. vent er når den begynner å tegnes. */
export const kantkart = (o, vent = 0, ms = 900) => { const p = l => l.flatMap(([x, , z]) => tilKart(o, x, z)); return [{ punkter: p(o.kant.snitt), strek: GUL, bredde: 4, vent, ms }, { punkter: p(o.kant.rest), strek: ROD, bredde: 3.4, vent: vent + ms, ms }]; };

/** kam: kameraet i hvert steg. klar(n): venter på scene n. vist(): scenen som vises nå. */
export function lagGli(rigg, { kam, klar, vist, grenser }) {
  const { ctx } = rigg, M = rigg.motor(); let nr = 0, laas = null, tur = null, hold = null, lysT = 0, rydd = 0;
  // Kameraet som viser akkurat det samme som kartet gjør nå
  const over = (o, k) => { const [x, z] = fraKart(o, rigg.K.lat, rigg.K.lon); return { ...rigg.ovenfra(o, k), x, z }; }, vent = ms => new Promise(ok => rigg.etter(ms, ok)), zoom = o => rigg.K.kmZoom(o.km);
  const rydKart = () => { const K = rigg.K; K.boks = null; rigg.over = null; rigg.tegnOver(); K.nål([]); rigg.kartmerker([]); K.tegnFigurer([]); };
  // Kartet rekker ikke å hente sine egne bilder på vei ned, og da ser en smal fjord ut som land. Derfor ligger bildet av stedet på kartet fra det er stort nok til å synes. Ramma tegnes oppå
  function bildekart(o, ramme = true) { const ring = l => l.map(([x, , z]) => tilKart(o, x, z)), R = [[ring(o.kant.rest), ROD, 3.4], [ring(o.kant.snitt), GUL, 4]], [mx, mz] = midt(o); return Object.assign((k, pro) => { const B = o.bilde(); if (!B) return; const s = B.s / 2, P = [[-s, -s], [s, -s], [-s, s]].map(([x, z]) => { const [lon, lat] = tilKart(o, mx + x, mz + z); return pro(lat, lon); }), [a, b, c] = P, w = B.bilde.width, h = B.bilde.height; if (P.some(p => !p[2])) return; const px = Math.hypot(b[0] - a[0], b[1] - a[1]), syn = myk(klem((px - 70) / 190)); if (!syn) return; k.save(); k.globalAlpha = syn; k.transform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (c[0] - a[0]) / h, (c[1] - a[1]) / h, a[0], a[1]); k.drawImage(B.bilde, 0, 0); k.restore(); if (!ramme) return; k.lineJoin = k.lineCap = 'round'; for (const [l, f, br] of R) for (const [v, n] of [['rgba(8,20,30,.6)', br + 2.4], [f, br]]) { k.beginPath(); for (const [lon, lat] of l) { const [x, y] = pro(lat, lon); k.lineTo(x, y); } k.lineWidth = n; k.strokeStyle = v; k.stroke(); } }, { egen: true }); }
  const reis = (a, b, ms, f = myk) => { tur = { a, b, ms, f, t0: naa(), mer: [] }; ctx.be(); };
  const lag = id => [...ctx.scene.children].find(e => e.dataset.lag === id);
  /** Det øverste laget toner alene, så den mørke bakgrunnen aldri skinner gjennom midt i overgangen. */
  function stil(id, ms = 560) { const A = lag(rigg.paa), B = lag(id); if (!A || !B || A === B) return; clearTimeout(rydd); const o = A.compareDocumentPosition(B) & 4; A.style.transition = `opacity ${o ? `0s ${ms}ms` : `${ms}ms`},visibility 0s ${ms}ms`; B.style.transition = o ? `opacity ${ms}ms` : 'none'; rydd = setTimeout(() => { A.style.transition = B.style.transition = ''; }, ms + 90); }
  const ton = (id, ms) => { stil(id, ms); rigg.vis(id); ctx.be(); };
  // Ramma tegnes oppå 3D-bildet med de samme strekene som på kartet
  const G = M.svg.insertBefore(document.createElementNS(NS, 'g'), M.svg.firstChild), strek = [['rgba(8,20,30,.6)', 5.8], [ROD, 3.4], ['rgba(8,20,30,.6)', 6.4], [GUL, 4]].map(([f, b]) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('style', `fill:none;stroke:${f};stroke-width:${b};stroke-linejoin:round;stroke-linecap:round`); G.append(p); return p; }); G.setAttribute('style', 'opacity:0;transition:none');
  function ramme(a, k) { G.style.opacity = a > .01 && k ? a : 0; if (a <= .01 || !k) return; const C = M.kam.position, d = P => { let ut = '', paa = false; for (const p of P) { const syn = synlig(k, p, C); if (syn) { const [x, y] = M.punkt(p); ut += (paa ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } paa = syn; } return ut; }, r = d(k.rest), s = d(k.snitt); strek[0].setAttribute('d', r); strek[1].setAttribute('d', r); strek[2].setAttribute('d', s); strek[3].setAttribute('d', s); }

  async function ned(o, x, n) {
    const min = nr, K = rigg.K, mal = { ...kam[n], ...x.gli.via }, z = zoom(o), borte = Math.hypot(K.lat - o.lat, K.lon - o.lon) * K.zoom > .5 || Math.abs(Math.log(K.zoom / z)) > .02; let ms = 0; if (hold == null) ctx.flytt(mal, 0); // kommer man fra en scene, beholder den kameraet sitt til kartet har tatt over
    if (borte) { rydKart(); if (o.kant) K.tegnFigurer(kantkart(o, 0, 1)); if (o.bilde) { rigg.over = bildekart(o); rigg.tegnOver(ctx.s, 0); } K.fly({ lat: o.lat, lon: o.lon, zoom: z }, { tak: o.tak || 2400 }); ms = K.reise?.ms || 0; }
    await Promise.all([klar(x.s.scene), vent(ms * .86)]); if (min !== nr) return;
    hold = null; ctx.flytt(mal, 0); laas = o; lysT = 0; if (o.kant) ctx.sett({ om: 1, ramme: 1 }); ton('3d', 480); await vent(Math.max(500, ms * .14)); if (min !== nr) return;
    rydKart(); laas = null; const lang = x.kms ?? 2600; reis(() => ({ ...mal, ...over(o, mal) }), mal, lang); rigg.merker(x.m || [], lang * .86);
    if (o.kant) { rigg.etter(lang * .12, () => ctx.sett({ om: 0 }, lang * .62)); rigg.etter(lang * .58, () => ctx.sett({ ramme: 0 }, lang * .3)); }
  }
  async function opp(o, videre) {
    const min = nr, K = rigg.K, k = { ...ctx.k }, ms = o.opp || 1300; hold = vist(); rydKart(); K.fly({ lat: o.lat, lon: o.lon, zoom: zoom(o) }, { ms: 0 }); ctx.flytt(k, 0); ctx.sett({ om: 1 }, ms * .5); reis(k, () => over(o, k), ms);
    await vent(ms * .84); if (min !== nr) return; laas = o; lysT = naa() + 760; ton('kart', 480); videre(); if (o.bilde) setTimeout(() => { if (min === nr) { rigg.over = bildekart(o, false); rigg.tegnOver(ctx.s, 0); } }); await vent(800); if (min === nr && laas === o) laas = hold = null;
  }
  async function gjennom([ut, inn, ms = 850], x, n) {
    const min = nr, k = { ...ctx.k }, mal = kam[n]; hold = vist(); ctx.flytt(k, 0); reis(k, { ...k, ...ut }, ms, u => u * u * (1.7 - .7 * u));
    await Promise.all([klar(x.s.scene), vent(ms - 50)]); if (min !== nr) return;
    M.kryss(560); const [v, t, h, b] = M.fri, c = [...M.el.querySelectorAll('.b3-kryss')].pop(); if (c) { c.style.transformOrigin = `${v + (M.W - v - h) / 2}px ${t + (M.H - t - b) / 2}px`; c.animate([{ transform: 'none' }, { transform: 'scale(1.16)' }], { duration: 600, easing: 'ease-out', fill: 'forwards' }); }
    hold = null; const fra = { ...mal, ...inn }; ctx.flytt(fra, 0); reis(fra, mal, 2000, u => 1 - (1 - u) ** 2.6); rigg.merker(x.m || [], 1400);
  }
  return {
    videre(k, ms) { if (!tur) return ctx.flytt(k, ms); tur.mer.push({ k, ms, t0: naa() }); ctx.flytt(k, 0); },
    get hold() { return hold; }, get i() { return !!(tur || laas || naa() < lysT); }, get etterlys() { return naa() < lysT; }, ramme, stil,
    /** Kameraet i dette bildet. K er kameraet stegmotoren flytter på. */
    kamera(K) { if (tur) { const { a, b, ms, f, t0, mer } = tur; let u = klem((naa() - t0) / ms); const k = f(u), A = typeof a === 'function' ? a() : a, B = typeof b === 'function' ? b() : b; for (const n in B) K[n] = n === 'd' ? A[n] * (B[n] / A[n]) ** k : A[n] + (B[n] - A[n]) * k; let for1 = B; for (const m of mer) { const v = klem((naa() - m.t0) / m.ms); for (const n in m.k) if (n === 'd') K.d *= (m.k.d / for1.d) ** myk(v); else if (n in for1) K[n] += (m.k[n] - for1[n]) * myk(v); for1 = { ...for1, ...m.k }; u = Math.min(u, v); } if (u >= 1) tur = null; } else if (laas) Object.assign(K, over(laas, K)); Object.assign(M.k, K); },
    /** Går inn i et steg som har `gli`. Gir false når den vanlige overgangen skal brukes. */
    inn(x, n, o) {
      nr++; laas = tur = hold = null; lysT = 0; const g = x.gli, fra = rigg.paa; if (!g || o.tilbake || o.hopp || o.om || ctx.rolig.matches || !rigg.K) return false;
      const start = () => { rigg.nyttSteg(); M.grenser = x.grenser || grenser; M.dra.az = M.dra.el = 0; rigg.merker([]); rigg.sceneNr = ctx.s.scene; };
      if (fra === '3d' && g.opp && g.opp.scene !== vist()) return false; // klikket seg videre før scenen kom fram: vanlig overtoning
      if (x.kart) { if (fra !== '3d' || !g.opp) return false; start(); opp(g.opp, () => rigg.visKart(x.kart).catch(e => console.warn(e))); return true; }
      if (fra === 'kart') { if (!g.ned) return false; start(); ned(g.ned, x, n); return true; }
      if (vist() === x.s?.scene) return false; if (g.opp && g.ned) { start(); opp(g.opp, () => ned(g.ned, x, n)); return true; } if (g.inn) { start(); gjennom(g.inn, x, n); return true; } return false;
    },
  };
}
