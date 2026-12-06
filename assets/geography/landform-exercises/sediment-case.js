const figures = '/assets/geography/landform-exercises/practice-figures/';
const photoCredit = {
  label: 'Foto: Steven Earle, CC BY 4.0 (utsnitt)',
  href: 'https://paleolimbot.github.io/physical-geology/glaciation.html#glacial-deposition',
};

const sampleA = {
  src: figures + 'sediment-prove-a.jpg',
  alt: 'Snitt A. Øverst ligger grus og større steiner. Under grusen går smale, mørkere striper av finere materiale på tvers av snittet.',
  credit: photoCredit,
};
const sampleB = {
  src: figures + 'sediment-prove-b.jpg',
  alt: 'Snitt B. Store og små steiner stikker ut av en tett, grå masse. En rød lommekniv viser målestokken.',
  credit: photoCredit,
};

export const sedimentCase = {
  id: 'elv-eller-isbre',
  title: 'Elv eller isbre – hvem avsatte løsmassene?',
  parts: [
    {
      label: 'Sammenlign de to snittene',
      prompt: 'En elv har avsatt løsmassene på det ene bildet. På det andre har en isbre avsatt dem direkte. Se på størrelsen på kornene og steinene. Ligger de i egne lag, eller er ulike størrelser blandet? Velg avsetning for hvert bilde.',
      matching: {
        items: [
          { label: 'Bilde A', figure: sampleA },
          { label: 'Bilde B', figure: sampleB },
        ],
        options: ['Morene avsatt direkte av is', 'Elveavsetning'],
        correct: [1, 0],
      },
      answer: 'A er en elveavsetning. Grusen og sanden ligger i forskjellige lag. B er en morene. Store og små steiner ligger blandet med finere materiale uten tydelige lag. Det er blandingen av kornstørrelser, sammen med lagdelingen eller mangelen på lag, som gir de beste sporene her.',
    },
    {
      label: 'Forklar sporene',
      figure: sampleA,
      prompt: 'Her ser du bilde A i større format. Elva kom fra en isbre. Hvorfor ligger grov grus og fin sand i forskjellige lag her, mens kornstørrelsene i bilde B er blandet? Bruk ordene sortert og usortert i forklaringen din.',
      answer: 'Raskt vann kan frakte både grovt og fint materiale. Når strømmen avtar, faller grov grus vanligvis til ro før fin sand. Når vannføringen endrer seg, kan elva legge igjen lag med ulik kornstørrelse. Materialet i A er derfor sortert. En slik avsetning fra en smeltevannselv kalles en breelvavsetning. I B fraktet og avsatte selve breen store og små partikler sammen. Derfor er morenen usortert.',
    },
  ],
};
