/* Figurer som støtter kartet. «fasit» vises først når svaret er gitt. Blokkdiagrammene ligger i tegninger.js og tegnes av blokk.js.
   Figurer med flere trinn går av seg selv én gang, og eleven kan velge trinn med knappene under.
   fold:<navn> er folden som slites ned (fold.js). larvikitt er fotoet av steinen, eller en tegning der eleven flytter lyset.
   snitt:<sone> tegnes av virkelige jordskjelv, høyder og vulkaner (data/snitt.json, se scripts/fagsamtale/lag-snitt.py). */
import { blokk } from './blokk.js?v=7';
import { BLOKKER } from './tegninger.js?v=8';
import { fold } from './fold.js?v=1';
const BILDER = '/assets/geography/landform-exercises/practice-figures/', FARGE = d => d < 70 ? '#e0a400' : d < 300 ? '#e8641b' : '#a62bbd';
let snitt; const hentSnitt = () => snitt ??= fetch(new URL('data/snitt.json?v=1', import.meta.url)).then(r => r.json());
const svg = (h, alt, inni) => `<svg viewBox="0 0 360 ${h}" role="img" aria-label="${alt}">${inni}</svg>`;
const T = (x, y, t, k = '', a = 'start') => `<text x="${x}" y="${y}" class="${k}" text-anchor="${a}">${t}</text>`;
const pil = (x1, y1, x2, y2, f = '#1b3244', b = 2.4) => { const a = Math.atan2(y2 - y1, x2 - x1), s = 4 + b * 2, c = Math.cos(a), n = Math.sin(a), X = x2 - c * s * .8, Y = y2 - n * s * .8; return `<path d="M${x1} ${y1}L${X.toFixed(1)} ${Y.toFixed(1)}" stroke="${f}" stroke-width="${b}"/><path d="M${x2} ${y2}L${(x2 - c * s + n * s * .55).toFixed(1)} ${(y2 - n * s - c * s * .55).toFixed(1)}L${(x2 - c * s - n * s * .55).toFixed(1)} ${(y2 - n * s + c * s * .55).toFixed(1)}z" fill="${f}"/>`; };
const HAV = '#8cc4e6';

function tegnSnitt(d, navn) {
  const B = 360, X = x => 34 + x / d.km * (B - 44), dyp = Math.max(260, ...d.q.filter((_, i) => i % 3 === 1)), maks = dyp > 420 ? 700 : dyp > 300 ? 450 : 300, topp = 58, hoy = maks > 450 ? 108 : 96, Y = y => topp + y / maks * hoy, P = m => topp - 22 - m / 9000 * 22;
  let s = `<rect width="${B}" height="${topp}" fill="#dcecf6"/><path d="M34 ${topp - 22}H${B - 10}V${topp}H34z" fill="${HAV}"/>`;
  s += `<path d="M34 ${topp + hoy}L${d.h.map((m, i) => X(i / 120 * d.km).toFixed(1) + ' ' + P(m).toFixed(1)).join('L')}L${B - 10} ${topp + hoy}z" fill="#d9c3a5"/>`;
  for (const [i, v] of (maks === 700 ? [0, 100, 300, 500, 700] : maks === 450 ? [0, 100, 200, 300, 400] : [0, 100, 200, 300]).entries()) s += `<path d="M34 ${Y(v)}H${B - 10}" stroke="#1b3244" stroke-opacity="${v === 100 ? .55 : .16}" ${v === 100 ? 'stroke-dasharray="4 3"' : ''}/>` + T(30, Y(v) + 4, v, 'li', 'end');
  // Plata som synker: middeldypet der skjelvene ligger dypest i hver del av snittet.
  const bas = [], n = 14; for (let i = 0; i < n; i++) { const a = d.grop + i * (d.km - d.grop) / n, D = []; for (let k = 0; k < d.q.length; k += 3) if (d.q[k] >= a && d.q[k] < a + (d.km - d.grop) / n) D.push(d.q[k + 1]); D.sort((p, q) => p - q); if (D.length > 2 || D.length && D[0] > 250) { const y = D[Math.floor(D.length * .72)]; if (!bas.length || y > bas.at(-1)[1] + 6) bas.push([a + (d.km - d.grop) / n / 2, y]); } }
  const plate = [[0, 8], [d.grop, 10], ...bas.filter(b => b[1] > 20)], L = plate.map(([x, y]) => X(x).toFixed(1) + ' ' + Y(y).toFixed(1)).join('L');
  s += `<g class="fasit"><path d="M${L}" stroke="#3b6b8f" stroke-opacity=".34" stroke-width="10" fill="none" stroke-linejoin="round"/></g>`;
  for (let k = 0; k < d.q.length; k += 3) s += `<circle cx="${X(d.q[k]).toFixed(1)}" cy="${Y(d.q[k + 1]).toFixed(1)}" r="${(1.1 + Math.max(0, d.q[k + 2] - 50) * .06).toFixed(1)}" fill="${FARGE(d.q[k + 1])}" fill-opacity=".8"/>`;
  const vx = d.v.map(v => v[0]); if (vx.length) { const m = [...vx].sort((a, b) => a - b)[Math.floor(vx.length / 2)], y = P(d.h[Math.round(m / d.km * 120)]); s += `<path d="M${X(m) - 7} ${y + 1}l7 -13 7 13z" fill="#d8261c" stroke="#fff" stroke-width="1.4"/><g class="fasit"><path d="M${X(m)} ${Y(105)}V${y + 5}" stroke="#d8261c" stroke-width="2.6" stroke-dasharray="5 4"/></g>` + T(Math.min(X(m) + 11, 300), Math.max(12, y - 8), 'Vulkaner', ''); }
  s += `<g class="fasit"><path d="M${X(d.grop)} ${topp - 24}V${P(d.h[Math.round(d.grop / d.km * 120)]) - 1}" stroke="#1b3244" stroke-width="1.4"/>${T(Math.max(X(d.grop), 74), topp - 28, 'Dyphavsgrop', '', 'middle')}</g>` + T(34, 12, navn[0], 'li') + T(B - 10, 12, navn[1], 'li', 'end') + T(34, topp + hoy + 15, 'Dybde i km', 'li') + T(B - 10, topp + hoy + 15, Math.round(d.km / 50) * 50 + ' km langs overflaten', 'li', 'end');
  return svg(topp + hoy + 20, 'Tverrsnitt med jordskjelv, dyphavsgrop og vulkaner', s);
}

// Bokstavene står på figuren hele tida, forklaringene (F) kommer med svaret. Hvite piler ligger på mørk grunn.
const M = (x, y, t, a = 'middle') => `<circle cx="${x}" cy="${y - 4}" r="8.5" fill="#fff" stroke="#1b3244" stroke-width="1.4"/>` + T(x, y, t, 'bo', a), F = (...t) => `<g class="fasit">${t.join('')}</g>`, H = (x, y, t, a) => T(x, y, t, 'ha', a), hvit = (a, b, c, d, w = 3.4) => pil(a, b, c, d, 'rgba(20,34,46,.55)', w + 2.2) + pil(a, b, c, d, '#fff', w), strek = (a, b, c, d) => `<path d="M${a} ${b}L${c} ${d}" stroke="#1b3244" stroke-width="1.2"/>`;
const OVER = {
  subduksjon: () => hvit(24, 146, 78, 147) + F(hvit(104, 152, 152, 176), H(14, 180, 'Plata synker'), H(228, 140, 'Stein smelter'), H(120, 40, 'Vulkan') + strek(171, 36, 197, 34)),
  hotspot: () => hvit(150, 95, 84, 95) + M(264, 18, 'A') + M(178, 26, 'B') + M(118, 46, 'C') + M(56, 46, 'D') + F(T(150, 86, 'Plata flytter seg', 'hv', 'middle'), H(222, 154, 'Varmt materiale stiger', 'end'), H(278, 18, 'Yngst'), H(70, 46, 'Eldst')),
  rygg: () => hvit(112, 112, 52, 116) + hvit(212, 112, 272, 116) + M(188, 26, 'A') + M(40, 60, 'B') + F(H(200, 26, 'Ny havbunn'), H(53, 60, 'Eldre havbunn'), H(178, 160, 'Mantelen stiger og smelter')),
  rift: () => hvit(66, 116, 22, 116) + hvit(254, 116, 298, 116) + pil(158, 98, 158, 118, '#1b3244', 2.6) + M(76, 34, 'A') + M(150, 68, 'B') + F(H(88, 34, 'Forkastning'), strek(92, 40, 88, 58), H(158, 132, 'Dalbunnen synker', 'middle')),
  kollisjon: () => hvit(20, 118, 78, 118) + hvit(302, 112, 244, 112) + F(H(250, 34, 'Skorpa foldes', 'start'), H(250, 48, 'og blir tykk', 'start'), H(170, 178, 'Rot av tykk skorpe', 'middle')),
  sokkel: () => M(104, 34, 'A') + M(236, 74, 'B') + M(292, 98, 'C') + F(H(116, 34, 'Kontinentalsokkel, 100–500 m'), H(224, 74, 'Skråning', 'end'), H(280, 98, 'Dyphav', 'end'), H(12, 128, 'Kontinentalskorpe'), H(310, 128, 'Havbunnsskorpe', 'end')),
  sving: () => M(88, 62, 'A') + M(218, 62, 'B') + `<g transform="translate(122 84)"><circle r="6.5" fill="#fff" stroke="#1b3244" stroke-width="1.6"/><circle r="2" fill="#1b3244"/></g>` + F(H(12, 90, 'Fort og dypt'), H(232, 62, 'Sakte og grunt'), H(12, 116, 'Yttersving: graver'), H(310, 116, 'Innersving: legger fra seg', 'end')) + F(''),
  sortering: () => hvit(20, 35, 62, 37, 2.6) + M(42, 82, 'A') + M(170, 92, 'B') + M(300, 92, 'C') + F(H(55, 82, 'Grus og grov sand'), H(183, 92, 'Fin sand'), H(288, 92, 'Leire', 'end')),
  vifte: () => M(112, 118, 'A') + M(292, 134, 'B') + F(H(125, 118, 'Store steiner'), H(279, 134, 'Sand og slam', 'end')),
  breelv: () => H(30, 74, 'Bre', 'middle') + M(168, 40, 'A') + M(262, 92, 'B') + F(H(181, 36, 'Morene: alle'), H(181, 50, 'størrelser blandet'), H(249, 92, 'Sand og grus, sortert', 'end')),
  vannskille: () => [110, 140, 170, 200, 230, 260].map((x, i) => `<path d="M${x} ${10 + i % 2 * 8}l-3 9" stroke="#2b7cb8" stroke-width="2.4" stroke-linecap="round"/>`).join('') + F(`<path d="M164 62L170 58 182 40 190 26 194 8" stroke="#b8322c" stroke-width="3" stroke-dasharray="6 4"/>`, H(206, 24, 'Vannskille'), hvit(118, 98, 72, 122), hvit(238, 96, 288, 116)),
};
const SKY = [[158, 26, 15], [140, 17, 13], [178, 16, 14], [122, 12, 11], [198, 12, 12], [104, 9, 9], [218, 9, 9], [160, 9, 13], [158, 40, 9], [161, 50, 6]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${['#6d6462', '#7d7371', '#5f5755'][i % 3]}"/>`).join('');
const TRINN = {
  kaldera: [['Et rom under vulkanen er fylt med magma'], ['Et voldsomt utbrudd tømmer mye av rommet', `<g opacity=".93">${SKY}</g>`], ['Toppen mister støtten og raser ned. Hullet blir mye bredere enn et krater', hvit(158, 92, 158, 122, 3.4)]],
  kroksjo: [['En stor sving'], ['Halsen mellom to løp blir smal'], ['Elva bryter gjennom, og svingen blir en innsjø']],
  landheving: [['Før istida'], ['Tung is presser landet ned', hvit(236, 60, 236, 92, 4.4)], ['Isen er borte, og landet stiger. Gammel havbunn blir tørt land', hvit(236, 132, 236, 100, 4.4)]],
  fjordsjo: [['Breen graver et dypt basseng. Foran legger den fra seg sand og grus'], ['Breen er borte, og havet fyller fjorden'], ['Landet har hevet seg. Ryggen demmer opp en innsjø', pil(222, 164, 222, 138, '#fff', 4)]],
  tsunami: [['Platene sitter fast. Kanten blir sakte dratt ned', 'Flere hundre år'], ['Kanten slipper og spretter opp. Vannet over løftes', 'Noen minutter'], ['Bølgene brer seg og vokser der det blir grunt', 'Minutter til timer']],
  kvikkleire: [['Leira ble til i saltvann. Positive kanter fester seg til negative sider, som i et korthus'], ['Regnvann har vasket ut saltet. Korthuset står, men holder dårlig sammen'], ['Et støt, og korthuset faller. Flakene flyter i vannet, og leira renner'], ['Etterpå legger flakene seg tettere, og leira blir fast']],
};

// ---------- leirflakene ----------
function leire() {
  const F = [], ion = []; let f = 7; const r = () => (f = f * 16807 % 2147483647) / 2147483647;
  // Trinn 1 og 2: korthus, der kantene står mot midten av sidene på flakene over og under. Trinn 3: fritt svevende. Trinn 4: lagt seg flatt.
  for (let e = 0; e < 4; e++) for (let i = -1; i < 6; i++) { const x = 24 + i * 78 + (e % 2) * 39 + (r() - .5) * 6, y = 148 - e * 56; F.push({ x, y, a: (r() - .5) * 13 }); if (e < 3) for (const s of [-1, 1]) F.push({ x: x + s * (21 + r() * 3), y: y - 28.5, a: s * -(55 + r() * 6) }); }
  const S = F.filter(q => q.x > 8 && q.x < 352 && q.y > -4), n = S.length, K = 6, orden = S.map((_, i) => i).sort((a, b) => (a * 7919 % 101) - (b * 7919 % 101));
  orden.forEach((i, k) => { const q = S[i], kol = k % K, rad = Math.floor(k / K); Object.assign(q, { x3: 34 + kol * 58 + (rad % 2) * 22 + (r() - .5) * 14, y3: 30 + rad * 29 + (r() - .5) * 9, a3: (r() - .5) * 116, x4: 30 + kol * 60 + (rad % 2) * 24 + (r() - .5) * 8, y4: 152 - rad * 14 - r() * 2, a4: (r() - .5) * 13 }); });
  for (const q of S) for (const s of [-1, 1]) if (r() > .3) { const a = q.a * Math.PI / 180, u = (r() - .5) * 34, w = s * 11; ion.push([q.x + Math.cos(a) * u - Math.sin(a) * w, q.y + Math.sin(a) * u + Math.cos(a) * w]); }
  const flak = q => { const t = (x, y, a) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${a.toFixed(0)}deg)`; return `<g class="flak" style="--a:${t(q.x, q.y, q.a)};--c:${t(q.x3, q.y3, q.a3)};--d:${t(q.x4, q.y4, q.a4)};--t:${(r() * .35).toFixed(2)}s"><path d="M-28 -3.6L-24 -7H28L24 -3.6z" fill="#8d9aa6"/><path d="M24 -3.6L28 -7V1.6L24 5z" fill="#56636f"/><rect x="-28" y="-3.6" width="52" height="8.6" rx="1" fill="#6d7b88"/><g class="neg">${[-17, -2, 13].map(x => `<path d="M${x - 3} .8h6"/>`).join('')}</g><g class="pos">${[-28, 26].map(x => `<circle cx="${x}" cy="0" r="4.6"/><path d="M${x - 2.6} 0h5.2M${x} -2.6v5.2"/>`).join('')}</g></g>`; };
  return `<svg viewBox="0 0 360 186" role="img" aria-label="Flak av leire sett i mikroskop"><defs><linearGradient id="lv" x2="0" y2="1"><stop stop-color="#cfe7f2"/><stop offset="1" stop-color="#a9d0e4"/></linearGradient></defs><rect width="360" height="162" fill="url(#lv)"/><g class="ioner">${ion.filter(p => p[1] > 8 && p[1] < 156 && p[0] > 5 && p[0] < 355).map(([x, y], i) => `<g style="--t:${(i % 9) * .05}s"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#fff" stroke="#c79a2b" stroke-width="1.3"/></g>`).join('')}</g>${S.map(flak).join('')}<rect y="162" width="360" height="24" fill="#f4f8fb"/><g transform="translate(10 174)"><circle cx="5" r="4.8" fill="#e0554b"/><path d="M2.4 0h5.2M5 -2.6v5.2" stroke="#fff" stroke-width="1.5"/>${T(14, 4, 'positiv kant', 'li')}<rect x="98" y="-4.6" width="16" height="9" rx="1" fill="#6d7b88"/><path d="M103 0h6" stroke="#fff" stroke-width="1.8"/>${T(119, 4, 'negativ side', 'li')}<circle cx="211" r="4" fill="#fff" stroke="#c79a2b" stroke-width="1.3"/>${T(220, 4, 'salt', 'li')}<rect x="262" y="-5" width="14" height="10" fill="#b5d8e9"/>${T(281, 4, 'vann', 'li')}</g></svg>`;
}

// ---------- larvikitt ----------
/** Sett til true når fotoet ligger i bilder/larvikitt.webp. Da vises fotoet i stedet for tegningen. Testen passer på at de to stemmer. */
export const LARVIKITT_FOTO = false;
// Polert larvikitt: store krystaller uten ordnet form, med mørke mineraler mellom. Hvert krystall har sin egen skråning og skinner bare når lyset kommer fra riktig kant.
const STEIN = `#version 300 es
precision highp float; in vec2 v; out vec4 ut; uniform vec2 uB, uLys;
float h1(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
vec2 h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float sus(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float sky(vec2 p){ return .53 * sus(p) + .27 * sus(p * 2.1 + 7.3) + .13 * sus(p * 4.3 + 1.7) + .07 * sus(p * 8.7 + 4.1); }
void main(){
  // krystallet punktet ligger i, og hvor nær de to neste er
  vec2 p = v * uB, q = p + .10 * (vec2(sky(p * 1.7), sky(p * 1.7 + 31.)) - .5) + .085 * (vec2(sus(p * 7.), sus(p * 7. + 17.)) - .5) + .035 * (vec2(sus(p * 19.), sus(p * 19. + 17.)) - .5), g = floor(q), id, sa; float a = 9., b = 9., c3 = 9.;
  for (int j = -2; j < 3; j++) for (int i = -2; i < 3; i++) { vec2 c = g + vec2(i, j), s = c + .5 + .96 * (h2(c + 3.) - .5), d = q - s; float w = h1(c + 11.) * 3.1416, st = mix(1., 1.75, h1(c + 23.)); vec2 e = vec2(cos(w) * d.x + sin(w) * d.y, -sin(w) * d.x + cos(w) * d.y), f = abs(e) * vec2(1. / st, st * .9);
    float l = mix(length(f), max(f.x * 1.05 + f.y * .42, f.y * 1.16 + f.x * .10), .94) + mix(-.13, .20, h1(c + 31.)) + (h1(c + 41.) < .13 ? .22 : 0.); if (l < a) { c3 = b; b = a; a = l; id = c; sa = e; } else if (l < b) { c3 = b; b = l; } else if (l < c3) c3 = l; }
  float kant = b - a, mork = step(h1(id + 41.), .13), r1 = h1(id + 5.), r2 = h1(id + 7.), r4 = h1(id + 13.), tv = step(.35, r4) * step((r4 - .675) * .5, sa.y), rr = mix(r1, fract(r1 * 7.3 + .37), tv * .6), t = .03 + .34 * r2, o = h1(id + 9.) * 6.2832 + tv * 2.6;
  vec3 V = normalize(vec3(uB * .5 - p, 11.)), n = normalize(vec3(cos(o) * t, sin(o) * t, 1.)); float ring = smoothstep(.10, .55, a + .25 * (sky(p * 3.) - .5)), sone = mix(smoothstep(.28, .60, sky(p * 2.6 + id * 7.7)), mix(ring, 1. - ring, step(.5, r2)), .55);
  float lam = .5 + .5 * sin(sa.y * 170. + 2.2 * sus(sa * 3. + id)), sil = .6 * sus(vec2(sa.x * 2.2 + id.x, sa.y * 74. + id.y)) + .4 * sus(vec2(sa.x * 5. + id.x, sa.y * 21. + id.y)), fin = .5 * sus(p * 40.) + .5 * sus(p * 85.);
  vec3 blaa = mix(vec3(.04, .15, .62), vec3(.16, .42, .92), rr), solv = mix(vec3(.50, .72, 1.), vec3(.80, .88, .96), fract(rr * 3.7)), c = mix(vec3(.020, .026, .038), vec3(.128, .145, .172), pow(rr * .62 + .38 * sone, 1.25)) * (.88 + .16 * sil + .10 * fin);
  for (int i = 0; i < 3; i++) { vec2 l = i == 0 ? ((uLys - .5) * 1.5 + .5) * uB : i == 1 ? uB * vec2(.12, 1.35) : uB * vec2(1.05, -.45); float st = i == 0 ? 1. : .56; vec3 H = normalize(normalize(vec3(l - p, i == 0 ? 3.2 : 4.6)) + V); float d = max(dot(H, n), 0.);
    c += st * (blaa * pow(d, 42.) * (.16 + .78 * sone) * (.84 + .12 * lam + .18 * sil) + solv * pow(d, 210.) * (.20 + 1.15 * sone) * (.84 + .12 * lam + .20 * sil) + vec3(.05, .048, .046) * pow(max(H.z, 0.), 700.)); }
  c *= 1. - .22 * smoothstep(.90, 1., sus(vec2(sa.y * 30. + id.x, sa.x * 1.3 + id.y))); float k = smoothstep(0., .012, kant), m = max(mork * (.5 + .5 * k), smoothstep(.125, .085, c3 - a + .10 * (sky(p * 4.) - .42)) * smoothstep(.47, .53, sky(p * 1.1 + 50.)));
  c = mix(c, vec3(.008, .010, .010) + vec3(.022, .026, .022) * fin + vec3(.011, .015, .015) * smoothstep(.55, .9, sus(sa * vec2(2., 18.) + 9.)), m * .96) * (1. - .20 * smoothstep(.012, 0., kant) * (1. - m));
  c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); ut = vec4(pow(clamp(c * 1.08, 0., 1.), vec3(1. / 2.2)), 1.);
}`;
const STEINTEKST = 'Tegning av polert larvikitt med store krystaller som skinner blått og sølvgrått';
let stein; // lerretet deles av alle figurene, så det bare trengs ett
function polert() {
  if (stein) return stein; const L = document.createElement('canvas'), g = new URLSearchParams(location.search).has('utengl') ? null : L.getContext('webgl2', { alpha: false, antialias: false }); L.setAttribute('role', 'img'); L.setAttribute('aria-label', STEINTEKST); L.tabIndex = 0;
  let U, raf = 0, x = .62, y = .5, t0 = null; const bygg = () => { const P = g.createProgram(); for (const [s, k] of [[g.VERTEX_SHADER, '#version 300 es\nout vec2 v; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(v * 2. - 1., 0., 1.); }'], [g.FRAGMENT_SHADER, STEIN]]) { const q = g.createShader(s); g.shaderSource(q, k); g.compileShader(q); g.attachShader(P, q); } g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return false; g.useProgram(P); U = ['uB', 'uLys'].map(n => g.getUniformLocation(P, n)); return true; };
  if (!g || !bygg()) return Object.assign(document.createElement('img'), { src: new URL('data/larvikitt.webp?v=1', import.meta.url).href, alt: STEINTEKST });
  const tegn = t => {
    raf = 0; const w = L.clientWidth, h = L.clientHeight, D = Math.max(1.5, Math.min(2, devicePixelRatio || 1)); if (!w || !h || g.isContextLost()) return; if (L.width !== Math.round(w * D) || L.height !== Math.round(h * D)) { L.width = Math.round(w * D); L.height = Math.round(h * D); } g.viewport(0, 0, L.width, L.height);
    if (t0 != null) { const u = Math.min(1, (t - (t0 ||= t)) / 4200), e = u * u * (3 - 2 * u); x = .12 + .50 * e; y = .2 + .3 * e; if (u < 1) be(); else t0 = null; }
    const n = w < 420 ? 5 : 6; g.uniform2f(U[0], n * w / h, n); g.uniform2f(U[1], x, 1 - y); g.drawArrays(g.TRIANGLES, 0, 3);
  }, be = () => { raf ||= requestAnimationFrame(tegn); }, flytt = (a, b) => { t0 = null; x = Math.max(0, Math.min(1, a)); y = Math.max(0, Math.min(1, b)); be(); };
  L.addEventListener('pointermove', p => { const r = L.getBoundingClientRect(); flytt((p.clientX - r.left) / r.width, (p.clientY - r.top) / r.height); }); L.addEventListener('pointerdown', p => L.setPointerCapture(p.pointerId));
  L.addEventListener('keydown', p => { const d = { ArrowLeft: [-.06, 0], ArrowRight: [.06, 0], ArrowUp: [0, -.08], ArrowDown: [0, .08] }[p.key]; if (d) { p.preventDefault(); flytt(x + d[0], y + d[1]); } });
  L.addEventListener('webglcontextlost', p => p.preventDefault()); L.addEventListener('webglcontextrestored', () => bygg() && be()); new ResizeObserver(be).observe(L);
  L.film = () => { if (!rolig.matches) t0 = 0; be(); }; return stein = L; // film: lyset går én gang over steinen av seg selv
}
function larvikitt(e) {
  const S = document.createElement('div'), p = document.createElement('p'), T = LARVIKITT_FOTO ? Object.assign(document.createElement('img'), { src: new URL('bilder/larvikitt.webp?v=1', import.meta.url).href, alt: 'Et stykke larvikitt med store krystaller som skinner blått' }) : polert(); S.className = 'stein'; p.className = 'steinfot'; S.append(T); e.append(S, p);
  p.innerHTML = (LARVIKITT_FOTO ? 'Larvikitt. ' : 'Tegning av larvikitt. ') + 'Krystallene er ofte så store som en tommelnegl. ' + (LARVIKITT_FOTO ? 'Foto: <a href="https://snl.no/larvikitt" target="_blank" rel="noopener">Norges geologiske undersøkelse (NGU), NLOD</a>' : T.film ? 'Flytt lyset over steinen.' : ''); T.film?.();
}

// ---------- visning ----------
const rolig = globalThis.matchMedia?.('(prefers-reduced-motion:reduce)') || { matches: false }, ALT = { subduksjon: 'Snitt der en havbunnsplate synker ned under en annen plate og gir vulkaner', kaldera: 'Snitt gjennom en vulkan før, under og etter at toppen raste ned', hotspot: 'Plate som glir over et hotspot', rygg: 'Snitt gjennom en midthavsrygg', rift: 'Snitt gjennom en riftdal', kollisjon: 'To kontinenter kolliderer', sokkel: 'Snitt fra land og ut i dyphavet', sving: 'Snitt på tvers av en elvesving. Vannet renner mot deg', sortering: 'Snitt der en elv møter havet', vifte: 'Snitt gjennom en vifte ved foten av et fjell', breelv: 'Snitt gjennom en bre, en morene og sletta foran', vannskille: 'Fjellrygg med elver på begge sider', kroksjo: 'Tre trinn i en elvesving', landheving: 'Landet før, under og etter istida', fjordsjo: 'Tre trinn fra bre til innsjø', tsunami: 'Plategrense før, under og etter et stort jordskjelv' };
const lerret = (s, skala = 2) => { const c = document.createElement('canvas'); c.style.aspectRatio = `360/${s.h}`; const b = blokk(c, s, skala); return { c, b }; };
const lagp = (h, navn, inni) => { const m = document.createElement('template'); m.innerHTML = svg(h, ALT[navn], inni); return m.content.firstChild; };
const iFred = f => (window.requestIdleCallback || (g => setTimeout(g, 60)))(f, { timeout: 500 });
function enkel(e, navn) {
  const F = [BLOKKER[navn]].flat().map(f => typeof f === 'function' ? f : () => f), s = F[0](), ramme = document.createElement('div'); ramme.className = 'blokk'; ramme.style.aspectRatio = `360/${s.h}`; ramme.append(lagp(s.h, navn, OVER[navn]())); e.append(ramme);
  iFred(() => { ramme.prepend(lerret(s).c); if (F[1]) iFred(() => { const c = lerret(F[1]()).c; c.classList.add('fasit'); ramme.firstChild.after(c); }); });
}
function trinnvis(e, navn) {
  const T3 = TRINN[navn], ramme = document.createElement('div'), rad = document.createElement('div'), knapper = document.createElement('span'), tekst = document.createElement('p'); ramme.className = 'blokk'; rad.className = 'trinn'; knapper.setAttribute('role', 'group'); knapper.setAttribute('aria-label', 'Trinn'); tekst.className = 'fasit'; rad.append(knapper, tekst); e.append(ramme, rad);
  let vis, ur, nå = -1; const gaa = (i, selv) => { clearTimeout(ur); nå = i; e.dataset.trinn = i + 1; [...knapper.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); tekst.textContent = T3[i][0]; vis(i); if (!selv && i < T3.length - 1 && !rolig.matches) ur = setTimeout(() => e.isConnected && gaa(i + 1), navn === 'tsunami' ? [3900, 1500][i] : 2600); };
  T3.forEach((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; b.addEventListener('click', () => gaa(i, true)); knapper.append(b); });
  if (navn === 'kvikkleire') { ramme.innerHTML = leire(); vis = () => {}; }
  else if (navn === 'tsunami') {
    const s = BLOKKER.tsunami, { c, b } = lerret(s, devicePixelRatio > 1 ? 1.6 : 1.25), o = lagp(s.h, navn, hvit(16, 131, 64, 131) + '<path class="las" d="M118 121C140 128 170 141 196 158" stroke="#e8402c" stroke-width="3.6" stroke-dasharray="7 5"/><g class="opp">' + hvit(140, 78, 140, 52, 3) + '</g>' + T(352, 170, '', 'ha tid', 'end')); ramme.append(c, o); const tid = o.querySelector('.tid'), fra = [0, .42, .5], til = [.42, .5, .93], ms = [3600, 1300, 4300]; let k;
    vis = i => { cancelAnimationFrame(k); tid.textContent = T3[i][1]; if (rolig.matches) return b.tegn([.41, .47, .8][i], true); const t0 = performance.now(), steg = n => { if (!c.isConnected && n - t0 > 400) return; const u = Math.min(1, (n - t0) / ms[i]), t = fra[i] + (til[i] - fra[i]) * u; b.tegn(t, t < .73); if (u < 1) k = requestAnimationFrame(steg); }; k = requestAnimationFrame(steg); };
  } else {
    const F = BLOKKER[navn], bilder = [], s = F[0](), lag = i => bilder[i] ||= (() => { const s = F[i](), d = document.createElement('div'); d.className = 'bilde'; d.append(lerret(s).c, lagp(s.h, navn, T3[i][1] || '')); ramme.append(d); return d; })(); ramme.style.aspectRatio = `360/${s.h}`; iFred(() => { lag(0); vis(nå); iFred(() => { lag(1); iFred(() => { lag(2); vis(nå); }); }); });
    vis = i => { if (bilder[0]) lag(i); bilder.forEach((d, k) => d?.classList.toggle('paa', k === i)); };
  }
  gaa(0);
}

export function figur(f) {
  const e = document.createElement('figure'); e.className = 'fig';
  if (f.startsWith('snitt:')) { const [, k, a = 'Havet', b = 'Land'] = f.split(':'); e.innerHTML = '<svg viewBox="0 0 360 186"></svg>'; hentSnitt().then(s => { e.innerHTML = tegnSnitt(s[k], [a, b]); }).catch(() => e.remove()); }
  else if (f.startsWith('fold:')) { e.dataset.fig = f.replaceAll(':', '-'); fold(e, f); }
  else if (f === 'larvikitt') { e.dataset.fig = f; larvikitt(e); }
  else if (f.includes('.')) { const [fil, alt = ''] = f.split('|'); e.innerHTML = `<img src="${BILDER + fil}" alt="${alt}">`; }
  else { e.dataset.fig = f; (TRINN[f] ? trinnvis : enkel)(e, f); }
  return e;
}
export const FIGURER = [...Object.keys(OVER), ...Object.keys(TRINN), 'fold', 'larvikitt'];
