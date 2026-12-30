// Oppgavemotoren til Geokampen. Den samme koden trekker og retter i nettleseren og på serveren.
// Formatet på de ti eldre øvelsene er uendret, så gamle koder kan spilles i det nye spillet.
import { data, themedTargets } from './mapwiz-live.mjs';
import { distance, mapScore } from './rules.mjs';
import { jbBank, liveBank } from './jb-bank.mjs';
import * as klassisk from './monster-classics.mjs';
import * as kart from './monster-maps.mjs';
import * as fysisk from './monster-physical.mjs';
import * as gaater from './monster-puzzles.mjs';
import gaatedata from './monster-puzzles.json' with { type: 'json' };
import * as gate from './monster-streetview.mjs';
import * as rutenett from './grid.mjs';
import { active as bilder, featured, entries, nameOf } from '../../prototyper/gateblikk-360/selection.js';
import { steder as ovenfra } from './geokamp-ovenfra.mjs';
import omrader from './geokamp-omrader.json' with { type: 'json' };
import fakta from './geokamp-land.json' with { type: 'json' };
import fronivaer from '../../assets/geography/mapwiz-levels.json' with { type: 'json' };

export const OMRADER = { verden: 'Hele verden', europa: 'Europa', asia: 'Asia', afrika: 'Afrika', 'nord-amerika': 'Nord-Amerika', 'sor-amerika': 'Sør-Amerika', oseania: 'Oseania', norge: 'Norge' };
export const NIVAER = { blandet: 'Blandet', normal: 'Normal', vanskelig: 'Vanskelig', hjertera: 'Hjerterå' };
export const OVELSER = ['mapwiz', 'flagg', 'hovedsteder', 'kart', 'steder', 'ovenfra', 'streetview', 'worldle', 'avstand', 'ranger', 'tradle', 'travle', 'geogrid'];
const KODE = { europa: 'eN', asia: 'a', afrika: 'f', 'nord-amerika': 'n', 'sor-amerika': 's', oseania: 'o', norge: 'N' };
const REGION = { e: 'europe', a: 'asia', f: 'africa', n: 'northAmerica', s: 'southAmerica', o: 'oceania' };
const SKALA = { verden: 1, norge: 7, europa: 2.4, 'sor-amerika': 1.8, 'nord-amerika': 1.6, asia: 1.5, afrika: 1.6, oseania: 1.5 };
const feil = () => { throw Error('invalid_config'); };

// ---- tilfeldighet ----
// Samme frø gir samme oppgaver hos alle.
export function fro(tekst) {
  let h = 1779033703 ^ tekst.length; for (const c of tekst) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; }
  return () => { h |= 0; h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const stokk = (liste, r) => { const v = liste.slice(); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };
const velg = (l, r) => l[Math.floor(r() * l.length)];

// Nivået på hver plass i runden. «Blandet» begynner lett og blir vanskeligere.
const trinn = (n, niva) => Array.from({ length: n }, (_, i) => niva === 'blandet' ? (n === 1 ? 0 : i / n < .45 ? 0 : i / n < .8 ? 1 : 2) : { normal: 0, vanskelig: 1, hjertera: 2 }[niva]);
/* Trekker uten gjentakelse. Finnes det for få på nivået i området, brukes det nærmeste nivået.
   `krets(t)` hindrer at to naboer i runden kommer fra samme land eller kategori. */
function trekk(alle, n, niva, r, krets = () => null, lik = t => t) {
  const brukt = new Set(), nylig = [], ut = [];
  for (const v of trinn(n, niva)) {
    let kand = []; for (const d of [0, 1, 2]) { kand = alle.filter(t => Math.abs(t.v - v) === d && !brukt.has(lik(t))); if (kand.length) break; }
    if (!kand.length) feil();
    const nye = kand.filter(t => { const k = krets(t); return k == null || !nylig.includes(k); }), t = velg(nye.length ? nye : kand, r);
    brukt.add(lik(t)); const k = krets(t); if (k != null) { nylig.push(k); if (nylig.length > 3) nylig.shift(); } ut.push(t);
  }
  return ut;
}

// ---- det som kan trekkes ----
const bank = new WeakMap(), standard = {};
function grunnlag(nivaer) {
  const nokkel = nivaer?.catalog || standard; if (bank.has(nokkel)) return bank.get(nokkel);
  const jb = liveBank(nivaer), verdier = nivaer ? globalThis.JBPlaces.levels(jb, nivaer) : jbBank.values;
  // Nye steder fra JB får samme område som det nærmeste kjente stedet.
  const seed = nivaer?.catalog || fronivaer, kjent = fronivaer.ids.map((id, i) => { const [, , lat, lon] = JSON.parse(id); return { lat, lon, d: omrader.kart[i] || '-' }; }), forst = new Map(fronivaer.ids.map((id, i) => [id, omrader.kart[i]]));
  const naer = new Map(), del = (id, lat, lon) => { if (forst.has(id)) return forst.get(id); const k = lat + '|' + lon; if (!naer.has(k)) { let b = null, m = 1e9; for (const p of kjent) { const d = distance({ lat, lon }, p); if (d < m) { m = d; b = p.d; } } naer.set(k, b); } return naer.get(k); };
  const sted = key => { const t = nivaer?.catalog?.byId?.get(key); const [kategori, navn, lat, lon] = JSON.parse(key); return { kategori, navn, lat: t?.lat ?? lat, lon: t?.lon ?? lon }; };
  const landniva = new Map(), hoved = [], flagg = [];
  jb.targets.forEach((t, i) => {
    const v = +(verdier[t.index ?? i] ?? 1), p = sted(t.key); Object.assign(t, { v, d: del(t.key, p.lat, p.lon), lat: p.lat, lon: p.lon });
    if (t.country && (t.type === 'flags')) landniva.set(t.country.country, v);
  });
  const land = data.countries.map((c, i) => ({ ...c, i, d: omrader.land[i], f: fakta.land[i], v: landniva.get(c.country) ?? 2 }));
  const etter = new Map(land.map(l => [l.country, l]));
  for (const t of jb.targets) if (t.type === 'capitals' && t.country && t.country.country !== t.place && !['gq', 'id', 'il', 'ps', 'nr'].includes(t.country.flagCode)) hoved.push({ ...t, l: etter.get(t.country.country), d: etter.get(t.country.country).d });
  for (const l of land) if (l.hasFlag) flagg.push(l);
  const navneniva = new Map(jb.targets.map(t => [t.place, t.v]));
  const g = { jb, verdier, land, etter, hoved, flagg, navneniva, seed };
  bank.set(nokkel, g); return g;
}
const iOmrade = (omrade, d) => omrade === 'verden' || (KODE[omrade] || feil()).includes(d);
const landI = (g, omrade) => g.land.filter(l => iOmrade(omrade, l.d));

// ---- flervalg ----
function flervalg(sporsmal, valg, tilbakemelding, r, ekstra) {
  const options = stokk(valg, r); return { public: { ...sporsmal, options }, secret: { correctIndex: options.indexOf(valg[0]), feedback: tilbakemelding, ...ekstra } };
}
const like = [['ro', 'td'], ['id', 'mc'], ['lu', 'nl'], ['ie', 'ci'], ['pl', 'id'], ['pl', 'mc']], likner = (a, b) => like.some(p => p.includes(a) && p.includes(b));
// Alternativene er helst fra samme verdensdel, ellers fra samme nivå.
function andreLand(l, liste, r, { flagg = false, n = 3 } = {}) {
  const ut = []; for (const k of stokk(liste, r).sort((a, b) => (b.d === l.d) - (a.d === l.d) + ((Math.abs(a.v - l.v) > 1) - (Math.abs(b.v - l.v) > 1)) * .5)) { if (k.i === l.i || flagg && (likner(k.flagCode, l.flagCode) || ut.some(o => likner(o.flagCode, k.flagCode)))) continue; ut.push(k); if (ut.length === n) break; }
  return ut;
}

// Små og spredte øystater er for vanskelige å kjenne igjen på omrisset.
const UTEN_OMRISS = new Set('ag bb bh bs cv dm fj fm gd ki km kn lc mh mt mu mv nr pw sb sc sg st to tv vc vu ws va mc sm li'.split(' '));

const lag = {
  flagg(g, n, o, niva, r) {
    let snu = r() < .5; return trekk(landI(g, o).filter(l => l.hasFlag), n, niva, r).map(l => {
      const a = [l, ...andreLand(l, g.flagg, r, { flagg: true })]; snu = !snu;
      return snu ? flervalg({ kind: 'flag-options', prompt: 'Hvilket flagg tilhører landet?', title: l.country }, a.map(x => x.flagCode), l.country, r)
        : flervalg({ kind: 'flag', prompt: 'Hvilket land har dette flagget?', flag: l.flagCode }, a.map(x => x.country), l.country, r);
    });
  },
  hovedsteder(g, n, o, niva, r) {
    const flere = t => t.l.capital.replace(/\s*\([^()]*\)/g, '').includes(' / '); let snu = r() < .5;
    return trekk(g.hoved.filter(t => iOmrade(o, t.l.d)), n, niva, r, () => null, t => t.l.i).map(t => {
      snu = !snu; const by = snu || flere(t), a = [t]; for (const k of stokk(g.hoved, r).sort((x, y) => (y.l.d === t.l.d) - (x.l.d === t.l.d))) { if (a.some(x => x.l.i === k.l.i || x.place === k.place) || !by && flere(k)) continue; a.push(k); if (a.length === 4) break; }
      const s = by ? { kind: 'capital', prompt: flere(t) ? 'Hvilket land ligger byen i?' : 'Hvilket land har denne hovedstaden?', title: t.place } : { kind: 'country', prompt: 'Hva er hovedstaden i landet?', title: t.l.country, flag: t.l.flagCode };
      return flervalg(s, a.map(x => by ? x.l.country : x.place), t.l.country + ' · ' + t.place, r, { lat: t.lat, lon: t.lon, by: t.place });
    });
  },
  steder(g, n, o, niva, r) {
    const alle = g.jb.items.filter(t => t.d && iOmrade(o, t.d) && t.type !== 'flags' && g.jb.groups.get(t.group)?.length > 5 && (o !== 'verden' || t.type !== 'capitals' || t.v > 0));
    return trekk(alle, n, niva, r, t => t.group, t => t.place).map(t => {
      const samme = g.jb.groups.get(t.group).filter(x => x.place !== t.place), a = stokk(samme, r).sort((x, y) => (y.d === t.d) - (x.d === t.d) + (r() - .5) * 1.2), valg = [t.place];
      for (const x of a) { if (!valg.includes(x.place)) valg.push(x.place); if (valg.length === 6) break; }
      return flervalg({ kind: 'places', topic: t.category.replace(/^Tema \d+$/, 'Kjente steder'), prompt: 'Hvilket sted er dette?', title: t.explanation }, valg, t.place, r, { lat: t.lat, lon: t.lon });
    });
  },
  mapwiz(g, n, o, niva, r) {
    const typer = 'states capitals cities landmarks nature mountains straits islands lakes seas deserts ranges rivers place:Norge'.split(' '), seen = new Set();
    const alle = g.jb.targets.filter(t => { const [kat, navn] = JSON.parse(t.key); return iOmrade(o, t.d) && (typer.includes(kat) || themedTargets.has(t.key) || ['Alaska', 'Florida'].includes(navn)) && navn !== 'Pampas' && t.lat <= 78.5 && t.lat >= -58.8; }).map(t => ({ ...t, kat: JSON.parse(t.key)[0] }));
    const katalog = g.seed.byId, full = katalog ? null : data.mapwiz;
    return trekk(alle, n, niva, r, t => t.kat, t => t.place).map(t => {
      const [kategori, navn, lat, lon] = JSON.parse(t.key), q = katalog?.get(t.key) || full[kategori]?.find(x => x.id === t.key) || { name: navn, category: kategori, lat, lon };
      return { public: { name: q.name, category: q.category, ...(q.categoryLabel ? { categoryLabel: q.categoryLabel } : {}), ...(SKALA[o] > 1 ? { skala: SKALA[o] } : {}) }, secret: { lat: q.lat, lon: q.lon, ...(q.answer ? { name: q.answer } : {}) } };
    });
  },
  kart(g, n, o, niva, r) {
    const sett = new Set(), ut = [], region = o === 'norge' ? ['fylker', 'bydeler'] : o === 'verden' ? stokk([...Object.values(REGION), 'rivers', 'mountains', 'lakes', 'seas', 'fylker', 'statle'], r) : null, egen = KODE[o]?.[0];
    const natur = { rivers: 'e a f n s o', lakes: 'e a f n s', mountains: 'e a f n s o' };
    const pool = navn => {
      if (navn === 'fylker') return data.fylker.map(x => ({ n: x, v: 0 })); if (navn === 'bydeler') return data.bydeler.map(x => ({ n: x, v: data.bydelerLegacy.includes(x) ? 1 : 2 })); if (navn === 'statle') return data.statle.map(x => ({ n: x, v: g.navneniva.get(x) ?? 1 }));
      if (REGION[Object.keys(REGION).find(k => REGION[k] === navn)]) return data.kart[navn].filter(x => g.etter.has(x)).map(x => ({ n: x, v: g.etter.get(x).f.k < 1200 ? 2 : g.etter.get(x).v }));
      return fysisk.pools[navn].map(x => ({ n: x, v: g.navneniva.get(x) ?? 1 }));
    };
    const nivaer = trinn(n, niva);
    for (let i = 0; i < n; i++) {
      const reg = region ? region[i % region.length] : REGION[egen], kand0 = pool(reg).filter(x => !sett.has(reg + x.n)); let kand = []; for (const d of [0, 1, 2]) { kand = kand0.filter(x => Math.abs(x.v - nivaer[i]) === d); if (kand.length) break; }
      if (!kand.length) feil(); const t = velg(kand, r); sett.add(reg + t.n);
      ut.push({ public: { region: reg, name: t.n, attempts: 5, ...(Object.hasOwn(fysisk.pools, reg) ? { physical: true } : {}) }, secret: t.n });
    }
    return ut;
  },
  worldle(g, n, o, niva, r) {
    return trekk(landI(g, o).filter(l => !UTEN_OMRISS.has(l.flagCode)), n, niva, r).map(l => ({ public: { index: l.i, region: REGION[l.d === 'N' ? 'e' : l.d] }, secret: l.country }));
  },
  tradle(g, n, o, niva, r) { return trekk(landI(g, o).filter(l => l.f.t).map(l => ({ ...l, v: l.f.v })), n, niva, r).map(l => ({ public: { iso: l.f.i, max: 6 }, secret: { target: l.f.i, navn: l.country } })); },
  travle(g, n, o, niva, r) {
    const ut = [], sett = new Set(), onsket = trinn(n, niva).map(v => [[1, 2, 3], [3, 4, 5], [5, 6, 7]][v]), sperret = new Set([...gaatedata.exclude, 'W. Sahara', 'Somaliland']);
    const del = new Map(fakta.graf.map(([navn, i]) => [navn, omrader.land[i]])), ender = Object.keys(gaatedata.graph).filter(k => !sperret.has(k) && del.has(k) && iOmrade(o, del.get(k)));
    const naboer = (start, slutt) => { const fra = new Map([[start, null]]), ko = [start]; for (const x of ko) { if (x === slutt) break; for (const y of gaatedata.graph[x]) if (!fra.has(y)) { fra.set(y, x); ko.push(y); } } return fra; };
    for (const lengder of onsket) {
      let best = null; for (let f = 0; f < 400 && !best; f++) {
        const a = velg(ender, r), fra = naboer(a), b = velg(ender, r); if (a === b || !fra.has(b) || sett.has(a) || sett.has(b)) continue; const vei = [b]; while (vei[0] !== a) vei.unshift(fra.get(vei[0]));
        if (vei.length > 2 && (lengder.includes(vei.length - 2) || f > 250)) best = vei;
      }
      if (!best) feil(); const kort = best.length - 2; sett.add(best[0]).add(best.at(-1));
      ut.push({ public: { start: best[0], end: best.at(-1), optimal: kort, max: kort + (kort <= 3 ? 4 : kort <= 6 ? 5 : 6), hints: true }, secret: { path: best } });
    }
    return ut;
  },
  geogrid(g, n, o, niva, r) { return rutenett.generate('geogrid', n, r); },
  streetview(g, n, o, niva, r) {
    if (o === 'verden' && niva === 'blandet') return gate.generate('streetview', n, r);
    const i = new Set(Object.entries(omrader.bilder).filter(([d]) => iOmrade(o, d)).flatMap(([, k]) => k.split(' ')));
    const alle = bilder.filter(b => i.has(b[0])).map(b => ({ key: b[0], land: b[2], navn: b[1], v: featured.has(b[0]) ? 0 : (b[0].charCodeAt(b[0].length - 1) % 2) + 1 }));
    // Trekk landet først, ellers tar landene med flest bilder over runden.
    const land = Object.values(Object.groupBy ? Object.groupBy(alle, b => b.land) : alle.reduce((m, b) => ((m[b.land] ??= []).push(b), m), {})), brukt = new Set(), ut = [], v = trinn(n, niva); let bunke = [];
    while (ut.length < n) { if (!bunke.length) { bunke = stokk(land, r); if (land.every(l => l.every(b => brukt.has(b.navn)))) feil(); } const l = bunke.pop().filter(b => !brukt.has(b.navn)), t = l.filter(b => Math.abs(b.v - v[ut.length]) < 1), b = t.length ? velg(t, r) : l.length ? velg(l, r) : null; if (b) { brukt.add(b.navn); ut.push(b); } }
    return ut.map(({ key }) => { const rad = entries.get(key), s = gate.skip('streetview', { secret: { lat: rad[3], lon: rad[4], city: rad[1], country: rad[2] } }); return { public: { key, yaw: rad[5], ...(SKALA[o] > 1 ? { skala: SKALA[o] } : {}) }, secret: { lat: s.lat, lon: s.lon, city: s.city, country: s.country } }; });
  },
  ovenfra(g, n, o, niva, r) {
    const alle = ovenfra.map(s => ({ ...s, v: s.niva })).filter(s => o === 'verden' ? s.d !== 'N' || s.v === 0 : iOmrade(o, s.d));
    return trekk(alle, n, niva, r, s => s.type, s => s.navn).map(s => {
      const slekt = x => (x.type === s.type ? 3 : 0) + (x.d === s.d ? 2 : 0) + r() * 2.6, a = ovenfra.filter(x => x.navn !== s.navn && (s.d === 'N' ? x.d === 'N' : x.d !== 'N')).map(x => [slekt(x), x]).sort((x, y) => y[0] - x[0]).slice(0, 5).map(x => x[1].navn);
      return flervalg({ lat: s.lat, lon: s.lon, km: s.km, steg: 5 }, [s.navn, ...a], s.navn, r, { fakta: s.fakta });
    });
  },
  avstand(g, n, o, niva, r) {
    const byer = g.jb.targets.filter(t => t.d !== '-' && iOmrade(o, t.d) && (t.type === 'capitals' || t.type === 'cities' || t.group === 'byer')), sett = new Set(), ut = [];
    const minst = o === 'norge' ? 120 : o === 'verden' ? 700 : 350, tak = { norge: 2000, europa: 5000, verden: 20000 }[o] || 10000;
    for (const v of trinn(n, niva)) {
      let par = null; for (let f = 0; f < 900 && !par; f++) { const a = velg(byer, r), b = velg(byer, r), km = distance(a, b); if (sett.has(a.place) || sett.has(b.place) || a.place === b.place || km < minst || km > tak * .97 || f < 600 && Math.max(a.v, b.v) !== v || f < 300 && o === 'verden' && a.v < 2 && ![a, b].some(x => x.d === 'N') && r() < .3) continue; par = [a, b, km]; }
      if (!par) feil(); const [a, b, km] = par; sett.add(a.place).add(b.place); const p = t => ({ n: t.place, lat: t.lat, lon: t.lon });
      ut.push({ public: { a: p(a), b: p(b), maks: tak }, secret: { km: Math.round(km) } });
    }
    return ut;
  },
  ranger(g, n, o, niva, r) {
    const land = landI(g, o).filter(l => l.f.b && l.f.k > 1200), byer = g.jb.targets.filter(t => t.d !== '-' && iOmrade(o, t.d) && (t.type === 'capitals' || t.type === 'cities' || t.group === 'byer')), ut = [], sett = new Set();
    const maal = [['b', 'Flest innbyggere først', l => l.f.b], ['k', 'Størst areal først', l => l.f.k], ['nord', 'Lengst nord først', t => t.lat], ['r', 'Høyest BNP per innbygger først', l => l.f.r]].filter(m => m[0] === 'nord' || land.length > 6), rekke = []; while (rekke.length < n) rekke.push(...stokk(maal, r));
    trinn(n, niva).forEach((v, i) => {
      const [key, tittel, verdi] = rekke[i], by = key === 'nord', kilde = (by ? byer : land).filter(t => !sett.has(key + (t.place || t.country))), alle = by ? byer : land; let valg = null;
      const avstand = (a, b) => by ? Math.abs(verdi(a) - verdi(b)) > (o === 'norge' ? [1.2, .7, .35] : [6, 3, 1.5])[v] : Math.max(verdi(a), verdi(b)) / Math.min(verdi(a), verdi(b)) > [1.8, 1.35, 1.15][v];
      for (let f = 0; f < 900 && !valg; f++) { const u = stokk((kilde.length > 4 ? kilde : alle).filter(t => f > 300 || Math.abs(t.v - v) <= (v ? 1 : 0)), r).slice(0, 4); if (u.length === 4 && new Set(u.map(t => t.place || t.country)).size === 4 && u.every((a, x) => u.every((b, y) => x >= y || avstand(a, b) || f > 600 && verdi(a) !== verdi(b)))) valg = u; }
      if (!valg) feil(); for (const t of valg) sett.add(key + (t.place || t.country));
      ut.push({ public: { maal: key, prompt: tittel, options: valg.map(t => by ? { n: t.place, lat: t.lat, lon: t.lon } : { n: t.country, land: t.i, flag: t.flagCode }) }, secret: { verdier: valg.map(verdi) } });
    });
    return ut;
  }
};

// Hvor mange ulike oppgaver øvelsen har i området. 0 betyr at den ikke passer der.
export function tilbud(omrade, nivaer) {
  const g = grunnlag(nivaer), land = landI(g, omrade), o = omrade, kap = v => Math.min(30, v), byer = g.jb.targets.filter(t => iOmrade(o, t.d) && ['capitals', 'cities', 'place:Norge'].includes(t.type)).length;
  const b = Object.entries(omrader.bilder).filter(([d]) => iOmrade(o, d)).reduce((s, [, k]) => s + k.split(' ').length, 0), norge = o === 'norge';
  return { mapwiz: 30, flagg: norge ? 0 : kap(land.length), hovedsteder: norge ? 0 : kap(land.length - 1), kart: norge ? 30 : kap(o === 'verden' ? 30 : data.kart[REGION[KODE[o][0]]].filter(x => g.etter.has(x)).length), steder: kap(g.jb.items.filter(t => t.d && iOmrade(o, t.d) && t.type !== 'flags').length >> 1), ovenfra: kap(ovenfra.filter(s => iOmrade(o, s.d)).length), streetview: kap(b > 8 ? b : 0), worldle: norge ? 0 : kap(land.filter(l => !UTEN_OMRISS.has(l.flagCode)).length), avstand: kap(byer >> 2), ranger: norge ? 4 : kap(Math.min(12, land.length >> 2)), tradle: norge ? 0 : kap(land.filter(l => l.f.t).length >> 1), travle: norge || o === 'oseania' ? 0 : o === 'verden' ? 30 : 4, geogrid: o === 'verden' ? 30 : 0 };
}
export function lagDeck({ counts, omrade = 'verden', niva = 'blandet' }, random = Math.random, nivaer) {
  if (!counts || typeof counts !== 'object' || Array.isArray(counts) || !Object.hasOwn(OMRADER, omrade) || !Object.hasOwn(NIVAER, niva) || Object.keys(counts).some(k => !OVELSER.includes(k))) feil();
  const g = grunnlag(nivaer), plass = tilbud(omrade, nivaer), deck = [], layout = [];
  for (const mode of OVELSER) {
    const n = counts[mode] || 0; if (!Number.isInteger(n) || n < 0 || n > plass[mode]) feil(); if (!n) continue;
    const del = lag[mode](g, n, omrade, niva, random); if (del.length !== n) feil(); layout.push({ mode, count: n }); for (const q of del) deck.push({ mode, public: q.public, secret: q.secret });
  }
  if (!deck.length || deck.length > 120) feil(); return { layout, deck };
}

// ---- hint: ti punkter ----
/* Svaret og ni andre steder i samme del av verden. De er helst av samme slag som det det spørres om.
   Samme oppgave gir alltid de samme punktene. Navnene vises først når spilleren har gjettet. */
export const HINT = ['mapwiz', 'streetview'], HINTPOENG = [50, 40, 30, 20, 10];
const SLAG = Object.fromEntries(Object.entries({ by: 'hovedsteder verdensbyer temabyer byer landemerker oldtid byggverk norskeAnlegg', hav: 'hav stred fjorder', vann: 'elver norskeElver innsjøer norskeVann fosser', fjell: 'fjellkjeder fjell vulkaner norskeFjellområder norskeTopper norskeTurmål', øy: 'øyer øygrupper norskeØyer', land: 'land rikene historiskeNavn regioner halvøyer landskap norskeLandskap ørkener fylker delstater' }).flatMap(([k, v]) => v.split(' ').map(g => [g, k])));
// Et spørsmål som «Europas lengste elv?» skal ha elver som punkter, ikke byer.
const SPOR = [[/delstat/i, 'delstater'], [/elv(a|en)?\b/i, 'elver'], [/innsjø/i, 'innsjøer'], [/fjord/i, 'fjorder'], [/fjell(et|kjede)?\b|vulkan/i, 'fjell'], [/havgrop|\bhav(et)?\b|korallrev|sank/i, 'hav'], [/\bøy(a)?\b/i, 'øyer'], [/(hvilket|minste|største|styrte|folkerikeste) land\b|stat\b/i, 'land'], [/vatikan|\bby(en)?\b|bane|stadion/i, 'verdensbyer']], tema = t => t.group === 'temasteder' || t.group === 'temabyer';
export function lagHint(q) {
  if (!HINT.includes(q.mode)) ugyldig(); const s = q.secret, navn = s.name || s.city || q.public.name || '', svar = { lat: s.lat, lon: s.lon, n: navn }, r = fro(['hint', navn, s.lat, s.lon].join('|')), norsk = distance(s, { lat: 64.5, lon: 14 }) < 900 && landI(grunnlag(), 'norge') && grunnlag().jb.targets.some(t => t.d === 'N' && distance(t, s) < 60);
  let alle; if (q.mode === 'streetview') { const sett = new Set(); alle = [...entries.values()].map(e => ({ n: nameOf(e), lat: e[3], lon: e[4], u: 0 })).filter(t => !sett.has(t.n) && sett.add(t.n)); }
  else { const mal = grunnlag().jb.targets, denne = mal.map(t => [distance(t, s), t]).filter(x => x[0] < 1).sort((a, b) => a[0] - b[0] || (JSON.parse(b[1].key)[1] === q.public.name) - (JSON.parse(a[1].key)[1] === q.public.name)).map(x => x[1]), gruppe = t => t.type === 'flags' ? 'land' : t.group, min = denne.find(t => JSON.parse(t.key)[1] === q.public.name) || denne[0], gr = !min ? '' : tema(min) ? SPOR.find(x => x[0].test(q.public.name))?.[1] || (min.group === 'temabyer' ? 'verdensbyer' : 'landskap') : gruppe(min), sl = SLAG[gr]; const sett = new Set(); alle = mal.filter(t => (t.type !== 'flags' || sl === 'land') && t.lat <= 78.5 && t.lat >= -58.8).map(t => ({ n: t.place, lat: t.lat, lon: t.lon, u: tema(t) ? 3 : gruppe(t) === gr ? 0 : SLAG[gruppe(t)] === sl ? 1 : (sl === 'hav') === (SLAG[gruppe(t)] === 'hav') ? 2 : 3 })).sort((a, b) => a.u - b.u).filter(t => !sett.has(t.n) && sett.add(t.n)); }
  alle = alle.filter(t => t.n !== navn).map(t => ({ ...t, km: distance(t, s) })); const minst = norsk ? 220 : q.mode === 'streetview' ? 1300 : 900, tak = norsk ? 1500 : 6000; let ut;
  // Midten legges litt til siden for svaret, så svaret ikke alltid ligger i midten.
  for (let u = 0; u < 4; u++) {
    const kand = alle.filter(t => t.u <= u && t.km > minst * .06).sort((a, b) => a.km - b.km); if (kand.length < 9) continue; const vidde = Math.min(tak, Math.max(minst, kand[Math.min(kand.length - 1, 13)].km));
    const midt = velg([{ ...svar, km: 0 }, ...kand.filter(t => t.km > vidde * .3 && t.km < vidde * .78)], r), naer = stokk(kand.filter(t => distance(t, midt) < vidde), r); ut = [];
    for (let luft = vidde * .4; ut.length < 9 && luft > vidde * .05; luft *= .82) for (const t of naer) if (ut.length < 9 && !ut.includes(t) && t.km > luft && ut.every(o => distance(o, t) > luft)) ut.push(t);
    if (ut.length === 9) break;
  }
  if (ut?.length !== 9) { ut = []; for (const luft of [120, 40, 0]) for (const t of alle.sort((a, b) => a.km - b.km)) if (ut.length < 9 && !ut.includes(t) && t.km > luft && ut.every(o => distance(o, t) > luft)) ut.push(t); }
  const punkter = stokk([svar, ...ut], r).map(t => ({ lat: +t.lat.toFixed(4), lon: +t.lon.toFixed(4), n: t.n })); return { punkter, rett: punkter.findIndex(t => t.n === navn) };
}
// Det spilleren får se: alle punktene, men bare navnet på dem som er prøvd.
export const visHint = (hint, gjett = []) => ({ punkter: hint.punkter.map(({ lat, lon, n }, i) => gjett.includes(i) ? { lat, lon, n } : { lat, lon }), gjett });

// ---- retting ----
const ugyldig = () => { throw Error('invalid_answer'); }, tusen = n => Math.round(n).toLocaleString('nb-NO').replace(/ /g, '\u00a0');
const motorer = { flagg: klassisk, hovedsteder: klassisk, steder: klassisk, kart, mapwiz: kart, worldle: kart, tradle: gaater, travle: gaater, globle: gaater, geogrid: rutenett, streetview: gate };
const isoer = new Set(fakta.isoer);
// Avstand: full pott innenfor 5 %, og null når anslaget er over dobbelt så langt eller under halvparten.
export const avstandspoeng = (gjett, km) => { const f = Math.abs(Math.log(gjett / km)); return Math.round(100 * Math.max(0, Math.min(1, 1 - (f - Math.log(1.05)) / (Math.log(2.1) - Math.log(1.05))))); };
export function rett(q, svar, hint) {
  const { mode, public: p, secret: s } = q;
  if (hint?.punkter) {
    if (!Array.isArray(svar) || !svar.length || svar.length > HINTPOENG.length || new Set(svar).size !== svar.length || svar.some(i => !Number.isInteger(i) || !hint.punkter[i])) ugyldig(); const i = svar.indexOf(hint.rett); if (i >= 0 && i !== svar.length - 1) ugyldig();
    return i < 0 && svar.length < HINTPOENG.length ? { retry: true } : { ...fasit(q), points: i < 0 ? 0 : HINTPOENG[i], hint: visHint(hint, svar) };
  }
  if (mode === 'ovenfra') { const { valg, steg } = svar || {}; if (!Number.isInteger(valg) || !p.options[valg] || !Number.isInteger(steg) || steg < 0 || steg >= p.steg) ugyldig(); return { points: valg === s.correctIndex ? 100 - 20 * steg : 0, ...fasit(q) }; }
  if (mode === 'avstand') { if (!Number.isFinite(svar) || svar < 1 || svar > 20038) ugyldig(); return { points: avstandspoeng(svar, s.km), ...fasit(q) }; }
  if (mode === 'ranger') { if (!Array.isArray(svar) || svar.length !== p.options.length || new Set(svar).size !== svar.length || svar.some(i => !Number.isInteger(i) || !p.options[i])) ugyldig(); let ok = 0, alle = 0; for (let i = 0; i < svar.length; i++) for (let j = i + 1; j < svar.length; j++) { alle++; if (s.verdier[svar[i]] >= s.verdier[svar[j]]) ok++; } return { points: Math.round(100 * Math.max(0, (ok / alle - .5) * 2)), ...fasit(q) }; }
  if (mode === 'tradle' && p.iso) { if (!Array.isArray(svar) || svar.length > p.max || new Set(svar).size !== svar.length || svar.some(i => !isoer.has(i))) ugyldig(); const i = svar.indexOf(s.target); if (i >= 0 && i !== svar.length - 1 || i < 0 && svar.length !== p.max) ugyldig(); return { points: i < 0 ? 0 : 100 - i * 15, ...fasit(q) }; }
  if ((mode === 'mapwiz' || mode === 'streetview') && p.skala) {
    const { lat, lon } = svar || {}; if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) ugyldig(); const km = distance({ lat, lon }, s);
    return { ...fasit(q), points: Math.round(mapScore(km * p.skala, 30, false).base), km };
  }
  if (!motorer[mode]) ugyldig(); const ut = motorer[mode].grade(mode, q, svar, hint); if (mode === 'mapwiz') ut.km = distance(svar, s); return { ...ut, ...tillegg(q) };
}
// Feltene den nye siden trenger for å vise stedet på globusen.
const tillegg = ({ mode, secret: s }) => mode === 'hovedsteder' || mode === 'steder' ? s.lat != null ? { sted: { lat: s.lat, lon: s.lon, ...(s.by ? { navn: s.by } : {}) } } : {} : mode === 'travle' ? { vei: s.path } : {};
export function fasit(q) {
  const { mode, public: p, secret: s } = q;
  if (mode === 'ovenfra') return { feedback: s.feedback, correctIndex: s.correctIndex, fakta: s.fakta };
  if (mode === 'avstand') return { feedback: tusen(s.km) + ' km', km: s.km };
  if (mode === 'ranger') return { feedback: s.verdier.map((v, i) => [v, p.options[i].n]).sort((a, b) => b[0] - a[0]).map(x => x[1]).join(' · '), verdier: s.verdier };
  if (mode === 'tradle' && p.iso) return { feedback: s.navn, target: s.target };
  const m = motorer[mode] || ugyldig(); return { ...m.skip?.(mode, q), points: 0, ...(mode === 'tradle' ? { target: s.target } : {}), ...tillegg(q) };
}
