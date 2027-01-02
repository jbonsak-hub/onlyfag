/* To kontinenter støter sammen, vist på kloden fra «Norges geologiske historie» (virkelige platebaner, se norgeshistorie/klode.js).
   Kontinentet der eleven er, holdes i ro og ligger slik det ligger på kartet i dag. Da ser en hvem som kommer, og fra hvilken kant. */
import { lagKlode, flytt, bredde, lengde } from '../norgeshistorie/klode.js?v=3';
import { klem, mix, myk } from './fold-form.js?v=1';
const R = Math.PI / 180;
const STED = {
  app: { plate: 'lau', midt: [-73, 34], fra: 395, til: 300, R: [.60, .74], navn: [['Nord-Amerika', 'lau', -101, 45], ['Afrika', 'afr', 10, 12], ['Pennsylvania', 'lau', -77.4, 40.6, 1]] },
  oslo: { plate: 'bal', midt: [2, 64], fra: 462, til: 405, R: [.74, 1.34], navn: [['Grønland', 'gro', -47, 70.5], ['Skandinavia', 'bal', 35, 66.5], ['Oslo', 'bal', 10.7, 59.9, 2]] },
};
let lov, K = null, boks;
/** Gjør klar kloden. Løftet gir false når nettleseren ikke kan vise den. */
export const hent = () => lov ??= (boks = Object.assign(document.createElement('div'), { className: 'fkule' }), boks.style.cssText = 'position:fixed;width:600px;height:600px;visibility:hidden', document.body.append(boks), lagKlode(boks).then(k => { K = k; boks.style.cssText = ''; boks.remove(); return !k.borte; }));
/** Tegner kloden i el når sammenstøtet har kommet u (0–1) på vei. Gir tida og navnene med plass på skjermen. */
export function tegn(el, sted, u, B, H) {
  const k = K; if (!k || k.borte) return null; const s = STED[sted], ma = mix(s.fra, s.til, klem(u)), d = Math.ceil(Math.hypot(B, H) / 2) * 2; if (boks.parentNode !== el) el.prepend(boks); if (boks.clientWidth !== d) boks.style.width = boks.style.height = d + 'px';
  k.maal(); const a = flytt(s.plate, ...s.midt, ma), n = flytt(s.plate, s.midt[0], s.midt[1] + 1, ma), la = bredde(a), lo = lengde(a), sb = Math.sin(lo * R), cb = Math.cos(lo * R), sa = Math.sin(la * R), ca = Math.cos(la * R), e = n.map((v, i) => v - a[i]), v = Math.atan2(cb * e[1] - sb * e[0], ca * e[2] - sa * (cb * e[0] + sb * e[1])), r = Math.max(H, B * .6) * mix(...s.R, myk(.1, 1, u)), c = Math.cos(v), q = Math.sin(v);
  k.tegn({ ma, lat: la, lon: lo, cx: d / 2, cy: d / 2, R: r, norge: 0, ekvator: 0, lys: .8 }); boks.style.transform = `translate(-50%,-50%) rotate(${-v}rad)`;
  return { ma, navn: s.navn.map(([t, p, x, y, pinne]) => { const [X, Y, synlig] = k.pro(p, x, y), i = X - d / 2, j = Y - d / 2; return { t, pinne, synlig, x: B / 2 + i * c + j * q, y: H / 2 - i * q + j * c }; }) };
}
