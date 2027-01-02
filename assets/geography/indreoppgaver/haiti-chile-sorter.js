// Kortene i «Hva lå bak?». Ett kort om gangen dras til venstre eller høyre, eller flyttes med knapper og piltaster.
import { el, sv, rolig } from './figur.js?v=1';

const HVIT = '#f4f1ea', ROD = '#f0553f';
const r = (x, y, b, h, f, o = {}) => sv('rect', { x, y, width: b, height: h, fill: f, ...o }), k = (x, y, ra, f, o = {}) => sv('circle', { cx: x, cy: y, r: ra, fill: f, ...o }), d = (v, f, o = {}) => sv('path', { d: v, fill: f, ...o }), strek = (v, f, w, o = {}) => d(v, 'none', { stroke: f, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...o });
const tekst = (x, y, t, o = {}) => sv('text', { x, y, fill: HVIT, 'font-size': 11, 'font-weight': 650, 'text-anchor': 'middle', 'font-family': 'Inter, system-ui, sans-serif', ...o }, t), skygge = (x, y, b) => sv('ellipse', { cx: x, cy: y, rx: b, ry: 3.2, fill: '#0b151c', opacity: .45 });
// Fargeovergangene ligger i et eget, usynlig bilde, så alle kortene kan bruke dem.
const overganger = () => sv('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }, sv('defs', {},
  sv('radialGradient', { id: 'haiti-kule', cx: .36, cy: .32, r: .75 }, ...[[0, '#fff3cf'], [.22, '#ffd173'], [.58, '#f39a32'], [1, '#a84c14']].map(([o, f]) => sv('stop', { offset: o, 'stop-color': f }))),
  ...[['dekke', '#d6d2c8', '#8e8a81'], ['hav', '#4f97b8', '#1d4f6d'], ['berg', '#9a7a62', '#4b3a31'], ['ark', '#ffffff', '#d9dde0'], ['mynt', '#ffd06a', '#c27f1e']].map(([n, a, b]) => sv('linearGradient', { id: 'haiti-' + n, x1: 0, y1: 0, x2: 0, y2: 1 }, sv('stop', { offset: 0, 'stop-color': a }), sv('stop', { offset: 1, 'stop-color': b })))));
const fyll = n => `url(#haiti-${n})`, bolge = (x, y, lengde) => 'M' + [...Array(Math.round(lengde * 2) + 1).keys()].map(i => `${x + i / 2} ${(y - 8.5 * Math.sin(i * .5) * Math.min(1, i / 8, (lengde * 2 - i) / 8)).toFixed(1)}`).join('L');
// Hus med løse blokker mellom tynne søyler
const blokker = (x, y) => [0, 1, 2].flatMap(i => [...Array(3).keys()].map(j => r(x + j * 11 - (i % 2 ? 5 : 0) + .5, y + i * 6.2 + .4, Math.min(10, 31 - j * 11 + (i % 2 ? 5 : 0)), 5.4, ['#8d9599', '#a3aaad', '#7d868b'][(i * 2 + j) % 3]))).filter(n => +n.getAttribute('width') > 1);
const coin = (x, y) => [r(x - 17, y - 3, 34, 6, '#a96a14', { rx: 3 }), sv('ellipse', { cx: x, cy: y - 3, rx: 17, ry: 4.6, fill: fyll('mynt') }), sv('ellipse', { cx: x, cy: y - 3, rx: 12, ry: 2.9, fill: 'none', stroke: '#b97a1f', 'stroke-width': 1 })];
// Små tegninger, 160 × 96. Skjelv er røde og energien er oransje, som i resten av oppgaven.
export const BILDER = {
  tak: () => [skygge(80, 88, 66), ...[0, 1, 2].flatMap(e => { const y = 62 - e * 26; return [...(e ? blokker(39, y + .6) : []), ...blokker(91, y + .6), ...[34, 82, 122].map(x => r(x, y, 3.4, 19, '#e6e1d6')), r(28, y - 8, 104, 8.6, fyll('dekke'), { rx: 1 })]; }), r(24, 81, 112, 5, '#59666d', { rx: 1.5 })],
  regler: () => [skygge(80, 90, 40), r(50, 9, 60, 79, fyll('ark'), { rx: 4 }), r(66, 4, 28, 11, '#8397a3', { rx: 4 }), strek('M60 26h40M60 34h40', '#b9c2c8', 3), strek('M64 76V54l16-11 16 11v22zM64 60h32M80 60v16', '#6f8fa3', 2), strek('M42 80L118 20', ROD, 7)],
  tid: () => [strek('M26 54H134', '#93a7b3', 3), ...[...Array(11).keys()].map(i => strek(`M${35 + i * 9} 51v6`, '#93a7b3', 1.6)), ...[26, 134].flatMap(x => [k(x, 54, 12, ROD, { opacity: .25 }), k(x, 54, 7.5, ROD)]), tekst(28, 79, '1770', { 'font-size': 13 }), tekst(132, 79, '2010', { 'font-size': 13 }), tekst(80, 37, '240 år', { 'font-size': 19, 'font-weight': 750 })],
  penger: () => [skygge(46, 77, 24), skygge(114, 77, 24), ...coin(46, 73), ...[...Array(8).keys()].flatMap(i => coin(114, 73 - i * 7.6)), tekst(46, 92, 'Haiti'), tekst(114, 92, 'Chile')],
  energi: () => [k(36, 66, 4.5, fyll('kule')), k(108, 41, 36, fyll('kule')), tekst(36, 92, 'Haiti'), tekst(108, 92, 'Chile')],
  brudd: () => [d('M8 40H58V90H8z', fyll('hav')), d('M8 62L46 44C54 40 58 36 70 35H152V90H8z', fyll('berg')), d('M8 62L46 44', 'none'), d('M8 66L152 90H8z', '#3a2f2a', { opacity: .55 }), strek('M18 64.5L140 86', ROD, 13, { opacity: .28 }), strek('M18 64.5L140 86', ROD, 5), ...[[84, 15, 20], [95, 5, 30], [106, 12, 23], [117, 19, 16]].flatMap(([x, y, h]) => [r(x, y, 9, h, HVIT, { rx: 1 }), ...[...Array(Math.floor((h - 4) / 6)).keys()].map(i => r(x + 2.4, y + 3.5 + i * 6, 4.2, 2.8, '#51697a'))])],
  varte: () => [strek('M46 31H150M46 66H150', '#5d727f', 1.6), strek(bolge(46, 31, 38), ROD, 2.6), strek(bolge(46, 66, 92), ROD, 2.6), tekst(24, 35, 'Haiti'), tekst(24, 70, 'Chile')],
};
const tegning = navn => sv('svg', { viewBox: '0 0 160 96', 'aria-hidden': 'true' }, ...BILDER[navn]());
// Hake eller kryss i hjørnet av kortet, så fargen ikke er det eneste som skiller rett fra galt
const merke = riktig => sv('svg', { viewBox: '0 0 20 20', class: 'haiti-merke', 'aria-hidden': 'true' }, sv('path', { d: riktig ? 'M5 10.6l3.4 3.4L15 6.8' : 'M6 6l8 8M14 6l-8 8' }));

/* part.sorter: { felt: ['venstre', 'høyre'], kort: [{ tekst, bilde, i: 0 eller 1, hint }] } */
export function sorterSvar({ part, state, id, endret }) {
  const { felt, kort } = part.sorter; state.sorter ??= { ligger: kort.map(() => null), ko: kort.map((_, i) => i).map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]) };
  const S = state.sorter, stor = el('div', { class: 'haiti-kort-plass' }), teller = el('span', { class: 'haiti-kort-teller' }), felter = felt.map((navn, f) => { const liste = el('div', { class: 'haiti-felt-liste' }), knapp = el('button', { type: 'button', class: 'haiti-felt-knapp' }, navn), node = el('div', { class: 'haiti-felt' }, knapp, liste); knapp.addEventListener('click', () => legg(f)); node.addEventListener('click', e => { if (e.target === node || e.target === liste) legg(f); }); return { node, liste, knapp }; });
  const node = el('div', { class: 'haiti-sorter' }, felter[0].node, el('div', { class: 'haiti-midt' }, stor, teller), felter[1].node, overganger()); let sjekket = false, last = false, bygd = false, lagt = 0;
  const neste = () => S.ko.find(i => S.ligger[i] === null);
  // Et dobbeltklikk legger bare ett kort, så ingen kort forsvinner før eleven har sett dem.
  function legg(f) { const i = neste(), na = performance.now(); if (i === undefined || last || !rolig.matches && na - lagt < 300) return; lagt = na; S.ligger[i] = f; const fokus = node.contains(document.activeElement) && document.activeElement.classList.contains('haiti-kort'); const fra = stor.firstChild?.getBoundingClientRect(); vis(); endret(); gli(felter[f].liste.querySelector(`[data-kort="${i}"]`), fra); if (fokus) (stor.querySelector('.haiti-kort') ?? felter[f].knapp).focus({ preventScroll: true }); }
  // Kortet glir fra der det lå, til den nye plassen.
  function gli(n, fra) { if (!n || !fra || rolig.matches) return; const t = n.getBoundingClientRect(); n.animate([{ transform: `translate(${fra.left + fra.width / 2 - t.left - t.width / 2}px, ${fra.top + fra.height / 2 - t.top - t.height / 2}px) scale(${Math.min(2, fra.width / t.width)})`, opacity: .9 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.3,.7,.2,1)' }); }
  function storkort(i) {
    const q = kort[i], n = el('div', { class: 'haiti-kort', tabindex: 0, role: 'group', 'aria-label': q.tekst + '. Pil til venstre: ' + felt[0] + '. Pil til høyre: ' + felt[1] + '.' }, tegning(q.bilde), el('span', {}, q.tekst));
    n.addEventListener('keydown', e => { const f = { ArrowLeft: 0, ArrowRight: 1 }[e.key]; if (f === undefined) return; e.preventDefault(); if (!e.repeat) legg(f); });
    n.addEventListener('pointerdown', e => {
      if (e.button || last) return; e.preventDefault(); n.focus({ preventScroll: true }); n.setPointerCapture(e.pointerId); const x0 = e.clientX, y0 = e.clientY; let over = -1, dx = 0; n.classList.add('dras');
      const flytt = h => { dx = h.clientX - x0; const dy = h.clientY - y0; n.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-9, Math.min(9, dx * .045))}deg)`; const ny = felter.findIndex(({ node: q }) => { const b = q.getBoundingClientRect(); return h.clientX >= b.left && h.clientX <= b.right && h.clientY >= b.top && h.clientY <= b.bottom; }); over = ny >= 0 ? ny : Math.abs(dx) > 90 ? dx < 0 ? 0 : 1 : -1; felter.forEach((q, j) => q.node.classList.toggle('over', j === over)); };
      const slipp = h => { n.removeEventListener('pointermove', flytt); felter.forEach(q => q.node.classList.remove('over')); n.classList.remove('dras'); if (h.type === 'pointerup' && over >= 0) legg(over); else { n.style.transition = 'transform .25s ease'; n.style.transform = ''; setTimeout(() => { n.style.transition = ''; }, 260); } };
      n.addEventListener('pointermove', flytt); n.addEventListener('pointerup', slipp, { once: true }); n.addEventListener('pointercancel', slipp, { once: true });
    }); return n;
  }
  function lite(i) {
    const q = kort[i], riktig = S.ligger[i] === q.i, n = el('button', { type: 'button', class: 'haiti-lite' + (sjekket ? riktig ? ' riktig' : ' feil' : ''), 'data-kort': i, 'aria-label': q.tekst + (sjekket ? riktig ? '. Riktig' : '. Feil' : '') + (last ? '' : '. Trykk for å ta kortet tilbake') }, tegning(q.bilde), el('span', {}, q.tekst), ...(sjekket ? [merke(riktig)] : [])); n.disabled = last;
    n.addEventListener('click', e => { e.stopPropagation(); if (last) return; const fra = n.getBoundingClientRect(); S.ligger[i] = null; S.ko = [i, ...S.ko.filter(j => j !== i)]; vis(); endret(); gli(stor.querySelector('.haiti-kort'), fra); stor.querySelector('.haiti-kort')?.focus({ preventScroll: true }); }); return n;
  }
  function vis() { const i = neste(), igjen = S.ligger.filter(v => v === null).length; stor.replaceChildren(...(i === undefined ? [] : [storkort(i)])); stor.dataset.igjen = Math.min(3, igjen); teller.textContent = igjen ? igjen + ' kort igjen' : ''; node.classList.toggle('ferdig', !igjen); felter.forEach((q, f) => { q.knapp.disabled = last || !igjen; q.liste.replaceChildren(...S.ligger.flatMap((v, j) => v === f ? [lite(j)] : [])); }); }
  vis(); const feil = () => kort.filter((q, i) => S.ligger[i] !== q.i);
  return {
    node, klar: () => S.ligger.every(v => v !== null), vent: 'Legg alle kortene først.', riktig: () => !feil().length,
    tekst: () => { const f = feil(); return !f.length ? 'Riktig.' : f.length === 1 ? 'Ett kort ligger feil. ' + f[0].hint : f.length + ' kort ligger feil. ' + f[0].hint; },
    // Her er det ingen figur som holder forklaringen på skjermen, så siden ruller fram til den når den åpnes.
    tegn(s) { const apnes = bygd && state.revealed && !last; bygd = true; sjekket = Boolean(s); last = Boolean(state.revealed); vis(); if (apnes) requestAnimationFrame(() => document.getElementById(id.replace(/response$/, 'fasit'))?.scrollIntoView({ block: 'nearest', behavior: rolig.matches ? 'auto' : 'smooth' })); }, visFasit() { kort.forEach((q, i) => { S.ligger[i] = q.i; }); },
  };
}
