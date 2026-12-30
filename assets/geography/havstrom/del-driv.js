import { Modellhav } from './modellhav.js?v=1';
let hav = null;
export default a => {
  const T = {
    '000': 'Dette er et hav uten vind. Vannet i overflata ligger stille. Hva skal til for å få det i gang?',
    '100': '<b>Vinden</b> drar i vannflata og får vannet med seg. De fleste strømmene øverst i havet er drevet av vinden. Passatvindene blåser mot vest nær ekvator. Vestavindene blåser mot øst lenger nord.',
    '010': 'Land alene gir ingen strøm. Vannet ligger stille.', '001': 'Rotasjonen setter ikke i gang vannet. Den svinger bare vann som allerede er i bevegelse.', '011': 'Uten vind er det ingenting som driver vannet i overflata.',
    '110': 'Vannet kan ikke renne gjennom <b>land</b>. Det svinger langs kysten og går i ring. Rødt vann er varmere enn vannet rundt, blått er kaldere.',
    '101': '<b>Jorda roterer.</b> Da svinger alt som beveger seg langt: mot høyre på den nordlige halvkula og mot venstre på den sørlige. Det kalles <b>corioliseffekten</b>. Her blir vannet ført til høyre for vinden.',
    '111': 'Nå er ringen presset mot vest. Langs kontinentet til venstre er strømmen <b>smal, rask og varm</b>. Tilbake mot sør går vannet sakte og er kaldere.'
  };
  const bygg = (start) => async () => {
    hav ||= new Modellhav(); Object.assign(hav.maal, start); const F = a.flate((x, W, H, dt) => hav.tegn(x, W, H, dt), { navn: 'Modell av et hav sett ovenfra, med strømmer som følger vinden' });
    const vis = () => a.tekst(T[['vind', 'land', 'rot'].map(k => +!!hav.maal[k]).join('')]); vis();
    const B = a.el('div', '', { class: 'brikker', role: 'group', 'aria-label': 'Skru av og på' }); for (const [k, t] of [['vind', 'Vind'], ['land', 'Land'], ['rot', 'Jorda roterer']]) { const e = a.el('button', t, { type: 'button', 'aria-pressed': !!hav.maal[k] }); e.addEventListener('click', () => { hav.maal[k] = 1 - hav.maal[k]; e.setAttribute('aria-pressed', !!hav.maal[k]); vis(); F.paaNytt(); }); B.append(e); } document.getElementById('valg').append(B);
  };
  return [
    { neste: 'Slå på vinden', start: async () => { hav = null; await bygg({ vind: 0, land: 0, rot: 0 })(); } },
    { neste: 'Legg til land', start: bygg({ vind: 1, land: 0, rot: 0 }) },
    { neste: 'La jorda rotere', start: bygg({ vind: 1, land: 1, rot: 0 }) },
    { neste: 'Sammenlign med det ekte havet', start: bygg({ vind: 1, land: 1, rot: 1 }) },
    { kart: { boks: [-100, 4, 12, 62], ms: 0, vind: 'svak', navn: [{ tekst: 'Golfstrømmen', lon: -70, lat: 38.6, klasse: 'stor' }, { tekst: 'Vestavinder', lon: -32, lat: 48, klasse: 'vind' }, { tekst: 'Passatvinder', lon: -42, lat: 14.5, klasse: 'vind' }] }, neste: 'Hva med dypet?', tekst: 'Dette er målt i det virkelige havet. Kjenner du igjen ringen? Den smale, raske strømmen i vest er <b>Golfstrømmen</b>. De hvite pilene er vinden.' },
    { kart: { boks: a.VERDEN }, neste: 'Se hele verdenskartet', tekst: '<p>Vi har to hovedtyper av havstrømmer. <b>Overflatestrømmene</b> drives mest av vinden. <b>Dypvannsstrømmene</b> drives av at kaldt og salt vann er tungt og synker. Dem kommer vi til i «Dypet».</p>' }
  ];
};
