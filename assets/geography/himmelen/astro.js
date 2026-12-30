/* Himmelgeometri. Vinkler i grader, tid i soltid (kl. 12 er når sola står høyest). */
export const RAD = Math.PI / 180, HELNING = 23.44, MND = 29.53, BANEHELNING = 5.14;
export const klem = (v, a, b) => Math.max(a, Math.min(b, v));
export const mykt = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const mod = (v, n) => ((v % n) + n) % n;
export const fmt = (v, d = 0) => v.toLocaleString('nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d });
const sin = v => Math.sin(v * RAD), cos = v => Math.cos(v * RAD), asin = v => Math.asin(klem(v, -1, 1)) / RAD, atan2 = (y, x) => Math.atan2(y, x) / RAD;

/* Dag i året (0 = 1. januar) til solas lengde langs banen, 0 ved vårjevndøgn. Banen er litt oval, så sommerhalvåret i nord er lengst. */
export function sollengde(dag) { const M = 357.5 + .9856 * (dag + 1.2), L = 279.9 + .98565 * (dag + 1.2); return mod(L + 1.915 * sin(M) + .02 * sin(2 * M), 360); }
export function dagVed(lengde) { let d = mod(79 + lengde / .98565, 365.25); for (let i = 0; i < 6; i++) d -= (mod(sollengde(d) - lengde + 180, 360) - 180) / .98565; return mod(d, 365.25); }
const NAVN = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'], SLUTT = [31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 366];
export function dato(dag) { const d = Math.floor(mod(dag, 365)), m = SLUTT.findIndex(v => d < v); return `${d - (m ? SLUTT[m - 1] : 0) + 1}. ${NAVN[m]}`; }
export const maaned = dag => SLUTT.findIndex(v => mod(dag, 365.25) < v);
export const klokke = t => { const m = Math.round(mod(t, 24) * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
export const varighet = t => { const m = Math.round(t * 60 / 5) * 5, h = Math.floor(m / 60), r = m % 60; return h ? `${h} t${r ? ` ${r} min` : ''}` : `${r} min`; };

export const deklinasjon = (lengde, helning = HELNING, bredde = 0) => asin(sin(bredde) * cos(helning) + cos(bredde) * sin(helning) * sin(lengde));
export const rektasensjon = (lengde, helning = HELNING, bredde = 0) => mod(atan2(sin(lengde) * cos(helning) - Math.tan(bredde * RAD) * sin(helning), cos(lengde)), 360);

/* Retning på himmelen for en timevinkel. x mot øst, y opp, z mot sør. */
export const himmelpunkt = (dek, timevinkel, br) => [-cos(dek) * sin(timevinkel), sin(br) * sin(dek) + cos(br) * cos(dek) * cos(timevinkel), sin(br) * cos(dek) * cos(timevinkel) - cos(br) * sin(dek)];
export const hoyde = v => asin(v[1]);
export const retning = v => mod(atan2(v[0], -v[2]), 360);                 // 0 nord, 90 øst, 180 sør
export const halvdag = (dek, br) => { const c = -Math.tan(br * RAD) * Math.tan(dek * RAD); return Math.abs(br) > 89.9 ? (dek * br > 0 ? 180 : 0) : c <= -1 ? 180 : c >= 1 ? 0 : Math.acos(c) / RAD; };
/* Daglengden regner sola som oppe når øvre kant er synlig, slik almanakken gjør. */
export function daglengde(dek, br) {
  if (Math.abs(br) > 89.9) return dek * Math.sign(br) > -.83 ? 24 : 0;
  const c = (sin(-.83) - sin(br) * sin(dek)) / (cos(br) * cos(dek)); return c <= -1 ? 24 : c >= 1 ? 0 : Math.acos(c) / RAD / 7.5;
}
const HIM = ['nord', 'nordøst', 'øst', 'sørøst', 'sør', 'sørvest', 'vest', 'nordvest'];
export const himmelretning = az => HIM[Math.round(mod(az, 360) / 45) % 8];

/* Alt som trengs om sola og månen akkurat nå. fase: 0 nymåne, 180 fullmåne. knute: lengden der månebanen krysser solbanen. */
export function stilling({ dag, tid, br, fase = 0, helning = HELNING, knute = 0, baneh = 0 }) {
  const lengde = sollengde(dag), dek = deklinasjon(lengde, helning), ra = rektasensjon(lengde, helning), H = (tid - 12) * 15;
  const mL = mod(lengde + fase, 360), mB = asin(sin(baneh) * sin(mL - knute)), mDek = deklinasjon(mL, helning, mB), mRa = rektasensjon(mL, helning, mB);
  const lst = mod(ra + H, 360), mH = mod(lst - mRa + 180, 360) - 180;
  return { lengde, dek, ra, H, lst, sol: himmelpunkt(dek, H, br), mL, mB, mDek, mRa, mH, maane: himmelpunkt(mDek, mH, br), belyst: (1 - Math.cos(fase * RAD) * cos(mB)) / 2 };
}
/* Når månen står opp, står høyest og går ned, omtrent, uten å regne med at den flytter seg i løpet av dagen. */
export function maanetider(s, br) { const hoyest = mod(12 + (s.mRa - s.ra) / 15, 24), h = halvdag(s.mDek, br) / 15; return { hoyest, h, opp: mod(hoyest - h, 24), ned: mod(hoyest + h, 24) }; }
export function fasenavn(f) {
  f = mod(f, 360);
  if (f < 8 || f > 352) return 'nymåne'; if (f < 82) return 'voksende månesigd'; if (f <= 98) return 'voksende halvmåne'; if (f < 172) return 'nesten full, voksende';
  if (f <= 188) return 'fullmåne'; if (f < 262) return 'nesten full, minkende'; if (f <= 278) return 'minkende halvmåne'; return 'minkende månesigd';
}
export const STEDER = [
  { id: 'nordpolen', navn: 'Nordpolen', br: 90, lo: 15, land: 'is' }, { id: 'tromso', navn: 'Tromsø', br: 69.65, lo: 18.96, land: 'fjord' }, { id: 'oslo', navn: 'Oslo', br: 59.91, lo: 10.75, land: 'skog' },
  { id: 'kairo', navn: 'Kairo', br: 30.04, lo: 31.24, land: 'orken' }, { id: 'ekvator', navn: 'Ekvator', br: 0, lo: 32.5, land: 'savanne' }, { id: 'cape', navn: 'Cape Town', br: -33.92, lo: 18.42, land: 'kapp' }
];
