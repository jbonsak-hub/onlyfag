// «Hvorfor flytter stranda seg?»: gamle strender langt over havet, merker i en klippe og to brygger fører fram til landet som stiger etter at isen forsvant.
import { Bryggefigur } from './landet-stiger-brygger.js?v=1';
import { havSvar, Klippefigur } from './landet-stiger-klippe.js?v=1';
import { Isfigur } from './landet-stiger-is.js?v=1';
import { Oyfigur } from './landet-stiger-oy.js?v=1';
import { Rotfigur } from './landet-stiger-rot.js?v=1';

const oya = { klasse: Oyfigur, intro: [3000, 'Langt øst på Svalbard ligger Kongsøya. Isbjørnene føder ungene sine her, så ingen får gå i land uten tillatelse. Men fra lufta kan vi se noe rart.'] };
const klippen = { klasse: Klippefigur, intro: [3000, 'På øya Gräsö i Sverige har folk i to hundre år hogd merker i en klippe for å vise hvor havet står. Merkene viser noe rart.'] };
const bryggene = { klasse: Bryggefigur, intro: [3000, 'Langs hele kysten måler Kartverket hvor høyt havet står mot brygga. To av stedene er Måløy ytterst på Vestlandet og Oslo innerst i Oslofjorden.'] };
const isen = { klasse: Isfigur, intro: [3000, 'For 20 000 år siden lå isen over nesten hele Norden, rundt tre kilometer tykk på midten. Hva gjorde den med landet under? Vi skjærer gjennom landet langs den røde streken.'] };
const fjellene = { klasse: Rotfigur, intro: [3000, 'I Himalaya ligger verdens høyeste fjell. Bak dem ligger Tibet, dobbelt så høyt over havet som Galdhøpiggen. Regn, elver og isbreer sliter på fjellene hele tida.'] };
const fart = v => v < .7 ? 'Her stiger landet nesten ikke.' : `Her stiger landet ${v < 2.2 ? 'bare 1–2' : 'rundt ' + Math.round(v)} mm i året.`;
// Riktig er der landet stiger fortest, og hele området innenfor den innerste streken på kartet, for det er den eleven går etter
const fortest = (p, r, k) => { const { v, is } = k.stigVed(p); return v >= 8 || is >= 2790; };

export const landetStiger = {
  id: 'landet-stiger', title: 'Hvorfor flytter stranda seg?', parts: [
    { label: 'Stripene på øya', kart: oya,
      prompt: 'Stripene ligger tett i tett, som årringer i et tre. Dra havet opp og ned, og følg vannkanten. Hva har laget stripene?',
      choices: ['Bølger på gamle strender', 'Isbreer som skrapte bakken', 'Elver som gravde seg ned'], correct: 0,
      answer: 'Hver stripe er en gammel strand. Bølgene kastet opp en voll av grus, akkurat som på stranda i dag. De øverste ligger rundt 100 meter over havet. Har havet sunket, eller har øya steget?' },
    { label: 'Merkene i klippen', kart: klippen, svar: havSvar,
      prompt: 'I 1820 hogg noen et merke der havet sto. Det gjorde de i 1920 også. Dra havet dit du tror det sto i 2020.',
      answer: 'Havet sank rundt 59 centimeter de første hundre årene og 56 de neste. Det neste merket skal hogges i 2120, og ingen vet hvor det kommer. Men er det havet som synker, eller klippen som stiger?' },
    { label: 'To brygger i samme hav', kart: bryggene,
      prompt: 'Spill av årene fra 1960 til 2022, og følg havet mot målestaven. Det er det samme havet begge steder. Hva har skjedd?',
      choices: ['Landet har steget, mest i Oslo', 'Havet har sunket, mest i Oslo', 'Havet har steget, mest i Måløy'], correct: 0,
      answer: 'Havet steg rundt 17 centimeter begge steder. Men brygga i Oslo steg 31, så der ser det ut som om havet synker. I Måløy steg brygga bare 9. Hvorfor stiger landet?' },
    { label: 'Legg på isen', kart: isen, modus: 'legg',
      prompt: 'Dra i glideren og legg isen tilbake. Landet synker under vekten. Følg de lyse flekkene dypt nede i berget. Hvor blir det av berget under isen?',
      choices: ['Det siger ut til sidene', 'Det blir presset tettere sammen', 'Det smelter og renner vekk'], correct: 0,
      answer: 'Isen var så tung at landet ble presset ned rundt 800 meter midt inne. Berget i mantelen måtte gi plass. Det er fast, men så varmt at det siger, omtrent som isen i en bre. Det går svært sakte.' },
    { label: 'Når isen smelter', kart: isen, modus: 'tid',
      prompt: 'Spill av tida fra istida til i dag, og følg med på farten. Isen forsvant for 9 500 år siden, men landet stiger ennå. Hvorfor?',
      choices: ['Berget dypt nede siger sakte tilbake', 'Det ligger fortsatt tung is i fjellene', 'Havet løfter landet nedenfra'], correct: 0,
      answer: 'Berget som ble presset ut til sidene, må sige tilbake under landet. Like etter isen steg landet mer enn ti ganger så fort som nå. Farten minker, men landet fortsetter å stige i flere tusen år.' },
    { label: 'Hvor stiger landet fortest?', kart: isen, modus: 'kart',
      intro: 'For 20 000 år siden lå isen over nesten hele Norden, rundt tre kilometer tykk på midten. Den presset landet ned. Da isen smeltet, begynte landet å stige.',
      prompt: 'Kartet viser isen for 20 000 år siden. Strekene viser hvor tykk den var. Klikk der du tror landet stiger fortest i dag.',
      pek: { mal: { ved: fortest }, ogsa: [{ ved: fortest, tekst: (p, r, k) => { const { v } = k.stigVed(p); return fart(v) + (v < 7.5 ? ' Litt lenger nord går det enda fortere.' : ''); } }], bom: 'Der isen var tykkere, ble landet presset lenger ned.', tips: [{ ved: () => true, tekst: (p, r, k) => { const { v, h } = k.stigVed(p); return fart(v) + (h > 600 && v < 6 ? ' Fjellene er høye, men det var ikke de som presset landet ned.' : ''); } }] },
      answer: 'Landet stiger fortest ved Bottenvika, rundt én centimeter i året. Der var isen tykkest, så landet ble presset lengst ned. Ved Luleå ble havna så grunn at byen måtte flytte i 1649. Oslo har steget rundt 8 centimeter siden du ble født.' },
    { label: 'Slit ned Himalaya', kart: fjellene,
      prompt: 'Under Tibet er jordskorpa 70 kilometer tykk, dobbelt så tykk som under slettene i India. Slit bort fem kilometer av fjellene. Hvor mye lavere blir de?',
      choices: ['Rundt én kilometer', 'Rundt tre kilometer', 'Rundt fem kilometer'], correct: 0,
      answer: 'Bare rundt én kilometer. Den tykke skorpa er fjellets rot, som den skjulte delen av et isfjell. Når toppen slites bort, siger rota opp og løfter fjellene, akkurat som landet steg da isen forsvant.' },
  ],
};
