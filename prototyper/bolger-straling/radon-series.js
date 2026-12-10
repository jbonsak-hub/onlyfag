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
  const [parentZ,parentN,parentLabel] = chain[index];
  const x=xAt(parentN), y=yAt(parentZ);
  const dx=xAt(n)-x, dy=yAt(z)-y;
  const inset = parentZ - z === -1 ? .32 : .25;
  return `<path data-radon-from="${parentLabel}" data-radon-to="${label}" d="M${x+dx*inset} ${y+dy*inset} L${x+dx*(1-inset)} ${y+dy*(1-inset)}" marker-end="url(#ra-radon-arrowhead)"/>`;
}).join('');

const names = chain.map(([z,n,label])=>{
  const [symbol,mass]=label.split('-');
  return `<text x="${xAt(n)}" y="${yAt(z)-3}" class="ra-radon-mass">${mass}</text><text x="${xAt(n)}" y="${yAt(z)+10}" class="ra-radon-symbol">${symbol}</text>`;
}).join('');

const ticksN = [134,136,138,140,142,144,146].map(n=>`<text x="${xAt(n)}" y="300">${n}</text>`).join('');
const ticksZ = [84,86,88,90,92].map(z=>`<text x="27" y="${yAt(z)+5}">${z}</text>`).join('');
const chart = `<svg viewBox="0 0 438 329" role="img" aria-labelledby="ra-radon-title ra-radon-description">
  <title id="ra-radon-title">Henfallskjeden fra uran-238 til radon-222 og polonium-218</title>
  <desc id="ra-radon-description">Nøytrontall øker mot høyre og protontall oppover. Alfa gir et steg to ruter ned og to til venstre. Beta minus gir et steg én rute opp og én til venstre.</desc>
  <defs><marker id="ra-radon-arrowhead" viewBox="0 0 8 8" refX="6.6" refY="4" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0 8 4 0 8Z"/></marker></defs>
  <g class="ra-radon-tiles">${tiles}</g>
  <g class="ra-radon-arrows">${arrows}</g>
  <g class="ra-radon-labels">${names}</g>
  <g class="ra-radon-ticks">${ticksN}${ticksZ}
    <text x="235" y="321">Antall nøytroner</text>
    <text transform="translate(11 149) rotate(-90)">Antall protoner</text>
  </g>
</svg>`;

export const radonSeriesHtml = `<style>
.ra-radon-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);align-items:center;gap:16px 24px}
.ra-radon-chain{list-style:none;display:flex;flex-wrap:wrap;gap:6px 8px;margin:12px 0;padding:0;font-weight:650;font-variant-numeric:tabular-nums}
.ra-radon-chain li{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}
.ra-radon-chain li+li::before{content:"→";color:var(--muted)}
.ra-radon-chain strong{color:var(--green)}
.ra-radon-figure{--ra-radon-gold:#f3c743;--ra-radon-green:#38c875;min-width:0;margin:0;padding:8px 10px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
.ra-radon-figure svg{width:100%;height:auto;display:block;margin:auto;max-width:540px}
.ra-radon-figure svg text{text-anchor:middle;font-family:inherit}
.ra-radon-neighbour{fill:var(--bg);stroke:var(--line);stroke-width:1}
.ra-radon-alpha{fill:var(--ra-radon-gold);background:var(--ra-radon-gold)}
.ra-radon-beta{fill:var(--ra-radon-green);background:var(--ra-radon-green)}
.ra-radon-target{stroke:var(--ink);stroke-width:2.3}
.ra-radon-labels{fill:#152a20;font-weight:750}
.ra-radon-symbol{font-size:14px}.ra-radon-mass{font-size:11px}
.ra-radon-ticks{fill:var(--muted);font-size:13px;font-weight:650}
.ra-radon-arrows{stroke:var(--ink);stroke-width:1.9;fill:none;stroke-linecap:round}
#ra-radon-arrowhead path{fill:var(--ink)}
.ra-radon-figure figcaption{display:flex;align-items:center;justify-content:center;gap:5px 15px;flex-wrap:wrap;font-size:12px;color:var(--ink)}
.ra-radon-figure figcaption span{display:inline-flex;align-items:center;gap:5px}
.ra-radon-figure i{width:11px;height:11px;border-radius:2px}
@media(max-width:790px){.ra-radon-layout{grid-template-columns:minmax(0,1fr)}}
</style>
<div class="ra-radon-layout">
  <div>
    <p>Uran‑238 finnes naturlig i berggrunn og jord. Gjennom flere henfall dannes radium‑226, som sender ut en alfapartikkel og blir til radon‑222.</p>
    <p>Radon‑222 er en gass. Den kan sive fra grunnen gjennom sprekker og utettheter og hope seg opp i kjellere med lite luftutskifting.</p>
    <ol class="ra-radon-chain" aria-label="Hovedkjeden fra uran-238">
      ${chain.map(([, ,label])=>`<li>${label==='Rn-222'?'<strong>'+label+'</strong>':label}</li>`).join('')}
    </ol>
    <p>Mellom uran‑238 og radon‑222 skjer fire alfahenfall og to beta minus-henfall. Pa‑234m er en eksitert tilstand av Pa‑234 og har samme plass i kartet. Serien fortsetter til stabilt bly‑206.</p>
  </div>
  <figure class="ra-radon-figure">
    ${chart}
    <figcaption><b>Utsnitt av nuklidekartet</b><span><i class="ra-radon-alpha" aria-hidden="true"></i>Alfa (α)</span><span><i class="ra-radon-beta" aria-hidden="true"></i>Beta minus (β⁻)</span></figcaption>
  </figure>
</div>`;
