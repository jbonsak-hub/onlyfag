const figures = '/assets/geography/landform-exercises/practice-figures/';

export const bedrockCase = {
  id: 'norwegian-bedrock',
  title: 'To spor i norsk berggrunn',
  parts: [
    {
      label: 'Spor etter to hendelser',
      prompt: 'Finn de kaledonske skyvedekkene og Oslofeltet på kartet. I skyvedekkene finner geologer store flak av berggrunn som er skjøvet oppå andre bergarter. I Oslofeltet finner de gamle lavastrømmer og forkastninger. Hvilke hendelser i Norges geologiske historie stammer disse sporene fra? Omtrent når skjedde de, og hvilke platebevegelser var involvert?',
      answer: 'Da kontinentene Baltika og Laurentia kolliderte for over 400 millioner år siden, ble jordskorpa presset sammen. Store flak av berggrunn ble skjøvet over hverandre og ligger i dag som kaledonske skyvedekker. Mye senere, for omtrent 300 millioner år siden, ble jordskorpa i Oslofeltet strukket. Den sprakk opp langs forkastninger, og magma kunne stige opp og strømme ut som lava.',
      figure: {
        src: figures + 'inner-visual-norsk-berggrunn.svg?v=20261208-2',
        alt: 'Kart over Fastlands-Norge med de kaledonske skyvedekkene uthevet langs store deler av landet. Oslofeltet er fremhevet med eget utsnitt i sør.',
        credit: {
          label: 'Kartgrunnlag: Norges geologiske undersøkelse (NGU), NLOD',
          href: 'https://data.norge.no/nb/datasets/bb3ae487-4fa1-3401-88b1-de57c22760d7/berggrunn-n1350',
        },
      },
    },
    {
      label: 'Rombeporfyr og en aktiv rift',
      prompt: 'Bildet viser rombeporfyr fra Oslofeltet. Denne sjeldne bergarten ble dannet da jordskorpa her ble strukket og sprakk opp. I et aktivt riftområde med flere lange, smale innsjøer finnes det også rombeporfyrlava. Hvilket område er det? Hva kan geologer lære av å sammenligne de to områdene?',
      answer: 'I den østafrikanske riften strekkes og sprekker jordskorpa opp i dag. Tilsvarende rombeporfyrlava finnes blant annet på Kilimanjaro i Tanzania. De første rombeporfyrlavaene på Krokskogen strømmet ut for omtrent 300 millioner år siden. Den aktive riften viser hvordan oppsprekking og vulkanisme foregår. De gamle lavastrømmene og forkastningene i Oslofeltet viser hva slike prosesser kan etterlate seg over tid.',
      figure: {
        src: figures + 'inner-visual-rombeporfyr.jpg',
        alt: 'Brunrød rombeporfyr fra Krokskogen med lyse, kantete feltspatkrystaller.',
        credit: {
          href: 'https://commons.wikimedia.org/wiki/File:Rhomb_porphyry.JPG',
          label: 'Rombeporfyr fra Krokskogen · Foto: Solas, CC BY-SA 3.0',
        },
      },
    },
  ],
};
