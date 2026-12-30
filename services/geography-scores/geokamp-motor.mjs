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
import { active as bilder, entries } from '../../prototyper/gateblikk-360/selection.js';
import { gateniva } from './geokamp-gate.mjs';
import { steder as ovenfra } from './geokamp-ovenfra.mjs';
import { slag, egne, ekstra, sammeSted } from './geokamp-steder.mjs';
import { fjell, elver, topper, fylker } from './geokamp-tall.mjs';
import { delAv } from './geokamp-deler.mjs';
import { kjennetegn } from '../../assets/geography/geokampen/spor.js';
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
const velg = (l, r) => l[Math.floor(r() * l.length)], klem = (x, a, b) => Math.min(b, Math.max(a, x));

/* Nivået på hver plass i runden. «Blandet» begynner lett. Resten varierer, med et og annet vanskelig innslag.
   `mild` er for øvelsene der de vanskelige stedene er svært vanskelige: Sett ovenfra og Street View. */
function trinn(n, niva, r, mild = false) {
  if (niva !== 'blandet') return Array(n).fill({ normal: 0, vanskelig: 1, hjertera: 2 }[niva]);
  const lodd = (lett, middels) => { const x = r(); return x < lett ? 0 : x < lett + middels ? 1 : 2; };
  if (n === 1) return [mild ? lodd(.65, .35) : lodd(.55, .4)];
  if (n === 2) return [0, mild ? lodd(.2, .72) : lodd(.05, .75)];
  const svaert = n < 5 ? (r() < (mild ? .12 : .28) * (n - 2) ? 1 : 0) : Math.max(1, Math.round(n * (mild ? .1 : .2))), lette = n === 3 ? (svaert || r() < .5 ? 1 : 2) : Math.round(n * (mild ? .5 : .4));
  return [0, ...stokk([...Array(Math.max(0, lette - 1)).fill(0), ...Array(n - Math.max(1, lette) - svaert).fill(1), ...Array(svaert).fill(2)], r)];
}
/* Trekker uten gjentakelse. Finnes det for få på nivået i området, brukes det nærmeste nivået.
   `krets(t)` hindrer at to naboer i runden kommer fra samme land eller kategori. */
function trekk(alle, n, niva, r, krets = () => null, lik = t => t, mild = false) {
  const brukt = new Set(), nylig = [], ut = [];
  for (const v of trinn(n, niva, r, mild)) {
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
// Hintet i Worldle og Tradle. I én verdensdel må det si noe mer enn verdensdelen.
const tips = o => o === 'verden' ? 'verdensdel' : 'del';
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

/* Med tre eller flere oppgaver av samme slag viser én av dem bare flagget. Navnet på landet kan kjøpes for 20 poeng.
   Den legges på det enkleste landet, så flagget er mulig å kjenne igjen. */
function skjul(ut, land, r) {
  if (ut.length >= 3) for (const { q, l } of stokk(ut.map((q, i) => ({ q, l: land(q, i) })).filter(x => x.l?.hasFlag), r).sort((a, b) => a.l.v - b.l.v).slice(0, ut.length < 6 ? 1 : 2)) Object.assign(q.public, { skjult: true, flag: l.flagCode });
  return ut;
}

// Små og spredte øystater er for vanskelige å kjenne igjen på omrisset.
const UTEN_OMRISS = new Set('ag bb bh bs cv dm fj fm gd ki km kn lc mh mt mu mv nr pw sb sc sg st to tv vc vu ws va mc sm li'.split(' '));

const annenhver = (a, b, r) => { if (r() < .5) [a, b] = [b, a]; return a.flatMap((x, i) => [x, b[i]]); };
// Zoom ut i «Sett ovenfra»: hvert hopp viser nesten sju ganger så bredt område.
const HOPP = { faktor: 6.76, maks: 7000 }, LIGNER = { fjell: ['vulkan', 'is'], vulkan: ['fjell'], is: ['fjell', 'vulkan'], sund: ['halvøy', 'øy'], halvøy: ['øy', 'sund'], øy: ['halvøy'], ørken: ['natur'], natur: ['ørken', 'vulkan'], delta: ['vann'], vann: ['delta', 'is'], anlegg: ['by'] };
// Fem andre steder av samme slag, helst i nærheten. Navn som står i spørsmålet, kan ikke være alternativer.
export const STEDPOENG = [100, 40, 10];
function likeSteder(g, t, r) {
  const ut = [], tekst = t.explanation.toLowerCase(), hva = slag(t) === 'by' && /hovedstad/.test(tekst) ? 'hovedstad' : slag(t), kan = n => !sammeSted(n, t.place) && !tekst.includes(n.replace(/\s*\([^()]*\)/g, '').toLowerCase()) && !ut.some(x => sammeSted(x, n)), ta = l => { for (const n of l) if (ut.length < 5 && kan(n)) ut.push(n); };
  ta(stokk(egne(t) || [], r)); if (ut.length === 5) return ut;
  const andre = hva === 'land' ? g.jb.targets.filter(x => x.type === 'flags') : [...g.jb.items.filter(x => x.type !== 'flags' && slag(x) === hva), ...(ekstra[hva] || [])];
  ta(andre.map(x => [distance(x, t), x]).sort((a, b) => a[0] - b[0]).map(([, x], i) => [i * (.45 + r()) + (Math.abs(x.v - t.v) > 1 ? 4 : 0), x.place]).sort((a, b) => a[0] - b[0]).map(x => x[1])); return ut;
}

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
    const valgte = trekk(g.hoved.filter(t => iOmrade(o, t.l.d)), n, niva, r, () => null, t => t.l.i); return skjul(valgte.map(t => {
      snu = !snu; const by = snu || flere(t), a = [t]; for (const k of stokk(g.hoved, r).sort((x, y) => (y.l.d === t.l.d) - (x.l.d === t.l.d))) { if (a.some(x => x.l.i === k.l.i || x.place === k.place) || !by && flere(k)) continue; a.push(k); if (a.length === 4) break; }
      const s = by ? { kind: 'capital', prompt: flere(t) ? 'Hvilket land ligger byen i?' : 'Hvilket land har denne hovedstaden?', title: t.place } : { kind: 'country', prompt: 'Hva er hovedstaden i landet?', title: t.l.country, flag: t.l.flagCode };
      return flervalg(s, a.map(x => by ? x.l.country : x.place), t.l.country + ' · ' + t.place, r, { lat: t.lat, lon: t.lon, by: t.place });
    }), (q, i) => q.public.kind === 'country' && valgte[i].l, r);
  },
  steder(g, n, o, niva, r) {
    const alle = g.jb.items.filter(t => t.d && iOmrade(o, t.d) && t.type !== 'flags' && (o !== 'verden' || t.type !== 'capitals' || t.v > 0));
    return trekk(alle, n, niva, r, slag, t => t.place).map(t => ({ ...flervalg({ kind: 'places', topic: t.category.replace(/^Tema \d+$/, 'Kjente steder'), prompt: 'Hvilket sted er dette?', title: t.explanation, attempts: STEDPOENG.length }, [t.place, ...likeSteder(g, t, r)], t.place, r, { lat: t.lat, lon: t.lon }) }));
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
    const sett = new Set(), ut = [], region = o === 'norge' ? stokk(['fylker', 'bydeler'], r) : o === 'verden' ? annenhver(stokk(Object.values(REGION), r), stokk(['rivers', 'mountains', 'lakes', 'seas', 'fylker', 'statle'], r), r) : null, egen = KODE[o]?.[0];
    const pool = navn => {
      if (navn === 'fylker') return data.fylker.map(x => ({ n: x, v: 0 })); if (navn === 'bydeler') return data.bydeler.map(x => ({ n: x, v: data.bydelerLegacy.includes(x) ? 1 : 2 })); if (navn === 'statle') return data.statle.map(x => ({ n: x, v: g.navneniva.get(x) ?? 1 }));
      if (REGION[Object.keys(REGION).find(k => REGION[k] === navn)]) return data.kart[navn].filter(x => g.etter.has(x)).map(x => ({ n: x, v: g.etter.get(x).f.k < 1200 ? 2 : g.etter.get(x).v }));
      return fysisk.pools[navn].map(x => ({ n: x, v: g.navneniva.get(x) ?? 1 }));
    };
    const nivaer = trinn(n, niva, r);
    for (let i = 0; i < n; i++) {
      const reg = region ? region[i % region.length] : REGION[egen], kand0 = pool(reg).filter(x => !sett.has(reg + x.n)); let kand = []; for (const d of [0, 1, 2]) { kand = kand0.filter(x => Math.abs(x.v - nivaer[i]) === d); if (kand.length) break; }
      if (!kand.length) feil(); const t = velg(kand, r); sett.add(reg + t.n);
      ut.push({ public: { region: reg, name: t.n, attempts: 5, ...(Object.hasOwn(fysisk.pools, reg) ? { physical: true } : {}) }, secret: t.n });
    }
    return skjul(ut, q => Object.values(REGION).includes(q.public.region) && g.etter.get(q.secret), r);
  },
  worldle(g, n, o, niva, r) {
    return trekk(landI(g, o).filter(l => !UTEN_OMRISS.has(l.flagCode)), n, niva, r).map(l => ({ public: { index: l.i, region: REGION[l.d === 'N' ? 'e' : l.d], tips: tips(o) }, secret: l.country }));
  },
  tradle(g, n, o, niva, r) { return trekk(landI(g, o).filter(l => l.f.t).map(l => ({ ...l, v: l.f.v })), n, niva, r).map(l => ({ public: { iso: l.f.i, max: 6, tips: tips(o) }, secret: { target: l.f.i, navn: l.country } })); },
  travle(g, n, o, niva, r) {
    const ut = [], sett = new Set(), onsket = trinn(n, niva, r).map(v => [[1, 2, 3], [3, 4, 5], [5, 6, 7]][v]), sperret = new Set([...gaatedata.exclude, 'W. Sahara', 'Somaliland']);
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
    const i = o === 'verden' ? null : new Set(Object.entries(omrader.bilder).filter(([d]) => iOmrade(o, d)).flatMap(([, k]) => k.split(' '))), alle = bilder.filter(b => !i || i.has(b[0])).map(b => ({ key: b[0], land: b[2], navn: b[1], v: gateniva(b[0]) })), brukt = new Set(), nylig = [];
    return trinn(n, niva, r, true).map(v => {
      let kand = []; for (const d of [0, 1, 2]) { kand = alle.filter(b => Math.abs(b.v - v) === d && !brukt.has(b.navn)); if (kand.length) break; } if (!kand.length) feil(); const nye = kand.filter(b => !nylig.includes(b.land)); if (nye.length) kand = nye;
      // Landet trekkes først. Land med mange bilder kommer litt oftere, men tar ikke over runden.
      const land = new Map(); for (const b of kand) land.has(b.land) ? land.get(b.land).push(b) : land.set(b.land, [b]); let x = r() * [...land.values()].reduce((s, l) => s + Math.sqrt(l.length), 0), l; for (l of land.values()) if ((x -= Math.sqrt(l.length)) < 0) break;
      const b = velg(l, r); brukt.add(b.navn); nylig.push(b.land); if (nylig.length > 6) nylig.shift(); return b;
    }).map(({ key }) => { const rad = entries.get(key), s = gate.skip('streetview', { secret: { lat: rad[3], lon: rad[4], city: rad[1], country: rad[2] } }); return { public: { key, yaw: rad[5], ...(SKALA[o] > 1 ? { skala: SKALA[o] } : {}) }, secret: { lat: s.lat, lon: s.lon, city: s.city, country: s.country } }; });
  },
  ovenfra(g, n, o, niva, r) {
    const alle = ovenfra.map(s => ({ ...s, v: s.niva })).filter(s => o === 'verden' ? s.d !== 'N' || s.v === 0 : iOmrade(o, s.d));
    return trekk(alle, n, niva, r, s => s.type, s => s.navn, true).map(s => {
      const slekt = x => (x.type === s.type ? 0 : LIGNER[s.type]?.includes(x.type) ? 3 : 9) + (x.d === s.d ? 0 : 1.1) + (Math.abs(x.niva - s.v) > 1 ? .8 : 0) + r() * 2.6, a = ovenfra.filter(x => x.navn !== s.navn && (x.d === 'N') === (s.d === 'N') && distance(x, s) > (x.km + s.km) * .45).map(x => [slekt(x), x]).sort((x, y) => x[0] - y[0]).slice(0, 5).map(x => x[1].navn);
      // De vanskelige stedene vises med litt mer av omgivelsene fra start. Hvert zoom er et langt hopp.
      const km = Math.round(s.km * [1, 1.25, 1.7][s.v]), steg = klem(1 + Math.ceil(Math.log(HOPP.maks / km) / Math.log(HOPP.faktor)), 2, 4); return flervalg({ lat: s.lat, lon: s.lon, km, steg, hopp: HOPP.faktor, maks: HOPP.maks }, [s.navn, ...a], s.navn, r, { fakta: s.fakta });
    });
  },
  // Gjett tallet: først en avstand, så folketall, høyde og lengde. Deretter begynner det på nytt.
  avstand(g, n, o, niva, r) {
    const byer = g.jb.targets.filter(t => t.d !== '-' && iOmrade(o, t.d) && (t.type === 'capitals' || t.type === 'cities' || t.group === 'byer')), sett = new Set(), minst = o === 'norge' ? 120 : o === 'verden' ? 700 : 350, tak = { norge: 2000, europa: 5000, verden: 20000 }[o] || 10000, norge = o === 'norge';
    const land = landI(g, o).filter(l => l.f.k > 1200 && l.f.b > 2e5), tall = { folk: norge ? fylker : land, fjell: norge ? topper : land.filter(l => fjell.has(l.country)), elv: norge ? [] : elver.filter(e => o === 'verden' || iOmrade(o, e.d)) };
    const avstand = v => {
      let par = null; for (let f = 0; f < 900 && !par; f++) { const a = velg(byer, r), b = velg(byer, r), km = distance(a, b); if (sett.has(a.place) || sett.has(b.place) || a.place === b.place || km < minst || km > tak * .97 || f < 600 && Math.max(a.v, b.v) !== v || f < 300 && o === 'verden' && a.v < 2 && ![a, b].some(x => x.d === 'N') && r() < .3) continue; par = [a, b, km]; }
      if (!par) feil(); const [a, b, km] = par, p = t => ({ n: t.place, lat: t.lat, lon: t.lon }); sett.add(a.place).add(b.place); return { public: { a: p(a), b: p(b), maks: tak }, secret: { km: Math.round(km) } };
    };
    const ett = (hva, v) => { for (const d of [0, 1, 2]) { const kand = tall[hva].filter(x => Math.abs(x.v - v) === d && !sett.has(x.country || x.n)); if (kand.length) { const x = velg(kand, r); sett.add(x.country || x.n); return x; } } return null; };
    const ut = trinn(n, niva, r).map((v, i) => {
      const hva = [null, 'folk', 'fjell', 'elv'][i % 4], x = hva && ett(hva, v); if (!x) return avstand(v); const l = x.country ? { land: x.country, i: x.i } : {};
      if (hva === 'folk') return { public: { hva, ...(norge ? { navn: x.n } : l), maks: norge ? 1e6 : 1.6e9 }, secret: { verdi: norge ? x.b : x.f.b } };
      if (hva === 'elv') return { public: { hva, navn: x.n, former: x.former, maks: 8000 }, secret: { verdi: x.km } };
      const f = norge ? x : fjell.get(x.country); return { public: { hva, navn: f.n, ...l, lat: f.lat, lon: f.lon, maks: norge ? 2600 : 9000 }, secret: { verdi: f.m } };
    });
    return skjul(ut, q => q.public.hva === 'folk' && q.public.land && g.etter.get(q.public.land), r);
  },
  ranger(g, n, o, niva, r) {
    const land = landI(g, o).filter(l => l.f.b && l.f.k > 1200), byer = g.jb.targets.filter(t => t.d !== '-' && iOmrade(o, t.d) && (t.type === 'capitals' || t.type === 'cities' || t.group === 'byer')), ut = [], sett = new Set();
    const maal = [['b', 'Flest innbyggere først', l => l.f.b], ['k', 'Størst areal først', l => l.f.k], ['nord', 'Lengst nord først', t => t.lat], ['r', 'Høyest BNP per innbygger først', l => l.f.r]].filter(m => m[0] === 'nord' || land.length > 6), rekke = []; while (rekke.length < n) rekke.push(...stokk(maal, r));
    trinn(n, niva, r).forEach((v, i) => {
      const [key, tittel, verdi] = rekke[i], by = key === 'nord', kilde = (by ? byer : land).filter(t => !sett.has(key + (t.place || t.country))), alle = by ? byer : land; let valg = null;
      const avstand = (a, b) => by ? Math.abs(verdi(a) - verdi(b)) > (o === 'norge' ? [1.2, .7, .35] : [6, 3, 1.5])[v] : Math.max(verdi(a), verdi(b)) / Math.min(verdi(a), verdi(b)) > [1.8, 1.35, 1.15][v];
      for (let f = 0; f < 900 && !valg; f++) { const u = stokk((kilde.length > 4 ? kilde : alle).filter(t => f > 300 || Math.abs(t.v - v) <= (v ? 1 : 0)), r).slice(0, 4); if (u.length === 4 && new Set(u.map(t => t.place || t.country)).size === 4 && u.every((a, x) => u.every((b, y) => x >= y || avstand(a, b) || f > 600 && verdi(a) !== verdi(b)))) valg = u; }
      if (!valg) feil(); for (const t of valg) sett.add(key + (t.place || t.country));
      ut.push({ public: { maal: key, prompt: tittel, options: valg.map(t => by ? { n: t.place, lat: t.lat, lon: t.lon } : { n: t.country, land: t.i, flag: t.flagCode }) }, secret: { verdier: valg.map(verdi) } });
    });
    // Fire flagg uten navn. Måles på de enkleste landene i runden.
    if (n >= 3) { const kand = ut.filter(q => q.public.maal !== 'nord' && q.public.options.every(x => g.land[x.land].hasFlag)), sum = q => q.public.options.reduce((s, x) => s + g.land[x.land].v, 0); if (kand.length) stokk(kand, r).sort((a, b) => sum(a) - sum(b))[0].public.skjult = true; }
    return ut;
  }
};

// Hvor mange ulike oppgaver øvelsen har i området. 0 betyr at den ikke passer der.
export function tilbud(omrade, nivaer) {
  const g = grunnlag(nivaer), land = landI(g, omrade), o = omrade, kap = v => Math.min(30, v), byer = g.jb.targets.filter(t => iOmrade(o, t.d) && ['capitals', 'cities', 'place:Norge'].includes(t.type)).length;
  const b = Object.entries(omrader.bilder).filter(([d]) => iOmrade(o, d)).reduce((s, [, k]) => s + k.split(' ').length, 0), norge = o === 'norge';
  return { mapwiz: 30, flagg: norge ? 0 : kap(land.length), hovedsteder: norge ? 0 : kap(land.length - 1), kart: norge ? 30 : kap(o === 'verden' ? 30 : data.kart[REGION[KODE[o][0]]].filter(x => g.etter.has(x)).length), steder: kap(g.jb.items.filter(t => t.d && iOmrade(o, t.d) && t.type !== 'flags').length >> 1), ovenfra: kap(ovenfra.filter(s => iOmrade(o, s.d)).length), streetview: kap(b > 8 ? b : 0), worldle: norge ? 0 : kap(land.filter(l => !UTEN_OMRISS.has(l.flagCode)).length), avstand: kap(byer >> 2), ranger: norge ? 4 : kap(Math.min(12, land.length >> 2)), tradle: norge ? 0 : kap(land.filter(l => l.f.t).length >> 1), travle: norge || o === 'oseania' ? 0 : o === 'verden' ? 30 : 4, geogrid: o === 'verden' ? 30 : 0 };
}
/* `fro` er en tekst eller en tilfeldighetsfunksjon. I teksten står grunnfrøet først, og så to tegn for hver øvelse
   som sier hvilken variant som er valgt. Slik kan `velgFro` bytte ut én øvelse uten at de andre endres. */
const variant = (tekst, i) => { const [grunn, koder = ''] = tekst.split('-'); return fro(grunn + '|' + OVELSER[i] + '|' + (koder.slice(i * 2, i * 2 + 2) || '00')); };
export function lagDeck({ counts, omrade = 'verden', niva = 'blandet' }, random = Math.random, nivaer) {
  if (!counts || typeof counts !== 'object' || Array.isArray(counts) || !Object.hasOwn(OMRADER, omrade) || !Object.hasOwn(NIVAER, niva) || Object.keys(counts).some(k => !OVELSER.includes(k))) feil();
  const g = grunnlag(nivaer), plass = tilbud(omrade, nivaer), deck = [], layout = [];
  for (const mode of OVELSER) {
    const n = counts[mode] || 0; if (!Number.isInteger(n) || n < 0 || n > plass[mode]) feil(); if (!n) continue;
    const del = lag[mode](g, n, omrade, niva, typeof random === 'string' ? variant(random, OVELSER.indexOf(mode)) : random); if (del.length !== n) feil(); layout.push({ mode, count: n }); for (const q of del) deck.push({ mode, public: q.public, secret: q.secret });
  }
  if (!deck.length || deck.length > 120) feil(); return { layout, deck };
}

/* Velger en variant av hver øvelse som gjentar minst mulig. `sett` er rundene spilleren har spilt, den nyeste først,
   med radene fra spor.js. Samme land eller sted bør heller ikke komme igjen i en annen øvelse i samme runde. */
const FERSK = [100, 60, 40, 20, 20, 20, 8, 8, 8, 8, 8, 8];
export function velgFro({ counts, omrade = 'verden', niva = 'blandet' }, grunn, sett = [], nivaer, { forsok = 150, ms = 60 } = {}) {
  const g = grunnlag(nivaer), plass = tilbud(omrade, nivaer), straff = new Map(), iRunden = new Set(), navn = new Map(g.land.map(l => [l.flagCode, l.country])), norm = a => navn.get(a) || a;
  sett.forEach((runde, i) => { for (const s of runde) { const k = s[0] === '=' ? '=' + norm(s.slice(1)) : s, v = s[0] === '@' ? [9, 5, 2][i] : s[0] === '=' ? [2, 1][i] : FERSK[i] || 2; if (v > (straff.get(k) || 0)) straff.set(k, v); } });
  let koder = ''; for (const mode of OVELSER) {
    const n = counts[mode] || 0; if (!n || n > plass[mode] || !Number.isInteger(n)) { koder += '00'; continue; } let best = null; const slutt = Date.now() + ms;
    for (let i = 0; i < forsok && (!best || best.sum > 0 && Date.now() < slutt); i++) {
      const kode = i.toString(36).padStart(2, '0'), her = new Set(), valg = new Set(); let sum = 0;
      for (const q of lag[mode](g, n, omrade, niva, fro(grunn + '|' + mode + '|' + kode))) {
        const m = kjennetegn(mode, q.public, typeof q.secret === 'string' ? { reveal: q.secret } : { ...q.secret, feedback: q.secret.feedback ?? q.secret.navn }); sum += straff.get(m.id) || 0;
        for (const t of m.ting) { sum += (straff.get('@' + t) || 0) + (straff.has('=' + t) ? 2 : 0) + (iRunden.has(t) || her.has(t) ? 14 : 0); her.add(t); }
        for (const a of m.alt.map(norm)) if (!m.ting.includes(a)) { sum += (straff.get('=' + a) || 0) + (straff.has('@' + a) ? 1 : 0) + (valg.has(a) ? 1.5 : 0) + (iRunden.has(a) ? .5 : 0); valg.add(a); }
      }
      if (!best || sum < best.sum) best = { sum, kode, her };
    }
    koder += best.kode; for (const t of best.her) iRunden.add(t);
  }
  return grunn + '-' + koder;
}

// ---- hint ----
/* Har spilleren ingen anelse, vises et utsnitt av kartet der stedet ligger. Plasseringen i utsnittet er tilfeldig, men
   aldri helt ute ved kanten. Samme oppgave gir samme plassering hos alle. `forhold` er bredden delt på høyden av kartflaten,
   så utsnittet fyller skjermen. Arealet er det samme uansett. I oppgaver med bare flagget er hintet navnet på landet. */
export const HINT = ['mapwiz', 'streetview'], HINTMAKS = 60, NAVNEPRIS = 20;
export function lagHint(q, forhold) {
  if (q.public.skjult) return { navn: true }; if (q.public.tips) return { del: delAv(q.public.iso || fakta.land[q.public.index].i, q.public.tips === 'del') }; if (!HINT.includes(q.mode)) ugyldig();
  const s = q.secret, r = fro(['utsnitt', s.name || s.city || q.public.name, s.lat, s.lon].join('|')), f = klem(Number(forhold) || 1.3, .5, 2.4), side = 1500 / (q.public.skala || 1) ** .7, h = side / Math.sqrt(f), b = side * Math.sqrt(f), x = (r() * 2 - 1) * .7, y = (r() * 2 - 1) * .7, tak = 84 - h / 222.4;
  const lat = klem(s.lat - y * h / 222.4, -tak, tak), lon = s.lon - x * b / 222.4 / Math.cos(lat * Math.PI / 180); return { utsnitt: { lat: +lat.toFixed(3), lon: +(((lon + 540) % 360) - 180).toFixed(3), h: Math.round(h), b: Math.round(b) } };
}
export const visHint = hint => hint;
// Full pott er 60 poeng. Poengene synker raskere enn ellers, siden utsnittet er lite.
const hintpoeng = (km, { h, b }) => { const side = Math.sqrt(h * b); return Math.round(HINTMAKS * klem(1 - (km / side - .03) / .6, 0, 1) ** 1.15); };

// ---- retting ----
const ugyldig = () => { throw Error('invalid_answer'); }, tusen = n => Math.round(n).toLocaleString('nb-NO').replace(/ /g, '\u00a0');
const motorer = { flagg: klassisk, hovedsteder: klassisk, steder: klassisk, kart, mapwiz: kart, worldle: kart, tradle: gaater, travle: gaater, globle: gaater, geogrid: rutenett, streetview: gate };
const isoer = new Set(fakta.isoer);
// Avstand: full pott innenfor 5 %, og null når anslaget er over dobbelt så langt eller under halvparten.
export const avstandspoeng = (gjett, km) => { const f = Math.abs(Math.log(gjett / km)); return Math.round(100 * Math.max(0, Math.min(1, 1 - (f - Math.log(1.05)) / (Math.log(2.1) - Math.log(1.05))))); };
// Folketall: full pott innenfor 10 %, og null ved fire ganger for mye eller for lite. Høyder og elver er strengere.
export const tallpoeng = (hva, gjett, verdi) => { const [pluss, full, null_] = { folk: [0, 1.1, 4], fjell: [400, 1.03, 1.75], elv: [0, 1.05, 2.5] }[hva], f = Math.abs(Math.log((gjett + pluss) / (verdi + pluss))); return Math.round(100 * klem(1 - (f - Math.log(full)) / (Math.log(null_) - Math.log(full)), 0, 1)); };
export function rett(q, svar, hint) {
  if (hint?.del) { const r = rettSvar(q, svar); return { ...r, points: Math.round(r.points / 2) }; }
  if (!hint?.navn) return rettSvar(q, svar, hint); const r = rettSvar(q, svar); return r.retry ? r : { ...r, points: Math.max(0, r.points - NAVNEPRIS) };
}
function rettSvar(q, svar, hint) {
  const { mode, public: p, secret: s } = q;
  if (hint?.utsnitt) { const { lat, lon } = svar || {}; if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) ugyldig(); const km = distance({ lat, lon }, s); return { ...fasit(q), points: hintpoeng(km, hint.utsnitt), km, hint }; }
  if (mode === 'steder' && p.attempts) {
    if (!Array.isArray(svar) || !svar.length || svar.length > p.attempts || new Set(svar).size !== svar.length || svar.some(i => !Number.isInteger(i) || !p.options[i])) ugyldig(); const i = svar.indexOf(s.correctIndex); if (i >= 0 && i !== svar.length - 1) ugyldig();
    return i < 0 && svar.length < p.attempts ? { retry: true } : { ...fasit(q), points: i < 0 ? 0 : STEDPOENG[i] };
  }
  if (mode === 'ovenfra') { const { valg, steg } = svar || {}; if (!Number.isInteger(valg) || !p.options[valg] || !Number.isInteger(steg) || steg < 0 || steg >= p.steg) ugyldig(); return { points: valg === s.correctIndex ? 100 - 20 * steg : 0, ...fasit(q) }; }
  if (mode === 'avstand') { if (!Number.isFinite(svar) || svar < 1 || svar > (p.hva ? p.maks : 20038)) ugyldig(); return { points: p.hva ? tallpoeng(p.hva, svar, s.verdi) : avstandspoeng(svar, s.km), ...fasit(q) }; }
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
  if (mode === 'avstand') return p.hva ? { feedback: tusen(s.verdi) + { folk: ' innbyggere', fjell: ' moh.', elv: ' km' }[p.hva], verdi: s.verdi } : { feedback: tusen(s.km) + ' km', km: s.km };
  if (mode === 'ranger') return { feedback: s.verdier.map((v, i) => [v, p.options[i].n]).sort((a, b) => b[0] - a[0]).map(x => x[1]).join(' · '), verdier: s.verdier };
  if (mode === 'tradle' && p.iso) return { feedback: s.navn, target: s.target };
  const m = motorer[mode] || ugyldig(); return { ...m.skip?.(mode, q), points: 0, ...(mode === 'tradle' ? { target: s.target } : {}), ...tillegg(q) };
}
