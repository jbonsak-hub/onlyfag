/* Setter sammen flere filer til én del av siden. Hver fil gir { s0, steg, k0?, scene(S, n, t, dt, K, i), lever?(S, n, i), vis?(n), klar?(n), ut?() }.
   Fila får (rigg, ctx, rot) og legger alt den tegner, under rot.
   n er scenenummeret (S.scene), i er steget innenfor fila. vis(n) skjuler alt unntatt scene n, og får 0 når en annen fil eier scenen.
   felles(S, t, dt, K, steg) kjøres til slutt i hvert bilde. kapitler: [{ navn, fil }] gir én fane for hvert kapittel, der fil er nummeret på fila kapittelet begynner med. */
import { lagDel } from './rigg.js?v=3';
/** Lager hver scene én gang. last er { nummer: async () => … }. Går det galt, blir løftet glemt, så scenen kan hentes på nytt. */
export const engang = (last, etter) => { const lover = {}; return n => last[n] ? lover[n] ??= last[n]().then(v => { etter?.(v, n); return v; }).catch(e => { delete lover[n]; throw e; }) : null; };
export async function samle(rigg, ctx, filer, { felles, lever, kapitler, ...mer } = {}) {
  const rot = rigg.rot(), D = await Promise.all(filer.map(async f => (await f()).default(rigg, ctx, rot))), start = []; let n = 0; for (const d of D) { start.push(n); n += d.steg.length; }
  const finn = i => { let j = D.length - 1; while (start[j] > i) j--; return [D[j], i - start[j]]; }, steg = D.flatMap(d => d.steg);
  const del = lagDel({ grenser: { az: [-60, 60], el: [-12, 42] }, ...mer, rigg, rot, steg, s0: Object.assign({ scene: 0 }, ...D.map(d => d.s0 || {})), k0: D[0].k0,
    lever(S, i) { const [d, j] = finn(i); return !!d.lever?.(S, Math.round(S.scene), j) || !!lever?.(S, i); },
    scene(S, t, dt, K, i) { const [d, j] = finn(i), nr = Math.round(S.scene); for (const o of D) o.vis?.(o === d ? nr : 0); d.scene(S, nr, t, dt, K, j); felles?.(S, t, dt, K, steg[i], i); },
    ut() { for (const d of D) { d.vis?.(0); d.ut?.(); } } });
  // Filer med klar(n) lager 3D-scenen n først når den trengs. Neste scene gjøres klar mens man leser. Et steg med kart trenger ingen 3D-scene selv, så der venter det til kartet er framme.
  const nrFor = []; { let v = 0; for (const x of steg) nrFor.push(v = x.s?.scene ?? v); } const klargjor = i => i < steg.length ? finn(i)[0].klar?.(nrFor[i]) : null, inn = del.inn;
  del.inn = (x, i, o) => { inn.call(del, x, i, o); const p = x.kart ? null : klargjor(i), bort = () => { ferdig = true; if (ctx.steg === x) ctx.app.querySelector('.venter')?.remove(); }; let ferdig = !p; p?.then(() => { bort(); ctx.be(); }, e => { console.error(e); bort(); if (ctx.steg === x) ctx.melding('Bildet kunne ikke lastes.', () => ctx.gaa(i, { om: true })); }); if (p) setTimeout(() => { if (!ferdig && ctx.steg === x && !ctx.app.querySelector('.venter')) ctx.app.append(Object.assign(document.createElement('p'), { className: 'venter', textContent: 'Laster …' })); }, 350); setTimeout(() => { if (ctx.steg === x) (window.requestIdleCallback || setTimeout)(() => { for (const n of x.kart ? [i, i + 1] : [i + 1]) klargjor(n)?.catch(() => {}); }); }, 1400); };
  if (kapitler) del.kapitler = kapitler.map(k => ({ navn: k.navn, fra: start[k.fil] })); return del;
}
