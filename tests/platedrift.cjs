// Platedrift og landformer: går gjennom alle steg i hver fane på PC og telefon, og kontrollerer at tegningene følger de faglige reglene.
// Bruk: node tests/platedrift.cjs [fane …]   Uten fane kjøres alle seks og det som er felles. «felles» kan også kjøres alene.
// BASE_URL bruker en server som alt kjører. Ellers starter testen sin egen.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), SIDE = '/geografi/platedrift-og-landformer.html', FANER = { andes: 8, marianene: 7, himalaya: 6, atlanterhavet: 7, sanandreas: 6, hawaii: 8 };
const HASH = { 'ocean-continent': 'andes', 'ocean-ocean': 'marianene', 'continent-continent': 'himalaya', divergent: 'atlanterhavet', transform: 'sanandreas', hotspot: 'hawaii' };
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const valg = process.argv.slice(2), kjor = valg.length ? valg : ['felles', ...Object.keys(FANER)]; for (const v of kjor) assert.ok(v === 'felles' || FANER[v], `Ukjent fane: ${v}`);

/** Hjelpere som kjører i siden. Punkter regnes om til skjermen, så det som måles, er det eleven ser. */
const hjelpere = () => {
  // Kloden tegnes flatt uten WebGL. Navnene havner på samme sted, og testen går mye raskere
  const hent = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === 'webgl2' ? null : hent.call(this, t, ...a); };
  const P = window.P = {
    async rute(n = 4) { while (n--) await new Promise(r => requestAnimationFrame(r)); }, // getBBox henger noen bilder etter
    async gaa(n) { trinn.gaa(n - 1, { hopp: true }); await P.rute(); },
    merker: () => [...document.querySelectorAll('.scene > .paa .b3-merke.inne > span')].filter(e => getComputedStyle(e.parentElement).visibility !== 'hidden' && e.offsetWidth).map(e => { const q = e.getBoundingClientRect(); return [e.textContent, [q.left, q.top, q.right, q.bottom]]; }),
    /** Venter til navnelappene har funnet plassen sin */
    async stille(vent) { await new Promise(r => setTimeout(r, vent)); for (let i = 0, a = ''; i < 40; i++) { const c = JSON.stringify(P.merker()); if (c === a && i > 2) return; a = c; await new Promise(r => setTimeout(r, 60)); } },
    async sett(s) { Object.assign(trinn.ctx.s, s); trinn.ctx.be(); await P.rute(); },
    f: n => [...(trinn.rigg.tavle?.D.b.rot || document).querySelectorAll(`[data-feature="${n}"]`)], // bare i tegningen til denne fanen
    syns(e) { for (let x = e; x && x.dataset?.lag === undefined; x = x.parentElement) if (x.style?.display === 'none' || x.getAttribute?.('opacity') === '0') return false; return !!e; },
    har: n => P.f(n).some(P.syns), vis: n => P.f(n).filter(P.syns),
    tall: (n, k) => P.vis(n).map(e => +e.getAttribute('data-' + k)),
    punkt: (e, x = 0, y = 0) => new DOMPoint(x, y).matrixTransform(e.getScreenCTM()),
    boks(e) { const b = e.getBBox(), a = P.punkt(e, b.x, b.y), c = P.punkt(e, b.x + b.width, b.y + b.height); if (a.x > c.x) [a.x, c.x] = [c.x, a.x]; /* Marianegropa er speilvendt */ return { v: a.x, t: a.y, h: c.x, b: c.y, bredde: c.x - a.x, hoyde: c.y - a.y, x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }; },
    /** Øverst og nederst av en flate der x er i tegningen */
    snitt(e, x) { const b = P.boks(e), q = P.punkt(e, x, 0).x; let a = null, c = null; for (let y = b.t - 2; y < b.b + 2; y++) if (P.inni(e, { x: q, y })) { a ??= y; c = y; } return [a, c]; },
    inni: (e, p) => [e, ...e.querySelectorAll('path,ellipse,circle')].some(q => q.isPointInFill?.(new DOMPoint(p.x, p.y).matrixTransform(q.getScreenCTM().inverse()))),
  };
};
const naer = (a, b, d, t) => assert.ok(Math.abs(a - b) <= d, `${t}: ${a} og ${b}`), stiger = (l, t) => l.slice(1).forEach((v, i) => assert.ok(v > l[i], `${t}: ${l.map(x => +x.toFixed(1))}`));

// ---------- det som må stemme i fagstoffet ----------
/** Felles for de to fanene der en havbunnsplate synker */
async function synker(p, { skjelv, smelter, vulkan, fra = 1 }) {
  // Én form hele veien: plata ligger flat til eleven har svart, bøyer seg litt, og går videre derfra. Enden (målt skrått nedover), merkene i plata og gropa skal følges ad
  const maal = `(() => { const tall = e => [...e.getAttribute('d').matchAll(/(-?[\\d.]+) (-?[\\d.]+)/g)].map(m => [+m[1], +m[2]]), f = tall(trinn.rigg.tavle.D.b.rot.querySelector('clipPath[id$=pl-form] path')); return { merke: +P.f('flytter-seg')[0].dataset.gli, ende: Math.max(...f.map(c => (c[0] + c[1]) / Math.SQRT2)), ned: Math.max(...f.map(c => c[1])) - Math.max(...f.filter(c => c[0] < -900).map(c => c[1])), grop: Math.max(...tall(P.f('hav')[0]).filter(c => Math.abs(c[0]) < 60).map(c => c[1])) }; })()`;
  const b = await p.evaluate(async maal => { const nu = async () => (await P.rute(), eval(maal)), ut = {}; await P.gaa(2); ut.foer = await nu(); document.querySelector('.styr .alt button').click(); await P.rute(); trinn.ferdig(); ut.svar = await nu(); await P.gaa(3); ut.nede = await nu(); ut.vei = []; for (let i = 0; i <= 40; i++) { await P.sett({ boy: i / 40 }); ut.vei.push(eval(maal)); } return ut; }, maal);
  assert.ok(b.foer.ned < 1, 'plata ligger flat til eleven har svart'); assert.ok(b.svar.ned > 4 && b.svar.merke - b.foer.merke > 20, `så begynner den å bøye seg: ${JSON.stringify(b.svar)}`); assert.ok(b.nede.ned > 200 && b.nede.grop > b.foer.grop + 30, 'til slutt er den langt nede, og gropa er dyp');
  b.vei.slice(1).forEach((v, i) => { const f = b.vei[i], m = v.merke - f.merke, e = v.ende - f.ende; assert.ok(Math.abs(e - m) < (i < 12 ? .5 * m : .1 * m), `enden og merkene flytter seg like langt: ${i + 1}/40, ${e.toFixed(1)} og ${m.toFixed(1)}`); assert.ok(v.grop - f.grop > -.5 && v.grop - f.grop < 10, `gropa blir dypere uten hopp: ${i + 1}/40, ${f.grop} og ${v.grop}`); });
  await p.emulateMedia({ reducedMotion: 'no-preference' }); const start = await p.evaluate(async maal => { await P.gaa(2); trinn.gaa(2); const ut = []; for (const ms of [0, 50, 100, 150, 200, 250, 300, 350, 400]) { trinn.frys(ms); await P.rute(2); ut.push(eval(maal).merke); } trinn.ferdig(); return ut.slice(1).map((v, i) => v - ut[i]); }, maal); await p.emulateMedia({ reducedMotion: 'reduce' });
  assert.ok(start[0] < .5, `bevegelsen begynner fra ro: ${start}`); stiger(start, 'farten øker jevnt i starten');
  const tett = await p.evaluate(async fra => { await P.gaa(3); const ut = []; for (const boy of [0, .08, .2, .35, .5, .75, 1]) { await P.sett({ boy, ev: 0 }); const plate = P.f('plate')[0], over = ['plata-over', 'skorpa-over', 'sandkile'].map(n => P.f(n)[0]), b = P.boks(over[0]), h = P.boks(plate), rad = []; for (let y = h.t + 4; y < b.b + 6; y += 2) { let x = null; for (let i = fra > 0 ? Math.min(h.h, innerWidth) : Math.max(h.v, 0), n = 0; n < innerWidth; n++, i -= fra) if (P.inni(plate, { x: i, y })) { x = i; break; } if (x !== null) rad.push(over.some(e => P.inni(e, { x: x + 4 * fra, y }))); } const siste = rad.lastIndexOf(true); ut.push([boy, rad.slice(rad.indexOf(true), siste).filter(v => !v).length, siste - rad.indexOf(true)]); } return ut; }, fra);
  for (const [boy, glipe, lengde] of tett) assert.ok(!glipe && lengde > 8, `platene ligger tett inntil hverandre: ${JSON.stringify(tett)} ved ${boy}`);
  const s = await p.evaluate(async n => { await P.gaa(n); const plate = P.vis('plate')[0]; return P.vis('fokus').map(e => { const q = P.punkt(e); return { x: q.x, y: q.y, dyp: +e.dataset.dyp, inni: P.inni(plate, q) }; }); }, skjelv);
  assert.ok(s.length >= 7, 'skjelvene vises'); stiger(s.map(v => v.x * fra), 'skjelvene går innover'); stiger(s.map(v => v.y), 'skjelvene blir dypere innover');
  for (const v of s.filter(v => v.dyp > 0)) assert.ok(v.inni, `det dype skjelvet ligger inne i plata: ${JSON.stringify(v)}`);
  const m = await p.evaluate(async n => { await P.gaa(n); const q = P.boks(P.vis('smelte')[0]), plate = P.vis('plate')[0]; let y = q.y; while (y < q.y + 400 && !P.inni(plate, { x: q.x, y })) y += 2; return { inni: P.inni(plate, q), over: y - q.y, vulkan: P.har('vulkan') }; }, smelter);
  assert.ok(!m.inni && m.over > 15 && m.over < 390, `det smelter over plata, ikke i den: ${JSON.stringify(m)}`); assert.ok(!m.vulkan, 'ingen vulkan før magmaen har steget');
  const t = await p.evaluate(async n => { const ut = []; for (let i = 1; i <= n; i++) { await P.gaa(i); ut.push([P.har('smelte'), P.har('magma'), P.har('vulkan')]); } return ut; }, vulkan);
  assert.deepEqual(t.findIndex(v => v[2]) + 1, vulkan, 'vulkanen kommer på riktig steg'); assert.ok(t.findIndex(v => v[0]) < t.findIndex(v => v[2]), 'smeltingen kommer før vulkanen');
  const g = await p.evaluate(async n => { await P.gaa(n); const ut = []; for (const v of [0, .3, .7, 1]) { await P.sett({ mag: 1, v }); const e = P.f('magma')[0].querySelector('path'), L = e.getTotalLength(), y = [...Array(41)].map((_, i) => e.getPointAtLength(L * i / 40).y); ut.push([Math.min(...y), y[40]]); } return ut; }, vulkan);
  for (const [topp, ende] of g) assert.ok(ende - topp < 3, `magmaen kommer ikke over bakken før vulkanen er bygd: ${topp} og ${ende}`); stiger(g.map(v => -v[1]), 'magmaen følger vulkanen oppover');
  const kammer = await p.evaluate(async n => { await P.gaa(n); const ut = []; for (const mag of [.2, .4, .6, .8, 1]) { await P.sett({ mag, v: 0 }); const g = P.f('magma')[0], e = g.querySelector('ellipse'), l = [...g.querySelectorAll('path')].at(-1), L = l.getTotalLength(); ut.push([P.syns(e), l.getPointAtLength(L * (1 - l.getAttribute('stroke-dashoffset'))).y < +e.getAttribute('cy') + 4]); } return ut; }, vulkan);
  assert.ok(kammer.at(-1)[0] && kammer.every(([fylt, naadd]) => naadd || !fylt), `magmakammeret er tomt til magmaen kommer dit: ${JSON.stringify(kammer)}`);
  const staar = await p.evaluate(async n => { await P.gaa(n); const ut = []; for (const [v, fj] of [[.4, 0], [1, 0], [1, .5], [1, 1]]) { await P.sett({ v, fj }); const e = P.f('vulkan')[0].querySelector('path'), q = P.boks(e), vx = new DOMPoint(q.x, 0).matrixTransform(e.getScreenCTM().inverse()).x; for (const d of [-40, -20, 20, 40]) { const a = P.snitt(e, vx + d * v), c = P.snitt(P.f('skorpa-over')[0], vx + d * v); ut.push(c[0] - a[1]); } } return ut; }, vulkan);
  assert.ok(Math.max(...staar) < 4, `vulkanen står på bakken, uten glipe: ${staar}`);
  const k = await p.evaluate(async () => { await P.gaa(3); const ut = []; for (const v of [0, .35, .7, 1]) { await P.sett({ kile: v }); ut.push(P.boks(P.f('sandkile')[0]).bredde); } return ut; }); stiger(k, 'sanden ved gropa hoper seg opp litt etter litt');
}
const REGLER = {
  async andes(p) {
    await synker(p, { skjelv: 4, smelter: 5, vulkan: 6 });
    const f = await p.evaluate(async () => { await P.gaa(7); const ut = []; for (const fj of [0, .5, 1]) { await P.sett({ fj }); ut.push(P.snitt(P.f('skorpa-over')[0], 330)); } return ut; }); stiger(f.map(v => -v[0]), 'fjellene løftes'); stiger(f.map(v => v[1]), 'skorpa blir tykkere nedover også');
  },
  async marianene(p) {
    await synker(p, { skjelv: 4, smelter: 4, vulkan: 5, fra: -1 });
    const e = await p.evaluate(async () => { await P.gaa(3); const m = P.boks(P.vis('mal')[0]), f = P.boks(P.vis('everest')[0]); return { vann: m.hoyde, fjell: f.hoyde }; }); naer(e.vann / (e.vann + e.fjell), 2086 / 10935, .04, 'vannet over Mount Everest er i samme målestokk som gropa');
    const o = await p.evaluate(async () => { await P.gaa(6); const ut = []; for (const bue of [0, .2, .4, 1]) { await P.sett({ bue }); ut.push([...P.f('oybue')[0].children].filter(P.syns).length); } return ut; }); assert.equal(o[0], 0, 'ingen øybue først'); assert.ok(o[3] >= 3 && o[1] >= 1, `flere øyer på rekke: ${o}`); stiger(o, 'øyene kommer én etter én');
  },
  async himalaya(p) {
    const r = await p.evaluate(async () => { await P.gaa(3); const ut = []; for (const kol of [0, .5, 1]) { await P.sett({ kol, rot: kol }); const a = P.boks(P.f('skorpa-asia')[0]), f = P.punkt(P.f('fossil')[0]), hav = P.punkt(P.f('fossil')[0].parentElement, 0, 0).y; ut.push({ flak: P.f('skyveflak').map(e => +e.dataset.x), topp: a.t, bunn: a.b, fossil: f.y - hav, hav: P.har('hav') }); } return ut; });
    for (const i of [0, 1, 2]) assert.ok(r[2].flak[i + 1] - r[2].flak[i] < r[0].flak[i + 1] - r[0].flak[i] - 5, 'flakene kommer nærmere hverandre: skorpa blir kortere');
    stiger(r.map(v => -v.topp), 'skorpa vokser oppover'); stiger(r.map(v => v.bunn), 'skorpa vokser nedover'); assert.ok(r[0].fossil > 0 && r[2].fossil < -60, `kalksteinen går fra havbunnen til toppen: ${r.map(v => v.fossil)}`); assert.ok(!r[2].hav, 'havet er borte til slutt');
    const t = await p.evaluate(async () => { const ut = []; for (let i = 2; i <= 5; i++) { await P.gaa(i); ut.push([P.har('smelte-i-skorpa'), P.har('vulkan'), P.har('magma'), P.har('fokus')]); } const s = P.vis('smelte-i-skorpa')[0], k = [...P.f('skorpa-asia'), ...P.f('skorpa-india')]; return { ut, inni: [...s.querySelectorAll('ellipse')].map(e => P.boks(e)).every(q => k.some(x => P.inni(x, q))), mal: (await P.gaa(4), P.vis('tykkelse')[0].querySelectorAll('path')).length }; });
    assert.deepEqual(t.ut.map(v => v[0]), [false, false, false, true], 'det smelter sent'); assert.ok(t.ut.every(v => !v[1] && !v[2]), 'ingen vulkan og ingen vei opp for magmaen'); assert.ok(t.ut[3][3], 'skjelvene vises'); assert.ok(t.inni, 'smeltingen blir nede i skorpa');
    const m = await p.evaluate(async () => { await P.gaa(4); return [...P.vis('tykkelse')[0].querySelectorAll('path')].map(e => P.boks(e).hoyde); }); naer(m[1] / m[0], 2.2, .3, 'skorpa er omtrent dobbelt så tykk under fjellene');
    // India er én plate, og alt glir jevnt: kontinentet og plata flytter seg like langt, sundet smalner til det er lukket, og ingen punkter i berget hopper
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    const film = await p.evaluate(async () => { const D = trinn.rigg.tavle.D, ut = []; for (const n of [2, 3, 4]) { await P.gaa(n - 1); trinn.gaa(n - 1); const q = []; for (let t = 0; t <= trinn.ctx.steg.ms; t += 150) { trinn.frys(t); await P.rute(1); const g = D.form(trinn.ctx.s); q.push({ sund: g.sjo ? g.sjo[1] - g.sjo[0] : 0, farge: document.getElementById(D.b.nr + 'gs0').getAttribute('x1') - g.plate(-70, 45)[0], p: [...[-500, -300, -150, -62, -10].map(X => g.pos(X, .1, g.hvilket(X, .1))), ...[-400, -100, 60].map(X => g.plate(X, 20)), g.Kp[8], g.Kp[16], g.Np[6]] }); } trinn.ferdig(); await P.rute(); ut.push({ n, q, plater: P.vis('plate').length }); } return ut; });
    for (const { n, q } of film) q[0].p.forEach((_, i) => { const v = q.slice(1).map((x, k) => [0, 1].map(j => x.p[i][j] - q[k].p[i][j])); assert.ok(Math.hypot(...v[0]) < .5, `steg ${n}: punkt ${i} begynner fra ro`); v.slice(1).forEach((x, k) => assert.ok(Math.hypot(x[0] - v[k][0], x[1] - v[k][1]) < 4, `steg ${n}: punkt ${i} hopper etter ${150 * k + 300} ms: ${v[k]} og ${x}`)); });
    for (const { n, q } of film) assert.ok(q.every(x => Math.abs(x.farge) < 10), `steg ${n}: fargen sitter fast i plata, så havbunnen ikke blir brun mens eleven ser på: ${q.map(x => Math.round(x.farge))}`);
    const [hav, fold] = film, gikk = i => hav.q[hav.q.length - 1].p[i][0] - hav.q[0].p[i][0]; naer(gikk(0), 300, .5, 'India kommer nærmere'); naer(gikk(5), gikk(0), .5, 'det stive berget under flytter seg like langt som skorpa');
    assert.ok(hav.q[0].sund > 400 && hav.q[hav.q.length - 1].sund === 0 && hav.q.slice(1).every((x, i) => x.sund <= hav.q[i].sund + .01), `sundet smalner til det er lukket: ${hav.q.map(x => Math.round(x.sund))}`); assert.deepEqual([hav.plater, fold.plater], [2, 1], 'den sunkne havbunnen er borte etter at den løsnet');
    const til = await p.evaluate(async () => { const kol = () => JSON.parse(trinn.rigg.tavle.D.sig).kol, ut = []; await P.gaa(3); ut.push(kol()); trinn.gaa(1); await P.rute(2); ut.push(kol()); await new Promise(r => setTimeout(r, 1300)); ut.push(kol()); return ut; });
    assert.ok(til[0] === 1 && til[1] > .3 && til[2] < .001, `fjellene krymper når eleven går tilbake, de blir ikke bare borte: ${til}`);
    const utsnitt = await p.evaluate(async () => { await P.gaa(2); trinn.gaa(2); await new Promise(r => setTimeout(r, 600)); const midt = trinn.ctx.k.d; trinn.gaa(2, { om: true }); trinn.ferdig(); await P.rute(); return [midt, trinn.ctx.k.d, trinn.ctx.steg.k.d]; }); await p.emulateMedia({ reducedMotion: 'reduce' });
    assert.ok(utsnitt[0] > utsnitt[2] + 1, 'bildet er på vei inn når eleven spiller av igjen'); naer(utsnitt[1], utsnitt[2], .01, 'zoomen går helt fram også når steget spilles av igjen underveis');
    const igjen = await p.evaluate(async () => { const ut = []; for (const [fra, til] of [[5, 6], [2, 1]]) { await P.gaa(fra); const antall = trinn.rigg.tavle.merker.size; trinn.gaa(til - 1); await new Promise(r => setTimeout(r, 900)); ut.push([antall, [...trinn.rigg.tavle.merker.keys()]]); } return ut; });
    for (const [n, navn] of igjen) { assert.ok(n > 1, 'tegningen har navn'); assert.deepEqual(navn, [], 'navnene i tegningen går bort når kartet kommer, ellers står de oppå kartet når eleven går tilbake'); }
  },
  async atlanterhavet(p) {
    const t = await p.evaluate(async () => { const ut = []; for (let i = 2; i <= 5; i++) { await P.gaa(i); ut.push([Math.max(0, ...P.tall('blokk', 'ned').map(Math.abs)) > 5, P.har('hav') || P.har('havflate'), P.har('havbunnsskorpe') && P.vis('aldersband').length > 2]); } return ut; });
    assert.ok(t[1][0] && !t[1][1], 'midten synker før havet kommer'); assert.ok(t[2][1], 'havet trenger inn'); assert.ok(t[3][2], 'ny havbunn til slutt'); assert.ok(!t[0][1] && !t[1][2], 'ingen havbunn før kontinentet er revnet');
    const b = await p.evaluate(async () => { await P.gaa(5); const ut = []; for (const u of [.3, .6, 1]) { await P.sett({ ut: u }); ut.push(P.vis('aldersband').map(e => { const q = e.getBBox(); return [q.x + q.width / 2, e.getAttribute('fill')]; })); } return ut; });
    for (const l of b) { const v = l.filter(a => a[0] < 0).sort((a, c) => c[0] - a[0]), h = l.filter(a => a[0] > 0).sort((a, c) => a[0] - c[0]); assert.equal(v.length, h.length, 'like mange bånd på hver side'); v.forEach((a, i) => { naer(-a[0], h[i][0], .5, 'havbunnen flytter seg like langt ut på begge sider'); assert.equal(a[1], h[i][1], 'samme alder på begge sider'); }); assert.notEqual(h[0][1], h.at(-1)[1], 'havbunnen blir eldre utover'); }
    assert.ok(await p.evaluate(async () => { for (let i = 2; i <= 6; i++) { await P.gaa(i); if (P.tall('fokus', 'dyp').some(d => d > 0)) return false; } return true; }), 'ingen dype skjelv der platene går fra hverandre');
  },
  async sanandreas(p) {
    const g = await p.evaluate(async () => { const { glide, flytting } = await import('/assets/geography/platedrift/glide.js?v=3'), D = glide(), ut = {}; const gap = S => Math.max(...[10, 80, 200, 400].flatMap(v => [-1, 1].map(t => { const [u, w] = D.G(S)(D.uF(v), v, t); return Math.abs(u - D.uF(w)); }))); ut.gap = [[0, 0], [.3, 0], [1, 0], [1, .5], [1, 1]].map(([g, br]) => gap({ g, br })); const d = (s, S) => flytting(s, S); ut.kontakt = [d(-.01, { g: 1, br: 0 }), d(.01, { g: 1, br: 0 })]; ut.langt = [d(-400, { g: 1, br: 0 }), d(400, { g: 1, br: 0 })]; ut.etter = [d(-.01, { g: 1, br: 1 }), d(.01, { g: 1, br: 1 })]; return ut; });
    for (const v of g.gap) naer(v, 0, .5, 'ingen åpning langs grensen, verken før eller etter bruddet'); naer(g.kontakt[1] - g.kontakt[0], 0, .5, 'grensen sitter fast før bruddet'); assert.ok(Math.abs(g.langt[1] - g.langt[0]) > 80, 'lenger unna flytter platene seg'); assert.ok(Math.abs(g.etter[1] - g.etter[0]) > 80 && Math.sign(g.etter[1] - g.etter[0]) === Math.sign(g.langt[1] - g.langt[0]), 'ved bruddet hopper sidene forbi hverandre, samme vei som platene');
    const t = await p.evaluate(async () => { const ut = []; for (let i = 2; i <= 5; i++) { await P.gaa(i); ut.push({ fast: P.har('laast'), magma: P.har('magma') || P.har('vulkan') || P.har('smelte'), fokus: P.har('fokus') }); } const k = P.f('gjerde')[0].getBBox(); return { ut, gjerde: k.y + k.height }; });
    assert.deepEqual(t.ut.map(v => v.fast), [false, true, true, false], 'grensen er låst fram til skjelvet'); assert.ok(t.ut.every(v => !v.magma), 'ingen magma ved en glidegrense'); assert.ok(t.ut[3].fokus && !t.ut[2].fokus, 'skjelvet starter når grensen slipper'); assert.ok(t.gjerde < 0, 'begge delene av gjerdet synes etter skjelvet');
  },
  async hawaii(p) {
    // Alderen skal ikke røpes før svaret, men alltid komme etterpå, også når eleven svarer før kartet er framme
    const alder = await p.evaluate(async () => { const med = () => P.merker().filter(m => /mill\. år|vokser/.test(m[0])).length, ut = []; for (const vent of [900, 0]) { await P.gaa(6); trinn.gaa(6, { hopp: true }); if (vent) await P.stille(vent); const foer = med(); document.querySelector('.styr .alt button').click(); await P.stille(900); ut.push([foer, med()]); } return ut; }); assert.deepEqual(alder, [[0, 5], [0, 5]], `alderen på øyene kommer etter svaret: ${JSON.stringify(alder)}`);
    const r = await p.evaluate(async () => { await P.gaa(6); const ut = []; for (const gli of [0, 1, 1.5, 2, 3.02]) { await P.sett({ gli }); const s = P.boks(P.f('soyle')[0]); ut.push({ gli, soyle: [s.v, s.h, s.t], plate: +P.f('flytter-seg')[0].dataset.gli, v: P.f('vulkan').map(e => ({ x: +e.dataset.x, topp: +e.dataset.topp, vekst: +e.dataset.vekst, varme: +e.dataset.varme })), magma: P.vis('magma').map(e => +e.dataset.x) }); } return ut; });
    for (const v of r) v.soyle.forEach((x, i) => naer(x, r[0].soyle[i], .5, 'hotspotet står stille')); for (let i = 1; i < r.length; i++) { const d = r[i].v[0].x - r[i - 1].v[0].x, q = r[i].plate - r[i - 1].plate; assert.ok(d < -20, 'øya flytter seg med plata, mot nordvest'); naer(Math.abs(d), Math.abs(q), .2, 'øya og havbunnen flytter seg like langt'); }
    const s = r.at(-1).v.filter(v => v.vekst > .9); assert.ok(s.length >= 4, 'flere øyer på rekke'); stiger(s.map(v => v.x), 'de eldste er lengst fra hotspotet'); stiger(s.map(v => -v.topp), 'eldre øyer er lavere'); assert.ok(s[0].topp > 0 && s.at(-1).topp < 0, 'den eldste er under vann, den yngste er en øy'); assert.ok(s[0].varme === 0 && s.at(-1).varme === 1, 'vulkanene slokner når de forlater hotspotet'); assert.ok(r.at(-1).magma.every(x => Math.abs(x) < 60), `magma bare over hotspotet: ${r.at(-1).magma}`);
  },
};

// ---------- gjennomgang av stegene ----------
const ULOV = [/PowerPoint|pensum|lærer|nettsted|Viten|som du ser|hva som skjer/i, /\bplaten\b|varmepunkt|Marianegropen/i, /\d\.\d/]; let titler = new Map();
async function steg(p, del, [b, h], feil, bareTegnet) {
  await p.setViewportSize({ width: b, height: h }); await p.evaluate(async d => { trinn.bytt(d); await new Promise(r => { const f = () => document.getElementById('app').dataset.del === d && trinn.del?.id === d && document.getElementById('app').dataset.klar ? r() : setTimeout(f, 30); f(); }); await P.rute(); }, del);
  assert.equal(await p.evaluate(() => trinn.del.steg.length), FANER[del], `${del}: antall steg`);
  for (let n = 1; n <= FANER[del]; n++) {
    if (bareTegnet && await p.evaluate(n => !!trinn.del.steg[n - 1].kart, n)) continue;
    const t0 = Date.now(), maal = vent => p.evaluate(async ([n, vent]) => { await P.stille(vent ?? (trinn.del.steg[n - 1].kart ? 300 : 60)); const r = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }, rull = document.querySelector('.rull'), lag = document.querySelector('.scene > .paa');
      return { t: document.querySelector('.kort h2').textContent, tekst: document.querySelector('.tekst').innerText, kort: r(document.querySelector('.kort')), verktoy: r(document.querySelector('.verktoy')), rull: rull.scrollHeight - rull.clientHeight, bredde: document.documentElement.scrollWidth, tegnet: !!lag && (lag.querySelectorAll('[data-feature]').length > 5 || !!lag.querySelector('canvas')), merker: P.merker(), pekt: trinn.del.steg[n - 1].kart ? [] : [...P.f('piler').flatMap(e => [...e.children]), ...P.f('fokus'), ...P.f('steinprove')].filter(P.syns).map(r) }; }, [n, vent]), sjekk = (m, naar = '') => {
    const hvor = `${del} ${n} «${m.t}» ${b}x${h}${naar}`, ord = m.tekst.trim().split(/\s+/).length, treff = (a, c) => Math.min(a[2], c[2]) - Math.max(a[0], c[0]) > 2 && Math.min(a[3], c[3]) - Math.max(a[1], c[1]) > 2;
    assert.ok(m.t && m.t.split(/\s+/).length <= 7 && ord >= 12 && ord <= 60, `${hvor}: tittel og ${ord} ord`); for (const u of ULOV) assert.ok(!u.test(m.t + ' ' + m.tekst), `${hvor}: ${u}`); if (titler.has(m.t)) assert.equal(titler.get(m.t), del + n, `${hvor}: overskriften er brukt før`); titler.set(m.t, del + n);
    if (process.env.VIS) console.log(`  ${hvor}: ${ord} ord, ${m.merker.length} navn, ${Date.now() - t0} ms`);
    assert.ok(m.tegnet, `${hvor}: figuren mangler`); assert.ok(m.rull <= 2, `${hvor}: teksten må rulles`); assert.ok(m.bredde <= b + 1, `${hvor}: siden er for bred`); assert.ok(m.kort[0] > -1 && m.kort[2] < b + 1 && m.kort[3] < h + 1, `${hvor}: kortet går utenfor`);
    for (const q of m.pekt) assert.ok(q[0] >= 0 && q[1] >= 0 && q[2] <= b && q[3] <= h && !treff(q, m.kort), `${hvor}: en pil, en steinprøve eller et skjelv er kuttet: ${q.map(Math.round)}`);
    m.merker.forEach(([a, q], i) => { assert.ok(q[0] >= -1 && q[1] >= -1 && q[2] <= b + 1 && q[3] <= h + 1, `${hvor}: «${a}» går utenfor bildet`); assert.ok(!treff(q, m.kort), `${hvor}: «${a}» ligger bak kortet`); assert.ok(!treff(q, m.verktoy), `${hvor}: «${a}» ligger bak knappene`); for (const [c, v] of m.merker.slice(i + 1)) assert.ok(!treff(q, v), `${hvor}: «${a}» og «${c}» overlapper`); });
    };
    await p.evaluate(n => P.gaa(n), n); sjekk(await maal());
    // Etter svaret kommer det mer tekst i kortet, og på Hawaii også alderen på øyene. Det skal få plass det også
    if (await p.evaluate(() => { const k = document.querySelector('.styr .alt button'); k?.click(); return !!k; })) sjekk(await maal(900), ' etter svaret');
  }
  assert.deepEqual(feil, [], `${del}: feil på siden`);
}
/** Spørsmålene: galt svar forklares, riktig svar bekreftes. Og stegene ender likt enten de spilles av eller hoppes til. */
async function bruk(p, del) {
  const sp = await p.evaluate(async n => { const ut = []; for (let i = 1; i <= n; i++) { await P.gaa(i); const k = document.querySelectorAll('.styr .alt button').length; for (let j = 0; j < k; j++) { await P.gaa(i); const b = document.querySelectorAll('.styr .alt button')[j]; b.click(); const s = document.querySelector('.styr .svar'); ut.push([i, b.classList.contains('feil'), s.classList.contains('nei'), s.innerText.length]); } } return ut; }, FANER[del]);
  assert.ok(del === 'himalaya' || del === 'sanandreas' || sp.length >= 2, `${del}: spørsmålet mangler`); for (const [i, galt, nei, l] of sp) assert.ok(galt === nei && l > 25, `${del} ${i}: svaret forklares ikke`); if (sp.length) assert.ok(sp.some(v => !v[1]) && sp.some(v => v[1]), `${del}: både riktig og galt svar`);
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  const ulikt = await p.evaluate(async n => { const ut = []; for (let i = 2; i <= n; i++) { await P.gaa(i - 1); trinn.gaa(i - 1); trinn.ferdig(); await P.rute(); trinn.ferdig(); const a = { ...trinn.ctx.s }; await P.gaa(i); const b = trinn.ctx.s; for (const k in b) if (typeof b[k] === 'number' && Math.abs(b[k] - a[k]) > .001) ut.push(`${i}: ${k} ${a[k]} ≠ ${b[k]}`); } return ut; }, FANER[del]);
  const fort = await p.evaluate(async () => { const n = trinn.del.steg.findLastIndex(x => !x.kart), rull = document.querySelector('.kort .rull'), ut = []; await P.gaa(2); for (let i = 2; i <= n; i++) { trinn.gaa(i); if (rull.scrollHeight > rull.clientHeight + 1) ut.push(`${i + 1}: glimt av rullefelt mens teksten glir inn`); await new Promise(r => setTimeout(r, 70)); }
    await P.rute(); trinn.ferdig(); await P.rute(); const a = { ...trinn.ctx.s }; await P.gaa(n + 1); const b = trinn.ctx.s; for (const k in b) if (typeof b[k] === 'number' && Math.abs(b[k] - (a[k] ?? 0)) > .001) ut.push(`${k} ${a[k]} ≠ ${b[k]}`); return ut; });
  assert.deepEqual(fort, [], `${del}: tegningen blir riktig når noen blar fort`);
  await p.emulateMedia({ reducedMotion: 'reduce' }); assert.deepEqual(ulikt, [], `${del}: steget ender likt når det spilles av`);
}
async function felles(p, base) {
  for (const [h, d] of [...Object.entries(HASH), ['hawaii', 'hawaii'], ['andes', 'andes']]) { await p.evaluate(h => { location.hash = h; }, h); await p.waitForFunction(d => document.getElementById('app').dataset.del === d, d, { timeout: 8000 }).catch(() => assert.fail(`#${h} åpner ikke ${d}`)); }
  await p.goto(`${base}${SIDE}#divergent`); await p.waitForFunction(() => document.getElementById('app').dataset.klar); assert.equal(await p.evaluate(() => document.getElementById('app').dataset.del), 'atlanterhavet', 'gammel adresse åpner riktig fane');
  await p.goto(`${base}${SIDE}?del=himalaya&steg=3`); await p.waitForFunction(() => document.getElementById('app').dataset.klar); assert.deepEqual(await p.evaluate(() => [trinn.del.id, trinn.i]), ['himalaya', 2], 'lenke rett til et steg');
  await p.keyboard.press('ArrowRight'); assert.equal(await p.evaluate(() => trinn.i), 3, 'pil til høyre'); await p.keyboard.press('ArrowLeft'); assert.equal(await p.evaluate(() => trinn.i), 2, 'pil til venstre');
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.seg:not(.avsnitt) button')].map(b => b.textContent)), ['Andesfjellene', 'Marianegropa', 'Himalaya', 'Atlanterhavet', 'San Andreas', 'Hawaii']);
  await p.click('#kilder'); const o = await p.evaluate(() => ({ apen: document.getElementById('om').open, del: [...document.querySelectorAll('#om details[open]')].map(d => d.dataset.del), alle: [...document.querySelectorAll('#om details')].map(d => [d.dataset.del, d.querySelectorAll('p').length, d.querySelectorAll('a').length]), lenker: [...document.querySelectorAll('#om a')].every(a => a.protocol === 'https:' && a.target === '_blank' && /noopener/.test(a.rel)) })); assert.ok(o.apen && o.lenker); assert.deepEqual(o.del, ['himalaya'], 'forklaringen til fanen er åpen'); assert.deepEqual(o.alle.map(v => v[0]), Object.keys(FANER)); assert.ok(o.alle.every(v => v[1] > 0 && v[2] > 0), 'forenklinger og kilder i hver fane'); await p.keyboard.press('Escape'); assert.ok(!await p.evaluate(() => document.getElementById('om').open));
  const t = () => p.evaluate(() => document.documentElement.dataset.theme), t0 = await t(); await p.click('#lys'); assert.notEqual(await t(), t0, 'mørk modus'); await p.click('#lys');
  await p.evaluate(() => trinn.gaa(trinn.del.steg.length - 1, { hopp: true })); await p.click('[data-neste]'); await p.waitForFunction(() => document.getElementById('app').dataset.del === 'atlanterhavet', null, { timeout: 8000 }); assert.ok(fs.readFileSync(path.join(root, 'geografi.html'), 'utf8').includes('geografi/platedrift-og-landformer.html?embedded=1'), 'siden ligger i geografisiden');
}

(async () => {
  let base = process.env.BASE_URL, server; if (!base) { server = http.createServer((q, r) => { const f = path.resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root + path.sep)) return r.writeHead(403).end(); fs.readFile(f, (e, d) => e ? r.writeHead(404).end() : r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }).end(d)); }); await new Promise(r => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${server.address().port}`; }
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  try {
    const feil = [], aapne = async (b, h) => { const ctx = await browser.newContext({ viewport: { width: b, height: h }, reducedMotion: 'reduce' }); await ctx.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort()); await ctx.addInitScript(hjelpere);
    const p = await ctx.newPage(); p.on('pageerror', e => feil.push(process.env.VIS ? e.stack : e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED|favicon|usage/.test(m.text() + m.location().url)) feil.push(m.text()); }); p.on('response', r => { if (r.status() >= 400) feil.push(`${r.status()} ${r.url()}`); });
    await p.goto(base + SIDE, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => document.getElementById('app').dataset.klar, null, { timeout: 30000 }); return p; };
    // Siden ser etter telefon når den lastes. Derfor får telefonen sin egen side
    const p = await aapne(1066, 651), tlf = kjor.some(d => FANER[d]) && await aapne(402, 780);
    for (const d of kjor) { const t0 = Date.now(); if (d === 'felles') await felles(p, base); else { await steg(tlf, d, [402, 780], feil); await steg(p, d, [1357, 651], feil, true); await steg(p, d, [1920, 1080], feil, true); await steg(p, d, [1066, 651], feil); await REGLER[d](p); await bruk(p, d); } assert.deepEqual(feil, [], `${d}: feil på siden`); console.log(`${d}: ok (${((Date.now() - t0) / 1000).toFixed(1)} s)`); }
  } finally { await browser.close(); server?.close(); }
})().catch(e => { console.error(e.message || e); if (process.env.VIS) console.error(e.stack); process.exit(1); });
