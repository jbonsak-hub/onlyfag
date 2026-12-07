const figures = '/assets/geography/landform-exercises/practice-figures/';

export const innerPracticeMedia = {
  lithosphere: {
    src: figures + 'inner-visual-plate-og-mantel.svg',
    alt: 'Snitt fra et kontinent til havbunnen. Jordskorpa ligger over mantelen. En stiplet linje skiller den øverste delen av mantelen fra laget under.',
  },
  'norwegian-bedrock': {
    src: figures + 'inner-visual-rombeporfyr.jpg',
    alt: 'Nærbilde av en brunrød rombeporfyr fra Krokskogen med lyse, kantete feltspatkrystaller. Bergarten stammer fra lava i Oslofeltet.',
    credit: {
      href: 'https://commons.wikimedia.org/wiki/File:Rhomb_porphyry.JPG',
      label: 'Rombeporfyr fra Krokskogen · Foto: Solas, CC BY-SA 3.0',
    },
  },
  'vulkansk-aske-jordbruk': {
    src: figures + 'inner-visual-merapi.jpg',
    alt: 'En grønn rismark i Yogyakarta med den aktive vulkanen Merapi i bakgrunnen.',
    credit: {
      href: 'https://commons.wikimedia.org/wiki/File:Gunung_Merapi_-_Sawah_-_Perumahan.jpg',
      label: 'Rismark ved Merapi på Java · Foto: Petra Farohmawati, CC BY-SA 4.0',
    },
  },
  'jordas-lagdeling': {
    src: figures + 'inner-visual-jordas-lag.svg',
    alt: 'Snitt gjennom jorda med bergmantelen utenfor ytre og indre kjerne. Overgangene ligger omtrent 2 900 og 5 150 kilometer under overflaten.',
  },
  'plategrenser-vulkaner-skjelv': {
    map: {
      path: '/geografi/tektonisk-kart.html?embed=exercise&case=world',
      title: 'Verdenskart med plategrenser og valgfrie kartlag for jordskjelv og vulkaner',
    },
  },
  'verdens-dypeste-hav': {
    parts: {
      a: {
        src: figures + 'inner-visual-havbunnen.jpg',
        alt: 'Verdenskart over havbunnen, der dype områder vises i mørkere blått. De lysere områdene er grunnere.',
        credit: {
          href: 'https://commons.wikimedia.org/wiki/File:NASA_bathymetric_world_map.jpg',
          label: 'Havbunnens relieff · NASA Earth Observatory / GEBCO',
        },
      },
    },
  },
};
