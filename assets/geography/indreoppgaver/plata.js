// «Skjelvene avslører plata»: ekte jordskjelv ved Tonga sett ovenfra og fra siden. Ingen har sett plata så dypt nede, men skjelvene røper den.
import { Platefigur } from './plata-figur.js?v=1';
import { dypsvar, linjesvar, vulkansvar } from './plata-svar.js?v=1';

const kart = { klasse: Platefigur, alt: 'Havet ved Tonga med ekte jordskjelv som prikker, sett ovenfra og fra siden. Fargen viser hvor dypt skjelvene startet.', intro: [9000, 'Øyriket Tonga ligger i Stillehavet, nordøst for New Zealand. I 2022 eksploderte en vulkan her, og skya nådde rundt 57 kilometer opp. Like øst for øyene ligger dyphavsgropa, der havet er nesten elleve kilometer dypt.'] };

export const plata = {
  id: 'plata', title: 'Skjelvene avslører plata', parts: [
    { label: 'Hvor dypt?', scene: 'kart', kart, svar: dypsvar,
      prompt: 'Hver prikk er et ekte jordskjelv fra årene 1994–2023, og fargen viser hvor dypt det startet. Klikk der skjelvene starter dypest.',
      answer: 'De dypeste skjelvene startet over 600 kilometer nede. Det er omtrent like langt som fra Oslo til Brønnøysund. Fargene ligger i striper, men ovenfra er det vanskelig å se hvorfor.' },
    { label: 'Løft kartet', scene: 'vipp', kart,
      prompt: 'Skjelvene ligger under kartet. Ta tak i kanten nederst og løft den helt opp, så du ser ned i jorda fra siden. Hvilken form ligger skjelvene i?',
      choices: ['Ett skrått bånd', 'Flate lag under hverandre', 'En rund klump'], correct: 0,
      answer: 'Skjelvene ligger i ett skrått bånd, som en vegg som lener seg. Den går fra dyphavsgropa og over 650 kilometer ned i jorda. Ovenfra ser du rett ned på veggen, og derfor ser det rotete ut. Dra i figuren for å se den fra flere kanter.' },
    { label: 'Tegn linja', scene: 'linje', kart, svar: linjesvar,
      prompt: 'Nå ser du bare skjelvene i en skive tvers over dyphavsgropa. Dra i de tre punktene, så linja følger skjelvene fra gropa og nedover.',
      answer: 'Båndet er Stillehavsplata, et stivt flak av berg med havbunnen på toppen. Det er rundt 90 kilometer tykt. Ved gropa bøyer det av og synker ned i jorda. Ingen har sett plata så dypt nede, men skjelvene viser hvor den er.' },
    { label: 'Hvorfor bare her?', scene: 'sjokolade', kart,
      prompt: 'Jordskjelv kommer når berg brekker. Her skjer det nesten bare i plata. Bøy de to sjokoladene. Hvilken forklaring passer best?',
      choices: ['Plata er kald og stiv. Berget rundt er varmt og seigt.', 'Plata er varm og seig. Berget rundt er kaldt og stivt.', 'Plata er fast. Berget rundt er smeltet til væske.'], correct: 0,
      answer: 'Plata har vært havbunn og er fortsatt kald og stiv. Når den bøyes og presses, brekker den, og hvert brudd er et jordskjelv. Berget rundt heter mantelen. Det er også fast, men så varmt at det siger sakte, slik isen i en bre gjør.' },
    { label: 'Hvor står vulkanen?', scene: 'vulkan', kart, svar: vulkansvar,
      prompt: 'Vulkanene i Tonga står rett over stedet der skjelvene i plata er rundt 120 kilometer nede. Dra vulkanen dit.',
      answer: 'Plata har med seg vann fra havbunnen. Vannet siver opp i det varme berget over, og da smelter litt av berget. Det smeltede berget, magmaen, stiger opp til vulkanene. Vulkanen som eksploderte i 2022, står også rundt 200 kilometer fra gropa.' },
    { label: 'Slakt eller bratt?', scene: 'vifte', kart,
      prompt: 'Her synker Stillehavsplata tre steder, tegnet oppå hverandre. Vulkanene står rett over skjelvene som er 100–150 kilometer nede. Hvor står de lengst fra gropa?',
      choices: ['Japan', 'Tonga', 'Marianene'], correct: 0,
      answer: 'Under Japan synker plata slakt. Da må den langt inn under landet før den er dyp nok, og vulkanene står rundt 300 kilometer fra gropa. Ved Tonga er den brattere, og det er rundt 200. Under Marianene, ei øyrekke sør for Japan, begynner den slakt, men stuper så nesten rett ned.' },
  ],
};
