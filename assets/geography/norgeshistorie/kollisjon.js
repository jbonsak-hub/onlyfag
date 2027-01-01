/* Den kaledonske fjellkjeden: Iapetushavet lukkes, Norge og Grønland kolliderer, skyvedekkene legger seg over landet, og fjellene raser sammen. */
import { Blokk, bl, klem, klokke, myk, ru, rutenett, rygger } from '../blokk3d/blokk.js?v=2';
import { Dotter, soyle } from '../blokk3d/roeyk.js?v=2';
import { fmt } from '../trinn/trinn.js?v=2';
import { engang } from '../trinn/samle.js?v=2';
const mobil = innerWidth < 700, L = 560, B = 340, N = [-L / 2, L / 2, -B, 0, mobil ? 220 : 340, mobil ? 110 : 170];
/* Hele kollisjonen i ett snitt. Grønland ligger til venstre og Norge til høyre.
   xG er kanten av Grønland (der havbunnen synker ned), xN er kanten av Norge, f er hvor langt flakene er skjøvet inn over Norge. */
function hav() {
  const kyst = rutenett((x, z) => 26 * (ru(x * .008 + 2, z * .014) - .5) + 9 * (ru(x * .04, z * .04) - .5), ...N), rg = rutenett((x, z) => rygger(x * .013 + 5, z * .0085), ...N), st = rutenett((x, z) => ru(x * .035, z * .035) - .5, ...N), OY = [[-62, 1], [-188, .8], [-292, .9]];
  const plate = (x, s) => { const d = s.xG - x, n = x - s.xN; let y = n > 0 ? bl(-27, -1.5, myk(-4, 52, n)) : -27; if (d > 0) y -= d * .22 + d * d * .00175; y -= 9 * s.fj * klokke(x, s.xG + 18, 46); return y; }; // toppen av plata som Norge sitter på
  const over = (x, s) => { const d = s.xG - x; return d <= 0 ? -1e4 : bl(bl(-25, -1, myk(20, 74, d)), 4, myk(88, 130, d)); }; // landet på oversiden: Grønland med en rekke vulkanøyer foran
  const fjell = (x, s) => s.fj * (bl(.35, 1, myk(s.xN - 90, s.xN + 30, x)) * klokke(x, bl(s.xN, s.xG, .55), x > bl(s.xN, s.xG, .55) ? 92 : 120));
  const topp = (x, z, s) => { const q = x + kyst(x, z) * (1 - .6 * s.fj), d = s.xG - q; let h = Math.max(plate(q, s), over(q, s)); if (s.fj < 1) for (const [oz, r] of OY) { const a = Math.hypot((d - 62) * 1.05, z - oz); if (a < 70) h = Math.max(h, -26 + 56 * r * Math.exp(-a / 21) * (1 - s.fj) + (a < 4 ? -4 : 0)); } const f = fjell(x, s); return Math.max(h, -26) * (1 - .8 * klem(f * 2)) + f * (26 + 46 * rg(x, z) + 10 * st(x, z)) + 1.6 * st(x, z); };
  const b = new Blokk({ l: L, b: B, dyp: 176, nx: N[4], nz: N[5], topp, ns: 640,
    lagene: [{ a: '#a79c86', b: '#85796a', monster: 'gneis', tett: 1.1 }, { a: '#8e5d4b', b: '#6d4336', monster: 'mantel', kant: 2 }, { a: '#7d8fa0', b: '#5f7084', monster: 'gneis', tett: 1.4 }, { a: '#8f9a86', b: '#6d7a70', monster: 'gneis', tett: 1.4 }, { a: '#3a3b42', b: '#24252b', monster: 'skifer' }, { a: '#b98f83', b: '#8c6a66', monster: 'gneis' }, { a: '#5a6672', b: '#434d58', monster: 'basalt', tett: 1.2 }, { a: '#8e5d4b', b: '#6d4336', monster: 'mantel', kant: 2 }],
    lag(x, s, t, ut) {
      const h = ut[0][0], d = s.xG - x, n = x - s.xN, p = plate(x, s), q = (i, v, u = x) => { ut[i][0] = Math.min(ut[i - 1][0], v); ut[i][1] = u; }, v = Math.max(0, d), flak = s.fj * (12 * myk(s.xN - 130, s.xN - 20, x) * (1 - myk(s.xF - 62, s.xF - 22, x))), flak2 = s.fj * (11 * myk(s.xN - 110, s.xN, x) * (1 - myk(s.xF - 26, s.xF + 6, x))), sl = 2.6 * myk(20, 60, n) * (1 - .35 * s.fj);
      q(1, d > 0 ? bl(h - .5, -38 - 16 * s.fj * klokke(x, s.xG - 60, 90), myk(0, 78, v)) : h, x - s.xG); ut[1][0] = Math.max(ut[1][0], Math.min(h, p + flak + flak2 + sl)); // kontinentet på oversiden
      q(2, d > 0 ? Math.min(h, p + flak + flak2 + sl) : Math.min(h, p + flak + flak2 + sl), x); q(3, p + flak + sl, x - s.xF); q(4, p + sl, x - s.xF); q(5, p, n); q(6, n > 0 ? p - 9 - 33 * myk(-10, 110, n) - 10 * s.fj * klokke(x, bl(s.xN, s.xG, .6), 90) : p, n); q(7, n > 0 ? ut[6][0] : p - 9, n); ut[8][0] = -1e4; ut[8][1] = x;
    },
    hav: { topp: (x, z, s, t) => .5 * Math.sin(x * .05 + t) + .4 * Math.sin(z * .08 - t * .8), dyp: 27, farge: '#15608a', snitt: .74, tett: .8 }, flate: { gress: '#9c8b74', skog: '#9c8b74', fjell: '#877d75', fjell2: '#5c5450', sand: '#c4ab83', bunn: '#4a5257', klar: 9 } });
  b.U.uSkog.value = 0; b.U.uSjo.value = 0; b.Uv.uSkum.value = .7; b.G.visible = false; return { b, OY };
}
/* Norge på nært hold: 560 km fra dagens Norskehav til Sverige, med samme mål bortover og nedover. Flakene skyves inn fra vest. */
const FLAK = [{ T: 15, f: 236, r: -400, fra: 120 }, { T: 27, f: 168, r: -196, fra: 300 }, { T: 16, f: 84, r: -300, fra: 380 }]; // tykkelse, der fronten og bakkanten ender, og hvor langt flaket er skjøvet (km)
export const GALD = 40; // Galdhøpiggen på blokka
function dekker() {
  const rg = rutenett((x, z) => rygger(x * .017 + 7, z * .012 + 3), ...N), st = rutenett((x, z) => ru(x * .03, z * .03) - .5, ...N), elv = rutenett((x, z) => { let v = 0; for (const c of [-64, -190, -300]) v = Math.max(v, Math.exp(-(((z - c - 16 * Math.sin(x * .03 + c)) / 5) ** 2))); return v; }, ...N);
  const kast = (x, z, i, s) => { const F = FLAK[i], d = F.fra * (1 - s.skyv) - 46 * s.ras * (i ? 1 : .6), f = F.f - d + (z ? 14 * st(x * .5, z) : 0), r = F.r - d; return F.T * myk(f, f - 34 - 1.4 * F.T, x) * myk(r - 10, r + 60, x) * (1 - s.ras * [.35, .5, .72][i] * (1 - .5 * myk(-120, 60, x))); };
  const basseng = (x, s) => { const u = (-96 - x) / 84; return s.ras <= 0 || u <= 0 || u >= 1 ? 0 : 40 * s.ras * (u < .18 ? u / .18 : (1 - (u - .18) / .82) ** .8); }; // dypest like ved forkastningen i øst
  const sum = (x, z, s) => kast(x, z, 0, s) + kast(x, z, 1, s) + kast(x, z, 2, s), bunn = (x, z, s) => -1.5 - .5 * sum(x, 0, s) + 9 * s.ras * klokke(x, -150, 70);
  const topp = (x, z, s) => { const T = sum(x, z, s), g = basseng(x, s), h = bunn(x, z, s) + T - g * .22, r = klem(T / 34) * (1 - .55 * s.ras); return h * (1 - .25 * s.ras) + r * (30 * rg(x, z) - 8 + 7 * st(x, z)) * (1 - klem(g / 7)) + .8 * st(x, z) - 1.6 * elv(x, z) * klem(1 - T / 6) * myk(60, 140, x) + 1.5; };
  const b = new Blokk({ l: L, b: B, dyp: 112, nx: N[4], nz: N[5], topp, ns: 640,
    lagene: [{ a: '#b5674a', b: '#8f4a36', monster: 'skraa', tett: 1.1 }, { a: '#5a6672', b: '#434d58', monster: 'basalt', tett: 1.1 }, { a: '#8f9a86', b: '#6d7a70', monster: 'gneis', tett: 1.5 }, { a: '#cbb994', b: '#a5926d', monster: 'lag', tett: 1.6 }, { a: '#2f3037', b: '#1c1d22', monster: 'skifer', kant: 1 }, { a: '#b98f83', b: '#8c6a66', monster: 'gneis' }, { a: '#8e5d4b', b: '#6d4336', monster: 'mantel', kant: 2 }],
    lag(x, s, t, ut) { const a = kast(x, 0, 0, s), c = kast(x, 0, 1, s), e = kast(x, 0, 2, s), y = bunn(x, 0, s), g = basseng(x, s), q = (i, v, u) => { ut[i][0] = Math.min(ut[i - 1][0], v); ut[i][1] = u; }, d = i => x + FLAK[i].fra * (1 - s.skyv); q(1, g > 0 ? ut[0][0] - g : ut[0][0], x); const k = (ut[1][0] - y - 3.4) / Math.max(1, a + c + e), m = g > 0 ? Math.min(1, k) : 1; q(2, y + 3.4 + (a + c) * m, d(2)); q(3, y + 3.4 + a * m, d(1)); q(4, y + 3.4, d(0)); q(5, y, x); q(6, -62 - .55 * (a + c + e) + 12 * s.ras * klokke(x, -140, 90), x); ut[7][0] = -1e4; ut[7][1] = x; },
    hav: { topp: (x, z, s) => bl(1.2, -14, s.hevet), dyp: 12, farge: '#1b6484', snitt: .72, tett: .7 }, flate: { gress: '#a08d78', skog: '#a08d78', fjell: '#8a8078', fjell2: '#5e5652', sand: '#b87a5c', bunn: '#7a5b4b', klar: 7 } });
  b.U.uSkog.value = 0; b.Uv.uSkum.value = .4; b.G.visible = false; return { b, oppdater(s, t) { b.U.uSjo.value = bl(1.2, -14, s.hevet); b.oppdater({ skyv: s.skyv, ras: s.ras, hevet: s.hevet }, t, false); } };
}
export default async function (rigg, ctx, rot) {
  const M = rigg.motor(); let H, D, F; const LAST = { 20: async () => { H = hav(); D = new Dotter(1400); H.b.G.add(D.m); rot.add(H.b.G); }, 21: async () => { F = dekker(); rot.add(F.b.G); } }, klar = engang(LAST, () => ctx.be());
  const k1 = { x: 6, y: -50, z: -104, d: mobil ? 760 : 800, az: -15, el: 21, fov: 30, bredt: 1.5 }, k2 = { x: 8, y: -30, z: -116, d: mobil ? 730 : 760, az: -14, el: 21, fov: 30, bredt: 1.58 };
  const xs = S => ({ xG: bl(-60, 64, S.kg), xN: bl(206, -40, S.kn), xF: bl(70, 190, S.kf), fj: S.kfj }), paa = (x, z, o = 0) => () => H ? [x, H.b.hoyde(x, z) + o, z] : null, km = S => Math.round(300 * S.dsk / 10) * 10;
  const gald = () => F ? (x => [x, F.b.hoyde(x, 0) + .5, 1])(GALD - 300 * (1 - ctx.s.dsk)) : null;
  return {
    s0: { tur: 0, kg: 0, kn: 0, kf: 0, kfj: 0, dsk: 0, dras: 0, dhev: 0 }, klar,
    steg: [
      { t: 'Et hav forsvinner', p: 'Mellom Norge og Grønland lå <b>Iapetushavet</b>, nesten 5000 kilometer bredt på det meste. Nå blir det smalere. Havbunnen synker ned i jorda, og over den vokser det fram vulkaner ute i havet.\nVed vulkanene strømmet det ut varmt vann fullt av metaller. Senere ble øyene og litt av havbunnen skjøvet inn over Norge. Derfor finnes det kobber på Røros og gammel havbunn på <b>Leka</b> i Trøndelag.',
        s: { scene: 20, ma: 440, kn: .8, kg: .1, kfj: 0, kf: 0 }, spor: { scene: [0, 1], ma: [0, 9000, 'lin', 480], kn: [800, 8600, 'lin', 0], kg: [800, 8600, 'lin', 0], kfj: [0, 1] }, ms: 9600, k: k1, mms: 900,
        m: [{ id: 'gr', t: 'Grønland', p: paa(-236, -70), klasse: 'navn' }, { id: 'no', t: 'Norge', p: () => H ? [Math.min(250, xs(ctx.s).xN + 78), 6, -70] : null, klasse: 'navn' }, { id: 'ia', t: 'Iapetushavet', p: () => H && ctx.s.kn < .55 ? [bl(xs(ctx.s).xG, xs(ctx.s).xN, .5) + 8, 4, -120] : null, klasse: 'navn' }, { id: 'vu', t: 'Vulkanøy', p: () => H ? [xs(ctx.s).xG - 62, H.b.hoyde(xs(ctx.s).xG - 62, -62), -62] : null, d: [-44, -56] }, { id: 'sy', t: 'Havbunnen synker', p: () => H ? [xs(ctx.s).xG - 84, -66, 1] : null, d: [-70, 30] }] },
      { t: 'Norge og Grønland kolliderer', p: 'Havet er borte, og landene presses mot hverandre. Den tunge havbunnen har dratt kanten av Norge med seg ned under Grønland, mer enn <b>hundre kilometer</b>. Over reiser det seg en fjellkjede, trolig like høy som Himalaya.\nDen heter den <b>kaledonske fjellkjeden</b>. Den gikk fra Norge og Grønland til Skottland og videre til Nord-Amerika.',
        s: { scene: 20, ma: 420, kn: 1, kg: 1, kfj: 1, kf: 1 }, spor: { ma: [0, 8000, 'lin'], kn: [200, 2400, 'lin'], kg: [1400, 7000, 'myk'], kfj: [1800, 7000, 'myk'], kf: [2600, 6200, 'myk'] }, ms: 9000, k: { ...k1, y: -44, x: 10, az: -12 }, mms: 7600,
        m: [{ id: 'fj', t: 'Den kaledonske fjellkjeden', p: () => H ? [26, H.b.hoyde(26, -60), -60] : null, d: [-20, -46] }, { id: 'gr', t: 'Grønland', p: paa(-226, -60), klasse: 'navn' }, { id: 'no', t: 'Norge', p: paa(232, -60), klasse: 'navn' }, { id: 'ned', t: 'Norges kant presses ned', p: () => H ? [-46, -58, 1] : null, d: [-60, 46] }] },
      { t: 'Flak på flak', p: 'Store flak av jordskorpa ble revet løs og skjøvet innover Norge, det ene oppå det andre. Et slikt flak heter et <b>skyvedekke</b>. Flakene gled på den svarte skiferen, som er myk og glatt.\nDra i spaken og følg steinen på Galdhøpiggen. Den kommer fra et sted som i dag er ute i Norskehavet.',
        s: { scene: 21, ma: 410, dsk: 1, dras: 0, dhev: 1 }, spor: { scene: [0, 1], ma: [0, 7600, 'lin', 430], dsk: [1000, 7600, 'myk', 0], dras: [0, 1], dhev: [1000, 3000, 'myk', 0] }, ms: 8800, k: k2, mms: 700,
        m: [{ id: 'ga', t: 'Galdhøpiggen', p: gald, d: [0, -64], klasse: 'sted' }, { id: 'sk', t: 'Glatt, svart skifer', p: () => F ? [196, F.b.data[4 * (5 * F.b.N + Math.round((196 + 280) / 560 * (F.b.N - 1)))] + 1.2, 1] : null, d: [-16, 70] }, { id: 'gf', t: 'Grunnfjell', p: [-30, -70, 1], klasse: 'navn' }],
        styr: [{ type: 'spill', navn: 'Skjøvet', var: 'dsk', fra: 0, til: 1, sek: 7, vis: () => `${fmt(km(ctx.s))} km` }] },
      { t: 'Fjellene raser sammen', p: 'Da landene sluttet å presse, sank fjellkjeden sammen under sin egen vekt. Flakene gled flere mil tilbake, og i vest åpnet det seg dype daler. Elver fylte dem med sand og grus fra fjellene.\nSanden og grusen er i dag hardt fjell. <b>Hornelen</b> ved Nordfjord er laget av det.',
        s: { scene: 21, ma: 390, dras: 1, dsk: 1, dhev: 1 }, spor: { ma: [0, 7000, 'lin'], dras: [900, 7000, 'myk', 0] }, ms: 8200, k: { ...k2, x: 4, az: -19, el: 23, d: k2.d * 1.03 }, mms: 5200,
        m: [{ id: 'ho', t: 'Grus som blir til Hornelen', p: () => F ? [-122, F.b.hoyde(-122, 0) - 12, 1] : null, d: [-8, 84] }, { id: 'ga', t: 'Galdhøpiggen', p: gald, d: [10, -60], klasse: 'sted' }] },
      { t: 'Over ekvator og inn i Pangea', p: 'Mens fjellene ble slitt ned, drev landet nordover. For rundt 340 millioner år siden krysset Norge <b>ekvator</b>. I varmen vokste det tett sumpskog på Bjørnøya, øya mellom Norge og Svalbard. Skogen er blitt til kull.\nSå støtte kontinentene sammen til ett, <b>Pangea</b>. Norge lå midt inne i det.',
        s: { scene: 22, ma: 300, tur: 90, klode: 1 }, spor: { scene: [0, 1], klode: [0, 2000, 'ut'], tur: [2300, 9000, 'lin', 0] }, ms: 11600, k: k2,
        styr: [{ type: 'spill', navn: 'Tid', var: 'tur', fra: 0, til: 90, sek: 9, vis: v => `${fmt(Math.round(390 - v))} mill. år siden` }] },
    ],
    vis(n) { if (H) H.b.G.visible = n === 20; if (F) F.b.G.visible = n === 21; },
    scene(S, n, t) {
      if (n === 22) { S.ma = 390 - S.tur; M.bakgrunn({ topp: '#050b14', midt: '#0b1a2a', bunn: '#03070c', h: .5 }); return; }
      if (n === 20 && H) { const s = xs(S); M.skyggefelt(330, 0, 0, -140); M.lys({ az: -58, el: 31, styrke: 3, farge: '#fff0dc', himmel: 1.02, hf: '#d6e3f2', jf: '#4b4038' }); M.bakgrunn({ topp: '#3c6f9a', midt: '#c9d8de', bunn: '#121a22', h: .55 }); H.b.U.uSno.value = bl(400, 50, S.kfj); H.b.oppdater(s, t, S.kfj < .7);
        M.kamera(); const a = 1 - klem(S.kfj * 2.4); if (a > .01) for (const [j, [oz, r]] of H.OY.entries()) { const x = s.xG - 62; soyle(D, { x, y: H.b.hoyde(x, oz) + 1, z: oz, h: 40 + 16 * r, r: 4.5, styrke: a * (.55 + .45 * Math.sin(t * .5 + j * 2)) * .8, vind: 16, paraply: 0 }, t + j * 9); } D.ferdig(M.kam, t); }
      if (n === 21 && F) { M.skyggefelt(330, 0, 0, -140); M.lys({ az: -58, el: 31, styrke: 3, farge: '#ffeeda', himmel: 1.02, hf: '#dbe3ee', jf: '#4b4038' }); M.bakgrunn({ topp: '#41709a', midt: '#d3d9d6', bunn: '#14181e', h: .55 }); F.b.U.uSno.value = bl(60, 30, S.dsk) + 14 * S.dras; F.oppdater({ skyv: S.dsk, ras: S.dras, hevet: S.dhev }, t); }
    },
    lever: (S, n) => n === 20 && S.kfj < .7,
  };
}
