/* Tegninger oppå kartet: avstandsringer, asken over Europa i 2010, Ildringen og rekkevidden til det som kommer ut av en vulkan. */
import { klem, myk, ru } from '../blokk3d/blokk.js?v=1';
import { fmt } from '../trinn/trinn.js?v=1';
const RAD = Math.PI / 180, liten = () => innerWidth < 700, SKRIFT = '"Segoe UI",system-ui,sans-serif', fro = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export const VESUV = [40.8213, 14.426], BYER = [['Pompeii', 40.7505, 14.489], ['Herculaneum', 40.806, 14.348], ['Napoli', 40.846, 14.262]];
/** Punktene på en sirkel med radius km rundt et sted */
const sirkel = (la, lo, km, n = 120) => { const d = km / 6371, a = la * RAD, s = Math.sin(a), c = Math.cos(a), sd = Math.sin(d), cd = Math.cos(d); return Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 2 * Math.PI, b = Math.asin(s * cd + c * sd * Math.cos(t)); return [b / RAD, lo + Math.atan2(Math.sin(t) * sd * c, cd - s * Math.sin(b)) / RAD]; }); };
const strek = (k, pro, P) => { k.beginPath(); let paa = false; for (const [a, o] of P) { const [x, y, z] = pro(a, o); if (!z) { paa = false; continue; } paa ? k.lineTo(x, y) : k.moveTo(x, y); paa = true; } };
/** Tekst på mørk bunn midt oppå en strek, så streken aldri går gjennom teksten. linjer: [[tekst, størrelse, farge]] */
const lapp = (k, linjer, x, y, { bunn = '#071521e0', just = 0 } = {}) => { const b = Math.max(...linjer.map(([t, st], i) => { k.font = `${i ? 600 : 700} ${st}px ${SKRIFT}`; return k.measureText(t).width; })) + 20, h = linjer.reduce((a, l) => a + l[1] * 1.28, 9), x0 = x - b / 2 + just * b / 2; k.beginPath(); k.roundRect(x0, y - h / 2, b, h, 9); k.fillStyle = bunn; k.fill(); k.textAlign = 'center'; k.textBaseline = 'middle'; let v = y - h / 2 + 4.5; linjer.forEach(([t, st, farge = '#fff'], i) => { k.font = `${i ? 600 : 700} ${st}px ${SKRIFT}`; k.fillStyle = farge; k.fillText(t, x0 + b / 2, v + st * .67); v += st * 1.28; }); };
const ring = (k, pro, la, lo, km, farge, a = 1, b = 2.6) => { if (a <= .01) return; strek(k, pro, sirkel(la, lo, km)); k.globalAlpha = a; k.lineWidth = b + 2.6; k.strokeStyle = '#06131f99'; k.stroke(); k.lineWidth = b; k.strokeStyle = farge; k.stroke(); k.globalAlpha = 1; };
const trekant = (k, x, y, s = 8) => { k.beginPath(); k.moveTo(x, y - s); k.lineTo(x + s, y + s * .75); k.lineTo(x - s, y + s * .75); k.closePath(); k.lineWidth = 3; k.strokeStyle = '#fff'; k.stroke(); k.fillStyle = '#d8261c'; k.fill(); };
const prikken = (k, x, y) => { k.beginPath(); k.arc(x, y, 5, 0, 7); k.fillStyle = '#fff'; k.fill(); k.lineWidth = 2; k.strokeStyle = '#0e2437'; k.stroke(); };
const krater = (k, pro) => { const [x, y, z] = pro(...VESUV); if (z) trekant(k, x, y); };

/** Steg 1: ringene på 5 og 15 km vokser fram */
export function ringkart(k, pro, S, t, K) {
  const u = klem(S.fRing); ring(k, pro, ...VESUV, 5 * myk(0, .45, u), '#fff', u > .01 ? 1 : 0); ring(k, pro, ...VESUV, 5 + 10 * myk(.45, 1, u), '#fff', u > .46 ? 1 : 0);
  krater(k, pro); for (const [, a, o] of BYER) { const [x, y] = pro(a, o); prikken(k, x, y); }
  for (const [km, v] of [[5, .4], [15, .95]]) if (u > v) { const [x, y] = pro(...sirkel(...VESUV, km)[km > 9 ? 12 : 16]); lapp(k, [[km + ' km', liten() ? 12.5 : 14]], x, y); }
}

/** Steder som får trekant eller prikk og navn når kartet har kommet nær nok. steder: [[navn, lat, lon, dx, dy, er det en vulkan]] */
export const naernavn = (steder, fra, til) => (k, pro, S, t, K) => {
  const a = myk(fra, til, K.R0 * K.zoom / 6371); if (a < .02) return; k.globalAlpha = a;
  for (const [navn, la, lo, dx, dy, vulkan] of steder) { const [x, y, z] = pro(la, lo); if (!z) continue; vulkan ? trekant(k, x, y) : prikken(k, x, y); lapp(k, [[navn, liten() ? 13 : 14.5]], x + dx, y + dy, { just: Math.sign(dx) }); } k.globalAlpha = 1;
};

/* Flybildene av Jan Mayen har en lys flekk med hakkete kant i havet. Den dekkes av mørkt hav som lysner litt inn mot land. Øya er lagt inn som en rekke sirkler: [km øst, km nord, radius] fra JM */
const JM = [71.03, -8.3], OYA = [[9, 11, 5], [4.5, 5.5, 8.5], [-3, -3.5, 3], [-12, -10.5, 2], [-20, -16, 3], [-26, -22, 2.2]], HAVKM = 130; let havlapp;
const havbilde = () => havlapp ??= (() => {
  const N = 260, c = document.createElement('canvas'); c.width = c.height = N; const k = c.getContext('2d'), I = k.createImageData(N, N);
  for (let j = 0, q = 0; j < N; j++) for (let i = 0; i < N; i++, q += 4) {
    const x = ((i + .5) / N - .5) * HAVKM, y = (.5 - (j + .5) / N) * HAVKM; let d = 1e9;
    for (let n = 1; n < OYA.length; n++) { const [ax, ay, ar] = OYA[n - 1], [bx, by, br] = OYA[n], u = klem(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)); d = Math.min(d, Math.hypot(x - ax - (bx - ax) * u, y - ay - (by - ay) * u) - ar - (br - ar) * u); }
    const g = 1 - myk(0, 11, d), n = 3 * (fro(i * 7.1 + j * 311.7) - .5) + 26 * (ru(x * .11 + 9, y * .11) - .5) + 12 * (ru(x * .34, y * .34 + 5) - .5), r = Math.hypot(x + 4, y + 4); I.data.set([13 + 22 * g + n * .6, 43 + 48 * g + n, 72 + 42 * g + n * 1.1, 255 * myk(.6, 5.5, d) * (1 - myk(40, 62, r))], q);
  } k.putImageData(I, 0, 0); return c;
})();
const oynavn = naernavn([['Beerenberg', 71.078, -8.155, -14, -4, 1]], 1.5, 2.2);
export function mayenkart(k, pro, S, t, K) {
  const ppk = K.R0 * K.zoom / 6371, a = myk(.45, 1.1, ppk), c = Math.cos(JM[0] * RAD), h = HAVKM / 2, P = pro(...JM), O = pro(JM[0], JM[1] + h / 111.32 / c), N = pro(JM[0] + h / 111.2, JM[1]);
  if (a > .01 && P[2]) { k.save(); k.globalAlpha = a; k.transform((O[0] - P[0]) / h, (O[1] - P[1]) / h, -(N[0] - P[0]) / h, -(N[1] - P[1]) / h, P[0], P[1]); k.imageSmoothingQuality = 'high'; k.drawImage(havbilde(), -h, -h, 2 * h, 2 * h); k.restore(); }
  oynavn(k, pro, S, t, K);
}

/* ---- Asken over Europa, 14.–18. april 2010. Banene er regnet ut på forhånd fra vinden de dagene (ERA5). ---- */
let aske; const hentAske = () => aske ??= (async () => {
  const r = await fetch(new URL('data/vulkan-aske.bin?v=1', import.meta.url)), b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), [N, T] = new Uint16Array(b, 0, 2), start = new Uint8Array(b, 4, N), D = new DataView(b), P = [0, 1].map(() => new Float32Array(N * T)); let i = 4 + N;
  for (const p of P) for (let n = 0; n < N; n++) { let v = 0; for (let j = start[n]; j < T; j++, i += 2) { v += D.getInt16(i, true); p[n * T + j] = v / 100; } } return { N, T, start, la: P[0], lo: P[1] };
})(); hentAske.klar = null;
export const forhentAske = () => hentAske().then(v => { hentAske.klar = v; });
let prikk; const sprett = () => prikk ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), g = k.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(96,84,76,.62)'); g.addColorStop(.35, 'rgba(104,92,84,.4)'); g.addColorStop(.7, 'rgba(112,100,92,.13)'); g.addColorStop(1, 'rgba(120,108,100,0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64); return c; })();
// Flyruter mellom store flyplasser: [fra, til]. Flyene forsvinner der asken er
const FP = { osl: [60.2, 11.1], bgo: [60.3, 5.2], trd: [63.5, 10.9], tos: [69.7, 18.9], arn: [59.7, 17.9], hel: [60.3, 25], cph: [55.6, 12.6], lhr: [51.5, -.5], edi: [55.9, -3.4], dub: [53.4, -6.2], ams: [52.3, 4.8], cdg: [49, 2.5], fra: [50, 8.6], ber: [52.4, 13.5], waw: [52.2, 21], muc: [48.4, 11.8], vie: [48.1, 16.6], mad: [40.5, -3.6], rom: [41.8, 12.3], ath: [37.9, 23.9], bud: [47.4, 19.3], rix: [56.9, 24], kef: [64, -22.6], bcn: [41.3, 2.1], lis: [38.8, -9.1] };
const RUTER = 'osl-lhr bgo-osl trd-osl tos-osl arn-cph osl-cph hel-arn cph-fra lhr-ams lhr-edi dub-lhr cdg-ber fra-waw muc-osl vie-ams mad-cdg rom-fra ath-vie bud-lhr rix-cph kef-osl bcn-ams lis-mad lhr-rom ams-arn cdg-cph waw-hel bgo-edi osl-hel lhr-mad fra-bud ber-arn lis-lhr ath-rom bcn-rom trd-bgo edi-ams dub-cdg vie-waw muc-bcn'.split(' ').map(r => r.split('-').map(f => FP[f]));
const fly = (k, x, y, a, s, farge) => { k.save(); k.translate(x, y); k.rotate(a); k.scale(s, s); k.beginPath(); k.moveTo(9, 0); k.quadraticCurveTo(7, -1.5, 4, -1.5); k.lineTo(-1, -8); k.lineTo(-3.4, -8); k.lineTo(-.8, -1.5); k.lineTo(-5.6, -1.3); k.lineTo(-7.4, -3.8); k.lineTo(-9, -3.8); k.lineTo(-7.8, 0); k.lineTo(-9, 3.8); k.lineTo(-7.4, 3.8); k.lineTo(-5.6, 1.3); k.lineTo(-.8, 1.5); k.lineTo(-3.4, 8); k.lineTo(-1, 8); k.lineTo(4, 1.5); k.quadraticCurveTo(7, 1.5, 9, 0); k.closePath(); k.lineWidth = 2.4; k.strokeStyle = '#06131fb0'; k.stroke(); k.fillStyle = farge; k.fill(); k.restore(); };
export const DAG = v => { const t = 9 + v, d = 14 + Math.floor(t / 24); return `${d}. april`; };
export function askekart(k, pro, S, t, K) {
  const A = hentAske.klar; if (!A) return; const { N, T, start, la, lo } = A, v = klem(S.fAskeT / 3, 0, T - 1.001), j = v | 0, u = v - j, R = 62 * K.R0 * K.zoom / 6371, B = sprett(), P = []; const W = K.W, H = K.H;
  // Flyene: er det mye aske i nærheten, blir de stående på bakken
  for (let n = 0; n < N; n++) { const s = start[n]; if (s > j) continue; const q = n * T + j, a = la[q] + (la[q + 1] - la[q]) * u, o = lo[q] + (lo[q + 1] - lo[q]) * u; if (o < -45 || o > 50 || a < 33 || a > 77) continue; const [x, y, z] = pro(a, o); if (!z || x < -90 || y < -90 || x > W + 90 || y > H + 90) continue; const alder = v - s; P.push(x, y, alder, n); }
  for (let i = 0; i < P.length; i += 4) { const alder = P[i + 2], n = P[i + 3], r = R * (.55 + .95 * Math.min(1, alder / 7) + .35 * fro(n)); k.globalAlpha = Math.min(1, alder * 1.5) * (1 - .55 * myk(10, 32, alder)); k.drawImage(B, P[i] - r, P[i + 1] - r, 2 * r, 2 * r); } k.globalAlpha = 1;
  const s = liten() ? .62 : .85, D2 = (150 * K.R0 * K.zoom / 6371) ** 2; RUTER.forEach(([a, b], i) => { for (const r of [0, .5]) { const w = (S.fAskeT * .052 + fro(i * 3 + 1) + r) % 1, f = (i + r * 2) % 2 < 1 ? w : 1 - w, la1 = a[0] + (b[0] - a[0]) * f, lo1 = a[1] + (b[1] - a[1]) * f, [x, y, z] = pro(la1, lo1); if (!z) continue; let m = 0; for (let q = 0; q < P.length; q += 4) if ((P[q] - x) ** 2 + (P[q + 1] - y) ** 2 < D2) m++; const vis = 1 - myk(1, 5, m), kant = myk(0, .05, w) * (1 - myk(.95, 1, w)); if (vis * kant < .03) continue; const [x2, y2] = pro(a[0] + (b[0] - a[0]) * (f + .02), a[1] + (b[1] - a[1]) * (f + .02)), ret = (i + r * 2) % 2 < 1 ? 1 : -1; k.globalAlpha = vis * kant; fly(k, x, y, Math.atan2((y2 - y) * ret, (x2 - x) * ret), s, '#fff'); k.globalAlpha = 1; } });
  trekant(k, ...pro(63.63, -19.63).slice(0, 2));
}

/** Måned og år når det har gått m måneder etter utbruddet på Tambora 10. april 1815 */
const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
export const MAANED = m => { const n = 3 + Math.floor(m + .33); return `${MND[n % 12]} ${1815 + Math.floor(n / 12)}`; };

/* ---- Ildringen: et bredt bånd rundt Stillehavet ---- */
const RINGEN = [[-41, 176], [-30, -178], [-20, -174], [-15, -174], [-13, 168], [-7, 156], [-5, 146], [-1, 134], [7, 126], [15, 121], [24, 124], [31, 131], [36, 139], [43, 144], [50, 155], [56, 161], [54, 172], [52, -175], [54, -164], [59, -153], [61, -146], [56, -132], [49, -122], [41, -122], [30, -112], [20, -104], [15, -93], [11, -85], [3, -77], [-8, -78], [-17, -71], [-27, -69], [-38, -72], [-47, -73], [-53, -72]];
export function ildringen(k, pro, S, t, K) { const u = S.fRingen; if (u <= .01) return; k.beginPath(); k.arc(K.cx, K.cy, K.R0 * K.zoom, 0, 7); k.clip(); k.lineCap = 'round'; k.lineJoin = 'round'; for (const [b, f] of [[liten() ? 30 : 44, 'rgba(255,122,42,.30)'], [liten() ? 22 : 32, 'rgba(255,150,60,.22)']]) { strek(k, pro, RINGEN.slice(0, Math.max(2, Math.ceil(RINGEN.length * u)))); k.lineWidth = b; k.strokeStyle = f; k.stroke(); } k.lineCap = 'butt'; }

/* ---- Alt i ett bilde: hvor langt det vanligvis når ---- */
export const NAAR = [
  { navn: 'Tunge steiner', km: 5, fart: 'noen hundre meter i sekundet', farge: '#ffd257' }, { navn: 'Lava', km: 8, fart: 'oftest under 1 km i timen', farge: '#ff8a3c' }, { navn: 'Pyroklastisk strøm', km: 15, fart: 'ofte rundt 100 km i timen', farge: '#ff7d7d' },
  { navn: 'Lahar', km: 100, fart: '30–60 km i timen', farge: '#d9a566' }, { navn: 'Aske', km: 1000, fart: '50–100 km i timen', farge: '#e6e1dc' }, { navn: 'Svoveldråper', km: 20000, fart: 'rundt jorda på tre uker', farge: '#a9dcff' },
];
export const avstand = v => 10 ** v, avstandTekst = v => { const d = avstand(v); return d >= 15000 ? 'hele jorda' : d < 10 ? fmt(d, 1) + ' km' : d < 100 ? fmt(Math.round(d)) + ' km' : fmt(Math.round(d / (d < 1000 ? 10 : 100)) * (d < 1000 ? 10 : 100)) + ' km'; };
/** Liste i kortet: det som når så langt som spaken står på, er tydelig. Resten er tonet ned. */
export const naarHit = { type: 'html', klasse: 'vf-naar', html: NAAR.map(n => `<span><i style="background:${n.farge}"></i>${n.navn}</span>`).join(''), hver(e, s) { const d = avstand(s.fAvst) * .97, q = NAAR.map(n => +(n.km >= d)).join(''); if (e.q === q) return; e.q = q; [...e.children].forEach((c, i) => c.classList.toggle('ikke', q[i] === '0')); } };
/** Kartet følger avstanden: ringen på denne avstanden er alltid omtrent like stor på skjermen */
export const utsnitt = (K, v) => { const d = avstand(v); return { lat: VESUV[0], lon: VESUV[1], zoom: klem(K.kmZoom(2.75 * d), .9, K.maks) }; };
export function rekkevidde(k, pro, S, t, K) {
  const d = avstand(S.fAvst), px = km => { const a = pro(...VESUV), P = sirkel(...VESUV, km, 4), b = pro(...P[0]); return km > 9000 ? 1e4 : Math.hypot(a[0] - b[0], a[1] - b[1]); }, R = K.R0 * K.zoom, st = liten() ? 13 : 15, navn = [], inn = i => i > 4 ? myk(9000, 12500, d) : 1 - myk(1.25, 1.5, NAAR[i].km / d), [mx, my] = pro(...VESUV);
  if (d > 9000) { const a = myk(9000, 16000, d), [x, y] = [K.cx, K.cy], g = k.createRadialGradient(x, y, R * .9, x, y, R * 1.09); g.addColorStop(0, 'rgba(169,220,255,0)'); g.addColorStop(.6, `rgba(169,220,255,${.5 * a})`); g.addColorStop(1, 'rgba(169,220,255,0)'); k.fillStyle = g; k.beginPath(); k.arc(x, y, R * 1.1, 0, 7); k.fill(); k.fillStyle = `rgba(169,220,255,${.16 * a})`; k.beginPath(); k.arc(x, y, R, 0, 7); k.fill(); k.globalAlpha = myk(.5, 1, a); lapp(k, [['Svoveldråper', st, '#c9e9ff'], ['rundt jorda på tre uker', st - 2]], x, y - R * .74); k.globalAlpha = 1; }
  for (let i = NAAR.length - 2; i >= 0; i--) { const n = NAAR[i], r = px(n.km), inne = inn(i), syn = inne * myk(10, 26, r); if (n.km / d > 1.5 && n.km < 9000 || syn < .02) continue; const naa = myk(.5, .8, n.km / d); ring(k, pro, ...VESUV, n.km, n.farge, syn * (.55 + .45 * naa), 2 + 2 * naa); const a = inne * Math.max(myk(44, 62, r), (1 - inn(i + 1)) * myk(13, 19, r)) * (1 - myk(9000, 12500, d)); if (a < .03) continue; const P = sirkel(...VESUV, n.km)[i === 1 ? 75 : i % 2 ? 60 : 0], [x, y, z] = pro(...P); if (!z) continue; const f = Math.max(1, 46 / (Math.hypot(x - mx, y - my) || 1)); navn.push([a, n, mx + (x - mx) * f, my + (y - my) * f]); }
  for (const [a, n, x, y] of navn) { k.globalAlpha = a; lapp(k, [[n.navn, st, n.farge], [n.fart, st - 2]], x, y); k.globalAlpha = 1; }
  if (d < 32) { const a = 1 - myk(20, 32, d), [x, y] = pro(BYER[0][1], BYER[0][2]); k.globalAlpha = a; prikken(k, x, y); lapp(k, [['Pompeii', st - 1]], x + 12, y, { just: 1, bunn: '#d8261c' }); k.globalAlpha = 1; } krater(k, pro);
}
