/* Den kaledonske fjellkjeden: Iapetushavet lukkes, Norge og Grønland kolliderer, skyvedekkene legger seg over landet, og fjellene raser sammen. */
import { Blokk, bl, klem, klokke, myk, ru, rutenett, rygger } from '../blokk3d/blokk.js?v=3';
import { THREE } from '../blokk3d/motor.js?v=3';
import { Dotter, soyle } from '../blokk3d/roeyk.js?v=3';
import { fmt } from '../trinn/trinn.js?v=3';
import { engang } from '../trinn/samle.js?v=3';
import { dekker } from './kollisjon-dekker.js?v=3';
const mobil = innerWidth < 700, L = 560, B = 340, N = [-L / 2, L / 2, -B, 0, mobil ? 220 : 340, mobil ? 110 : 170];
/* Hele kollisjonen i ett snitt. Grønland ligger til venstre og Norge til høyre.
   xG er kanten av Grønland (der havbunnen synker ned), xN er kanten av Norge, xF er hvor langt flakene er skjøvet inn over Norge.
   xV er vannkanten på norsk side: Landet stiger fra høyre, så havet trekker seg samlet bort og ned i det siste av Iapetus. */
async function hav(pust) { // lages mens man ser på steget før, derfor med pauser mellom delene
  const kyst = rutenett((x, z) => 26 * (ru(x * .008 + 2, z * .014) - .5) + 9 * (ru(x * .04, z * .04) - .5), ...N); await pust(); const st = rutenett((x, z) => ru(x * .035, z * .035) - .5, ...N), OY = [[-62, 1], [-188, .8], [-292, .9]]; await pust();
  const TOPPER = [[16, -34, 1, 62], [-34, -88, .84, 60], [42, -116, .9, 58], [0, -162, 1, 66], [54, -208, .84, 56], [-44, -226, .82, 60], [12, -274, 1, 66], [60, -318, .82, 54], [-30, -332, .9, 58]]; // fjellkjeden er en rekke topper langs kollisjonen: [x, z, høyde, bredde]
  const rg = rutenett((x, z) => { let h = 0; for (const [a, c, k, w] of TOPPER) { const d = Math.sqrt((x - a) ** 2 + .64 * (z - c) ** 2); if (d < w) h = Math.max(h, k * (1 - d / w)); } const r = rygger(x * .034 + 8, z * .028 + 3); return klem(.16 * r + h * (.5 + .68 * r)); }, ...N); await pust();
  const flate = (x, s) => x - s.xN > -4 ? bl(-27, bl(-4, 3, myk(s.xV - 20, s.xV + 34, x)), myk(-4, 52, x - s.xN)) : -27; // toppen av plata som Norge sitter på, før den bøyes ned under Grønland
  const plate = (x, s) => { const d = Math.max(0, s.xG - x); return flate(x, s) - d * .22 - d * d * .00175 - (s.fj && 9 * s.fj * klokke(x, s.xG + 18, 46)); };
  const over = (x, s) => { const d = s.xG - x; return d <= 0 ? -1e4 : bl(bl(-25, -5, myk(20, 74, d)), 4, myk(78, 126, d)); }; // landet på oversiden: Grønland med en rekke vulkanøyer foran
  const fjell = (x, s) => s.fj * (bl(.35, 1, myk(s.xN - 90, s.xN + 30, x)) * klokke(x, bl(s.xN, s.xG, .55), x > bl(s.xN, s.xG, .55) ? 92 : 120));
  /* Høyden regnes ut for 58 000 punkter i hvert bilde. Det som bare avhenger av x, slås derfor opp i tabeller som fylles én gang per bilde (foer). */
  const GR = new Float32Array(702), FJ = new Float32Array(702), slaa = (T, x) => { const u = x + 350, i = u | 0; return T[i] + (T[i + 1] - T[i]) * (u - i); }, foer = s => { for (let i = 0; i < 702; i++) { const x = i - 350; GR[i] = Math.max(plate(x, s), over(x, s)); FJ[i] = fjell(x, s); } };
  const topp = (x, z, s) => {
    const q = x + kyst(x, z) * (1 - .6 * s.fj), e = s.xG - q - 62, g = st(x, z); let h = slaa(GR, q);
    if (s.fj < 1 && e > -67 && e < 67) for (const [oz, r] of OY) { const a = Math.sqrt((e * 1.05) ** 2 + (z - oz) ** 2); if (a < 70) h = Math.max(h, -26 + 56 * r * Math.exp(-a / 21) * (1 - s.fj) + (a < 4 ? -4 : 0)); }
    if (!s.fj) return Math.max(h, -26) + 1.6 * g;
    const f = slaa(FJ, x); return Math.max(h, -26) * (1 - .8 * klem(f * (2 - 2 * z / B))) + f * (26 + 46 * rg(x, z) + 10 * g) + 1.6 * g; // det siste av havet lukker seg bakfra
  };
  const b = new Blokk({ l: L, b: B, dyp: 176, nx: N[4], nz: N[5], foer, topp, ns: 640,
    lagene: [{ a: '#a79c86', b: '#85796a', monster: 'gneis', tett: 1.1 }, { a: '#8e5d4b', b: '#6d4336', monster: 'mantel', kant: 2 }, { a: '#697782', b: '#464f5a', monster: 'basalt' }, { a: '#8e9175', b: '#61685a', monster: 'gneis', tett: 1.4 }, { a: '#3a3b42', b: '#24252b', monster: 'skifer' }, { a: '#b98f83', b: '#8c6a66', monster: 'gneis' }, { a: '#5a6672', b: '#434d58', monster: 'basalt', tett: 1.2 }, { a: '#8e5d4b', b: '#6d4336', monster: 'mantel', kant: 2 }],
    lag(x, s, t, ut) {
      const h = ut[0][0], d = s.xG - x, n = x - s.xN, p = plate(x, s), q = (i, v, u = x) => { ut[i][0] = Math.min(ut[i - 1][0], v); ut[i][1] = u; }, ned = s.fj * 12 * myk(s.xN - 130, s.xN - 20, x) * (1 - myk(s.xF - 26, s.xF + 6, x)), oppe = s.fj * 11 * myk(s.xN - 110, s.xN, x) * (1 - myk(s.xF - 70, s.xF - 34, x)), sl = 2.6 * myk(20, 60, n) * (1 - .35 * s.fj), t0 = Math.min(h, p + ned + oppe + sl), moho = -38 - 16 * s.fj * klokke(x, s.xG - 60, 90),
        tykk = flate(x, s) + 36 + 6 * myk(-10, 110, n) + 10 * s.fj * klokke(x, bl(s.xN, s.xG, .6), 90) * myk(-10, 60, n); // plata: tynn havbunn ytterst, og innover en kile av Norge som blir tykkere
      q(1, d > -8 ? bl(h, Math.max(moho, t0), myk(-8, 46, d)) : h, x - s.xG); // Grønland hviler på det som synker, ned til undersiden av kontinentet
      q(2, d > 46 ? t0 : ut[1][0]); q(3, p + ned + sl, x - s.xF); q(4, p + sl, x - s.xF); q(5, Math.min(p, h - sl), n); /* skiferen er like tykk overalt der den ligger i dagen */ q(6, p - tykk * klem((n + 6) / 60), n); q(7, p - tykk, n); ut[8][0] = -1e4; ut[8][1] = x;
    },
    hav: { topp: (x, z, s, t) => (1 - .8 * s.fj) * (.5 * Math.sin(x * .05 + t) + .4 * Math.sin(z * .08 - t * .8)), dyp: 27, farge: '#15608a', snitt: .74, tett: .8 }, flate: { gress: '#9c8b74', skog: '#9c8b74', fjell: '#877d75', fjell2: '#5c5450', sand: '#c4ab83', bunn: '#4a5257', klar: 9 } });
  /* Overflata har fargen til steinen som ligger der: gammel havbunn, gneis, og lengst inne den svarte skiferen i det gamle landet. De samme fargene som i nærbildet etterpå. */
  const uFlak = { value: new THREE.Vector2() }, m = b.landM, for1 = m.onBeforeCompile, V = h => `vec3(${new THREE.Color(h).toArray().map(v => v.toFixed(4))})`;
  m.onBeforeCompile = s => { for1(s); s.uniforms.uFlak = uFlak; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 uFlak;').replace('max(vAux.y,(1.-', 'max(vAux.y,(1.-inne)*(1.-').replace('vec3 f=mix(gress,stein,fjell);', `vec3 f=mix(gress,stein,fjell);float inne;
    {float k=18.*(n2-.5)+26.*(n1-.47),g=vW.x-uFlak.x+k,e=vW.x-uFlak.y+k;vec3 c=mix(mix(${V('#62768a')},${V('#414f5f')},.2+.6*n2),mix(${V('#98a58e')},${V('#68776d')},.2+.6*n2),smoothstep(-58.,-50.,e));c*=.84+.26*n3-.3*smoothstep(.15,.6,bratt);c=mix(c,${V('#565b64')}*(.8+.3*n3),smoothstep(-12.,-4.,e));inne=smoothstep(-6.,10.,g);f=mix(f,c,inne);}`); };
  b.U.uSkog.value = 0; b.U.uSjo.value = 0; b.G.visible = false; { const v = b.havMesh.material; v.fragmentShader = v.fragmentShader.replace('vD<=.02', 'vD<=.3'); } // uten den bleke hinna der det nesten ikke er vann igjen
  return { b, OY, uFlak };
}
export default async function (rigg, ctx, rot) {
  const M = rigg.motor(); let H, D, F; const LAST = { 20: async () => { const h = await hav(pust(20)); D = new Dotter(1400); h.b.G.add(D.m); rot.add(h.b.G); await lagSkygger(h.b.G, pust(20)); H = h; }, 21: async () => { const f = await varm(await dekker(pust(21))); if (vist === 21) M.kryss(); F = f; } }, klar = engang(LAST, () => ctx.be());
  const k1 = { x: 6, y: mobil ? -32 : -50, z: -104, d: mobil ? 760 : 800, az: -15, el: 21, fov: 30, bredt: 1.5 }, k2 = { x: 26, y: -6, z: -110, d: mobil ? 780 : 800, az: 26, el: 23, fov: 30, bredt: 1.6 };
  const xs = S => ({ xG: bl(-60, 64, S.kg), xN: bl(206, -40, S.kn), xF: bl(70, 190, S.kf), xV: bl(300, -78, S.kv), fj: S.kfj }), paa = (x, z, o = 0) => () => H ? [x, H.b.hoyde(x, z) + o, z] : null, fast = (...p) => () => H ? p : null, km = S => Math.round(300 * S.dsk / 10) * 10;
  const land = [{ id: 'gr', t: 'Grønland', p: paa(-228, -60), klasse: 'navn' }, { id: 'no', t: 'Norge', p: fast(236, -19, 1), klasse: 'navn' }]; // står på samme sted i steg 8 og 9
  let vist = 0, glir = false, toner = 0, kloden = {}; const gald = () => F && performance.now() > toner ? F.gald() : null;
  /* Starter den samme scenen på nytt, toner det nye bildet fram. Fra den store kloden krymper den ned i hjørnet og spoler tida tilbake.
     Går man tilbake, er bildet ferdig, og da kommer navnene med en gang. Spiller man av igjen, venter de som er merket sen. */
  const inn = (c, o) => {
    glir = false; if (o.hopp) return; const m = c.steg.m;
    if (o.tilbake && vist === 22) { Object.assign(c.s, kloden); c.sett({ klode: 0, tur: 0 }, 1500); }
    if ((o.tilbake || o.om) && vist === c.s.scene) { M.kryss(); if (!c.rolig.matches) toner = performance.now() + 420; }
    if (o.tilbake) rigg.merker(m, 500); else if (o.om) M.sett(m.filter(m => !m.sen && M.merker.has(m.id)));
  };
  /* Flakene lages mens man leser steget før: litt om gangen, så skyggeprogrammene, og til slutt én piksel av den ferdige scenen når fjellkjeden er på plass. Da begynner steget uten rykk. */
  const pust = n => () => vist === n ? null : new Promise(r => setTimeout(r, 24));
  const lagSkygger = async (G, pust) => { const uten = f => { const t = M.S.fog; M.S.fog = null; try { return f(); } finally { M.S.fog = t; } }; // steget før kan ha tåke i vannet, og da blir programmene andre
    for (const o of G.children) { uten(() => M.r.compile(o, M.kam, M.S)); await pust(); } await uten(() => M.r.compileAsync?.(G, M.kam, M.S))?.catch(() => {}); };
  const varm = async f => {
    f.G.visible = false; rot.add(f.G); f.oppdater({ skyv: 1, ras: .5 }, 0);
    await lagSkygger(f.G, pust(21));
    (async () => {
      for (let k = 0; k < 60 && vist === 20 && ctx.s.kfj < 1; k++) await new Promise(r => setTimeout(r, 250));
      if (!M.W || vist === 21) return; const r = M.r, andre = rot.children.filter(o => o !== f.G && o.visible), syn = rot.visible;
      for (const o of andre) o.visible = false; f.G.visible = rot.visible = true; r.setScissor(0, 0, 1, 1); r.setScissorTest(true);
      try { r.render(M.S, M.kam); } finally { r.setScissorTest(false); for (const o of andre) o.visible = true; f.G.visible = false; rot.visible = syn; } if (rigg.paa === '3d') M.tegn();
    })();
    return f;
  };
  return {
    s0: { klode: 0, tur: 0, kg: 0, kn: 0, kv: 0, kf: 0, kfj: 0, dsk: 0, dras: 0 }, klar,
    steg: [
      { t: 'Et hav forsvinner', p: 'Mellom Norge og Grønland lå <b>Iapetushavet</b>, nesten 5000 kilometer bredt på det meste. Nå blir det smalere. Havbunnen synker ned i jorda, og over den vokser det fram vulkaner ute i havet.\nVed vulkanene strømmet det ut varmt vann fullt av metaller. Senere ble øyene og litt av havbunnen skjøvet inn over Norge. Derfor finnes det kobber på Røros og gammel havbunn på <b>Leka</b> i Trøndelag.',
        s: { scene: 20, ma: 440, kn: .8, kg: .1, kv: 0, kfj: 0, kf: 0 }, spor: { scene: [0, 1], ma: [0, 9000, 'lin', 480], kn: [800, 8600, 'lin', 0], kg: [800, 8600, 'lin', 0], kv: [0, 1], kfj: [0, 1] }, ms: 9600, k: k1, mms: 900, inn,
        m: [...land, { id: 'ia', t: 'Iapetushavet', p: () => H && ctx.s.kn < .55 ? [bl(xs(ctx.s).xG, xs(ctx.s).xN, .5) + 8, 4, -120] : null, klasse: 'navn' }, { id: 'vu', t: 'Vulkanøy', p: () => H ? [xs(ctx.s).xG - 62, H.b.hoyde(xs(ctx.s).xG - 62, -62), -62] : null, d: [-44, -56] }, { id: 'sy', t: 'Havbunnen synker', p: () => H ? [xs(ctx.s).xG - 84, -66, 1] : null, d: [-70, 30] }] },
      { t: 'Norge og Grønland kolliderer', p: 'Havet er borte, og landene presses mot hverandre. Den tunge havbunnen har dratt kanten av Norge med seg ned under Grønland, mer enn <b>hundre kilometer</b>. Over reiser det seg en fjellkjede, trolig like høy som Himalaya.\nDen heter den <b>kaledonske fjellkjeden</b>. Den gikk fra Norge og Grønland til Skottland og videre til Nord-Amerika.',
        s: { scene: 20, ma: 420, kn: 1, kg: 1, kv: 1, kfj: 1, kf: 1 }, spor: { ma: [0, 8000, 'lin'], kn: [200, 2400, 'lin'], kv: [200, 3400, 'lin'], kg: [1400, 7000, 'myk'], kfj: [1800, 7000, 'myk'], kf: [2600, 6200, 'myk'] }, ms: 9000, k: { ...k1, y: k1.y + 6, x: 10, az: -12 }, mms: 7600, inn,
        m: [{ id: 'fj', sen: 1, t: 'Den kaledonske fjellkjeden', p: paa(49, -330), d: mobil ? [-20, -38] : [24, -42] }, ...land, { id: 'ned', sen: 1, t: 'Norges kant presses ned', p: fast(-18, -50, 1), d: [70, 58] }] },
      { t: 'Flak på flak', p: 'Norge var flatt. Så ble store flak av jordskorpa revet løs og skjøvet inn over det gamle landet, det ene oppå det andre. Et slikt flak heter et <b>skyvedekke</b>. Flakene gled på glatt, svart skifer.\nDra i spaken og følg steinen på Galdhøpiggen. Den kommer fra et sted som i dag er ute i Norskehavet.',
        s: { scene: 21, ma: 410, dsk: 1, dras: 0 }, spor: { scene: [0, 1], dsk: [2300, 7600, 'myk', 0], dras: [0, 1] }, ms: 10000, k: k2, mms: 800, inn,
        m: [{ id: 'ga', t: 'Galdhøpiggen', p: gald, d: [0, -64], klasse: 'sted' }, { id: 'la', t: 'Det gamle landet', p: () => F ? [226, 1 - F.ned(226), -126] : null, klasse: 'navn' }, { id: 'sk', t: 'Glatt, svart skifer', p: () => F && glir ? [212, -2.4 - F.ned(212), 1] : null, d: [-16, 62] }],
        styr: [{ type: 'spill', navn: 'Skjøvet', var: 'dsk', fra: 0, til: 1, sek: 7, vis: () => `${fmt(km(ctx.s))} km` }] },
      { t: 'Fjellene raser sammen', p: 'Da landene sluttet å presse, sank fjellkjeden sammen under sin egen vekt. Flakene gled flere mil tilbake, og i vest åpnet det seg dype daler. Elver fylte dem med sand og grus fra fjellene.\nSanden og grusen er i dag hardt fjell. <b>Hornelen</b> ved Nordfjord er laget av det.',
        s: { scene: 21, ma: 390, dras: 1, dsk: 1 }, spor: { scene: [0, 1], dsk: [0, 900], dras: [1100, 7000, 'myk', 0] }, ms: 8400, k: { ...k2, x: mobil ? 6 : 14, y: -2, az: 6, el: 25, d: mobil ? 790 : 850 }, mms: 5400, inn,
        m: [{ id: 'ho', sen: 1, t: 'Grus som blir til Hornelen', p: () => F ? F.grus() : null, d: [-8, 84] }, { id: 'ga', t: 'Galdhøpiggen', p: gald, d: [10, -60], klasse: 'sted' }] },
      { t: 'Over ekvator og inn i Pangea', p: 'Mens fjellene ble slitt ned, drev landet nordover. For rundt 340 millioner år siden krysset Norge <b>ekvator</b>. I varmen vokste det tett sumpskog på Bjørnøya, øya mellom Norge og Svalbard. Skogen er blitt til kull.\nSå støtte kontinentene sammen til ett, <b>Pangea</b>. Norge lå midt inne i det.',
        s: { scene: 22, ma: 300, tur: 90, klode: 1 }, spor: { scene: [0, 1], klode: [0, 2000, 'ut'], tur: [2300, 9000, 'lin', 0] }, ms: 11600, k: k2, inn(c, o) { if (o.tilbake && !o.hopp) { c.s.klode = 0; c.sett({ klode: 1 }, 1700, 'ut'); } },
        styr: [{ type: 'spill', navn: 'Tid', var: 'tur', fra: 0, til: 90, sek: 9, vis: v => `${fmt(Math.round(390 - v))} mill. år siden` }] },
    ],
    vis(n) { if (!n) vist = 0; if (H) H.b.G.visible = n === 20 || n === 21 && !F; if (F) F.G.visible = n === 21; }, // klikker man fort videre, står kollisjonen til flakene er laget
    scene(S, n, t) {
      vist = n;
      if (n === 22) { kloden = { klode: S.klode, tur: S.tur }; S.ma = 390 - S.tur; M.bakgrunn({ topp: '#050b14', midt: '#0b1a2a', bunn: '#03070c', h: .5 }); return; }
      if (n === 20 && H) { const s = xs(S); M.skyggefelt(330, 0, 0, -140); M.lys({ az: -58, el: 31, styrke: 3, farge: '#fff0dc', himmel: 1.02, hf: '#d6e3f2', jf: '#4b4038' }); M.bakgrunn({ topp: '#3c6f9a', midt: '#c9d8de', bunn: '#121a22', h: .55 }); H.b.U.uSno.value = bl(90, 50, S.kfj); H.b.Uv.uSkum.value = .7 * (1 - myk(0, .3, S.kfj)); H.uFlak.value.set(s.xG, s.xF); H.b.oppdater(s, t, S.kfj < .7);
        M.kamera(); const a = 1 - klem(S.kfj * 2.4); if (a > .01) for (const [j, [oz, r]] of H.OY.entries()) { const x = s.xG - 62; soyle(D, { x, y: H.b.hoyde(x, oz) + 1, z: oz, h: 40 + 16 * r, r: 4.5, styrke: a * (.55 + .45 * Math.sin(t * .5 + j * 2)) * .8, vind: 16, paraply: 0 }, t + j * 9); } D.ferdig(M.kam, t); }
      if (n === 21) S.ma = 430 - 20 * S.dsk - 20 * S.dras - S.tur; // klokka følger spaken
      if (n === 21 && F) { glir ||= S.dsk > .02; M.skyggefelt(330, 0, 0, -140); M.lys({ az: -58, el: 31 + 9 * S.dras, styrke: 3, farge: '#ffeeda', himmel: 1.02, hf: '#dbe3ee', jf: '#4b4038' }); M.bakgrunn({ topp: '#41709a', midt: '#d3d9d6', bunn: '#14181e', h: .55 }); F.sno.value = bl(80, 46, S.dsk) + 30 * S.dras; F.oppdater({ skyv: S.dsk, ras: S.dras }, t); }
    },
    lever: (S, n) => n === 20 && S.kfj < .7,
  };
}
