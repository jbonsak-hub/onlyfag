/* Kloden i «Norges geologiske historie»: hvor landene lå fra 550 millioner år siden til i dag.
   Hver plate er et stykke av dagens jord som dreies tilbake dit det lå (Zahirovic mfl. 2022, før 430 egne baner etter publiserte breddegrader, se scripts/norgeshistorie/klode_rot.py).
   Kystlinjene er dagens, så landene kan kjennes igjen. Fjell, planter, ørken og is følger tida.
   K.tegn({ ma, lat, lon, cx, cy, R, bak, norge, lys, is, ekvator }) tegner ett bilde. Ingenting tegnes ellers. Navn settes av den som bruker kloden, med K.pro og lista NAVN. */
const RAD = Math.PI / 180, klem = (v, a, b) => Math.max(a, Math.min(b, v)), mykt = (a, b, v) => { v = klem((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, her = f => new URL('data/' + f, import.meta.url), fortid = f => new URL('../fortid/data/' + f, import.meta.url);
/** bal Baltika (Norge, Sverige, Finland, Russland), sko Skottland, ava Avalonia (England, Nord-Tyskland), gro Grønland, lau Nord-Amerika, sib Sibir, afr Afrika, sam Sør-Amerika, ant Antarktis, aus Australia … */
export const PLATER = 'bal sko ava gro lau flo alk kar ibe fra ita tyr ira sib kaz mon tar nki jap ski ido sbm tib lha ind ara afr mad sam ant aus nze'.split(' ');
export const ELDST = 550; const STEG = 5, ANT = ELDST / STEG + 1;
export const vek = (lon, lat) => { const a = lat * RAD, b = lon * RAD, c = Math.cos(a); return [c * Math.cos(b), c * Math.sin(b), Math.sin(a)]; };

// ---- rotasjonene ----
let Q = null, poler;
export const hentPoler = () => poler ??= fetch(her('klode-rot.bin?v=1')).then(r => { if (!r.ok) throw Error('Platene kunne ikke hentes'); return r.arrayBuffer(); }).then(b => { const a = new Int16Array(b); Q = Float32Array.from(a, x => x / 32767); for (let p = 0; p < PLATER.length; p++) for (let i = 1; i < ANT; i++) { const k = 4 * (p * ANT + i); let s = 0; for (let j = 0; j < 4; j++) s += Q[k + j] * Q[k + j - 4]; if (s < 0) for (let j = 0; j < 4; j++) Q[k + j] *= -1; } }).catch(e => { poler = null; throw e; });
/** Rotasjonen fra dagens plass til plassen for ma millioner år siden, som kvaternion. Myk kurve gjennom punktene, så farten ikke rykker. */
export function rotasjon(plate, ma) {
  const p = typeof plate === 'number' ? plate : PLATER.indexOf(plate); if (!Q || p < 0 || !(ma > 0)) return [1, 0, 0, 0];
  const x = Math.min(ma, ELDST) / STEG, i = Math.min(Math.floor(x), ANT - 2), u = x - i, k = 4 * (p * ANT + i), u2 = u * u, u3 = u2 * u, r = [0, 0, 0, 0];
  for (let j = 0; j < 4; j++) { const b = Q[k + j], c = Q[k + 4 + j], a = i ? Q[k - 4 + j] : 2 * b - c, d = i < ANT - 2 ? Q[k + 8 + j] : 2 * c - b; r[j] = .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (3 * b - a - 3 * c + d) * u3); }
  const l = Math.hypot(...r); return r.map(v => v / l);
}
const vri = ([w, x, y, z], [a, b, c]) => { const p = y * c - z * b + w * a, q = z * a - x * c + w * b, r = x * b - y * a + w * c; return [a + 2 * (y * r - z * q), b + 2 * (z * p - x * r), c + 2 * (x * q - y * p)]; };
/** Hvor et sted lå, som enhetsvektor. Uten plate er lon og lat datidens koordinater. */
export const flytt = (plate, lon, lat, ma) => plate ? vri(rotasjon(plate, ma), vek(lon, lat)) : vek(lon, lat);
export const bredde = v => Math.asin(klem(v[2], -1, 1)) / RAD; export const lengde = v => Math.atan2(v[1], v[0]) / RAD;
/** Hvor midten av Sør-Norge (61° N 9° Ø) lå, og hvor mye landet var vridd: grader med klokka i forhold til i dag. */
export function norge(ma) { const q = rotasjon('bal', ma), p = vri(q, vek(9, 61)), n = vri(q, vek(9, 61.5)), d = p[0] * n[0] + p[1] * n[1] + p[2] * n[2], e = Math.hypot(p[0], p[1]) || 1, ost = [-p[1] / e, p[0] / e], t = n.map((x, i) => x - d * p[i]), o = t[0] * ost[0] + t[1] * ost[1]; return { lat: bredde(p), lon: lengde(p), vinkel: Math.atan2(o, t[2] / e) / RAD }; }
const matrise = ([w, x, y, z]) => [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y), 2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x), 2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)]; // kolonnevis
const gang = (A, B, T = 0) => { const r = new Float32Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[3 * j + i] = T ? A[3 * i] * B[3 * j] + A[3 * i + 1] * B[3 * j + 1] + A[3 * i + 2] * B[3 * j + 2] : A[i] * B[3 * j] + A[3 + i] * B[3 * j + 1] + A[6 + i] * B[3 * j + 2]; return r; }; // A·B eller Aᵀ·B

// ---- skyggere ----
const FELLES = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D;
uniform vec2 uC; uniform float uR, uT, uLys, uLiten, uDekk; uniform mat3 uM; uniform sampler3D uSus; const vec3 SOL = vec3(-.47, .46, .753); out vec4 ut;
vec3 lin(vec3 c){ return c * c * (c * .305 + .682) + c * .0125; }
vec3 kule(out float kant, out float r){ vec2 p = (gl_FragCoord.xy - uC) / uR; r = length(p); kant = clamp((1. - r) * uR + .5, 0., 1.); p *= min(1., .9995 / max(r, 1e-5)); return vec3(p, sqrt(max(0., 1. - dot(p, p)))); }
vec4 sus(vec3 p){ return texture(uSus, p); }
float ru(vec3 p){ return .52 * sus(p).r + .27 * sus(p * 2.07 + .31).r + .14 * sus(p * 4.3 + .67).r + .07 * sus(p * 8.9 + .13).r; }
vec3 film(vec3 c){ c *= 1.18; c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
// Sollys med myk skyggeside. a: fargen på bakken, m: lys og skygge i terrenget
vec3 sol(vec3 a, vec3 N, float m){ float d = dot(N, SOL), s = smoothstep(-.16, .5, d) * (.42 + .58 * max(d, 0.)), w = smoothstep(.34, -.02, d); vec3 lys = mix(vec3(1.36, 1.30, 1.18), vec3(1.5, .92, .55), w * .75) * s * 1.28; vec3 natt = vec3(.045, .075, .135) * (1. + uLiten * .7); return a * (mix(vec3(.95), lys, uLys) * m + natt * mix(1., .6 + .4 * m, .5)); }
vec3 hav(float d, vec3 n, vec3 N){ float k = .5 * sus(n * 1.3).r + .5 * sus(n * 3.1 + .4).r - .5; vec3 c = mix(lin(vec3(.47, .80, .80)), lin(vec3(.25, .62, .74)), smoothstep(0., 160., d)); c = mix(c, lin(vec3(.11, .42, .63)), smoothstep(120., 1100., d)); c = mix(c, lin(vec3(.055, .265, .49)), smoothstep(900., 3000., d)); c = mix(c, lin(vec3(.035, .175, .375)), smoothstep(2600., 5600., d)); return c * (1. + k * .34); }
vec3 glans(vec3 N){ vec3 h = normalize(SOL + vec3(0, 0, 1)); float d = max(dot(N, h), 0.); return vec3(.72, .88, 1.) * (.016 * pow(d, 50.) + .020 * pow(d, 9.)) * uLys * (1. - uLiten); }
`;
const VS = `#version 300 es
in vec3 p; uniform mat3 uS; uniform vec4 uP; void main(){ vec3 q = uS * p; gl_Position = vec4(q.xy * uP.xy + uP.zw, 0., 1.); }`;
const VS_FLATE = `#version 300 es
uniform float uZ; void main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., uZ, 1.); }`;
const FS_HAV = FELLES + `void main(){ float kant, r; vec3 N = kule(kant, r); if (kant <= 0.) discard; vec3 n = uM * N; ut = vec4(film(sol(hav(6000., n, N), N, 1.) + glans(N)), 1.) * kant * uDekk; }`;
const FS_LAND = FELLES + `uniform mat3 uV; uniform vec4 uQ[33]; uniform int uId; uniform float uLod, uIs, uVeg, uTorr, uSor; uniform sampler2D uHoyde, uSkygge, uPlate, uF0, uF1;
vec3 dreid(vec4 q, vec3 v){ return v + 2. * cross(q.yzw, cross(q.yzw, v) + q.x * v); }
float meter(float k){ k = (k * 255. - 128.) / 127.; return k * abs(k) * 6000.; }
// Havbunnen utenfor en kyst: e er avstanden innover land i km
float kant_(float e){ return e < 0. ? mix(-120., -6300., smoothstep(-20., -150., e)) + e * 2. : 25. + e * 26.; }
// Fjellkjedene fra gammel tid: rygger på langs. q.x går langs kjeden og q.y på tvers, i jordradier
float rygger(vec2 q){ q.y += .06 * (sus(vec3(q * 3.1, .37)).r - .5); float a = 1. - abs(2. * sus(vec3(q.x * 2.3, q.y * 7.2, .11)).r - 1.), b = 1. - abs(2. * sus(vec3(q.x * 6.1 + .4, q.y * 15., .61)).r - 1.), c = sus(vec3(q.x * 15., q.y * 27., .83)).r; return a * .58 + b * .3 * (.35 + a) + c * .14; }
void main(){
  float kant, r; vec3 N = kule(kant, r); if (kant <= 0.) discard; vec3 v = uV * N, n = uM * N; vec2 uv = vec2(atan(v.y, v.x) * .15915494 + .5, .5 - asin(clamp(v.z, -1., 1.)) * .31830989);
  vec3 pl = textureLod(uPlate, uv, 0.).rgb; ivec2 id = ivec2(pl.rg * 255. + .5); vec4 f = textureLod(uF0, uv, 0.), g = textureLod(uF1, uv, 0.); float inni = f.r * 212.; if (id.r != uId) { if (id.g != uId) discard; inni = -inni; } if (inni < -70.) discard;
  int annen = id.r == uId ? id.g : id.r; float lod = uLod - .5 * log2(max(N.z, .08)) * .6, k = textureLod(uHoyde, uv, lod).r, h = meter(k), s = textureLod(uSkygge, uv, lod).r, stor = ru(v * .62 + .17), st = ru(v * 2.3), sf = ru(v * 7. + .2);
  // Der to plater har glidd fra hverandre midt på land, får kanten en egen sokkel
  if (annen > 0) { float av = length(dreid(uQ[uId], v) - dreid(uQ[annen], v)) * 6371.; h = mix(h, min(h, kant_(inni - 62. + ((st - .5) * 460. + (sf - .5) * 260.) * (1. - smoothstep(150., 205., inni)))), smoothstep(90., 320., av)); }
  // Land som er yngre enn dette, finnes ikke ennå
  h = mix(h, min(h, kant_((g.r * 255. - 128.) / .6)), smoothstep(pl.b * 765., pl.b * 765. + 12., uT));
  if (h < -5900.) discard;
  // Sokkel som var land mellom kontinentene før de gled fra hverandre
  float lt = g.g * 561., lf = g.b * 561., torr = smoothstep(lt * .9, lt * 1.06, uT) * smoothstep(lf + 6., lf - 10., uT) * step(g.g, .97); if (h < 0.) h = mix(h, 60. + 120. * st, torr * smoothstep(-5200., -2600., h));
  h += uIs * 115. * step(h, 0.);
  // Terrenget: dagens fjell så lenge de har stått der, eldre fjellkjeder i sin tid
  float alder = f.g * 561., naa = 1. - smoothstep(alder * .45, alder * 1.15, uT), kal = f.b * smoothstep(436., 418., uT) * (1. - .85 * smoothstep(400., 352., uT)), var = f.a * smoothstep(338., 316., uT) * (1. - .8 * smoothstep(285., 235., uT)), rel = clamp(naa, 0., 1.), kjede = smoothstep(.3, .95, max(kal, var) + (st - .5) * 1.1 + (sf - .5) * .7) * (1. - rel);
  vec3 gr = (sus(v * 1.9 + .5).gba - .5) * .9 + (sus(v * 4.6).gba - .5) * .62 + (sus(v * 10. + .3).gba - .5) * .4, Ls = uV * SOL; gr -= v * dot(gr, v); float rygg = 0., lysk = 1.;
  if (kjede > .01) { float lo = atan(v.y, v.x), cl = max(length(v.xy), .05), vi = uId == 5 ? .62 : uId == 4 ? 1.5 : uId == 1 && lo > .7 ? 1.75 : uId < 3 ? 1.1 : .2; lo -= uId == 5 ? -1.25 : uId == 4 ? -.38 : uId == 1 ? (lo > .7 ? 1.05 : .25) : uId == 14 || uId == 15 ? 1.3 : 0.; vec3 ost = vec3(-v.y, v.x, 0.) / cl, nord = cross(v, ost); mat2 D = mat2(cos(vi), -sin(vi), sin(vi), cos(vi)); vec2 q = D * vec2(lo * cl, asin(v.z)), l = D * vec2(dot(Ls, ost), dot(Ls, nord)) * .012; rygg = rygger(q); lysk = clamp(.97 + (rygg - rygger(q + l)) * 2.3 * (1. - uLiten * .5), .5, 1.38); }
  float aas = .35 + .65 * smoothstep(.44, .62, stor), demp = 1. - uLiten * .6, hoy = max(0., h) * rel + (1. - rel) * (80. + 420. * st * st) + kjede * (500. + 6700. * rygg * rygg);
  float m = mix(1. - dot(gr, Ls) * .62 * aas * demp + clamp(s - .5, -.07, .07) * 1.1, .12 + s * 1.76, rel); m = mix(m, lysk, kjede); float land = smoothstep(-3., 3., h); if (h < 0.) m = mix(1., m, .25 * smoothstep(-400., 0., h));
  // Klima etter breddegraden på den tida, med ujevne overganger og litt mer regn ved kysten
  float la = abs(asin(clamp(n.z, -1., 1.))) * 57.29578, lk = la + 44. * (stor - .5) + 15. * (st - .5), naer = smoothstep(500., 30., h) * .5 + .5 * smoothstep(210., 60., abs(inni)), vaat = clamp(max(exp(-pow(lk / 13., 2.)) * (1. - uTorr), smoothstep(33., 52., lk) * (1. - .55 * uTorr)) + (naer - .35) * .22 * (1. - smoothstep(22., 30., abs(la - 24.) + 22. * step(24., la) * 0.)), 0., 1.), kald = smoothstep(56., 74., lk);
  vec3 stein = mix(lin(vec3(.60, .49, .39)), lin(vec3(.70, .52, .38)), smoothstep(.38, .6, st)); stein = mix(stein, lin(vec3(.50, .455, .42)), smoothstep(.5, .66, stor) * .75); stein = mix(stein, lin(vec3(.745, .62, .47)), smoothstep(.52, .7, sf) * .5);
  vec3 sand = mix(lin(vec3(.86, .74, .55)), lin(vec3(.80, .64, .45)), smoothstep(.38, .62, st)); sand = mix(sand, lin(vec3(.73, .51, .35)), smoothstep(.44, .62, stor) * .8); sand = mix(sand, lin(vec3(.60, .47, .36)), smoothstep(.54, .74, sf) * .28);
  vec3 steppe = mix(lin(vec3(.66, .61, .39)), lin(vec3(.53, .55, .31)), smoothstep(.4, .6, sf)), skog = mix(lin(vec3(.145, .30, .135)), lin(vec3(.235, .385, .18)), smoothstep(.38, .62, st)) * (.82 + .36 * sf), tundra = mix(lin(vec3(.52, .50, .38)), lin(vec3(.43, .45, .37)), smoothstep(.4, .6, st));
  vec3 gront = mix(mix(sand, steppe, smoothstep(.1, .42, vaat)), skog, smoothstep(.34, .8, vaat)); gront = mix(gront, tundra, kald); vec3 bakke = mix(mix(stein, sand, .3 * (1. - vaat)), gront, uVeg); bakke = mix(bakke, mix(stein, lin(vec3(.50, .44, .39)), .6), max(smoothstep(900., 3200., hoy) * .8 * rel, kjede * mix(.3, .9, smoothstep(.3, .75, rygg))));
  // Snø og is
  float lin_ = mix(5200., 700., pow(la / 90., 1.35)) + 1100. * smoothstep(3., 34., uT) * smoothstep(330., 300., uT), sno = smoothstep(lin_, lin_ + 800., hoy) * max(rel, kjede) * .92; if (uId == 30) sno = max(sno, 1. - smoothstep(32.5, 35.5, uT)); if (uId == 4) sno = max(sno, (1. - smoothstep(2.5, 3.6, uT)) * smoothstep(8., 60., h)); sno = max(sno, smoothstep(uSor - 2., uSor + 2., -asin(clamp(n.z, -1., 1.)) * 57.29578 + 14. * (st - .5) + 9. * (sf - .5))); float isk = g.a > .02 ? max(.0, g.a + (st - .5) * .5 + (sf - .5) * .28) : 0.; sno = max(sno, smoothstep(.985 - uIs * .93, 1.03 - uIs * .93, isk) * step(.01, uIs)); land = max(land, sno * step(.02, isk) * step(.01, uIs));
  bakke = mix(bakke, vec3(.80, .87, .93), sno); m = mix(m, mix(1., m, .45), sno);
  vec3 c_ = mix(hav(max(0., -h), n, N), bakke, land); c_ = sol(c_, N, m) + glans(N) * (1. - land); ut = vec4(film(c_), 1.) * kant * uDekk; gl_FragDepth = clamp(.5 - h / 16000., .02, .97);
}`;
const FS_LUFT = FELLES + `uniform float uEkv, uRing, uDpr, uNorge; uniform vec3 uNo; uniform mat3 uVb; uniform sampler2D uKart;
void main(){
  vec2 q = (gl_FragCoord.xy - uC) / uR; float r = length(q), kant = clamp((1. - r) * uR + .5, 0., 1.); vec3 N = vec3(q * min(1., .9995 / max(r, 1e-5)), 0.); N.z = sqrt(max(0., 1. - dot(N.xy, N.xy))); float d = dot(N, SOL), dag = mix(1., smoothstep(-.28, .42, d), uLys); vec4 c = vec4(0);
  if (kant > 0.) {
    vec3 n = uM * N; float f = 1. - N.z, t = (.06 + .22 * pow(f, 1.7) + .62 * pow(f, 5.)) * dag; c = vec4(mix(vec3(.26, .52, .92), vec3(.62, .83, 1.), pow(f, 4.)) * t, t * .8);
    float e = abs(n.z) * uR / max(length(vec2(length((uM * vec3(1, 0, 0)).z), (uM * vec3(0, 1, 0)).z)), .05), b = (.55 + .35 * uLiten) * uDpr, lo = atan(n.y, n.x) * 57.29578, st = fract(lo / mix(5., 15., uLiten)), a = smoothstep(b + .8, b - .2, e) * smoothstep(0., .06, st) * smoothstep(.62, .56, st) * uEkv * (.45 + .4 * dag) * smoothstep(0., .25, N.z); c = mix(c, vec4(1., .98, .92, 1.), a * .8);
    // Norge i rødt med lys kant, alltid øverst
    vec3 v = uVb * N; vec2 k = vec2(dot(v, vec3(-.292372, .956305, 0.)), dot(v, vec3(-.892787, -.272953, .358368))) / .2216; if (dot(v, vec3(.342709, .104777, .933580)) > .9 && max(abs(k.x), abs(k.y)) < 1.) { float s = (texture(uKart, k * vec2(.5, -.5) + .5).r - .5) * .04 * uR, w = min(1.7 * uDpr, .014 * uR); c = mix(c, vec4(mix(vec3(1., .96, .88), vec3(1., .294, .227) * mix(.86, 1., dag), smoothstep(-.5, .5, s)), 1.), smoothstep(-w - .5, -w + .5, s) * uNorge * (1. - uLiten)); }
    c *= kant;
  }
  float ut1 = max(0., r - 1.) * uR, br = mix(.055 * uR, .07 * uR + 1.5 * uDpr, uLiten), g = (1. - kant) * exp(-ut1 / br * 1.9) * mix(.16, .85, smoothstep(-.5, .75, d)); c += vec4(vec3(.30, .58, 1.) * g, g * .55);
  // Liten klode: prikk med ring
  float p = length(q - uNo.xy) * uR / uDpr, v1 = uRing * smoothstep(0., .15, uNo.z); c = mix(c, vec4(.03, .07, .12, 1.), smoothstep(8.2, 6.2, p) * .6 * v1); c = mix(c, vec4(1., .97, .92, 1.), smoothstep(6.5, 5.6, p) * v1); c = mix(c, vec4(1., .294, .227, 1.), smoothstep(4.6, 3.7, p) * v1);
  ut = c * uDekk;
}`;
const FS_ROM = `#version 300 es
precision highp float; uniform vec2 uS; uniform float uA, uDpr; out vec4 ut;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){ vec2 p = gl_FragCoord.xy / uDpr; vec3 c = mix(vec3(.018, .030, .060), vec3(.030, .058, .105), smoothstep(0., 1., gl_FragCoord.y / uS.y)); for (int k = 0; k < 2; k++) { float s = k == 0 ? 26. : 61.; vec2 g = p / s, i = floor(g), f = fract(g) - .5; float a = h(i + float(k) * 7.); if (a > .62) { vec2 o = (vec2(h(i + 3.1), h(i + 9.7)) - .5) * .7; float l = length(f - o) * s, b = pow(fract(a * 57.3), 3.); c += mix(vec3(.75, .85, 1.), vec3(1., .9, .75), fract(a * 91.)) * (.12 + .88 * b) * smoothstep(.5 + b * .9, .1, l) * .85; } } c += (h(gl_FragCoord.xy) - .5) / 255.; ut = vec4(c, 1.) * uA; }`;
const FS_PAKK = `#version 300 es
precision highp float; uniform sampler2D uB; uniform vec2 uS; out vec4 ut; void main(){ ut = vec4(texture(uB, vec2(gl_FragCoord.x / uS.x, gl_FragCoord.y / uS.y)).r); }`;

// ---- data til skjermkortet ----
const bilde = async u => { const r = await fetch(u); if (!r.ok) throw Error('Kartene kunne ikke hentes'); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); };
let filer; const hent = () => filer ??= Promise.all([hentPoler(), bilde(fortid('hoyde.webp?v=1')), bilde(fortid('skygge.webp?v=1')), bilde(her('klode-plate.webp?v=1')), bilde(her('klode-felt.webp?v=1')), bilde(her('klode-norge.webp?v=1'))]).catch(e => { filer = null; throw e; });
/** Romlig støy som går rundt uten skjøt: verdien og hvor bratt den er i hver retning. */
function stoy(n = 32) {
  let a = new Float32Array(n ** 3), s = 7; for (let i = 0; i < a.length; i++) { s = s * 16807 % 2147483647; a[i] = s / 2147483647; } const I = (x, y, z) => (x & n - 1) + n * ((y & n - 1) + n * (z & n - 1));
  for (const [dx, dy, dz] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { const b = new Float32Array(a.length); for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) b[I(x, y, z)] = .5 * a[I(x, y, z)] + .25 * (a[I(x + dx, y + dy, z + dz)] + a[I(x - dx, y - dy, z - dz)]); a = b; }
  let lo = 1, hi = 0; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } const sp = .82 * (hi - lo), m = (hi + lo) / 2; a = a.map(v => klem((v - m) / sp + .5, 0, 1)); const u = new Uint8Array(4 * a.length);
  for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = I(x, y, z); u[4 * i] = a[i] * 255; u[4 * i + 1] = klem(128 + 255 * (a[I(x + 1, y, z)] - a[I(x - 1, y, z)]), 0, 255); u[4 * i + 2] = klem(128 + 255 * (a[I(x, y + 1, z)] - a[I(x, y - 1, z)]), 0, 255); u[4 * i + 3] = klem(128 + 255 * (a[I(x, y, z + 1)] - a[I(x, y, z - 1)]), 0, 255); }
  return u;
}
const ROM = 5; // grader per rute i nettet som dekker hver plate
/** Rutene hver plate ligger i (med en rute ekstra rundt), som trekanter på kula. */
function nett(plate) {
  const W = 720, H = 360, c = new OffscreenCanvas(W, H), k = c.getContext('2d', { willReadFrequently: true }); k.imageSmoothingEnabled = false; k.drawImage(plate, 0, 0, W, H); const d = k.getImageData(0, 0, W, H).data, nx = 360 / ROM, ny = 180 / ROM, paa = Array.from({ length: PLATER.length }, () => new Uint8Array(nx * ny)), r = W / nx;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = 4 * (y * W + x), i = Math.floor(y / r) * nx + Math.floor(x / r); for (const p of [d[o], d[o + 1]]) if (p) paa[p - 1][i] = 1; }
  const punkt = [], idx = [], del = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) punkt.push(...vek(i * ROM - 180, 90 - j * ROM).map(v => v * 1.0035));
  for (const m of paa) { const fra = idx.length; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let b = 0; for (let a = -1; a < 2 && !b; a++) for (let e = -1; e < 2; e++) if (j + a >= 0 && j + a < ny && m[(j + a) * nx + (i + e + nx) % nx]) { b = 1; break; } if (!b) continue; const q = j * (nx + 1) + i; idx.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); } del.push([fra, idx.length - fra]); }
  return { punkt: new Float32Array(punkt), idx: new Uint16Array(idx), del };
}
// Hvordan planter, tørke og is endrer seg
const serie = P => t => { let i = 0; while (i < P.length - 2 && P[i + 1][0] < t) i++; const [a, x] = P[i], [b, y] = P[i + 1]; return x + (y - x) * klem((t - a) / (b - a), 0, 1); };
const VEG = serie([[0, 1], [355, 1], [375, .7], [400, .3], [430, .08], [455, 0], [550, 0]]), TORR = serie([[0, .22], [100, .18], [180, .4], [215, .68], [255, .8], [285, .5], [305, .18], [340, .12], [400, .3], [550, .3]]), SORIS = serie([[0, 95], [258, 95], [272, 74], [288, 60], [300, 54], [312, 57], [325, 68], [340, 95], [438, 95], [443, 72], [446, 72], [452, 95], [550, 95]]);

/** Hvor kameraet bør se for at Norge og naboene skal ligge fint i bildet. */
export function utsikt(ma) { const n = norge(ma), f = serie([[0, 50], [30, 46], [60, 42], [100, 40], [150, 34], [200, 34], [250, 20], [300, 8], [350, -2], [400, -8], [430, -10], [450, -14], [480, -23], [500, -26], [550, -28]]), d = serie([[0, 2], [60, -4], [150, -8], [250, -6], [350, -4], [420, -8], [450, -10], [480, -16], [500, -18], [550, -14]]); return { lat: f(ma), lon: n.lon + d(ma) }; }
/** Navn som passer til ulike tider: { t, plate, p: [lon, lat], fra, til } */
export const NAVN = [
  { t: 'Baltika', plate: 'bal', p: [37, 57], fra: 550, til: 425 }, { t: 'Laurentia', plate: 'lau', p: [-75, 52], fra: 550, til: 425 }, { t: 'Gondwana', plate: 'afr', p: [-8, 24], fra: 550, til: 330 }, { t: 'Sibir', plate: 'sib', p: [100, 62], fra: 550, til: 260 }, { t: 'Avalonia', plate: 'ava', p: [-1, 52], fra: 478, til: 430 }, { t: 'Iapetushavet', plate: null, p: [-5, -29], fra: 530, til: 462 },
  { t: 'Nord-Amerika', plate: 'lau', p: [-95, 48], fra: 420, til: 0 }, { t: 'Grønland', plate: 'gro', p: [-40, 73], fra: 440, til: 0 }, { t: 'Afrika', plate: 'afr', p: [15, 12], fra: 325, til: 0 }, { t: 'Sør-Amerika', plate: 'sam', p: [-58, -10], fra: 325, til: 0 }, { t: 'Pangea', plate: 'afr', p: [-8, 24], fra: 320, til: 180 }];

const TOM = { borte: true, klar: Promise.resolve(false), tegn() {}, maal() {}, pro: () => [0, 0, false, -1], fjern() {} };
/** Lager kloden i el. Gir et objekt med de samme funksjonene som ikke gjør noe når WebGL2 mangler. */
export async function lagKlode(el) {
  const L = document.createElement('canvas'), valg = { alpha: true, premultipliedAlpha: true, antialias: false, depth: true, stencil: false, powerPreference: 'high-performance' }, gl = new URLSearchParams(location.search).has('utengl') ? null : L.getContext('webgl2', valg); L.setAttribute('aria-hidden', 'true'); L.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  let data; try { data = await hent(); } catch (e) { console.warn(e); } if (!gl || !data) { await hentPoler().catch(() => {}); return { ...TOM }; } el.append(L);
  let P, X, N, W = 0, H = 0, D = 1, siste = null, kam = { lat: 0, lon: 0, cx: 0, cy: 0, R: 0, ma: 0 }, tapt = false;
  const program = (v, f) => { const p = gl.createProgram(), u = {}; for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p)); for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } return { p, u }; };
  const tekstur = (enhet, b, { rgba = 0, naer = 0, mip = 0 } = {}) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + enhet); gl.bindTexture(gl.TEXTURE_2D, t); if (b) gl.texImage2D(gl.TEXTURE_2D, 0, rgba ? gl.RGBA8 : gl.R8, rgba ? gl.RGBA : gl.RED, gl.UNSIGNED_BYTE, b); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, naer ? gl.NEAREST : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : naer ? gl.NEAREST : gl.LINEAR); return t; };
  async function bygg() {
    const [, hoyde, skygge, plate, felt, kart] = data; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.disable(gl.DITHER);
    P = { hav: program(VS_FLATE, FS_HAV), land: program(VS, FS_LAND), luft: program(VS_FLATE, FS_LUFT), rom: program(VS_FLATE, FS_ROM), pakk: program(VS_FLATE, FS_PAKK) };
    N ??= nett(plate); X = gl.createVertexArray(); gl.bindVertexArray(X); const a = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, a); gl.bufferData(gl.ARRAY_BUFFER, N.punkt, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); const i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, N.idx, gl.STATIC_DRAW);
    // Feltene ligger under hverandre i ett bilde og pakkes fire og fire
    const w = felt.width, h = felt.height / 8, fb = gl.createFramebuffer(), lag = await Promise.all([...Array(8).keys()].map(k => createImageBitmap(felt, 0, k * h, w, h, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))), ut = [0, 1].map(k => { const t = tekstur(4 + k, null, { rgba: 1 }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return t; });
    gl.useProgram(P.pakk.p); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE); gl.viewport(0, 0, w, h); gl.uniform2f(P.pakk.u.uS, w, h); gl.uniform1i(P.pakk.u.uB, 7); gl.uniform1f(P.pakk.u.uZ, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); lag.forEach((b, k) => { const t = tekstur(7, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ut[k >> 2], 0); gl.colorMask((k & 3) === 0, (k & 3) === 1, (k & 3) === 2, (k & 3) === 3); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.deleteTexture(t); }); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb);
    tekstur(0, hoyde, { mip: 1 }); tekstur(1, skygge, { mip: 1 }); tekstur(2, plate, { rgba: 1, naer: 1 }); tekstur(6, kart); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, 32, 32, 32, 0, gl.RGBA, gl.UNSIGNED_BYTE, stoy()); gl.generateMipmap(gl.TEXTURE_3D); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const p of [P.hav, P.land, P.luft]) { gl.useProgram(p.p); for (const [n, e] of [['uHoyde', 0], ['uSkygge', 1], ['uPlate', 2], ['uSus', 3], ['uF0', 4], ['uF1', 5], ['uKart', 6]]) if (p.u[n]) gl.uniform1i(p.u[n], e); }
  }
  await bygg(); L.addEventListener('webglcontextlost', e => { e.preventDefault(); tapt = true; }); L.addEventListener('webglcontextrestored', async () => { await bygg(); tapt = false; if (siste) K.tegn(siste); });
  const q = new Float32Array(33 * 4), K = {
    lerret: L, borte: false,
    maal() { const w = el.clientWidth, h = el.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !h || w === W && h === H && d === D) return; W = w; H = h; D = d; L.width = Math.round(W * D); L.height = Math.round(H * D); if (siste) K.tegn(siste); },
    /** Skjermpunktet for et sted på en plate (dagens koordinater), med kameraet fra siste tegn(). Gir [x, y, synlig, dybde]. Uten plate er stedet gitt i datidens koordinater. */
    pro(plate, lon, lat, ma = kam.ma) { const [x, y, z] = flytt(plate, lon, lat, ma), a = kam.lat * RAD, b = kam.lon * RAD, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), f = cb * x + sb * y, d = ca * f + sa * z; return [kam.cx + kam.R * (cb * y - sb * x), kam.cy - kam.R * (ca * z - sa * f), d > .03 && kam.R > 0, d]; },
    tegn(o) {
      if (!W) K.maal(); const { ma = 0, lat = 20, lon = 10, cx = W / 2, cy = H / 2, R = 0, bak = 0, lys = 1, is = 0, ekvator = 1, norge: no = 1, dekk = 1 } = siste = o; kam = { lat, lon, cx, cy, R, ma }; if (tapt || !W) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(X); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE); gl.viewport(0, 0, L.width, L.height); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
      if (bak > 0) { gl.disable(gl.DEPTH_TEST); gl.useProgram(P.rom.p); gl.uniform2f(P.rom.u.uS, L.width, L.height); gl.uniform1f(P.rom.u.uA, bak); gl.uniform1f(P.rom.u.uDpr, D); gl.uniform1f(P.rom.u.uZ, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      if (!(R > .5)) return; const r = R * D, x = cx * D, y = L.height - cy * D, luft = r * 1.2 + 14 * D, x0 = Math.max(0, Math.floor(x - luft)), y0 = Math.max(0, Math.floor(y - luft)), x1 = Math.min(L.width, Math.ceil(x + luft)), y1 = Math.min(L.height, Math.ceil(y + luft)); if (x1 <= x0 || y1 <= y0) return;
      gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, x1 - x0, y1 - y0);
      const a = lat * RAD, b = lon * RAD, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), M = [-sb, cb, 0, -sa * cb, -sa * sb, ca, ca * cb, ca * sb, sa], liten = mykt(150, 75, R), felles = u => { gl.uniform2f(u.uC, x, y); gl.uniform1f(u.uR, r); gl.uniform1f(u.uT, ma); gl.uniform1f(u.uLys, lys); gl.uniform1f(u.uLiten, liten); gl.uniform1f(u.uDekk, dekk); gl.uniformMatrix3fv(u.uM, false, M); };
      // Platene: den høyeste ligger øverst
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); let u = P.land.u; gl.useProgram(P.land.p); felles(u); q.set([1, 0, 0, 0]); const rot = PLATER.map((_, i) => { const k = rotasjon(i, ma); q.set(k, 4 * i + 4); return matrise(k); }); gl.uniform4fv(u.uQ, q); gl.uniform1f(u.uLod, Math.max(0, Math.log2(4096 / (2 * Math.PI * r)) - .35)); gl.uniform1f(u.uIs, is); gl.uniform1f(u.uVeg, VEG(ma)); gl.uniform1f(u.uTorr, TORR(ma)); gl.uniform1f(u.uSor, SORIS(ma)); gl.uniform4f(u.uP, 2 * r / L.width, 2 * r / L.height, 2 * x / L.width - 1, 2 * y / L.height - 1);
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW);
      for (let i = 0; i < PLATER.length; i++) { const [fra, ant] = N.del[i]; if (!ant) continue; gl.uniform1i(u.uId, i + 1); gl.uniformMatrix3fv(u.uV, false, gang(rot[i], M, 1)); gl.uniformMatrix3fv(u.uS, false, gang(M, rot[i], 1)); gl.drawElements(gl.TRIANGLES, ant, gl.UNSIGNED_SHORT, 2 * fra); }
      gl.disable(gl.CULL_FACE); if (bak > 0) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } u = P.hav.u; gl.useProgram(P.hav.p); felles(u); gl.uniform1f(u.uZ, .99); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = P.luft.u; gl.useProgram(P.luft.p); felles(u); { const [vx, vy, vz] = flytt('bal', 11, 64, ma), f = cb * vx + sb * vy; gl.uniform3f(u.uNo, cb * vy - sb * vx, ca * vz - sa * f, ca * f + sa * vz); } gl.uniform1f(u.uRing, liten * no); gl.uniform1f(u.uNorge, no); gl.uniformMatrix3fv(u.uVb, false, gang(rot[0], M, 1)); gl.uniform1f(u.uEkv, ekvator); gl.uniform1f(u.uDpr, D); gl.uniform1f(u.uZ, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    fjern() { L.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); tapt = true; },
  };
  K.maal(); return K;
}
