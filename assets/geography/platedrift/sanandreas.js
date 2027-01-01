/* San Andreas: to plater glir forbi hverandre. */
import { lagFane, zoomTil } from './tegn.js?v=1';
import { glide } from './glide.js?v=1';
export default rigg => {
  const D = glide();
  return lagFane(rigg, D, {
    s0: { g: 0, br: 0, las: 0, bol: 0, pil: 0, pg: 0 }, k0: { x: 62, y: -92, d: 500 },
    steg: [
      { t: 'Los Angeles er på vandring', p: 'Los Angeles ligger på Stillehavsplata, mens San Francisco ligger på den nordamerikanske plata.\nHvert år kommer byene omtrent fem centimeter nærmere hverandre. Om noen titalls millioner år kan de ligge side om side.', kart: { p: [34, -117], km: 9500, boks: { lat: 36, lon: -120, km: 1300 } }, inn: zoomTil(rigg, { p: [36, -120], km: 1250, lag: { plater: true }, m: [{ t: 'Stillehavsplata', p: [34.4, -123.3], klasse: 'plate' }, { t: 'Den nordamerikanske plata', p: [38.3, -116.6], klasse: 'plate' }, { t: 'Los Angeles', p: [34.05, -118.25], d: [0, 16], klasse: 'sted' }, { t: 'San Francisco', p: [37.77, -122.42], d: [0, -16], klasse: 'sted' }], figurer: [{ punkter: [-120.6, 34.2, -122.2, 35.7], strek: '#fff', bredde: 6, pil: true, vent: 300, ms: 800 }, { punkter: [-118.4, 37.6, -117.1, 36.3], strek: '#fff', bredde: 6, pil: true, vent: 300, ms: 800 }] }) },
      { t: 'Forbi hverandre', p: 'Her står vi i California og ser langs grensen mellom platene. De glir forbi hverandre, hver sin vei.\nEt slikt sted heter en <b>glidegrense</b>. En vei, en bekk og et gjerde krysser den.', s: { pil: 1, pg: 1 }, spor: { pil: [300, 700], pg: [300, 2600] }, ms: 3000, m: [{ t: 'Stillehavsplata', p: [-175, 16], klasse: 'plate' }, { t: 'Den nordamerikanske plata', p: [210, 16], klasse: 'plate' }] },
      { t: 'Grensen sitter fast', p: 'Ved grensen er berget presset så hardt sammen at det ikke kommer forbi. Motstanden heter <b>friksjon</b>.\nLenger unna fortsetter platene å bevege seg, litt hvert år.', s: { las: 1, g: .3 }, spor: { las: [300, 1200], g: [1500, 3600] }, ms: 5200, m: [] },
      { t: 'Berget bøyes', p: 'Veien blir bøyd som en S. Berget spennes slik en linjal gjør når du bøyer den.\nPå hundre år flytter platene seg rundt fem meter. Ved grensen har berget ikke flyttet seg i det hele tatt.', s: { g: 1 }, spor: { g: [300, 5600] }, ms: 6000, m: [] },
      { t: 'Grensen slipper', p: 'Til slutt tåler ikke berget mer. Det spretter tilbake på noen sekunder, og bølger brer seg i alle retninger. Det er et <b>jordskjelv</b>.\nBruddet i berget kalles en <b>forkastning</b>.', s: { br: 1, bol: 1, las: 0, pil: 0 }, spor: { br: [900, 420, 'smell'], bol: [900, 3600, 'lin'], las: [800, 160], pil: [0, 300] }, ms: 4700, m: [{ t: 'Forkastning', p: [-20, 44], d: [110, 30] }] },
      { t: 'Sporene står igjen', p: 'Her er forkastningen sett fra lufta. Bekken kom en gang rett ned fra åsen. Nå må den følge forkastningen et stykke før den slipper videre.\nSlike knekk i elver og veier viser en glidegrense. Her dannes det verken nye fjellkjeder eller vulkaner.', kart: { p: [35.2713, -119.8268], km: .62, visning: 's', grenser: false, m: [] }, skarpt: { p: [35.2713, -119.8268], km: .62 } },
    ],
  });
};
