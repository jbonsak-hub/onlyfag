// To jordskjelv i 2010: Haiti og Chile. Eleven prøver forklaringene én for én: styrken, avstanden, husene og til slutt hva som lå bak husene.
import { Husfigur } from './haiti-chile-hus.js?v=1';
import { Kartfigur } from './haiti-chile-kart.js?v=1';
import { Hjemfigur, Tidsfigur, aarSvar } from './haiti-chile-byen.js?v=1';
import { sorterSvar } from './haiti-chile-sorter.js?v=1';

const kart = { klasse: Kartfigur, alt: 'Jordkloden med en firkant rundt Haiti og en rundt Chile. Etterpå to kart side om side i samme målestokk.', intro: [12700, 'Tidlig i 2010 ble to land rammet av store jordskjelv med bare 46 dagers mellomrom. Først Haiti i Karibia, så Chile i Sør-Amerika.'] };
const nytt = { klasse: Kartfigur, alt: 'Kart over Sør-Haiti med bruddene i 2010 og 2021. Hver lys prikk er 2000 mennesker.', intro: [620, 'I august 2021 kom et nytt, stort jordskjelv på Haiti. Det hadde dobbelt så mye energi som skjelvet i 2010, men langt færre døde: rundt 2200.'] };
const hus = { klasse: Husfigur };

export const haitiChile = { id: 'haiti-chile', title: 'To jordskjelv i 2010', parts: [
  { label: 'Hvor gikk det verst?', kart, scene: 'klode', prompt: 'Kulene viser hvor mye energi de to skjelvene slapp løs. Skjelvet i Chile hadde rundt 500 ganger mer enn skjelvet på Haiti. Hvor tror du det gikk verst?',
    choices: ['På Haiti', 'I Chile', 'Omtrent like ille begge steder'], correct: 0,
    answer: 'På Haiti døde trolig over 100 000 mennesker, og noen mener over 200 000. Ingen vet det nøyaktig. I Chile døde rundt 525. Styrken kan altså ikke forklare hvor ille det gikk.' },
  { label: 'Lå byen nærmere?', kart, scene: 'brudd', prompt: 'Kanskje lå skjelvet på Haiti nærmere folk? Dra i tida og følg bruddet, det røde området der berget sprekker og sklir. Hvilken storby lå rett over det?',
    choices: ['Concepción', 'Port-au-Prince', 'Begge', 'Ingen av dem'], correct: 0,
    answer: 'I Chile gikk bruddet rett under Concepción. På Haiti startet det 25 kilometer fra Port-au-Prince og løp bort fra byen. De to byene ristet trolig omtrent like hardt, og Concepción ristet lengst. Avstanden forklarer det heller ikke.' },
  { label: 'Samme risting', kart: hus, rist: true, prompt: 'Hus 1 har tunge betongtak på tynne søyler, hus 2 har murvegger i en ramme av betong med mye jern. Bordet rister begge helt likt. Hvilket blir stående?',
    choices: ['Bare hus 1', 'Bare hus 2', 'Begge', 'Ingen av dem'], correct: 1,
    answer: 'Hus 1 er bygd som mange hus i Port-au-Prince, hus 2 som mange småhus i Chile. I hus 2 holder rammen veggene sammen, selv om de sprekker. I hus 1 knekker de tynne søylene, og de tunge takene faller oppå hverandre.' },
  { label: 'Hva ga etter først?', kart: hus, dra: 2.6, prompt: 'Dra i tida og se hus 1 falle i sakte film. Klikk på etasjen som gir etter først.',
    pek: { mal: { ved: (p, r, k) => k.etasje(p) === 0 }, tips: [{ ved: (p, r, k) => k.etasje(p) === 'linse', tekst: 'Klikk på selve huset, ikke på forstørrelsen.' }, { ved: (p, r, k) => k.etasje(p) === 'hus 2', tekst: 'Hus 2 blir stående.' }, { ved: (p, r, k) => k.etasje(p) !== null, tekst: p => p.sto ? 'Her faller noen blokker ut, men etasjen står ennå.' : 'Før den etasjen falt sammen, hadde en annen gitt etter.' }], bom: 'Dra i tida og prøv igjen.' },
    answer: 'Søylene i første etasje bærer vekten av alt over. Ringene viser hvor de knekker: øverst, der søylen møter det tunge taket og har lite jern. Så faller etasje på etasje.' },
  { label: 'Like mange hjem', kart: { klasse: Hjemfigur }, prompt: 'Hvert hus er 1000 ødelagte hjem. Det er omtrent like mange i de to landene, men på Haiti døde flere hundre ganger så mange. Hva må ha vært annerledes i Chile?',
    choices: ['Færre hus raste sammen', 'Husene sto tomme', 'Skjelvet var svakere', 'Bruddet lå langt unna'], correct: 0,
    answer: 'Et hjem kan være ødelagt uten at huset har rast. I Chile ble mange hus så skadd at ingen kunne bo der, men de falt sjeldnere sammen over folk. Et hus som blir stående, gir de fleste tid til å komme seg ut. Landene har talt hjemmene på litt ulik måte.' },
  { label: 'Forrige gang', kart: { klasse: Tidsfigur }, prompt: 'Hvor lenge var det siden sist? Dra bakover i tida fra 2010, til et stort jordskjelv ødelegger Port-au-Prince. Følg også med på Midt-Chile. Røde årstall er store jordskjelv.', svar: aarSvar,
    answer: 'I Port-au-Prince hadde det gått 240 år. Folk bygde for farene de kjente, og betong tåler brann og orkaner. I Chile kom de store skjelvene igjen og igjen, og etter flere av dem ble byggereglene strengere.' },
  { label: 'Hva lå bak?', prompt: 'Alle kortene er sanne. Hvilke hjelper til å forklare at så mange flere døde på Haiti?', svar: sorterSvar,
    sorter: { felt: ['Forklarer det', 'Forklarer det ikke'], kort: [
      { tekst: 'Mange hus på Haiti hadde tunge tak på tynne søyler', bilde: 'tak', i: 0, hint: 'Hva skjedde med hus 1 på ristebordet?' },
      { tekst: 'På Haiti var det ingen byggeregler som ble fulgt', bilde: 'regler', i: 0, hint: 'Tenk på hva strenge byggeregler gjør med husene.' },
      { tekst: 'I Port-au-Prince var det 240 år siden sist', bilde: 'tid', i: 0, hint: 'Tenk på hva folk bygger for når ingen har opplevd et stort skjelv.' },
      { tekst: 'Folk på Haiti hadde mye mindre penger å bygge for', bilde: 'penger', i: 0, hint: 'Hva koster det å bygge med mye jern og god betong?' },
      { tekst: 'Skjelvet i Chile hadde mest energi', bilde: 'energi', i: 1, hint: 'Skulle mest energi gitt flest eller færrest døde i Chile?' },
      { tekst: 'I Chile gikk bruddet rett under en storby', bilde: 'brudd', i: 1, hint: 'Skulle det gitt flest eller færrest døde i Chile?' },
      { tekst: 'I Chile ristet det lengst', bilde: 'varte', i: 1, hint: 'Skulle lang risting gitt flest eller færrest døde i Chile?' },
    ] },
    answer: 'Husene avgjorde. Mange av dem var svake fordi det manglet penger, fordi ingen byggeregler ble fulgt, og fordi ingen hadde opplevd et stort skjelv. De tre andre kortene peker motsatt vei: Etter dem skulle det gått verst i Chile.' },
  { label: 'Haiti i 2021', kart: nytt, scene: 'nytt', prompt: 'Hver prikk er 2000 mennesker. Dra ringen dit de to skjelvene startet. Hva er en viktig grunn til at langt færre døde i 2021?',
    choices: ['Færre bodde i nærheten', 'Skjelvet var svakere', 'Bruddet lå ute i havet', 'Hovedstaden lå nærmere'], correct: 0,
    answer: 'I 2021 lå bruddet på landsbygda, rundt 100 kilometer vest for skjelvet i 2010. Der bor det langt færre enn rundt Port-au-Prince. Et jordskjelv blir en katastrofe når det treffer mange mennesker i hus som ikke tåler det.' },
] };
