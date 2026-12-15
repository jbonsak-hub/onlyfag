import {elements} from '../../assets/periodic-table/elements.js';
import {getIsotope} from './isotope-data.js?v=20261210-radonkjede';

// Same source as the physics reference sheet (fysikk2.html, periodic-elements-data).
// Keep the supplied precision and distinguish bracketed mass numbers from atomic masses.
const masses = {
  H:'1,0080', He:'4,0026', Li:'6,94', Be:'9,0122', B:'10,81', C:'12,011', N:'14,007', O:'15,999', F:'18,998', Ne:'20,180',
  Na:'22,990', Mg:'24,305', Al:'26,982', Si:'28,085', P:'30,974', S:'32,06', Cl:'35,45', Ar:'39,95', K:'39,098', Ca:'40,078',
  Sc:'44,956', Ti:'47,867', V:'50,942', Cr:'51,996', Mn:'54,938', Fe:'55,845', Co:'58,933', Ni:'58,693', Cu:'63,546', Zn:'65,38',
  Ga:'69,723', Ge:'72,630', As:'74,922', Se:'78,971', Br:'79,904', Kr:'83,798', Rb:'85,468', Sr:'87,62', Y:'88,906', Zr:'91,222',
  Nb:'92,906', Mo:'95,95', Tc:'[98]', Ru:'101,07', Rh:'102,91', Pd:'106,42', Ag:'107,87', Cd:'112,41', In:'114,82', Sn:'118,71',
  Sb:'121,76', Te:'127,60', I:'126,90', Xe:'131,29', Cs:'132,91', Ba:'137,33', La:'138,91', Ce:'140,12', Pr:'140,91', Nd:'144,24',
  Pm:'[145]', Sm:'150,36', Eu:'151,96', Gd:'157,25', Tb:'158,93', Dy:'162,50', Ho:'164,93', Er:'167,26', Tm:'168,93', Yb:'173,05',
  Lu:'174,97', Hf:'178,49', Ta:'180,95', W:'183,84', Re:'186,21', Os:'190,23', Ir:'192,22', Pt:'195,08', Au:'196,97', Hg:'200,59',
  Tl:'204,38', Pb:'207,2', Bi:'208,98', Po:'[209]', At:'[210]', Rn:'[222]', Fr:'[223]', Ra:'[226]', Ac:'[227]', Th:'232,04',
  Pa:'231,04', U:'238,03', Np:'[237]', Pu:'[244]', Am:'[243]', Cm:'[247]', Bk:'[247]', Cf:'[251]', Es:'[252]', Fm:'[257]',
  Md:'[258]', No:'[259]', Lr:'[266]', Rf:'[267]', Db:'[268]', Sg:'[269]', Bh:'[270]', Hs:'[269]', Mt:'[278]', Ds:'[281]',
  Rg:'[282]', Cn:'[285]', Nh:'[286]', Fl:'[289]', Mc:'[289]', Lv:'[293]', Ts:'[294]', Og:'[294]',
};

const tiles = elements.map(({row,col,name,symbol}) =>
  `<span data-element="${symbol}" style="grid-area:${row-1}/${col}" title="${name}">
    <strong>${symbol}</strong><span>${masses[symbol]}</span>
  </span>`
).join('');

const neutronCounts = [16,17,18,19,20,21,22];
const chartRows = [18,17,16].map(z => {
  const cells = neutronCounts.map(n => {
    const {symbol,a,stable,decay} = getIsotope(z,n);
    const color = stable ? 'stable' : decay === 'B-' ? 'minus' : 'plus';
    return `<td class="${color}" title="${symbol}-${a}"><small>${a}</small>${symbol}</td>`;
  }).join('');
  return `<tr><th scope="row">${z}</th>${cells}</tr>`;
}).join('');

const style = `<style>
  .ra-masses{margin:0;container-type:inline-size}
  .ra-masses figcaption{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:2px 10px;padding:1px 3px 6px}
  .ra-masses small{display:block;color:var(--muted);font-size:11px;line-height:1.4}
  .ra-masses>small{margin:7px 3px 1px}
  /* When the whole table won't fit, start at the chlorine end. */
  .ra-masses-scroll{direction:rtl;overflow-x:auto;overscroll-behavior-inline:contain}
  .ra-masses-scroll:focus-visible{outline:2px solid var(--green);outline-offset:1px}
  .ra-masses-grid{direction:ltr;display:grid;grid-template-columns:repeat(18,minmax(0,1fr));grid-template-rows:repeat(7,auto) 4px auto auto;gap:2px;min-width:634px}
  .ra-masses-grid>[data-element]{display:grid;place-items:center;gap:2px;padding:3px 0;background:var(--surface);border-radius:3px;line-height:1.1}
  .ra-masses-grid>[data-element] strong{font-size:clamp(14px,2.25cqi,16px);font-weight:650}
  .ra-masses-grid>[data-element] span{font:clamp(10px,1.58cqi,13px)/1.1 Arial,sans-serif}
  .ra-masses-grid>[data-element="Cl"]{background:var(--green);color:var(--surface)}
  .ra-masses-range{font-size:10px;line-height:1.2;color:var(--muted);text-align:center;align-self:center}
  .ra-masses-grid>.ra-masses-key{align-self:center;justify-self:center;display:flex;gap:10px;align-items:center;font-size:13px;grid-area:1/3/4/13}
  .ra-masses-key span{font-size:25px;color:var(--green);font-weight:700}
  .ra-masses .ra-masses-scroll-hint{display:none}
  @container (max-width:633px){
    .ra-masses .ra-masses-scroll-hint{display:inline}
    .ra-masses-grid>.ra-masses-key{display:none}
  }
  .ra-mass-answer{display:grid;gap:16px 26px;align-items:center;font-size:14px;line-height:1.5}
  .ra-mass-answer p{margin:0}
  .ra-mass-answer figure{width:100%;max-width:302px;margin:auto}
  .ra-chlorine-grid{width:100%;border-spacing:2px;table-layout:fixed;line-height:1.1;font-size:14px;text-align:center}
  .ra-chlorine-grid th,.ra-chlorine-grid caption{font-size:11px;font-weight:500}
  .ra-chlorine-grid th:first-child{width:18px}
  .ra-chlorine-grid caption{text-align:left;margin:0 0 4px 2px}
  .ra-chlorine-grid td{padding:2px 3px 3px;color:#0c2132;border-radius:2px;font-weight:650}
  .ra-chlorine-grid small{display:block;text-align:left;font-size:10px;font-weight:500}
  .ra-chlorine-grid .stable{background:#32468d;color:white}
  .ra-chlorine-grid .plus{background:#38b8e5}
  .ra-chlorine-grid .minus{background:#38c875}
  .ra-chlorine-grid tr:nth-child(2) .stable{outline:2px solid var(--ink);box-shadow:inset 0 0 0 1px white}
  .ra-mass-answer figcaption{text-align:center;font-size:11px}
  .ra-mass-shares{display:flex;gap:5px 24px;flex-wrap:wrap;margin:10px 0;font-variant-numeric:tabular-nums}
  .ra-mass-shares span{display:flex;flex-wrap:wrap;gap:0 6px}
  .ra-mass-sum{display:flex;align-items:baseline;flex-wrap:wrap;gap:3px 7px;font-size:16px}
  .ra-mass-sum strong{color:var(--green)}
  @container (min-width:740px){
    .ra-mass-answer{grid-template-columns: minmax(240px,30%) 1fr}
  }
  .q-card[data-question="ra-q28"] .q-prompt p:first-child{font-size:15px;font-weight:400;margin-bottom:14px}
  @container (max-width:935px){
    .q-card[data-question="ra-q28"]{display:block}
    .q-card[data-question="ra-q28"] .q-figure{margin-bottom:14px}
  }
  @container (min-width:936px){
    .q-card[data-question="ra-q28"]{grid-template-columns:minmax(0,1fr) max(653px,63%);grid-template-rows:auto auto min-content auto auto}
    .q-card[data-question="ra-q28"] .q-controls{display:contents}
    .q-card[data-question="ra-q28"] .q-prompt{align-self:end;margin-bottom:24px}
    .q-card[data-question="ra-q28"] .q-figure{grid-row:2/5}
    .q-card[data-question="ra-q28"] .q-open{grid-area:3/1;min-height:90px}
    .q-card[data-question="ra-q28"] .q-actions{grid-area:4/1}
    .q-card[data-question="ra-q28"] .q-answer{grid-area:5/1/6/-1}
  }
</style>`;

// Cl-35 and Cl-37 values rounded from the same IAEA records as the full nuclide chart.
export const massChallenge = {
  id:'ra-q28', type:'open', level:'Utfordring',
  prompt:`<p>Periodesystemet viser atommassen i enheten u under hvert symbol. Protoner og nøytroner veier omtrent 1 u hver.</p>
    <p>Hver kjerne har et helt antall nukleoner. Hvorfor er atommassen til klor da et kommatall (35,45 u)?</p>`,
  figure:`${style}
    <figure class="ra-masses">
      <figcaption><strong>Periodesystemet</strong><small class="ra-masses-scroll-hint">Rull sideveis for å se alle grunnstoffene.</small></figcaption>
      <div class="ra-masses-scroll" tabindex="0" role="region" aria-label="Periodesystemet med atommasser i u">
        <div class="ra-masses-grid">
          <div class="ra-masses-key"><span>Cl</span><div><strong>Klor</strong><small>35,45 u</small></div></div>
          <span class="ra-masses-range" style="grid-area:6/3">57–<br>71</span>
          <span class="ra-masses-range" style="grid-area:7/3">89–<br>103</span>
          ${tiles}
        </div>
      </div>
      <small>Tall i klammer viser nukleontallet til én isotop.</small>
    </figure>`,
  answer:`<div class="ra-mass-answer">
    <figure>
      <table class="ra-chlorine-grid" aria-label="Utsnitt av nuklidekartet rundt klor">
        <caption>Protoner ↑</caption>
        <tbody>${chartRows}</tbody>
        <tfoot><tr><td></td>${neutronCounts.map(n=>`<th scope="col">${n}</th>`).join('')}</tr></tfoot>
      </table>
      <figcaption>Nøytroner →</figcaption>
    </figure>
    <div>
      <p><strong>35,45 u er et vektet gjennomsnitt.</strong> De to mørkeblå rutene på klorraden viser de stabile isotopene. Jo vanligere en isotop er i naturlig klor på jorda, desto mer teller den i gjennomsnittet.</p>
      <p>Cl-35 har nøyaktig 35 nukleoner. Selve atomet veier litt under 35 u.</p>
      <div class="ra-mass-shares"><span><strong>Cl-35</strong> 34,969 u · 75,8 %</span><span><strong>Cl-37</strong> 36,966 u · 24,2 %</span></div>
      <p class="ra-mass-sum"><span>0,758 · 34,969 u</span><span>+ 0,242 · 36,966 u</span><strong>≈ 35,45 u</strong></p>
    </div>
  </div>`
};
