/* Tida oppe til høyre og den lille kloden som viser hvor på jorda Norge lå. Begge følger S.ma (millioner år siden). */
import { fmt, skala } from '../trinn/trinn.js?v=3';
import { bl, klem, myk } from '../blokk3d/blokk.js?v=3';
/** «430 millioner år siden». Runder av så tallet ikke ser mer nøyaktig ut enn det er. */
export function tidstekst(ma) {
  if (ma < 1e-4) return ['I dag', ''];
  if (ma < .1) { const a = ma * 1e6; return [fmt(Math.round(a / 100) * 100), 'år siden']; }
  if (ma >= 995) { const v = Math.round(ma / 100) / 10; return [fmt(v, v % 1 ? 1 : 0), v === 1 ? 'milliard år siden' : 'milliarder år siden']; }
  const v = ma < 10 ? Math.round(ma * 10) / 10 : Math.round(ma / (ma > 150 ? 5 : 1)) * (ma > 150 ? 5 : 1); return [fmt(v, v % 1 ? 1 : 0), v === 1 ? 'million år siden' : 'millioner år siden'];
}
// Navn elevene ikke har lært, får en forklaring under. De minst viktige vises ikke.
const SKJUL = new Set(['Sibir', 'Avalonia', 'Iapetushavet']), MER = { Laurentia: 'Nord-Amerika og Grønland', Gondwana: 'Afrika, Sør-Amerika, India og Antarktis' };
export async function tid(rigg, ctx) {
  const el = Object.assign(document.createElement('div'), { className: 'ngtid' }); el.innerHTML = '<b></b><span></span><i></i>'; ctx.scene.parentElement.append(el); let sist = '', K = null, N = null, U = null, navn = [];
  const lag = document.createElement('div'), skygge = document.createElement('div'); lag.className = 'ngklode'; skygge.className = 'ngskygge'; ctx.scene.parentElement.insertBefore(lag, el); lag.before(skygge); import('./klode.js?v=3').then(async m => { U = m.utsikt; K = await m.lagKlode(lag); N = m.norge; navn = [{ t: 'Norge', plate: 'bal', p: [9, 61], fra: 550, til: 0, k: 'sted' }, ...m.NAVN.filter(n => !SKJUL.has(n.t))].map(n => { const e = document.createElement('div'); e.className = 'b3-merke ' + (n.k || 'navn'); e.innerHTML = `<span>${n.t}${MER[n.t] ? `<small>${MER[n.t]}</small>` : ''}</span>`; lag.append(e); return { ...n, e }; }); ctx.be(); }).catch(e => console.warn('Kloden kunne ikke lastes', e));
  addEventListener('resize', () => { K?.maal(); ctx.be(); });
  const tegn = S => {
    const [a, b] = tidstekst(S.ma ?? 0), st = S.ma < 551 && S.ma > .05 && N ? (v => `Norge lå ${v < -1.5 ? `${Math.round(-v)}°\u00a0sør` : v > 1.5 ? `${Math.round(v)}°\u00a0nord` : 'ved\u00a0ekvator'}`)(N(S.ma).lat) : '', s = a + b + st; if (s !== sist) { sist = s; el.children[0].textContent = a; el.children[1].textContent = b; el.children[2].textContent = st; }
    el.classList.toggle('stor', (S.klode ?? 0) > .5); skygge.classList.toggle('paa', S.scene === 31 && S.osno > .5); el.classList.toggle('vokser', S.klode > .02 && S.klode < .97);
    if (!K || K.borte) return; const W = ctx.app.clientWidth, H = ctx.app.clientHeight, mob = W < 700 || H < 480, u = S.klode ?? 0, ma = klem(S.ma ?? 0, 0, 550), n = N(ma), [v, t, h, bu] = rigg.f || [0, 0, 0, 0], sk = skala(), r0 = S.ma > 551 ? 0 : mob ? 34 : 54 * sk, R1 = Math.min(W - v - h, H - t - bu) * .46, e = myk(0, 1, u);
    const o = U(ma), s0 = klem(n.lat * .75, -60, 60); K.tegn({ ma, lat: bl(s0, o.lat, e), lon: bl(n.lon, o.lon + ((n.lon - o.lon) > 180 ? 360 : n.lon - o.lon < -180 ? -360 : 0), e), cx: bl(W - (mob ? 50 : 84 * sk), v + (W - v - h) / 2, e), cy: bl(mob ? 150 : 196 * sk, t + (H - t - bu) / 2, e), R: bl(r0, R1, e), bak: myk(.25, 1, u), norge: 1, is: klem((.1 - S.ma) / .07) * klem(S.nis ?? 0) });
    for (const m of navn) { const inne = u > .9 && ma <= m.fra && ma >= m.til, [x, y, synlig] = !inne ? [0, 0, false] : m.k ? [K.pro('bal', 7, 58), K.pro('bal', 25, 71)].sort((a, b) => a[1] - b[1])[0] : K.pro(m.plate, ...m.p); m.e.classList.toggle('inne', !!synlig); if (synlig) m.e.style.transform = `translate(${x.toFixed(1)}px,${(y - (m.k ? (mob ? 15 : 18 * sk) : 0)).toFixed(1)}px)`; }
  };
  return { tegn, lever: S => (S.klode ?? 0) > 0 && S.klode < 1 };
}
