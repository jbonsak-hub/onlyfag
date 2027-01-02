// «Hvordan vet vi hva som er inni jorda?»: eleven følger jordskjelvbølgene gjennom jorda og finner kjernen selv.
import { JordasIndre } from './jordas-indre-figur.js?v=1';
import { bolger } from './jordas-indre-tegning.js?v=1';
import { hel, norgesvar, provsvar, radiussvar, stasjonssvar } from './jordas-indre-svar.js?v=1';

const kart = { klasse: JordasIndre, alt: 'Jorda åpnet på midten, med jordskjelvbølger som brer seg gjennom det indre og målestasjoner rundt kanten.' };
// Stasjonene som får feil S-bølge: ingen får den når mantelen er flytende, og alle får den når kjernen er fast.
const feilS = mantel => ({ feil: bolger.tider().flatMap(({ s }, i) => (s === null) === (mantel === 1) ? [] : [i]), navn: mantel === 1 ? 'Ural' : 'Australia' });

export const jordasIndre = {
  id: 'jordas-indre', title: 'Hvordan vet vi hva som er inni jorda?', parts: hel([
    { label: 'Det dypeste hullet', scene: 'hull', kart,
      intro: 'Det dypeste hullet i verden ligger rett over grensa, bare 15 kilometer fra Norge. Sovjetunionen brukte 19 år på å bore det. Hullet er smalere enn en middagstallerken, og i dag ligger det under et rustent lokk.',
      prompt: 'Ingen har kommet dypere enn dette hullet: 12 262 meter. Hvor stor del av veien til jordas sentrum er det?',
      choices: ['0,2 prosent', '2 prosent', '20 prosent'], correct: 0,
      answer: 'Til sentrum er det 6 371 kilometer. På en løpebane på 100 meter hadde vi kommet 19 centimeter, og hullet når ikke engang gjennom skorpa. Likevel vet vi hva som er i midten. Hvordan er det mulig?' },
    { label: 'To slags bølger', scene: 'blokk', kart, svar: provsvar,
      prompt: 'Jordskjelv sender ut to slags bølger: P-bølgen dytter framover, S-bølgen rister på tvers. Send begge. Hvilken kommer fram til målestasjonen?',
      grupper: [{ valg: ['Bare P-bølgen', 'Bare S-bølgen', 'Begge to'], riktig: 0, fast: true }], krav: [s => s.sendt?.p && s.sendt?.s, 'Send begge bølgene først.'],
      feil: () => 'Se på lampene på målestasjonen. Send bølgene en gang til.',
      answer: 'Vann som klemmes sammen, dytter tilbake. Slik kommer P-bølgen fram. Men vann som skyves sidelengs, drar ikke med seg vannet ved siden av. Derfor går S-bølger bare gjennom noe som er fast.' },
    { label: 'Hvem merket skjelvet?', scene: 'merket', kart, svar: stasjonssvar,
      intro: '12. januar 2010 rammet et jordskjelv Haiti, og svært mange mistet livet. Bølgene gikk også innover, tvers gjennom jorda, og målestasjoner over hele verden fanget dem opp.',
      prompt: 'Her er jorda åpnet på midten. Start skjelvet. Stasjonene lyser blått når P-bølgen kommer, og gult når S-bølgen kommer. Klikk på en stasjon som aldri fikk S-bølgen.',
      answer: 'P-bølgen bruker 11 minutter på turen til Norge, og S-bølgen 20. Men lenger unna enn 11 000 kilometer kommer det ingen S-bølger rett fra skjelvet. Stasjonene der ligger i en skygge. Noe inni jorda må stoppe bølgene.' },
    { label: 'Hvor stort er det?', scene: 'storrelse', kart, svar: radiussvar,
      prompt: 'Noe midt i jorda stopper S-bølgene, og bak det blir det skygge. Hvor stort er det? Dra i den hvite knappen til bølgene når alle stasjonene som lyser gult, og ingen andre.',
      answer: 'Nå har du målt jordas kjerne. Det er 3 480 kilometer fra midten og ut til kanten, så den er litt større enn planeten Mars. Kjernen begynner 2 900 kilometer under føttene dine.' },
    { label: 'Fast eller flytende?', scene: 'stoff', kart, svar: provsvar,
      prompt: 'Laget rundt kjernen heter mantelen. Er mantelen og kjernen faste eller flytende? Prøv deg fram til S-bølgen når stasjonene som lyser gult, og ingen andre.',
      grupper: [{ id: 'mantel', navn: 'Mantelen er', valg: ['fast', 'flytende'], riktig: 0, fast: true }, { id: 'kule', navn: 'Kjernen er', valg: ['fast', 'flytende'], riktig: 1, fast: true }], bom: feilS,
      feil: mantel => mantel === 1 ? 'Da stopper S-bølgen med en gang. Men den nådde jo helt til Ural.' : 'Da når S-bølgen fram til Australia. Dit kom den aldri.',
      answer: 'Mantelen er fast stein nesten 3 000 kilometer ned, ellers hadde ikke S-bølgene kommet gjennom. Det er altså ikke noe hav av lava under oss. Det er kjernen som er flytende: smeltet jern på over 4 000 grader.' },
    { label: 'Bølgene som ikke passet', scene: 'lehmann', kart, svar: provsvar,
      intro: 'I 1929 skalv det på New Zealand. Sju år senere løste den danske forskeren Inge Lehmann en gåte i målingene. Hun regnet for hånd og hadde tallene på pappkort i esker fra havregryn.',
      prompt: 'P-bølgene bøyer av i kjernen. Da blir det et belte der ingen av dem kommer opp. Likevel fikk Irkutsk og Sverdlovsk i Russland svake P-bølger. Hva kan forklare dem? Prøv forslagene.',
      grupper: [{ valg: ['En kule inni kjernen', 'En mindre kjerne', 'Et sterkere skjelv'], riktig: 0 }],
      feil: v => v === 1 ? 'Da kommer det en kraftig P-bølge til Irkutsk, og fortsatt ingen til Sverdlovsk.' : 'Et sterkere skjelv gir kraftigere bølger, men de går de samme veiene. Beltet er fortsatt tomt.',
      answer: 'Innerst ligger en kule der bølgene går fortere. Noen av dem bøyes ut i beltet. Nå vet vi at kula er fast jern, omtrent like varm som overflata på sola.' },
    { label: 'Norge i skyggen', scene: 'norge', kart, svar: norgesvar,
      prompt: 'Halvannen måned etter Haiti skalv det mye kraftigere et annet sted. Likevel lå hele Norge i skyggen. Hvor langt unna kan skjelvet ha vært? Dra det rundt jorda til begge lampene er mørke.',
      answer: 'Skjelvet var i Chile 27. februar 2010, 13 000 kilometer unna. Det er et av de kraftigste som er målt, og likevel sto kjernen i veien for bølgene rett hit. Skyggen er ikke et fast sted: Hvert skjelv har sin egen.' },
    { label: 'Spor og svar', scene: 'spor', kart,
      prompt: 'Ingen har sett jordas indre. Her er tre spor fra skjelvene du har fulgt. Hva forteller de?',
      matching: { headers: ['Spor', 'Det forteller'], items: ['S-bølgen fra Haiti når Norge', 'S-bølgen fra Haiti når aldri Australia', 'Svake P-bølger i det tomme beltet'], options: ['Mantelen er fast', 'Kjernen er flytende', 'Kjernen har en kule innerst'], correct: [0, 1, 2] },
      answer: 'Hullet på Kola nådde 0,2 prosent av veien. Jordskjelvbølgene viste resten. Samme triks virker på Mars: Der fant forskere kjernen i 2021 ved å lytte til marsskjelv.' },
  ]),
};
