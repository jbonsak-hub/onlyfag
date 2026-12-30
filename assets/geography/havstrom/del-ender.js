import { hent, km, tall } from './data.js?v=1';
import { Ender, FARGE } from './ender.js?v=1';
import { kystnavn } from './navn.js?v=1';
const SLIPP = [178.1, 44.7], SITKA = [-135.4, 57], UTSNITT = [142, 24, 248, 66], START = Date.UTC(1992, 0, 10), MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const dato = d => { const t = new Date(START + d * 864e5); return `${t.getUTCDate()}. ${MND[t.getUTCMonth()]} ${t.getUTCFullYear()}`; };
let flokk = null, gjett = null;
const nal = (x, X, Y, farge) => { x.fillStyle = farge; x.strokeStyle = '#0b1a2b'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.bezierCurveTo(X - 3, Y - 9, X - 10, Y - 13, X - 10, Y - 20); x.arc(X, Y - 20, 10, Math.PI, 0); x.bezierCurveTo(X + 10, Y - 13, X + 3, Y - 9, X, Y); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#0b1a2b'; x.beginPath(); x.arc(X, Y - 20, 3.6, 0, 7); x.fill(); };
export { nal };
export default a => {
  const lag = async () => { const [S, V] = await Promise.all([hent('strom'), hent('vind')]); flokk = new Ender(S, V, { px: 17 }); flokk.slipp(...SLIPP, 260, 0, .8, 3); return flokk; };
  const naler = { tegn(x, k) { if (gjett) nal(x, ...k.xy(...gjett), '#fff'); } };
  const til16nov = async () => { if (!flokk || flokk.dag < 311) { await lag(); while (flokk.dag < 311) flokk.halvdogn(); } return flokk; };
  return [
    { kart: { boks: a.STILLE, ms: 0, strom: null, ramme: UTSNITT }, neste: 'Zoom inn', tekst: '10. januar 1992 mistet et skip containere i en storm midt i Stillehavet. En av dem gikk opp, og 28 800 badeleker fløt ut i havet: gule ender, røde bevere, grønne frosker og blå skilpadder.' },
    { kart: { boks: UTSNITT, strom: null, navn: [{ tekst: 'Alaska', lon: -153, lat: 64, klasse: 'svak' }, { tekst: 'Japan', lon: 143, lat: 38.5, klasse: 'svak', hoyre: 1 }, { tekst: 'Hawaii', lon: -157, lat: 22.4, klasse: 'svak' }, { tekst: 'Canada', lon: -121, lat: 55, klasse: 'svak' }, { tekst: 'USA', lon: -118, lat: 43, klasse: 'svak' }, { tekst: 'Russland', lon: 156, lat: 63, klasse: 'svak' }] },
      tekst: 'Her falt endene i havet. Hvor tror du de første skylte i land? Trykk på kartet.',
      async start() {
        gjett = null; const g = a.gyldig; await lag(); if (!g()) return; const E = a.tegner(flokk); a.tegner(naler); a.neste(false); a.naa(dato(0)); let gang = null;
        a.grep({ klikk(lo, la) { if (E.gaar || E.dag) return; gjett = [lo, la]; a.kart.tegnPaaNytt(); if (!gang) gang = a.knapp('Slipp endene', k => { k.remove(); kjor(); }, { class: 'hoved' }); } });
        const kjor = () => { a.tekst('Endene driver uke etter uke. Bølger og vind sprer dem, men alle blir ført i samme retning.'); E.maks = 311; E.tempo = a.rolig.matches ? 4000 : 24; E.gaar = true; a.kart.start(); E.endret = () => a.naa(dato(E.dag)); E.ferdig = () => { const d = km(...gjett, ...SITKA); a.tegner({ tegn(x, k) { nal(x, ...k.xy(...SITKA), '#ff5a48'); } }); a.navn([...a.kart.merker.map(m => ({ ...m, el: null, br: 0 })), { tekst: 'Sitka', lon: SITKA[0] + 1.6, lat: SITKA[1] - 1.2, hoyre: 1, klasse: 'stor' }]); a.tekst(`${d < 700 ? 'Godt gjettet! ' : ''}De ti første ble funnet på en strand ved Sitka i Alaska 16. november 1992. De hadde drevet over 3400 kilometer på ti måneder. Du gjettet ${d < 60 ? 'nesten akkurat dit' : `${tall(Math.round(d / 10) * 10)} kilometer unna`}.`); a.neste('Hva førte dem dit?'); }; };
      } },
    { kart: { boks: UTSNITT }, neste: 'Slipp egne ender', tekst: 'Havet er aldri helt i ro. Vannet renner i store baner som kalles <b>havstrømmer</b>. Endene kom inn i en strøm som går mot Amerika. Der deler den seg: En gren svinger nordover mot Alaska, og en går sørover langs California.',
      async start() { const g = a.gyldig; await til16nov(); if (!g()) return; const E = a.tegner(flokk); E.maks = 365 * 4; E.endret = () => a.naa(dato(E.dag)); a.naa(dato(E.dag)); E.ferdig = null; const k = a.knapp('La endene drive videre', () => { E.gaar = !E.gaar; E.tempo = a.rolig.matches ? 4000 : 55; k.textContent = E.gaar ? 'Pause' : 'Fortsett'; a.kart.start(); }); E.ferdig = () => { k.remove(); a.tekst('Mange av endene gikk i ring i Stillehavet. En runde i den nordligste ringen tok rundt tre år. I mange år etterpå fant folk bleke leker på strendene.'); }; } },
    { kart: { boks: a.VERDEN }, tekst: 'Hvor havner ender som slippes andre steder? Trykk på havet, eller velg et sted. Hver gang slipper du 100.',
      async start() {
        const g = a.gyldig, [S, V] = await Promise.all([hent('strom'), hent('vind')]); if (!g()) return; const E = a.tegner(new Ender(S, V, { px: 14, maks: 365 * 5, tempo: a.rolig.matches ? 9000 : 62 })); let n = 0, slutt = 0;
        const status = () => { const l = E.L.filter(e => e.land).length, d = Math.floor(E.dag); a.naa(`${Math.floor(d / 365)} år og ${d % 365} døgn<br><small>${E.L.length - l} driver · ${l} har strandet</small>`); };
        const slipp = (lo, la) => { if (n >= 4) { E.tom(); n = 0; } if (!E.slipp(lo, la, 100, n, .5, 11 + n)) { a.tekst('Der er det land. Trykk ute i havet.'); return; } n++; E.maks = E.dag + 365 * 5; E.gaar = true; a.kart.start(); a.tekst('Følg dem en stund. Du kan slippe flere underveis, i nye farger.'); };
        E.endret = status; E.landet = () => { slutt++; if (slutt % 12 === 0) oppsummer(); }; const oppsummer = () => { const T = {}; for (const e of E.L) if (e.land) { const k = kystnavn(e.lon, e.lat); T[k] = (T[k] || 0) + 1; } const L = Object.entries(T).sort((p, q) => q[1] - p[1]).slice(0, 4).map(p => p[0]); if (L.length) a.tekst(`Flest har strandet her: <b>${L.join(', ')}</b>.${E.gaar ? '' : plast}`); }, plast = ' Resten går i ring ute på havet. Slik samler plast seg også. Det største området med plast ligger mellom Hawaii og California.'; E.ferdig = oppsummer;
        a.grep({ klikk: slipp }); const B = a.el('div', '', { class: 'brikker', role: 'group', 'aria-label': 'Slipp ender' }); for (const [t, ...p] of [['Florida', -79.6, 27.5], ['Norge', 3.5, 62], ['Peru', -79, -12], ['Japan', 137, 32.5], ['Namibia', 12, -25]]) { const k = a.el('button', t, { type: 'button' }); k.addEventListener('click', () => slipp(...p)); B.append(k); } const nytt = a.el('button', 'Tøm', { type: 'button' }); nytt.addEventListener('click', () => { E.tom(); n = 0; a.naa(''); a.kart.tegnPaaNytt(); }); B.append(nytt); document.getElementById('valg').append(B);
      } }
  ];
};
