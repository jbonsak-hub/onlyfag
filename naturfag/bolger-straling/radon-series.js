import {radonRegion} from './isotope-snapshot.js?v=20261210-radonkjede';

// Proton count, neutron count, nuclide label and the decay of the selected nucleus.
const chain = [
  [92,146,'U-238','alpha'],
  [90,144,'Th-234','beta'],
  [91,143,'Pa-234m','beta'],
  [92,142,'U-234','alpha'],
  [90,140,'Th-230','alpha'],
  [88,138,'Ra-226','alpha'],
  [86,136,'Rn-222','alpha'],
  [84,134,'Po-218','alpha']
];
const cell = 30;
const left = 40, top = 14;
const xAt = n => left + (n - 134) * cell + cell / 2;
const yAt = z => top + (92 - z) * cell + cell / 2;
const key = (z,n) => z + ',' + n;
const highlighted = new Map(chain.map(([z,n,label,decay])=>[key(z,n),{label,decay}]));

const tiles = radonRegion.map(([z,n])=>{
  const node = highlighted.get(key(z,n));
  const className = node ? 'ra-radon-'+node.decay : 'ra-radon-neighbour';
  const radon = node?.label === 'Rn-222' ? ' ra-radon-target' : '';
  return `<rect class="${className}${radon}" x="${xAt(n)-14}" y="${yAt(z)-14}" width="28" height="28" rx="2"/>`;
}).join('');

const arrows = chain.slice(1).map(([z,n,label],index)=>{
  const [parentZ,parentN,parentLabel,decay] = chain[index];
  const x=xAt(parentN), y=yAt(parentZ);
  const dx=xAt(n)-x, dy=yAt(z)-y;
  const beta = decay === 'beta';
  const inset = beta ? .32 : .25;
  const offset = (beta ? 14 : 12) / Math.hypot(dx,dy);
  return `<path data-radon-from="${parentLabel}" data-radon-to="${label}" d="M${x+dx*inset} ${y+dy*inset} L${x+dx*(1-inset)} ${y+dy*(1-inset)}" marker-end="url(#ra-radon-arrowhead)"/>
    <text class="ra-radon-arrow-label" x="${x+dx/2+dy*offset}" y="${y+dy/2-dx*offset}" dominant-baseline="central">${beta?'β⁻':'α'}</text>`;
}).join('');

const names = chain.map(([z,n,label])=>{
  const [symbol,mass]=label.split('-');
  return `<text x="${xAt(n)}" y="${yAt(z)-3}" class="ra-radon-mass">${mass}</text><text x="${xAt(n)}" y="${yAt(z)+10}" class="ra-radon-symbol">${symbol}</text>`;
}).join('');

const ticksN = [134,136,138,140,142,144,146].map(n=>`<text x="${xAt(n)}" y="300">${n}</text>`).join('');
const ticksZ = [84,86,88,90,92].map(z=>`<text x="27" y="${yAt(z)+5}">${z}</text>`).join('');
const routeDescription = chain.slice(1).map(([, ,label],index)=>{
  const [, ,parent,decay] = chain[index];
  return `${parent} blir til ${label} ved ${decay==='beta'?'beta minus-henfall':'alfahenfall'}.`;
}).join(' ');
const chart = `<svg viewBox="0 0 438 329" role="img" aria-labelledby="ra-radon-title" aria-describedby="ra-radon-description">
  <title id="ra-radon-title">Henfallskjeden fra uran-238 til radon-222 og polonium-218</title>
  <desc id="ra-radon-description">Nøytrontall øker mot høyre og protontall oppover. Alfa gir et steg to ruter ned og to til venstre. Beta minus gir et steg én rute opp og én til venstre. ${routeDescription}</desc>
  <defs><marker id="ra-radon-arrowhead" viewBox="0 0 8 8" refX="6.6" refY="4" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0 8 4 0 8Z"/></marker></defs>
  <g class="ra-radon-tiles">${tiles}</g>
  <g class="ra-radon-arrows">${arrows}</g>
  <g class="ra-radon-labels">${names}</g>
  <g class="ra-radon-legend" transform="translate(297 222)">
    <rect class="ra-radon-legend-border" width="132" height="54" rx="6"/>
    <rect class="ra-radon-alpha" x="9" y="10" width="12" height="12" rx="2"/>
    <text x="28" y="20">Alfa (α)</text>
    <rect class="ra-radon-beta" x="9" y="32" width="12" height="12" rx="2"/>
    <text x="28" y="42">Beta minus (β⁻)</text>
  </g>
  <g class="ra-radon-ticks">${ticksN}${ticksZ}
    <text x="235" y="321">Antall nøytroner</text>
    <text transform="translate(11 149) rotate(-90)">Antall protoner</text>
  </g>
</svg>`;

export const radonSeriesHtml = `<style>
.content-section:has(>.ra-radon-layout){container:radon-section / inline-size}
.ra-radon-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);grid-template-areas:"origin chart" "exposure chart";column-gap:24px;align-items:center}
.ra-radon-origin{grid-area:origin;align-self:end}
.ra-radon-exposure{grid-area:exposure;align-self:start}
.ra-radon-figure{grid-area:chart;--ra-radon-gold:#f3c743;--ra-radon-green:#38c875;min-width:0;margin:0;padding:8px 10px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
.ra-radon-figure svg{width:100%;height:auto;display:block;margin:auto;max-width:540px}
.ra-radon-figure svg text{text-anchor:middle;font-family:inherit}
.ra-radon-neighbour{fill:var(--bg);stroke:var(--line);stroke-width:1}
.ra-radon-alpha{fill:var(--ra-radon-gold)}
.ra-radon-beta{fill:var(--ra-radon-green)}
.ra-radon-target{stroke:var(--ink);stroke-width:2.3}
.ra-radon-labels{fill:#152a20;font-weight:750}
.ra-radon-symbol{font-size:14px}.ra-radon-mass{font-size:11px}
.ra-radon-ticks{fill:var(--muted);font-size:13px;font-weight:650}
.ra-radon-arrows{stroke:var(--ink);stroke-width:1.9;fill:none;stroke-linecap:round}
.ra-radon-arrow-label{fill:var(--ink);stroke:var(--surface);stroke-width:4;stroke-linejoin:round;paint-order:stroke;font-size:15px;font-weight:800}
#ra-radon-arrowhead path{fill:var(--ink)}
.ra-radon-legend-border{fill:var(--surface);stroke:var(--line);stroke-width:1}
.ra-radon-figure .ra-radon-legend text{text-anchor:start;fill:var(--ink);font-size:13px;font-weight:650}
@container radon-section (max-width:700px){.ra-radon-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"origin" "chart" "exposure";row-gap:12px}.ra-radon-origin p{margin-bottom:0}}
</style>
<div class="ra-radon-layout">
  <div class="ra-radon-origin">
    <h3>Hvor kommer radonet i kjellere fra?</h3>
    <p>Uran‑238 finnes naturlig i berggrunn og jord. Gjennom flere henfall dannes radium‑226, som sender ut en alfapartikkel og blir til radon‑222.</p>
  </div>
  <figure class="ra-radon-figure">
    ${chart}
  </figure>
  <div class="ra-radon-exposure">
    <p>Radon‑222 er en gass. Den kan sive fra grunnen gjennom sprekker og utettheter og hope seg opp i kjellere med lite luftutskifting. Halveringstiden er omtrent 3,8 døgn, og radium i grunnen danner stadig ny radon.</p>
    <p>Når vi puster inn luft med radon‑222, kan kortlivede radioaktive datterstoffer bli sittende i luftveiene. Alfapartikler fra radon og fra enkelte datterstoffer kan skade celler i lungevevet. Langvarig eksponering øker risikoen for lungekreft.</p>
    <p>Et radonkart viser hvor det kan være radon i grunnen. Radonnivået i den enkelte boligen finner vi ved å måle inneluften.</p>
  </div>
</div>`;
