// Pictures on the cards of the chemistry front page, drawn with the same figures as the tasks.
import {by,molecules} from './data.js?v=20261230-kj1';
import {atom,ball,svg,text,molecule,lattice,hydrated,carbonForm,tile} from './figures.js?v=20261230-kj1';
import {flameShape} from './topics/reactions.js?v=20261230-kj1';

const put=(f,x,y,scale,turn=0)=>`<g transform="translate(${x} ${y})">${molecule(molecules[f],{scale,only:true,turn})}</g>`;
const mini=()=>{const kinds={metal:'metal',nonmetal:'nonmetal',noble:'noble'},rows=['m......n','mm.xxxxn','mm.mxxxn','mm.mmxxn'];return `<span class="kx-minitable is-done" aria-hidden="true">${rows.map(r=>[...r].map(c=>`<i class="${c==='.'?'':'is-'+({m:kinds.metal,x:kinds.nonmetal,n:kinds.noble})[c]}"></i>`).join('')).join('')}</span>`;};
const pictures={
  atom:()=>atom(by.Mg.shells),
  periodic:mini,
  ionsalts:()=>lattice({rows:2,cols:6}),
  binding:()=>svg(270,96,ball('O',-52,0,42)+ball('O',52,0,42)+[-9,9].map(y=>ball('electron',-7,y,6.5)+ball('electron',7,y,6.5)).join('')),
  polar:()=>svg(250,110,put('H2O',-62,2,44,.62)+put('H2O',62,6,44,-.3)+'<path class="kx-hbond" d="M-12 24 36 4"/>'),
  solubility:()=>hydrated(1,Array(6).fill('O'),{name:'Na⁺'}),
  balance:()=>svg(330,90,put('H2',-130,-22,30)+put('H2',-130,22,30)+put('O2',-62,0,34)+'<path class="kx-flow" d="M-16 0H26" marker-end="url(#kx-arrow)"/>'+put('H2O',78,-14,33)+put('H2O',134,20,33)),
  combustion:()=>flameShape('blue',''),
  carbon:()=>carbonForm('fullerene'),
  mix:()=>svg(230,96,[-34,-4,26].map((y,i)=>`<rect class="kx-line ${i===1?'is-on':''}" x="-92" y="${y-9}" width="184" height="23" rx="8"/>`).join('')+'<path class="kx-tickmark" d="M66 1l6 6 11-13"/>'),
  'periodic-quiz':()=>`<span class="kx-tiles" aria-hidden="true">${tile(by.O,{name:false})}<span class="kx-tile is-open"><b>?</b></span>${tile(by.Ne,{name:false})}</span>`,
};
export function homeCards() {
  document.querySelectorAll('#homeGrid .home-card[data-go]').forEach(card=>{
    const draw=pictures[card.dataset.go],icon=card.firstElementChild;if (!draw||card.querySelector('.kx-homefig')||!icon) return;
    icon.outerHTML=`<div class="kx-homefig">${draw()}</div>`;
    card.tabIndex=0;card.setAttribute('role','link');card.setAttribute('aria-label',card.querySelector('strong').textContent);
    card.addEventListener('keydown',e=>{if (e.target===card&&(e.key==='Enter'||e.key===' ')) {e.preventDefault();card.click();}});
  });
}
