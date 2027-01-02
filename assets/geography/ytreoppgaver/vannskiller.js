// «Tre dråper, tre hav»: hvor regnet i Europa havner. Kartet blir stående gjennom alle deloppgavene.
import { basel, Europakart, koble, passet, slipp, trehav, volga } from './vannskiller-scener.js?v=1';
import { bySvar, kobleSvar, slippSvar } from './vannskiller-svar.js?v=1';

const kart = { klasse: Europakart, alt: 'Relieffkart over Europa med elver' };
// Nummeret er feltets plass i data/vannskiller-flater.json. Posisjonen er der merket står.
const RUNDE1 = [[1, 8.9, 49.9], [2, 20.5, 46.3], [3, 4.9, 44.95], [4, 20.6, 51.9], [5, 1.3, 47.1]], RUNDE2 = [[6, 9.6, 45.2], [7, 12.2, 51.6], [8, 31.2, 51.2], [9, -.7, 41.8], [10, 3.3, 48.9], [11, 17.8, 52.2]];
const HAVENE = { 1: [-13, 50.3], 2: [3.1, 57], 3: [18.6, 56.7], 6: [11.4, 39.7], 7: [33.2, 43.4] }, HOY = { 1: [-13, 51.3], 7: [33.2, 41.9] }, BOKS = [-1560, -1470, 1650, 640];

export const vannskiller = {
  id: 'vannskiller', title: 'Tre dråper, tre hav',
  parts: [
    { label: 'Tre dråper i Alpene', kart, scene: passet, intro: 'Lunghinpasset i Sveits ligger 2645 meter over havet. Her kan tre regndråper lande nesten på samme sted og likevel ende i hvert sitt hav.',
      prompt: 'Den ene dråpen renner nordover, den andre østover og den tredje sørover. Følg elvene på kartet. Hvilke tre hav ender de i?',
      choices: ['Nordsjøen', 'Østersjøen', 'Atlanterhavet', 'Middelhavet', 'Svartehavet', 'Kaspihavet'], correct: [0, 3, 4],
      answer: 'Dråpene følger Rhinen til Nordsjøen, Donau til Svartehavet og Po til Adriaterhavet, som er en del av Middelhavet. Linja der regnet skiller lag, kalles et vannskille. Ved Lunghin møtes tre slike linjer.' },
    { label: 'Hver elv til sitt hav', kart, scene: koble(RUNDE1, BOKS), svar: kobleSvar, koble: { felt: RUNDE1, hav: HAVENE, hoy: HOY },
      prompt: 'Et nedbørfelt er hele området som sender regnvannet sitt til den samme elva. Følg elva til kysten, og dra riktig hav til hvert område.',
      answer: 'Rhinen, Rhône og Donau får alle vann fra Alpene, men renner til hvert sitt hav. Den lyse streken mellom områdene er vannskillet. Donau har det største området: Der samles regn fra 19 land.' },
    { label: 'Seks nye elver', kart, scene: koble(RUNDE2, BOKS, true), svar: kobleSvar, koble: { felt: RUNDE2, hav: HAVENE, hoy: HOY, hint: { 10: { 2: 'Seinen renner ut i Den engelske kanal, som er en del av Atlanterhavet.' } } },
      prompt: 'Her er seks nye nedbørfelt. Nå kan flere av dem høre til samme hav. Hvor havner regnet?',
      answer: 'Nå er Europa delt etter hvor regnet havner. I Alpene og Pyreneene følger vannskillet høye fjell. I Øst-Europa går det over nesten flatt land, der ingen ville lagt merke til det.' },
    { label: 'Slipp en regndråpe', kart, scene: slipp, svar: slippSvar, slipp: { grense: 20, fasit: [[9.53, 48.54], [9.62, 48.48]] },
      prompt: 'Klikk på kartet og slipp regndråper. Klarer du å få to dråper til å lande under 20 kilometer fra hverandre, men ende i hvert sitt hav?',
      answer: 'Mellom de to dråpene går vannskillet. Det trenger ikke være en høy fjellkam. En liten bakketopp er nok til at regnet på hver side får hver sin vei til havet.' },
    { label: 'Der tre hav møtes', kart, scene: trehav, pek: { mal: { ved: (p, r, k) => Boolean(trehav.naer(k, p)) }, ogsa: [{ ved: (p, r, k) => Boolean(trehav.naer(k, p)), tekst: (p, r, k) => 'Du fant punktet ' + trehav.naer(k, p).navn + '.' }], tips: [{ ved: (p, r, k) => Boolean(trehav.naer(k, p, 2.6)), tekst: 'Nesten.' }, { ved: (p, r, k) => !k.husk(p, 'hav', (x, y) => k.d.havVed(x, y)), tekst: 'Der er det ingen farger.' }, { ved: () => true, tekst: 'Der er det bare én eller to farger.' }], bom: 'Følg en lys strek til den møter en annen.' },
      prompt: 'Nå har hvert område fargen til havet det renner til. Finn et sted der tre farger møtes, og klikk der.',
      answer: 'På et slikt sted kan tre dråper falle side om side og ende i tre forskjellige hav. Det finnes bare noen få slike punkter i Europa. Alle på dette kartet er ringet inn.' },
    { label: 'Europas lengste elv', kart, scene: volga,
      prompt: 'Volga renner ut i Kaspihavet, som ligger nesten 30 meter lavere enn verdenshavet. Hvor blir det av alt vannet?',
      choices: ['Det fordamper til lufta', 'Det renner til Svartehavet', 'Det synker ned i grunnen', 'Det får Kaspihavet til å stige'], correct: 0,
      answer: 'Kaspihavet er egentlig verdens største innsjø. Den ligger så lavt at ingen elv kan renne ut av den, så vannet blir først borte når det fordamper. Regnet i Volgas nedbørfelt når altså aldri verdenshavet.' },
    { label: 'Gift i elva', kart, scene: basel, svar: bySvar, intro: '1. november 1986 brant det i et lager med kjemikalier ved Basel i Sveits. Slokkevannet tok med seg giftige stoffer ut i Rhinen.',
      byer: [{ navn: 'Strasbourg', lo: 7.78, la: 48.58, rett: true, side: 'v' }, { navn: 'Köln', lo: 6.97, la: 50.94, rett: true, side: 'v' }, { navn: 'Rotterdam', lo: 4.48, la: 51.91, rett: true, side: 'o' }, { navn: 'Zürich', lo: 8.54, la: 47.37, hint: 'Elva fra Zürich renner mot Rhinen, så giften kan ikke komme oppover dit.' }, { navn: 'Frankfurt', lo: 8.68, la: 50.11, side: 'h', hint: 'Frankfurt ligger ved en bielv som renner mot Rhinen. Giften går ikke motstrøms.' }, { navn: 'München', lo: 11.57, la: 48.14, hint: 'Regnet i München renner til Donau, i et annet nedbørfelt.' }],
      prompt: 'Giften følger vannet. Hvilke av byene på kartet må varsles?',
      answer: 'Giften fulgte elva forbi Strasbourg og Köln til Nederland. Zürich og Frankfurt ligger i det samme nedbørfeltet, men elvene derfra renner mot Rhinen, så dit kom giften ikke. Over 150 000 ål døde, og vannverk langs 900 kilometer av elva måtte slutte å hente vann fra Rhinen.' },
  ],
};
