/* Korte oppdrag. `mål` leser tilstanden, `svar` er flervalg. */
import { NAA } from './fysikk.js?v=2';
export const OPPDRAG = [
  {
    spm: 'Lag en istid. Få isen helt ned til Berlin.',
    start: { bane: NAA, is: 0, fokus: 'e' }, sted: ['Berlin', 52.5, 13.4],
    maal: s => s.is > .88,
    hint: 'Fargene i spakene viser hva du får: blått gir kjølige somre i nord.',
    stopp: s => s.q < s.grense && s.likevekt < .87 && s.is > s.likevekt - .08 && 'Isen stopper før den når Berlin. Somrene må bli enda kjøligere.',
    fasit: 'Kjølige somre er nok. Vintersnøen rekker ikke å smelte, og år for år bygger den seg opp til et isdekke.'
  },
  {
    spm: 'Istid! Smelt isen med bare én av spakene.',
    start: { bane: { e: .052, helning: 22.4, plass: 180 }, is: 1, fokus: 'plass' }, enSpak: true,
    maal: s => s.is < .1,
    hint: 'Sommersola må over den hvite streken. Hvilken spak når langt nok inn i det gule?',
    stopp: s => s.spak === 'helning' && s.bane.helning > 24.4 && s.q < s.grense && 'Større helning hjelper, men her er det ikke nok. Start på nytt og prøv en annen spak.',
    fasit: s => s.spak === 'e' ? 'I en sirkel er avstanden til sola lik hele året. Da faller ikke midtsommer i nord ekstra langt unna lenger.' : 'Nå faller midtsommer i nord nærmere sola. Den sterke sommersola smelter isen fort.'
  },
  {
    spm: 'Gjør banen til en sirkel, og dra presesjon fram og tilbake. Hva skjer med sommersola i nord?',
    start: { bane: { ...NAA, e: .035 }, is: 0, fokus: 'e' },
    svar: ['Den blir sterkere', 'Den endrer seg ikke', 'Den blir svakere'], rett: 1,
    hint: 'Se på tallet for sommersola mens du drar.',
    fasit: 'I en sirkel er avstanden til sola alltid den samme. Presesjon virker bare når banen er oval.', vis: { e: 0 }
  },
  {
    spm: 'Lag så sterk sommersol i nord som du klarer.',
    start: { bane: NAA, is: 0, fokus: 'helning' },
    maal: s => s.q > 570,
    hint: 'Alle de tre spakene kan bidra.',
    fasit: 'Oval bane, stor helning og midtsommer nær sola trekker i samme retning.'
  },
  {
    spm: 'Nå for tida er jorda lengst fra sola i juli. Om rundt 11 000 år er den nærmest sola i juli. Hva skjer med somrene i nord?',
    start: { bane: NAA, is: 0, fokus: 'plass' },
    svar: ['De får mer sol', 'De får mindre sol', 'Det blir ingen forskjell'], rett: 0,
    hint: 'Prøv spaken for presesjon.',
    fasit: 'Mer sommersol i nord. Slik var det også for rundt 11 000 år siden, da den siste istiden tok slutt.', vis: { plass: 360 }
  },
  {
    spm: 'Somrene i nord er kjølige, og isen vokser. Still CO₂ til dagens nivå. Hva skjer?',
    start: { bane: { e: .03, helning: 22.7, plass: 180 }, is: .55, fokus: 'e' }, co2: true,
    maal: s => s.co2 > 400 && s.is < .1,
    hint: 'Følg den hvite streken i måleren for sommersol.',
    fasit: 'Mer CO₂ varmer hele jorda. Nå må sommersola bli mye svakere før snøen overlever sommeren, og isen smelter.'
  }
];
