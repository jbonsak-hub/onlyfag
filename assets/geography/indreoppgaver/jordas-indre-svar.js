// Svarene i «Hvordan vet vi hva som er inni jorda?»: en stasjon, størrelsen på kjernen, valg som prøves ut i figuren, og stedet skjelvet må ha vært.
import { el } from './figur.js?v=1';
import { tall } from '../kartoppgaver/kart.js?v=k9';
import { tynn } from '../kartoppgaver/svar.js?v=k9';
import { ankomst, GRAD, JORD, kant, KJERNE } from './jordas-indre-baner.js?v=1';
import { STASJONER } from './jordas-indre-data.js?v=1';
import { bolger } from './jordas-indre-tegning.js?v=1';

const min = t => Math.floor(t / 60);
// P-bølge og S-bølge deles aldri ved bindestreken. Går gjennom alle tekstene i en oppgave.
export const hel = x => typeof x === 'string' ? x.replace(/\b([PS])-b/g, '$1\u2011b') : Array.isArray(x) ? x.map(hel) : x?.constructor === Object && !x.klasse ? Object.fromEntries(Object.entries(x).map(([n, v]) => [n, hel(v)])) : x;

// Klikk på en stasjon som aldri fikk S-bølgen. Skjelvet må ha gått ferdig først.
export function stasjonssvar({ state, kart: f, endret }) {
  const T = bolger.tider(), ok = () => T[state.stasjon]?.s === null, navn = () => STASJONER[state.stasjon][0];
  f.vedStasjon = i => { if (state.revealed) return; state.stasjon = i; state.vist = false; endret(); }; // når fasiten er åpen, kan eleven se på de andre stasjonene uten at den lukkes
  f.vedStart = f.vedSpilt = () => endret(); f.stasjon = state.stasjon ?? null;
  return {
    node: null, get vent() { return state.spilt ? 'Klikk på en stasjon.' : f.t > 0 ? 'La bølgene gå helt fram.' : 'Start skjelvet.'; }, klar: () => Boolean(state.spilt) && state.stasjon !== undefined, riktig: ok,
    tekst: () => hel(state.vist ? `${navn()} er en av stasjonene som aldri fikk S-bølgen.` : !ok() ? `${navn()} fikk S-bølgen etter ${min(T[state.stasjon].s)} minutter. Finn en stasjon der den gule lampa er mørk.` : T[state.stasjon].p === null ? `Riktig. Til ${navn()} kom det ingen S-bølge, og heller ingen tydelig P-bølge.` : `Riktig. P-bølgen kom til ${navn()}, men S-bølgen kom aldri.`),
    visFasit() { state.vist = state.spilt = true; if (!ok()) state.stasjon = STASJONER.findIndex(s => s[0] === 'Pakistan'); f.stasjon = state.stasjon; },
    tegn(sjekket) { if (!state.revealed) f.stasjon = state.stasjon ?? null; f.domt = sjekket ? { svar: state.stasjon, ok: ok(), feil: ok() ? [] : [state.stasjon] } : null; f.be(); },
  };
}

// Kula skal være så stor at S-bølgene når nøyaktig de stasjonene de nådde.
export function radiussvar({ state, kart: f, endret }) {
  const T = bolger.tider(), bom = () => { const g = kant(state.kule * JORD); return STASJONER.map(([n, a], i) => ({ i, n, g: Math.abs(a), fikk: T[i].s !== null })).filter(s => s.fikk !== s.g < g); };
  const naermest = l => l.reduce((a, b) => Math.abs(b.g - 99) < Math.abs(a.g - 99) ? b : a);
  f.vedKule = ferdig => { state.rort = true; state.vist = false; if (ferdig || state.sjekket) endret(); };
  return {
    node: null, vent: 'Dra i den hvite knappen.', klar: () => Boolean(state.rort), riktig: () => !bom().length,
    tekst() { const b = bom(); if (!b.length) return state.vist ? 'Slik passer skyggen.' : 'Riktig. Nå passer alle stasjonene.'; const s = naermest(b); return hel(s.fikk ? `For stor. Da hadde ${s.n} ligget i skyggen, men dit kom S-bølgen.` : `For liten. Da hadde S-bølgen nådd fram til ${s.n}, og det gjorde den ikke.`); },
    visFasit() { state.vist = state.rort = true; state.kule = KJERNE / JORD; },
    tegn(sjekket) { const b = bom(); f.domt = sjekket ? { ok: !b.length, feil: b.map(s => s.i), navn: b.length ? naermest(b).n : '' } : null; f.be(); },
  };
}

// Ett eller flere valg som vises i figuren med en gang. part.grupper: [{ navn, valg, riktig }]. part.feil: (valg) => hint. part.krav: [(state) => ferdig, 'melding'] må gjøres først.
// part.bom: (valg) => { feil: stasjonene som ikke passer, navn: den hintet handler om }.
export function provsvar({ part, state, id, kart: f, endret }) {
  const { grupper, krav } = part, flere = grupper.length > 1, felt = []; state.valg ??= [];
  const stokket = state.stokket ??= grupper.map(g => { const r = g.valg.map((_, i) => i); if (!g.fast) for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; });
  const ok = k => state.valg[k] === grupper[k].riktig, alle = () => grupper.every((_, k) => ok(k)), valgt = () => grupper.every((_, k) => state.valg[k] !== undefined), vis = () => f.prov(flere ? Object.fromEntries(grupper.map((g, k) => [g.id, state.valg[k]])) : state.valg[0]);
  const node = el('div', { class: 'jordas-valg' + (flere ? ' flere' : '') }, ...grupper.map((g, k) => el('fieldset', { class: 'land-practice-choices' }, el('legend', {}, g.navn ?? 'Velg ett svar'), ...stokket[k].map(i => { const r = el('input', { type: 'radio', name: id + '-' + k, value: i }); r.addEventListener('change', () => { state.valg[k] = i; endret(); vis(); }); felt.push([r, k, i]); return el('label', {}, r, el('span', {}, tynn(g.valg[i]))); }))));
  if (state.valg.length) vis(); if (krav) f.vedSendt = () => { if (!state.revealed) endret(); }; // fasiten blir stående når eleven sender en bølge til
  return {
    node, klar: () => valgt() && (!krav || krav[0](state)), get vent() { return krav && !krav[0](state) ? krav[1] : flere ? 'Velg ett svar i hver gruppe.' : ''; }, riktig: alle, tekst: () => alle() ? 'Riktig.' : hel(part.feil(...state.valg)),
    visFasit() { state.valg = grupper.map(g => g.riktig); },
    tegn(sjekket) { const ferdig = sjekket && alle(); for (const [r, k, i] of felt) { const her = state.valg[k] === i; r.checked = her; r.parentElement.classList.toggle('correct-choice', ferdig && her); r.parentElement.classList.toggle('incorrect-choice', sjekket && her && !ok(k)); } f.domt = sjekket && !ferdig && part.bom ? part.bom(...state.valg) : null; f.be(); },
  };
}

// Skjelvet skal ligge der Norge ikke får noen bølger rett derfra.
export function norgesvar({ state, kart: f, endret }) {
  const g = () => Math.abs(state.vinkel ?? 0), sted = () => tall(Math.round(g() * GRAD * JORD / 500) * 500), p = () => ankomst(bolger.p(), g()) !== null, s = () => ankomst(bolger.s(), g()) !== null, ok = () => !p() && !s();
  f.vedSkjelv = ferdig => { state.rort = true; state.vist = false; if (ferdig || state.sjekket) endret(); };
  return {
    node: null, vent: 'Dra i skjelvet.', klar: () => Boolean(state.rort), riktig: ok,
    tekst: () => state.vist ? 'Her ligger Norge i skyggen.' : ok() ? `Riktig. Når skjelvet er ${sted()} km unna, ligger Norge i skyggen.` : hel(g() < 100 ? `Herfra er det ${sted()} km til Norge, og bølgene kommer fram. Dra skjelvet lenger unna.` : 'Herfra går P-bølgen gjennom kjernen og helt fram til Norge. Dra skjelvet litt nærmere.'),
    visFasit() { state.vist = state.rort = true; if (!ok()) state.vinkel = 117.7; }, tegn() {},
  };
}
