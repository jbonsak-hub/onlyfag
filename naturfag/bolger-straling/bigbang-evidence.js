import {redshiftHtml,mountRedshift,redshift} from './redshift-lab.js?v=20261213-kosmos';
import {backgroundRadiationHtml,cmbMapSource,cmbPhysics,cmbScale,mountBackgroundRadiation} from './background-radiation-lab.js?v=20261213-kosmos';
import {mountPrimordialElements,primordialAbundance,primordialElementsHtml} from './primordial-elements-lab.js?v=20261213-kosmos';

export {cmbMapSource};
export const bigBangEvidencePhysics=Object.freeze({
  redshift, cmbScale, cmb:cmbPhysics, abundance:primordialAbundance
});

const styles=`<style>
#section-universet-5{container:bb-topic / inline-size}
.bb-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:4px;background:var(--surface);border:1px solid var(--line);border-radius:11px}
.bb-tabs button{display:flex;align-items:center;justify-content:center;gap:9px;min-width:0;min-height:39px;padding:5px 4px;border:none;border-radius:7px;background:transparent;color:var(--ink);font:inherit;font-size:14px;font-weight:650;cursor:pointer;line-height:1.3}
.bb-tabs svg{flex:none;width:27px;height:22px}
.bb-tabs button:hover{background:var(--green-soft)}
.bb-tabs button[aria-selected=true]{background:#20634e;color:white}
body.dark .bb-tabs button[aria-selected=true]{background:#9ddac5;color:#0c302c}
.bb-tabs button:focus-visible{outline:2px solid currentColor;outline-offset:-4px}
.bb-evidence[hidden]{display:none}
.bb-evidence>p.bb-intro{margin:9px 2px 10px;font-size:14px;line-height:1.4}
.topic-page .bb-evidence>.model{max-width:none;margin:0}
.bb-evidence .bb-model-details{font-size:12px;line-height:1.45}
.bb-evidence summary{cursor:pointer;color:var(--green)}
.bb-evidence details p{margin:6px 0}
.bb-proof{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-radius:10px;margin:10px 0 0;font-size:13px;line-height:1.43;background:var(--green-soft);border:1px solid var(--line)}
.bb-proof>div{padding:10px 15px}
.bb-proof>div+div{border-left:1px solid var(--line)}
.bb-proof dt{font-size:13px;font-weight:750;color:var(--green);margin-bottom:3px}
.bb-proof dd{margin:0;text-wrap:pretty}
.bb-evidence .bb-sources{color:var(--muted);margin:5px 0;font-size:11px;line-height:1.5}
@media(max-height:735px){
 @container bb-topic (min-width:780px){
  .bb-tabs{padding:3px}
  .bb-tabs button{min-height:33px}
  .bb-evidence>p.bb-intro{margin:5px 2px 6px}
  .bb-proof{margin-top:7px;line-height:1.35}
  .bb-proof>div{padding:7px 12px}
  .bb-proof dt{margin-bottom:2px}
 }
}
@container bb-topic (max-width:680px){
 .bb-tabs button{flex-direction:column;gap:4px;padding-inline:1px;font-size:12px}
 .bb-proof{grid-template-columns:1fr}
 .bb-proof>div{padding:9px 12px}
 .bb-proof>div+div{border-top:1px solid var(--line);border-left:none}
}
@container bb-topic (max-width:400px){
 .bb-tabs{padding:3px;gap:2px}
 .bb-tabs button{font-size:11px;hyphens:auto}
}
@media print{.bb-tabs{display:none}.bb-evidence[hidden]{display:block}.bb-evidence{break-inside:avoid}}
</style>`;

const evidence=[
  {
    id:'redshift',title:'Rød­forskyvning',icon:'M1 11Q3 2 5 11T10 11 16 11 25 11',
    question:'Hvordan kan lyset fra fjerne galakser vise at universet utvider seg?',
    prediction:'Utvidelsen strekker lyset på vei til oss. Hele mønsteret av spektrallinjer flyttes mot lengre bølgelengder.',
    finding:'I snitt er lyset mer rødforskjøvet jo lenger unna galaksene er. Det tyder på at universet var tettere før.',
    model:redshiftHtml,
    source:'<a href="https://science.nasa.gov/universe/overview/" target="_blank" rel="noopener">NASA om universets utvidelse</a>'
  },
  {
    id:'cmb',title:'Bakgrunns­stråling',icon:'M2 11a11 7.5 0 1 0 22 0 11 7.5 0 1 0-22 0M5 11l2-1 2 3 3-6 3 8 3-6 2 2h2',
    question:'Hvis universet en gang var glovarmt, hvor er lyset fra den tiden nå?',
    prediction:'Da atomene ble dannet, slapp lyset fri. Utvidelsen skulle strekke det til mikrobølger fra alle retninger.',
    finding:'Hele himmelen sender oss mikrobølger med et spekter som passer til 2,725 K. Det er restvarme fra det tidlige universet.',
    model:backgroundRadiationHtml
  },
  {
    id:'nuclei',title:'De første atom­kjernene',icon:'M6 10a3 3 0 1 1 0-6 3 3 0 1 1 0 6M12 12a3 3 0 1 1 0-6 3 3 0 1 1 0 6M15 18a3 3 0 1 1 0-6 3 3 0 1 1 0 6M20 14a3 3 0 1 1 0-6 3 3 0 1 1 0 6',
    question:'Hvor mye helium fantes det før de første stjernene ble til?',
    prediction:'Ut fra hvor fort det varme universet utvidet seg, beregner vi at nesten en firedel av massen i vanlig stoff ble til helium.',
    finding:'Selv gass som stjerner knapt har endret, har omtrent 25 % helium. Det tyder på at mye helium ble dannet før de første stjernene.',
    model:primordialElementsHtml
  }
];

export const bigBangEvidenceHtml=styles+`
<div role="tablist" aria-label="Tre spor etter Big Bang" class="bb-tabs">
  ${evidence.map(({id,title,icon},i)=>`<button id="bb-tab-${id}" role="tab" data-bb-tab="${id}" type="button" aria-controls="bb-panel-${id}" aria-selected="${i===0}" tabindex="${i?-1:0}">
    <svg aria-hidden="true" viewBox="0 0 26 22" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65"><path d="${icon}"/></svg>${title}
  </button>`).join('')}
</div>
${evidence.map(({id,question,prediction,finding,model,source},i)=>`
<article class="bb-evidence" role="tabpanel" id="bb-panel-${id}" aria-labelledby="bb-tab-${id}"${i?' hidden':''}>
  <p class="bb-intro" id="bb-${id}-intro">${question}</p>
  ${model}
  <dl class="bb-proof">
    <div><dt>Hva forutsier teorien?</dt><dd>${prediction}</dd></div>
    <div><dt>Hva finner astronomene?</dt><dd>${finding}</dd></div>
  </dl>
  ${source?`<p class="bb-sources">${source}</p>`:''}
</article>`).join('')}`;

export function mountBigBangEvidence(root,api){
  const tabs=[...root.querySelectorAll('[data-bb-tab]')];
  function activate(index){
    for(const [i,tab] of tabs.entries()){
      const selected=i===index;
      tab.setAttribute('aria-selected',String(selected));
      tab.tabIndex=selected?0:-1;
      root.querySelector('#'+tab.getAttribute('aria-controls')).hidden=!selected;
    }
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>activate(i));
    tab.addEventListener('keydown',event=>{
      const targets={Home:0,End:tabs.length-1,ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length};
      if(!Object.hasOwn(targets,event.key))return;
      event.preventDefault();
      const index=targets[event.key];
      activate(index);
      tabs[index].focus();
    });
  });
  const cleanups=[mountRedshift(root,api),mountBackgroundRadiation(root,api),mountPrimordialElements(root,api)];
  return ()=>cleanups.forEach(cleanup=>cleanup?.());
}
