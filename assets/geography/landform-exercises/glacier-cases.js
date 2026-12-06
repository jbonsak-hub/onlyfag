const drawing = '/assets/geography/landform-exercises/practice-figures/';

export const glacierTypesCase = {
  id: 'koble-bretypene',
  title: 'Fire bilder, fire bretyper',
  parts: [{
    label: 'Kjenn igjen bretypene',
    prompt: 'Hvilken bretype ser du på hvert bilde? Bruk hvert navn én gang. Se på landskapet rundt isen og hvor stort område den dekker.',
    matching: {
      items: [
        {
          label: 'A · Alaska',
          figure: {
            src: 'https://www.nps.gov/common/uploads/stories/images/nri/20161102/articles/7ED8520D-1DD8-B71B-0BB778FCC1EBC72C/7ED8520D-1DD8-B71B-0BB778FCC1EBC72C.jpg',
            fallbackSrc: drawing + 'bretype-dal.svg',
            alt: 'En lang istunge følger dalbunnen mellom fjell på begge sider.',
            credit: { label: 'Foto: Jacob W. Frank / NPS', href: 'https://www.nps.gov/articles/valleyandpiedmontglaciers.htm' },
          },
        },
        {
          label: 'B · Grønland',
          figure: {
            src: 'https://upload.wikimedia.org/wikipedia/commons/4/4f/Greenland_42.74746W_71.57394N.jpg',
            fallbackSrc: drawing + 'bretype-innland.svg',
            alt: 'Et sammenhengende hvitt dekke fyller nesten hele øya. Bare en smal kystsone er synlig rundt isen.',
            credit: { label: 'Satellittbilde: NASA / Ames Research Center', href: 'https://commons.wikimedia.org/wiki/File:Greenland_42.74746W_71.57394N.jpg' },
          },
        },
        {
          label: 'C · Washington, USA',
          figure: {
            src: 'https://www.nps.gov/common/uploads/stories/images/nri/20161102/articles/7A284124-1DD8-B71B-0BEC72B6B3425863/7A284124-1DD8-B71B-0BEC72B6B3425863.jpg',
            fallbackSrc: drawing + 'bretype-botn.svg',
            alt: 'Et lite felt med is ligger i en skålformet fordypning under bratte fjellvegger.',
            credit: { label: 'Foto: Janis Burger / NPS', href: 'https://www.nps.gov/articles/cirqueandalpineglaciers.htm' },
          },
        },
        {
          label: 'D · Folgefonna',
          figure: {
            src: 'https://upload.wikimedia.org/wikipedia/commons/7/7d/FolgefonnaSatelliteImage.jpg',
            fallbackSrc: drawing + 'bretype-plata.svg',
            alt: 'Is dekker et bredt fjellparti. Fra kantene strekker tunger av is seg ned i flere daler.',
            credit: { label: 'Satellittbilde: NASA / University of Maryland, bearbeidet av Aqwis', href: 'https://commons.wikimedia.org/wiki/File:FolgefonnaSatelliteImage.jpg' },
          },
        },
      ],
      options: ['Botnbre', 'Dalbre', 'Innlandsis', 'Platåbre'],
      correct: [1, 2, 0, 3],
    },
    answer: 'A er en dalbre. Fjellene leder isen ned gjennom dalen. B er innlandsis. Den dekker størstedelen av Grønland. C er en botnbre. Hele den lille breen ligger i en skål i fjellsiden. D viser platåbreer på Folgefonnhalvøya. Isen ligger over høyfjellet og sender tunger ned i dalene rundt.',
  }],
};

export const glacierAnatomyCase = {
  id: 'isbre-i-bevegelse',
  title: 'Fra snø høyt i fjellet til is nede i dalen',
  figure: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/AletschGlacier_Konkordia.jpg/960px-AletschGlacier_Konkordia.jpg',
    fallbackSrc: drawing + 'bretype-dal.svg',
    alt: 'Høyt i fjellene ligger snøen hvit. Lenger nede følger en lang tunge av bar is dalen mellom fjellsidene.',
    credit: { label: 'Aletschbreen i Sveits. Foto: GabrielleMerk, CC BY-SA 4.0', href: 'https://commons.wikimedia.org/wiki/File:AletschGlacier_Konkordia.jpg#Licensing' },
  },
  parts: [
    {
      label: 'Hva gjør isen til en bre?',
      prompt: 'En snøfonn kan bli liggende i mange somre. Hvilken observasjon gir det beste beviset for at isen på bildet er en isbre?',
      choices: [
        'Staker boret ned i isen har flyttet seg nedover dalen i forhold til fast fjell.',
        'Det ligger fortsatt snø her i slutten av august.',
        'Det renner en bekk med smeltevann fra isen hver sommer.',
      ],
      correct: 0,
      answer: 'En isbre er en flerårig masse av snø og is som beveger seg under sin egen tyngde. Ved å måle stakene mot fast fjell kan vi påvise at selve isen beveger seg. Også en snøfonn kan overleve sommeren og gi smeltevann.',
    },
    {
      label: 'Øverst på breen',
      prompt: 'Se på det hvite området høyt i fjellet. Hva må skje her over flere år for at det skal dannes ny breis?',
      choices: [
        'Hver vinter dekker snøen gammel is, og hver sommer smelter all snøen som falt den vinteren.',
        'En del av vintersnøen overlever sommeren. Nye snølag presser eldre snø sammen til is.',
        'Smeltevann fra bretunga må renne oppover og fryse øverst på breen.',
      ],
      correct: 1,
      answer: 'I den øvre delen av breen kan mer snø falle enn det smelter i løpet av året. Snøen som blir liggende, begraves og presses over tid sammen til breis. Denne delen kalles næringsområdet eller akkumulasjonsområdet.',
    },
    {
      label: 'Nederst på breen',
      prompt: 'Nede i dalen ser du bar is om sommeren. Hvordan kan det fortsatt ligge en bretunge der når mer is og snø smelter enn det faller snø i løpet av året?',
      choices: [
        'Bretunga får tilført ny is når breen strømmer nedover fra fjellet.',
        'Bar is slutter å smelte så snart vintersnøen er borte.',
        'En bretunge som ligger på samme sted om sommeren, må ligge helt stille.',
      ],
      correct: 0,
      answer: 'I den nedre delen, tæringsområdet eller ablasjonsområdet, er det et årlig tap av snø og is. Samtidig strømmer det is hit fra høyere deler av breen. Tilførselen kan helt eller delvis erstatte isen som smelter.',
    },
    {
      label: 'Etter en varm sommer',
      prompt: 'To bilder er tatt fra samme sted i september, rett før den første nysnøen. Etter en varm sommer ligger grensa mellom hvit vintersnø og bar breis høyere enn året før. Hva forteller det om breen denne sommeren?',
      choices: [
        'Breen har fått et større område der snø kan bli liggende til neste vinter.',
        'Brefronten har flyttet seg like mange høydemeter som grensa mellom snø og bar is.',
        'På en mindre del av breen ligger det vintersnø igjen som senere kan bli til breis.',
      ],
      correct: 2,
      answer: 'Mellom den gamle og den nye snøgrensa har årets vintersnø smeltet bort. En større del av breisen har kommet fram i dagen. Dermed er området der årets snø kan bli til ny breis, mindre.',
    },
  ],
};
