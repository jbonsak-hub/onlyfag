/* Reisene bakover i tid: tidsrom, utsnitt, navn og havstrømmer. Tida er i millioner år før nå, eldst først.
   Navn følger plata de ligger på. Havstrømmene er tegnet for hånd og viser retning og endring, ikke målte verdier. */
import { mykt } from './fortid.js?v=1';
const N = (t, p, plate, x) => ({ t, p, plate, ...x });
export const SCENER = {
  panama: {
    fra: 15, steg: .25, sekunder: 11, p: [14, -72], km: 9000,
    navn: [N('Nord-Amerika', [37, -95], 'nam'), N('Sør-Amerika', [-7, -58], 'sam'), N('Stillehavet', [2, -106], null, { z: .52 }), N('Atlanterhavet', [27, -52]), N('Panama', [13.4, -83.4], 'car', { til: 0, fra: 2.8, px: 14 }), N('Afrika', [16, 0], 'afr'), N('Europa', [47, 8], 'eur')],
    strommer: [
      { l: [[1, -101], [3, -92], [6, -84], [10.4, -78], [14, -72], [15.5, -65]], varm: .72, bredde: 14, styrke: t => mykt(2.9, 8.5, t) },
      { l: [[12, -58], [15.5, -69], [18.5, -80], [22, -85.6], [24.6, -84], [24.6, -80.6], [29, -79], [35.4, -73.4], [40, -60], [44, -47], [50, -32], [56, -18], [61.5, -6], [66, 5]], plate: 'nam', varm: 1, bredde: 15, styrke: t => 1 - .72 * mykt(2.9, 8.5, t) },
    ],
  },
  himalaya: {
    fra: 70, steg: 1, sekunder: 11, p: [8, 78], km: 12800,
    navn: [N('India', [21.5, 79], 'ind'), N('Asia', [50, 92], 'eur'), N('Afrika', [6, 22], 'afr'), N('Australia', [-25, 134], 'aus'), N('Himalaya og Tibet', [33.2, 87], 'eur', { fra: 24, px: 14 }), N('Hav', [15, 80], null, { til: 57 })],
  },
  antarktis: {
    fra: 50, steg: 1, sekunder: 11, p: [-78, 178], km: 12200,
    navn: [N('Antarktis', [-81, 70], 'ant'), N('Australia', [-27, 134], 'aus'), N('Sør-Amerika', [-38, -66], 'sam'), N('Afrika', [-25, 24], 'afr')],
    strommer: [
      { l: [[-34, 158], [-45, 163], [-55, 171], [-62.5, 176], [-68.5, 180]], varm: 1, bredde: 12, styrke: t => mykt(30, 37, t) },
      { l: [[-34, -34], [-46, -35], [-56, -33], [-64, -28]], varm: 1, bredde: 12, styrke: t => mykt(30, 37, t) },
      { l: [...Array(73)].map((_, i) => { const lo = -180 + i * 5, d = (a, b) => Math.cos(Math.min(1, Math.abs((lo - a + 540) % 360 - 180) / b) * Math.PI / 2) ** 2; return [-55.5 - 4.6 * d(-62, 60) - 4 * d(150, 60), lo]; }), ring: 1, varm: 0, bredde: 13, styrke: t => 1 - mykt(24, 33, t) },
    ],
  },
  norge: {
    fra: 280, steg: 4, sekunder: 12, p: [27, 12], km: 12600, belte: 1,
    navn: [N('Norge', [61.5, 9], 'eur', { prikk: 1 }), N('Afrika', [15, 24], 'afr'), N('Nord-Amerika', [45, -98], 'nam'), N('Sør-Amerika', [-8, -58], 'sam')],
    linjer: [[0, 'Ekvator'], [60, '60° nord']],
  },
};
for (const s of Object.values(SCENER)) s.tid = Array.from({ length: Math.round(s.fra / s.steg) + 1 }, (_, i) => s.fra - i * s.steg);
/** Fra plass på tidslinja til millioner år og tilbake. */
export const alder = (s, i) => Math.max(0, s.fra - i * s.steg), plass = (s, ma) => (s.fra - ma) / s.steg;
export const alderstekst = ma => { const v = ma < 10 ? Math.round(ma * 2) / 2 : Math.round(ma); return v < .5 ? 'i dag' : v.toLocaleString('nb-NO') + ' mill. år siden'; };
