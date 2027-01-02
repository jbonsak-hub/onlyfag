/* Bytte av 3D-scene uten tomme bilder. Er neste scene ikke ferdig laget, blir det forrige bildet stående til den er klar. Da spilles steget fra begynnelsen. */
const naa = () => performance.now();
let fast = null, sisteHopp = true, vist = null; // fast er bildet som står stille: { c: lerretet, n: scenen det venter på, klar(), M }. vist er scenen som ble tegnet sist
/** Så lenge det gamle bildet står, skal ikke navnene fra det nye steget ligge oppå det. */
const skjulNavn = (M, v) => { for (const e of [M.lag, M.svg]) e.classList.toggle('navnborte', v); };

/** Tar vare på bildet som vises nå, og legger det øverst til scene n er klar. */
function frys(M, n, klar) {
  if (fast) { fast.n = n; fast.klar = klar; return; } if (!M?.W) return; M.tegn(); const L = M.lerret, c = Object.assign(document.createElement('canvas'), { width: L.width, height: L.height, className: 'b3-kryss' }); c.getContext('2d').drawImage(L, 0, 0); L.after(c); fast = { c, n, klar, M }; skjulNavn(M, true);
}
/** Kalles i hvert bilde med nummeret på scenen som skal vises. Toner bort det frosne bildet når det ikke trengs lenger. */
export function tin(n) { vist = n; if (fast && (fast.n !== n || fast.klar())) bort(); }
/** Når man går til en annen fane, skal ikke bildet bli liggende over den. */
export function rydd() { if (fast) { fast.c.remove(); skjulNavn(fast.M, false); } fast = null; vist = null; }
function bort() { const { c, M } = fast; fast = null; requestAnimationFrame(() => requestAnimationFrame(() => { c.style.opacity = 0; if (!fast) skjulNavn(M, false); })); setTimeout(() => c.remove(), 850); }

/** Et steg trenger scene n, men den er ikke klar ennå. p er løftet som lager den, og klar() sier om den er ferdig. */
export function vent(rigg, ctx, n, p, klar) {
  const x = ctx.steg, nr = ctx.nr, t0 = naa(), kart = !!rigg.K && (rigg.paa === 'kart' || rigg.borteT - t0 > 700);
  // Kommer vi fra kartet, blir kartet stående. Overgangen fra kartet spilles når scenen er klar
  if (kart) { const hold = () => { if (!klar() && ctx.steg === x) rigg.vis('kart', true); }; hold(); requestAnimationFrame(hold); } else frys(rigg.M, n, klar);
  p.then(() => { if (ctx.steg !== x || ctx.s.scene !== n) return; if (sisteHopp) { if (kart) rigg.vis('3d'); } else if (kart || naa() - t0 > 300) { ctx.gaa(nr, { om: true }); if (!kart && !x.fly) Object.assign(ctx.k, x.k); } ctx.be(); }, () => { if (ctx.steg === x) { rydd(); rigg.vis('3d', true); } }); // Feiler den, sier samle.js fra
}
/** Neste steg er et kart. Bildet fra 3D-scenen blir liggende over kartet til kartet er skarpt, men høyst tre sekunder, og tones så bort. */
export function tilKart(rigg, ctx) {
  frys(rigg.M, ctx.s.scene, () => false); const f = fast; if (!f) return; let t0 = 0; Object.assign(f.c.style, { width: '100%', height: '100%', visibility: 'visible', opacity: 1 }); ctx.scene.append(f.c); // Utenfor 3D-laget, for det toner bort når kartet kommer
  const se = () => { if (fast !== f) return; if (rigg.paa === 'kart') t0 ||= naa(); if (!ctx.steg.kart || t0 && naa() - t0 > 250 && (rigg.K.skarp || naa() - t0 > 3000)) bort(); else setTimeout(se, 80); }; se();
}
/** Gjør stegene klare for bytte av scene. Når bildet toner over i en ny scene, står kameraet allerede riktig og glir bare litt nærmere. Steg som flytter kameraet selv, har fly: true.
    Husker også om steget ble åpnet med et hopp. Da vises sluttbildet med en gang, og ingenting skal spilles om igjen. */
export function merk(steg, k0) {
  let k = k0, n = 0; return steg.map(x => { const K = k = { ...k, ...x.k }, N = n = x.s?.scene ?? n; return { ...x, inn(c, o) {
    sisteHopp = !!(o.hopp || o.tilbake || c.rolig.matches); if (!o.hopp && !o.om && !x.fly && !x.kart && vist !== null && vist !== N) { Object.assign(c.k, K); if (o.tilbake) c.flytt(K, 1); else { c.k.d *= 1.13; c.flytt(K, Math.max(x.kms || 0, 2400)); } } x.inn?.(c, o); } }; });
}
