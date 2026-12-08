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
      prompt: 'Se etter de grønne jordene mellom fjorden og Eidfjordvatnet. Hvor ligger de i forhold til Eio og de bratte fjellsidene? Hvorfor kan disse flatene være så frodige og godt egnet for jordbruk? Bruk det du vet om avsetningene fra smeltevannet.',
      answer: 'Jordene ligger på slakere flater langs Eio og på terrassene Hæreid og Lægreid. Smeltevann la igjen løsmasser som bygde opp flater i den bratte dalen. Landhevingen og elvas erosjon etterlot terrassene på tørt land. Sand og grus slipper overskuddsvann gjennom. Der finere jord og mold har samlet seg i matjordlaget, kan jorda holde på vann og næringsstoffer. Folk har også ryddet og dyrket flatene over lang tid.',
      figure: {
        src: 'https://tiles.maps.eox.at/map?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=s2cloudless&STYLES=&SRS=EPSG:4326&BBOX=7.0425,60.4495,7.1165,60.4765&WIDTH=1240&HEIGHT=920&FORMAT=image/jpeg',
        filter: 'brightness(1.55) saturate(1.28)',
        alt: 'Sommerbilde av Eidfjord sett ovenfra. Grønne jorder ligger på terrassene Hæreid og Lægreid, på hver side av elva Eio mellom fjorden og Eidfjordvatnet.',
        credit: {
          label: 'Sentinel-2 cloudless · EOX IT Services GmbH, modifiserte Copernicus Sentinel-data 2016–2017, CC BY 4.0 · justert lys og farge',
          href: 'https://s2maps.eu/#license',
        },
      },
    },
  ],
  map: {
    path: '/geografi/geologiske-kart.html?embed=exercise&case=eidfjord',
    title: 'Eidfjord – løsmasser',
  },
};
