// «Hvor startet jordskjelvet?»: eleven leser av ekte seismogrammer fra tre målestasjoner og finner stedet selv.
import { Episenter } from './episenter-figur.js?v=1';
import { episentersvar as svar, pausesvar, stedersvar } from './episenter-svar.js?v=1';

const kart = { klasse: Episenter, alt: 'Kart over midten av New Zealand med tre målestasjoner, og papirstrimmelen fra en seismograf.', intro: [9000, 'New Zealand ligger der to jordplater møtes, og det rister ofte. Målestasjoner skriver opp hver eneste risting. Nå har tre av dem fanget opp et skjelv. Hvor startet det?'] };

export const episenter = {
  id: 'episenter', title: 'Hvor startet jordskjelvet?', parts: [
    { label: 'To bølger', scene: 'lek', st: 'LTZ', maal: 20, kart, svar: pausesvar,
      prompt: 'Klikk i kartet, så starter et skjelv der. Nåla på målestasjonen slår ut to ganger. Lag et skjelv der pausen mellom utslagene blir 20 sekunder.',
      answer: 'Et skjelv sender ut to bølger samtidig. P‑bølgen går 6 kilometer i sekundet. S‑bølgen går bare 3,5, men rister kraftigere. Det er som lyn og torden: Jo lengre pause, desto lenger unna.' },
    { label: 'Den første stasjonen', scene: 'les', st: 'LTZ', kart, svar,
      prompt: 'Denne kurven er ekte. Dra P dit den første ristingen kommer, og S dit den kraftige ristingen plutselig begynner. Sekunder ganger åtte gir avstanden i kilometer.',
      answer: 'S‑bølgen er tregere. For hver åttende kilometer kommer den ett sekund lenger bak P‑bølgen. Derfor forteller pausen hvor langt unna skjelvet startet.' },
    { label: 'Hvor på kartet?', scene: 'ring', st: 'LTZ', kart, svar: stedersvar,
      prompt: 'Nå vet du hvor langt fra Lake Taylor skjelvet startet. Klikk tre steder der det kan ha vært.',
      answer: 'Alle stedene på sirkelen ligger like langt fra Lake Taylor. Kurven forteller hvor langt unna skjelvet var, men ikke i hvilken retning. Derfor trengs det flere stasjoner.' },
    { label: 'Den andre stasjonen', scene: 'les', st: 'TRCS', med: ['LTZ'], klikk: 'to', kart, svar,
      prompt: 'Måleren i Timaru står på en skole ved kysten. Les av kurven på samme måte. Klikk så på et sted som passer med begge sirklene.',
      answer: 'Nå er bare to steder igjen: ett i fjellene ved plategrensa og ett ute ved kysten. Begge passer med avstanden til Lake Taylor og avstanden til Timaru. En stasjon til avgjør.' },
    { label: 'Den siste stasjonen', scene: 'les', st: 'RPZ', med: ['LTZ', 'TRCS'], klikk: 'tre', kart, svar,
      prompt: 'To steder er igjen. Les av kurven fra Rata Peaks, og klikk der skjelvet startet.',
      answer: 'Bare ved kysten passer alle tre, og der visste ingen at det lå en forkastning. Stedet på bakken rett over der skjelvet startet, kalles episenteret. Ett sekund feil flytter sirkelen åtte kilometer, så forskerne brukte 36 stasjoner.' },
    { label: 'Byen du fant', scene: 'by', fasit: 'maal', kart,
      prompt: 'Du fant Christchurch, en by med nesten 400 000 mennesker. Et halvt år før kom et kraftigere skjelv. Spill av begge. Hvilket ristet byen mest?',
      choices: ['Skjelvet i 2010', 'Skjelvet i 2011', 'De ristet byen like mye'], correct: 1,
      answer: 'Skjelvet i 2010 hadde over 20 ganger så mye energi, men det i 2011 ristet byen omtrent tre ganger så kraftig. I 2010 ble ingen drept. I 2011 døde 185 mennesker.' },
    { label: 'Hvorfor så store skader?', scene: 'by', fasit: 'snitt', kart,
      prompt: 'Skjelvet i 2011 hadde minst energi, men gjorde størst skade. Hva var annerledes?',
      choices: ['Det startet rett ved byen', 'Det varte mye lenger', 'Det startet mye dypere'], correct: 0,
      answer: 'Bølgene svekkes på veien. Det første skjelvet startet rundt 40 km unna, det andre bare 6 km fra sentrum og 5 km nede. Mange hus var svekket fra før, og løs, våt grunn ble flytende.' },
  ],
};
