// Enkle tegninger av det som skjer i bakken. Fasiten vises i selve tegningen.
import { el } from './kart.js?v=k5';

const svg = (viewBox, alt, innhold) => {
  const boks = el('div'); boks.innerHTML = `<svg viewBox="${viewBox}" role="img" aria-label="${alt}">${innhold}</svg>`;
  return boks.firstChild;
};
// Fast «tilfeldig» rekke, så tegningen er lik hver gang.
const terning = frø => () => (frø = frø * 16807 % 2147483647) / 2147483647;

function botte(x) {
  return `<g transform="translate(${x} 18)"><path d="M46 20c26 6 34 26 32 84" fill="none" stroke="#4aa3dc" stroke-width="13" stroke-linecap="round"/><g transform="rotate(68 20 34)"><path d="M-12 4h64l-9 58H-3z" fill="#e2574c"/><ellipse cx="20" cy="4" rx="32" ry="8" fill="#4aa3dc" stroke="#b8372e" stroke-width="4"/><path d="M-12 4C-4-36 44-36 52 4" fill="none" stroke="#7c8b90" stroke-width="3.5"/></g></g>`;
}
function sandLeire() {
  const r = terning(7), korn = [], flak = [];
  for (let y = 0; y < 9; y++) for (let x = 0; x < 15; x++) {
    const X = 14 + x * 28 + (y % 2) * 14 + r() * 5, Y = 165 + y * 25 + X * .06 + r() * 4;
    if (X < 414) korn.push(`<ellipse cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" rx="${(10 + r() * 2.6).toFixed(1)}" ry="${(9 + r() * 2).toFixed(1)}" fill="${['#e3bd7c', '#d6a963', '#edcf98', '#cf9c57'][Math.floor(r() * 4)]}"/>`);
  }
  for (let y = 0; y < 44; y++) for (let x = 0; x < 15; x++) {
    const X = x * 30 + (y % 2) * 15 + r() * 4, Y = 153 + y * 5.4 + X * .06;
    if (X < 426) flak.push(`<path d="M${X.toFixed(0)} ${Y.toFixed(1)}l27 1.6" stroke="${['#8fa3ad', '#7b919d', '#9fb1b9'][Math.floor(r() * 3)]}"/>`);
  }
  const drape = [[92, 0], [64, .5], [120, .9], [84, 1.4], [142, .3], [108, 1.8]].map(([x, t]) => `<circle cx="${x}" cy="160" r="6" style="animation-delay:${t}s"/>`).join('');
  const jord = (farge, inni) => `<path d="M0 148 428 174V398H0z" fill="${farge}"/><g clip-path="url(#blokk)">${inni}</g>`;
  return svg('0 0 900 440', 'Tegning: en bøtte vann tømmes på sand, og en bøtte vann tømmes på leire.', `
    <defs><clipPath id="blokk"><path d="M0 148 428 174V398H0z"/></clipPath></defs>
    <g>${jord('#8d6a3c', korn.join('') + `<g class="fasit"><path class="vatt" d="M20 148 190 159C220 260 214 330 170 398H40C6 320 4 240 20 148z"/><g class="drape">${drape}</g></g>`)}${botte(14)}<text x="214" y="428">Sand</text></g>
    <g transform="translate(472 0)">${jord('#677c87', `<g stroke-width="3.6" stroke-linecap="round">${flak.join('')}</g>`)}
      <g class="fasit"><path class="grop" d="M196 158 428 172V262C392 250 372 196 330 186 290 176 240 172 196 158z"/><path class="bekk" d="M78 146C150 160 190 158 244 168 312 180 352 188 384 222 400 240 412 250 428 256" pathLength="1"/></g>${botte(14)}<text x="214" y="428">Leire</text></g>`);
}

const bakke = '<path d="M0 0h300v300H0z" class="himmel"/>', fjell = '<path d="M0 248h300v52H0z" fill="#8b8f93"/>';
const grus = (d, frø) => { const r = terning(frø); let ut = ''; for (let i = 0; i < 130; i++) ut += `<circle cx="${(r() * 300).toFixed(0)}" cy="${(90 + r() * 165).toFixed(0)}" r="${(1.2 + r() * 2.8).toFixed(1)}" fill="${r() > .5 ? '#a87d44' : '#f0d9a8'}"/>`; return `<clipPath id="g${frø}"><path d="${d}"/></clipPath><path d="${d}" fill="#d9b679"/><g clip-path="url(#g${frø})">${ut}</g>`; };
const omriss = 'M88 248 100 160 146 124 206 134 240 184 232 248z';
const isblokk = `<path d="${omriss}" fill="#cfeaf7" stroke="#86bfdb" stroke-width="3"/><path d="M100 160 160 184 240 184M160 184 150 248" fill="none" stroke="#9fd0e6" stroke-width="2.4"/>`;
function dodis() {
  const flat = 'M0 104H300V250H0z', grop = 'M0 104H66C100 108 112 196 162 199 212 196 226 108 258 104H300V250H0z';
  const bilder = [
    ['1', 'Breen trekker seg tilbake. En stor isblokk ligger igjen.', `${bakke}<path d="M0 250V60C30 72 54 150 58 250z" fill="#e6f4fb" stroke="#9fd0e6" stroke-width="3"/>${isblokk}${fjell}`],
    ['2', 'Smeltevannet dekker isblokka med sand og grus.', `${bakke}${grus(flat, 11)}${isblokk}${fjell}<path d="M0 100C50 94 100 106 150 99S250 104 300 98" fill="none" stroke="#4aa3dc" stroke-width="8"/>`],
    ['3', 'Isen under sanda smelter. Hva skjer?', `${bakke}<g class="spor">${grus(flat, 13)}<path d="${omriss}" fill="#cfeaf7" fill-opacity=".55" stroke="#86bfdb" stroke-width="3" stroke-dasharray="7 7"/><text x="160" y="78">?</text></g><g class="fasit">${grus(grop, 17)}<path d="M99 148H226C212 180 196 198 162 199 128 198 112 180 99 148z" fill="#4aa3dc"/></g>${fjell}`],
  ];
  return el('div', { class: 'tegning-serie' }, ...bilder.map(([nr, tekst, innhold]) => el('figure', {}, svg('0 0 300 300', tekst, innhold), el('figcaption', {}, el('b', {}, nr), ' ' + tekst))));
}
const tegninger = { 'sand-leire': sandLeire, dodis };

// Har de samme funksjonene som Terrengkart, så svartypene kan brukes uendret.
export class Tegning {
  constructor({ tegning }) { this.surface = el('div', { class: 'land-practice-figure tegning' }, tegninger[tegning]()); this.ruter = []; this.svarnoder = []; }
  fasit(vis) { this.surface.classList.toggle('viser-fasit', Boolean(vis)); }
  rydd() { this.fasit(false); }
  visJord() {} sendTheme() {} dispose() {}
}
