// Svarene i «Hvor startet jordskjelvet?»: et eget skjelv med riktig pause, tre steder som passer med én stasjon, og to streker på strimmelen med eller uten et klikk i kartet. Riktige avlesninger følger med til neste deloppgave.
import { el } from './figur.js?v=1';
import { tall } from '../kartoppgaver/kart.js?v=k9';
import { SKJELV, ST } from './episenter-figur.js?v=1';
import { km, mot } from './episenter-kart.js?v=1';

// Tallet henger sammen med benevningen, så linja aldri deles mellom dem.
const hele = v => tall(Math.round(v)), kmt = v => hele(v) + '\u00a0km', sek = v => v < .5 ? 'under ett sekund' : hele(v) + (v < 1.5 ? '\u00a0sekund' : '\u00a0sekunder'), IGJEN = ' Flytt merket og prøv igjen.';
const VIST = { to: 'Dette er ett av to steder som passer.', tre: 'Her startet skjelvet.' };

// Et merke i kartet som følger med når figuren endrer størrelse.
function fest(f, merke, sted) { if (!merke.parentNode) { f.ruter[0].lag.append(merke); f.svarnoder.push(merke); f.bevegelige.push([merke, q => q.kam && sted() ? q.prosent(...q.punkt(sted())) : [50, 50]]); } f.flyttBrikker(); }
const pekbar = f => { f.ruter[0].tastatur(); f.ruter[0].rot.classList.add('kan-pekes'); };
const nyttMerke = () => el('span', { class: 'kart-merke', 'aria-hidden': 'true' });

// Eleven lager skjelv til pausen mellom utslagene blir så lang som oppgaven ber om.
export function pausesvar({ part: { maal }, state, kart: f, endret }) {
  f.vedSkjelv = s => { state.pause = s?.pause; state.km = s?.d; state.vist = false; state.venter = !s; endret(); };
  const ok = () => Math.abs(state.pause - maal) < 1.5;
  return {
    node: null, get vent() { return state.venter ? 'Bølgene er på vei.' : 'Klikk i kartet.'; }, klar: () => Boolean(state.pause), riktig: ok,
    tekst: () => state.vist ? `Her blir pausen ${sek(maal)}.` : ok() ? `Riktig. Pausen ble ${sek(state.pause)}.` : `Pausen ble ${sek(state.pause)}. Prøv ${state.pause < maal ? 'lenger unna' : 'nærmere'} stasjonen.`,
    visFasit() { state.vist = true; state.pause = maal; f.lagSkjelv(mot(ST.LTZ.sted, maal * 8, 205), true); }, tegn() {},
  };
}

// Eleven finner tre steder som ligger like langt fra stasjonen som skjelvet gjorde.
export function stedersvar({ part, state, kart: f, endret }) {
  const S = ST[part.st], steder = state.steder ??= [], merker = [0, 1, 2].map(nyttMerke), r = () => f.avstand(part.st), d = p => km(p, S.sted), passer = p => Math.abs(d(p) - r()) <= Math.max(11, 13 / f.pxPerKm(p[0]));
  const px = (p, q) => { const [a, b] = f.punkt(p), [x, y] = f.punkt(q); return Math.hypot(a - x, b - y); }, tett = () => steder.some((p, i) => steder.some((q, j) => j < i && km(p, q) < 25));
  const vis = () => steder.forEach((_, i) => fest(f, merker[i], () => steder[i]));
  // Et klikk ved et merke flytter det. Er alle tre brukt, flyttes det nærmeste, og helst et som ligger feil.
  f.klikk = (_, p) => {
    const her = f.fra(p), feil = steder.filter(q => !passer(q)); let i = steder.findIndex(q => px(q, her) < 26);
    if (i < 0 && steder.length === 3) i = steder.indexOf([...feil.length ? feil : steder].sort((a, b) => px(a, her) - px(b, her))[0]);
    if (i < 0) steder.push(her); else steder[i] = her; state.vist = false; vis(); f.be(); endret();
  };
  pekbar(f); vis();
  return {
    node: null, get vent() { return ['Klikk tre steder.', 'To steder igjen.', 'Ett sted igjen.'][steder.length] ?? ''; }, klar: () => steder.length === 3, riktig: () => steder.every(passer) && !tett(),
    tekst() {
      const feil = steder.filter(p => !passer(p)), a = feil[0] && d(feil[0]), navn = S.navn; if (state.vist) return 'Dette er tre av mange steder som passer.';
      if (feil.length > 1) return `De røde merkene står feil. Skjelvet startet rundt ${kmt(r())} fra ${navn}. Flytt dem.`;
      if (feil.length) return `Det røde merket er ${a < r() ? 'bare ' : ''}${kmt(a)} unna. Da ville pausen vært ${sek(Math.max(1, a / 8))}. Flytt det.`;
      return tett() ? 'To av merkene står nesten på samme sted. Finn et sted i en annen retning.' : `Riktig. Alle tre ligger rundt ${kmt(r())} fra ${navn}.`;
    },
    visFasit() { state.vist = true; const ok = []; for (const p of [...steder.filter(passer), ...[215, 330, 145, 30].map(v => mot(S.sted, r(), v))]) if (ok.length < 3 && ok.every(q => km(p, q) >= 25)) ok.push(p); steder.splice(0, 3, ...ok); vis(); f.be(); },
    tegn(sjekket) { merker.forEach((m, i) => { const ok = steder[i] && passer(steder[i]); m.classList.toggle('riktig', Boolean(sjekket && ok)); m.classList.toggle('feil', Boolean(sjekket && steder[i] && !ok)); }); },
  };
}

export function episentersvar({ part, state, kart: f, endret }) {
  const les = part.scene === 'les', S = ST[part.st], r = n => f.avstand(n), merke = nyttMerke();

  // Hint til den første streken som står galt. Null når begge er riktige.
  const feilP = () => state.p < S.p[1] ? 'P står for tidlig. Der er kurven fortsatt helt rett.' : state.p > S.p[2] ? 'P står for sent. Følg kurven fra venstre og stopp der den så vidt begynner å skjelve.' : null;
  const feilS = () => Math.abs(state.s - S.topp) < 1.1 ? 'S står på det største utslaget. Flytt den tilbake til der den kraftige ristingen begynner.' : state.s < S.s[1] ? 'S står for tidlig. Der er ristingen fortsatt svak.' : state.s > S.s[2] ? 'S står for sent. Den kraftige ristingen har begynt før dette.' : null;

  // [riktig?, tekst] for stedet eleven klikket på, målt mot avstandene eleven selv har lest av.
  const vurderSted = {
    to: (p, d) => { const k = f.kryss().find(q => km(p, q) <= 15); return k ? [true, `Riktig. Her ${k[1] < 172 ? 'oppe i fjellene' : 'ute ved kysten'} passer begge avstandene.`] : [false, `Herfra er det ${kmt(d('LTZ'))} til Lake Taylor og ${kmt(d('TRCS'))} til Timaru. Det skulle vært ${hele(r('LTZ'))} og ${hele(r('TRCS'))}.` + IGJEN]; },
    tre: (p, d) => {
      const bom = km(p, SKJELV); if (bom <= 18 || km(p, f.beste()) <= 14) return [true, bom < 1.5 ? 'Riktig. Du traff rett på punktet forskerne regnet ut.' : `Riktig. Du traff ${kmt(bom)} fra punktet forskerne regnet ut.`];
      const verst = Object.keys(ST).sort((a, b) => Math.abs(d(b) - r(b)) - Math.abs(d(a) - r(a)))[0], to = f.kryss().some(q => km(p, q) <= 18);
      return [false, `${to ? 'To av sirklene møtes her, men h' : 'H'}erfra er det ${kmt(d(verst))} til ${ST[verst].navn}. Det skulle vært ${hele(r(verst))}.` + IGJEN];
    },
  }[part.klikk];
  const sted = () => state.sted ? vurderSted(state.sted, n => km(state.sted, ST[n].sted)) : [false, ''];
  const ferdigLest = () => !les || !feilP() && !feilS();

  const visMerke = () => { if (state.sted) fest(f, merke, () => state.sted); };
  if (part.klikk) {
    f.klikk = (_, p) => { state.sted = f.fra(p); state.vist = false; visMerke(); endret(); }; pekbar(f); visMerke();
  }
  if (les) f.vedStrek = ferdig => { state.vist = false; if (ferdig || state.sjekket) endret(); };

  return {
    node: null,
    get vent() { return les ? 'Dra P og S på plass.' : 'Klikk i kartet.'; },
    klar: () => les ? Boolean(state.rort_p && state.rort_s) : Boolean(state.sted),
    riktig: () => ferdigLest() && (!part.klikk || sted()[0]),
    tekst: () => state.vist ? VIST[part.klikk] ?? `Skjelvet startet rundt ${kmt(r(part.st))} fra ${S.navn}.` : les && (feilP() ?? feilS()) || (part.klikk ? state.sted ? sted()[1] : 'P og S står riktig. Klikk i kartet.' : `Riktig. Skjelvet startet rundt ${kmt(r(part.st))} fra ${S.navn}.`),
    visFasit() {
      state.vist = true;
      if (!ferdigLest()) f.glidTil(S.p[0], S.s[0]);
      if (part.klikk && !sted()[0]) { state.sted = part.klikk === 'tre' ? SKJELV : f.kryss()[0]; visMerke(); }
    },
    tegn(sjekket) {
      const lest = ferdigLest(); if (les) { f.dom = sjekket ? { p: !feilP(), s: !feilS() } : null; if (sjekket && lest) f.lest[part.st] = { p: state.p, s: state.s }; f.be(); }
      merke.classList.toggle('riktig', sjekket && lest && sted()[0]); merke.classList.toggle('feil', sjekket && lest && Boolean(state.sted) && !sted()[0]);
    },
  };
}
