const figures = '/assets/geography/landform-exercises/practice-figures/';

export const outerPracticeMedia = {
  'three-processes': {
    src: figures + 'outer-visual-steinen.svg',
    alt: 'Fire bilder viser det samme oransje steinfragmentet. Det sitter først i en sprekk med is, ligger så løs ved en elv i flom, følger vannet nedover og ligger til slutt på en grusbanke.',
  },
  'old-and-young': {
    src: figures + 'outer-visual-vidde-fjord.jpg',
    alt: 'En smal, blå fjord skjærer inn mellom høye fjellsider. Det er slakere terreng oppe på fjellet.',
    credit: {
      label: 'Fjord ved Hardangervidda · Foto: Srvban, CC BY-SA 3.0',
      href: 'https://commons.wikimedia.org/wiki/File:Fjord_Hardangervidda.JPG#Licensing',
    },
  },
  'glacier-growth': {
    src: figures + 'outer-visual-sno-og-breis.jpg',
    alt: 'Et lyst snøfelt dekker høyfjellet og går over i blålig breis nedover en bratt dal.',
    credit: {
      label: 'Jostedalsbreen · Foto: G. Lanting, CC BY 3.0',
      href: 'https://commons.wikimedia.org/wiki/File:P1000290Jostedalsbreen.JPG#Licensing',
    },
  },
  'etter-innlandsisen': {
    parts: {
      a: {
        map: {
          path: '/geografi/geologiske-kart.html?embed=exercise&layer=topography&lon=13.39891&lat=65.53601&km=33&mark=13.39891,65.53601',
          title: 'Topografisk kart med Trofors markert i Grane i Nordland',
        },
      },
      b: {
        src: figures + 'outer-visual-steinblokk.jpg',
        alt: 'En stor, enslig steinblokk ligger på en bergflate i et åpent fjellandskap.',
        credit: {
          label: 'Eksempel fra Láhko nasjonalpark · Foto: Neverdaling, CC BY-SA 4.0',
          href: 'https://commons.wikimedia.org/wiki/File:Lahku_glacier_erratic.jpg#Licensing',
        },
      },
    },
  },
};
