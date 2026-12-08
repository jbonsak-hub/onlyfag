export const eidfjordCase = {
  id: 'eidfjord',
  title: 'Mellom Eidfjordvatnet og Hardangerfjorden',
  parts: [
    {
      label: 'Les løsmassekartet',
      prompt: 'Finn den flate terrassen på Hæreid mellom Eidfjordvatnet og fjorden. Klikk i kartet for å lese hva grunnen består av. Hvilken forklaring passer best med det du finner?',
      choices: [
        'Breen la igjen en rygg av usorterte løsmasser under isen.',
        'Smeltevann førte sand og grus ut i fjorden og bygde et delta foran breen.',
        'Bølger skylte steiner opp på ei strand da havet sto høyere.',
      ],
      correct: 1,
      answer: 'Kartet viser avsetninger fra breelver på Hæreid. Da brefronten lå her, rant smeltevann ut i fjorden. Strømmen avtok, og sand og grus ble avsatt i et isfrontdelta. Den gamle deltaflata ligger i dag høyt over havet etter landhevingen.',
    },
    {
      label: 'En innsjø i fjorddalen',
      prompt: 'Følg dalen fra fjorden og inn til Eidfjordvatnet. Hvorfor kaller vi en innsjø som denne en fjordsjø? Bruk det du vet om breerosjon og avsetningene ved Hæreid.',
      answer: 'En fjordsjø er en innsjø i en dyp, bregravd dal som fortsetter innover fra en fjord. Isen gravde ut bassenget som nå er Eidfjordvatnet. Avsetningene ved Hæreid og landhevingen skilte etter hvert vannet innenfor fra fjorden. I dag fyller ferskvann bassenget, og elva Eio renner ut til fjorden.',
    },
    {
      label: 'Fra smeltevann til grønne jorder',
      prompt: 'Se på de grønne jordene i bildet fra Eidfjord. Hvor ligger de i forhold til elva Eio og de bratte fjellsidene? Forklar hvordan avsetningene fra smeltevannet har bidratt til at folk kan dyrke jorda her i dag.',
      answer: 'Jordene ligger på slakere flater langs Eio og på terrassene Hæreid og Lægreid. Smeltevann la igjen løsmasser som bygde opp flater i den bratte dalen. Landhevingen og elvas erosjon etterlot terrassene på tørt land. Sand og grus slipper overskuddsvann gjennom. Der finere jord og mold har samlet seg i matjordlaget, kan jorda holde på vann og næringsstoffer. Folk har også ryddet og dyrket flatene over lang tid.',
      figure: {
        src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/08.08.21_EIDFJORD_TOP7_%28cropped%29.jpg/1280px-08.08.21_EIDFJORD_TOP7_%28cropped%29.jpg',
        fallbackSrc: 'https://upload.wikimedia.org/wikipedia/commons/9/9c/08.08.21_EIDFJORD_TOP7_%28cropped%29.jpg',
        alt: 'Utsikt fra Øktanuten over Eidfjord, med grønne jorder på flate partier langs Eio, under bratte fjellsider.',
        credit: {
          label: 'Eidfjord fra Øktanuten · Foto: Agurtxane Concellon / VisitEidfjord, offentlig domene',
          href: 'https://commons.wikimedia.org/wiki/File:08.08.21_EIDFJORD_TOP7_(cropped).jpg',
        },
      },
    },
  ],
  map: {
    path: '/geografi/geologiske-kart.html?embed=exercise&case=eidfjord',
    title: 'Eidfjord – løsmasser',
  },
};
