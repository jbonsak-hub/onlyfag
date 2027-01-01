/* Bytte av 3D-scene uten tomme bilder. Er neste scene ikke ferdig laget, blir det forrige bildet stående til den er klar. Da spilles steget fra begynnelsen. */
const naa = () => performance.now();
let fast = null, sisteHopp = true; // fast er bildet som står stille: { c: lerretet, n: scenen det venter på, klar() }

/** Tar vare på bildet som vises nå, og legger det øverst til scene n er klar. */
function frys(M, n, klar) {
  if (fast) { fast.n = n; fast.klar = klar; return; } if (!M?.W) return; M.tegn(); const L = M.lerret, c = Object.assign(document.createElement('canvas'), { width: L.width, height: L.height, className: 'b3-kryss' }); c.getContext('2d').drawImage(L, 0, 0); L.after(c); fast = { c, n, klar };
}
/** Kalles i hvert bilde med nummeret på scenen som skal vises. Toner bort det frosne bildet når det ikke trengs lenger. */
export function tin(n) { if (!fast || fast.n === n && !fast.klar()) return; const { c } = fast; fast = null; requestAnimationFrame(() => requestAnimationFrame(() => { c.style.opacity = 0; })); setTimeout(() => c.remove(), 850); }

/** Et steg trenger scene n, men den er ikke klar ennå. p er løftet som lager den, og klar() sier om den er ferdig. */
export function vent(rigg, ctx, n, p, klar) {
  const nr = ctx.nr, t0 = naa(), kart = !!rigg.K && (rigg.paa === 'kart' || rigg.borteT - t0 > 700);
  // Kommer vi fra kartet, blir kartet stående. Overgangen fra kartet spilles når scenen er klar
  if (kart) { const hold = () => { if (!klar() && ctx.nr === nr) rigg.vis('kart', true); }; hold(); requestAnimationFrame(hold); } else frys(rigg.M, n, klar);
  p.then(() => { if (ctx.nr !== nr || ctx.s.scene !== n) return; if (sisteHopp) { if (kart) rigg.vis('3d'); } else if (kart || naa() - t0 > 300) { const x = ctx.steg; ctx.gaa(nr, { om: true }); if (!kart && !x.fly) Object.assign(ctx.k, x.k); } ctx.be(); });
}
/** Neste steg er et kart. Bildet fra 3D-scenen blir stående mens kartet hentes og tones inn. */
export function tilKart(rigg, ctx) { frys(rigg.M, ctx.s.scene, () => false); const f = fast, se = () => { if (!f || fast !== f) return; if (!ctx.steg.kart || rigg.paa === 'kart' && naa() > rigg.borteT) { fast = null; f.c.remove(); } else setTimeout(se, 150); }; se(); }
/** Husker om steget ble åpnet med et hopp. Da vises sluttbildet med en gang, og ingenting skal spilles om igjen. Steg som flytter kameraet selv, har fly: true. */
export const merk = steg => steg.map(x => ({ ...x, inn(c, o) { sisteHopp = !!(o.hopp || o.tilbake || c.rolig.matches); x.inn?.(c, o); } }));
