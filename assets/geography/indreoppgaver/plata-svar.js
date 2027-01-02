// Svarene i «Skjelvene avslører plata»: et klikk på kartet, linja langs skjelvene og plassen til vulkanen.
import { el } from './figur.js?v=1';
import { dom, FASITLINJE } from './plata-linje.js?v=1';
import { dypVed, FORM } from './plata-snitt.js?v=1';
import { VULKAN } from './plata-figur.js?v=1';
import { MIDT, se } from './plata-data.js?v=1';

const rundt = (n, t = 10) => Math.round(n / t) * t;

// Eleven klikker der skjelvene starter dypest. Stedet måles mot de nærmeste ekte skjelvene. Et klikk rett på ett dypt skjelv er også riktig.
export function dypsvar({ state, kart: f, endret }) {
  const merke = el('span', { class: 'kart-merke', 'aria-hidden': 'true' });
  const her = () => {
    const [u, v] = state.sted, N = f.d ? f.d.skjelv.map(q => [Math.hypot(q[0] - u, q[1] - v), q[2]]).filter(q => q[0] < 60).sort((a, b) => a[0] - b[0]).slice(0, 11) : [], D = N.map(q => q[1]).sort((a, b) => a - b);
    return { n: N.length, dyp: D[D.length >> 1] ?? 0, ett: N[0]?.[0] < 25 ? N[0][1] : 0, grop: u > 255 && u < 345 };
  };
  const mange = h => h.n > 2 && h.dyp >= 480, ok = () => { const h = her(); return mange(h) || h.ett >= 480; };
  const vis = () => { if (!state.sted) return; if (!merke.parentNode) { f.ruter[0].lag.append(merke); f.svarnoder.push(merke); f.bevegelige.push([merke, q => q.B ? q.prosent(...se(q.kam(), ...state.sted)) : [50, 50]]); } f.flyttBrikker(); };
  f.klikk = (_, [x, y]) => { const k = f.kam(); state.sted = [(x / 100 * f.B - k.ox) / k.s + MIDT[0], -(y / 100 * f.H - k.oy) / k.s + MIDT[1]]; state.vist = false; vis(); endret(); };
  f.kors(true); f.ruter[0].rot.classList.add('kan-pekes'); vis();
  return {
    node: null, vent: 'Klikk i kartet.', klar: () => Boolean(state.sted), riktig: ok,
    tekst() {
      const h = her(); if (state.vist) return 'Her er noen av de dypeste skjelvene.'; if (ok()) return mange(h) ? `Riktig. Her startet skjelvene rundt ${rundt(h.dyp)} kilometer nede.${h.dyp < 555 ? ' De aller dypeste ligger litt lenger til venstre.' : ''}` : `Riktig. Dette skjelvet startet rundt ${rundt(h.ett)} kilometer nede.`; if (h.n < 3) return 'Her er det nesten ingen skjelv. Klikk der det er flere prikker.';
      if (h.dyp >= 380) return `Nesten. Her startet skjelvene rundt ${rundt(h.dyp)} kilometer nede, men noen steder er de enda dypere.`;
      return `Her startet skjelvene bare rundt ${rundt(h.dyp)} kilometer nede. ${h.grop ? 'Havet er dypt her, men se på fargen på prikkene.' : 'Sammenlign fargen på prikkene med skalaen.'}`;
    },
    visFasit() { state.vist = true; state.sted = [-235, 60]; vis(); },
    tegn(sjekket) { merke.classList.toggle('riktig', sjekket && ok()); merke.classList.toggle('feil', sjekket && !ok()); },
  };
}

// Linja med tre punkter.
export function linjesvar({ state, kart: f, endret }) {
  f.vedGrep = ferdig => { state.vist = false; if (ferdig || state.sjekket) endret(); }; const her = () => dom(state.linje, f.snitt);
  return {
    node: null, vent: 'Dra i punktene.', klar: () => Boolean(state.rort && f.snitt), riktig: () => state.vist || her().ok,
    tekst: () => state.vist ? 'Slik ligger skjelvene.' : her().tekst, visFasit() { state.vist = true; f.glidLinje(FASITLINJE); }, tegn() {},
  };
}

// Vulkanen som flyttes langs overflata.
export function vulkansvar({ state, kart: f, endret }) {
  f.vedGrep = ferdig => { state.vist = false; if (ferdig || state.sjekket) endret(); }; const dyp = () => dypVed(FORM.tonga, state.x), ok = () => dyp() >= 95 && dyp() <= 147;
  return {
    node: null, vent: 'Dra vulkanen.', klar: () => state.x !== undefined, riktig: ok,
    tekst: () => state.vist ? 'Her står vulkanene i Tonga.' : ok() ? `Riktig. Her er skjelvene rundt ${rundt(dyp())} kilometer nede.` : `Under vulkanen er skjelvene ${dyp() < 95 ? 'bare ' : ''}rundt ${rundt(dyp())} kilometer nede. Flytt den ${dyp() < 95 ? 'lenger fra' : 'nærmere'} dyphavsgropa.`,
    visFasit() { f.flyttVulkan(VULKAN.tonga, 600); state.vist = true; }, tegn() {},
  };
}
