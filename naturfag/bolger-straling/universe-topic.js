import {universeTimelineHtml, mountUniverseTimeline} from './cosmology-timeline.js?v=20261129-stjerner-univers';
import {bigBangEvidenceHtml, mountBigBangEvidence} from './bigbang-evidence.js?v=20261130-bolgeintro';
import {greenStarQuestion,recombinationTemperatureQuestion} from './green-star-question.js?v=20261130-cie-forenklet';
import {starDopplerQuestion} from './star-doppler-question.js?v=20261129-stjerneoppgaver';
import {starSpectrumQuestion} from './star-spectrum-question.js?v=20261129-stjerneoppgaver';
import {starColorQuestion,starlightInformationQuestion,starTemperatureQuestion} from './star-temperature-question.js?v=20261130-stjernesporsmal';
import {stellarLifecycleHtml, mountStellarLifecycle} from './stellar-lifecycle.js?v=20261129-stjerner-univers';
import {solarSpectraHtml, stellarMotionHtml, mountSolarSpectra, mountStellarMotion} from './stellar-spectra.js?v=20261129-universet';

import {blackbodyLabHtml as ceBlackbodyModel, mountBlackbodyLab} from './blackbody-lab.js?v=20261209-temperaturskyver';

export {blackbodyPhysics} from './blackbody-viewport.js?v=20261129-planck-sammenlikning';

const ceStyles = `<style>
#section-universet-0{--ce-intro-pad:clamp(12px,2.2vw,26px);--ce-intro-block:clamp(10px,1.3vw,17px);display:grid;grid-template-columns:minmax(0,1.8fr) minmax(0,1fr);grid-template-rows:auto auto auto}
#section-universet-0::before{content:"";grid-area:1/1/3/-1;border:1px solid var(--line);border-radius:15px;background:var(--surface);box-shadow:var(--shadow)}
#section-universet-0>h2{grid-area:1/1;z-index:1;display:block;margin:0;padding:var(--ce-intro-block) var(--ce-intro-pad) 0;font-size:clamp(19px,2.15vw,27px);line-height:1.15;letter-spacing:-.025em;text-wrap:balance}
#section-universet-0>h2 .section-index{display:none}
#section-universet-0>.ce-planck-intro{grid-area:2/1;z-index:1;min-width:0;padding:7px var(--ce-intro-pad) var(--ce-intro-block);color:var(--muted);line-height:1.46}
.ce-planck-intro p{margin:0 0 5px;font-size:clamp(13px,1.06vw,15px)}
.ce-planck-intro p:last-of-type{margin-bottom:8px}
.ce-vision-band{display:grid;grid-template-columns:1fr auto 1fr;gap:3px 8px;width:min(100%,390px);max-width:100%;margin:0;color:var(--muted);font-size:clamp(10px,1vw,12px);font-variant-numeric:tabular-nums}
.ce-vision-band::before{content:"";grid-column:1/-1;height:6px;border-radius:5px;background:linear-gradient(90deg,#692190 0%,#504beb 13%,#2e8cea 22%,#35c3d1 28%,#51b63b 40%,#efdc45 49%,#ff8c31 60%,#d3323b 77%,#86132e 100%)}
.ce-vision-band figcaption{grid-column:2;grid-row:2;color:var(--ink);font-weight:650}
.ce-vision-band span:last-child{text-align:right}
#section-universet-0>.ce-vision-figure{grid-area:1/2/3;z-index:1;position:relative;min-height:clamp(140px,16vw,186px);margin:0;border-radius:0 15px 15px 0;overflow:hidden;background:#121d32}
.ce-vision-figure img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;object-position:24% 50%}
#section-universet-0>#ce-blackbody-model{grid-area:3/1/4/-1}
@media(max-width:680px){
 #section-universet-0{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto auto}
 #section-universet-0::before{grid-area:1/1/4/-1}
 #section-universet-0>h2{text-wrap:pretty}
 #section-universet-0>.ce-vision-figure{grid-area:3/1;min-height:0;height:clamp(80px,25vw,130px);border-radius:0 0 15px 15px}
 #section-universet-0>#ce-blackbody-model{grid-area:4/1}
}
</style>`;

const universeSections = [
  {
    title: 'Hvorfor ser vi akkurat de bølgelengdene vi gjør?',
    body: `${ceStyles}
    <div class="ce-planck-intro">
      <p>Øynene våre er tilpasset sollyset, den viktigste lyskilden på jorda. Sola stråler ved mange bølgelengder, og strålingen per nanometer er sterkest i området vi kan se, omtrent 380–780 nanometer.</p>
      <p>Alle varme gjenstander sender ut stråling. Temperaturen påvirker hvordan strålingen fordeler seg over bølgelengdene.</p>
      <p>Legg merke til hvor mye sola stråler ved de ulike bølgelengdene. Endre temperaturen og se hvordan utstrålingskurven ser ut for andre gjenstander.</p>
      <figure class="ce-vision-band"><figcaption>Synlig lys</figcaption><span>380 nm</span><span>780 nm</span></figure>
    </div>
    <figure class="ce-vision-figure"><img src="${new URL('./sollys-og-syn.webp',import.meta.url).href}" width="1672" height="941" alt="Sola ved horisonten og et menneskeøye med regnbuefarget gjenskinn." decoding="async"></figure>
    ${ceBlackbodyModel}`
  },
  {
    title: 'Stjerner: masse bestemmer livsløpet',
    body: `${stellarLifecycleHtml}
    <p>Ved hjelp av lyset fra stjerner kan astronomer gruppere dem i HR-diagrammet etter overflatetemperatur og hvor mye energi de stråler ut per sekund. Dette lærer du mer om i Fysikk 1. <a href="/fysikk2.html#hr-diagram" target="_blank" rel="noopener">Utforsk HR-diagrammet på OnlyFag</a>.</p>`
  },
  {
    title: 'Lyset avslører grunnstoffene på fjerne stjerner',
    body: `<p class="key">Gass i stjernas ytre lag absorberer lys ved bestemte bølgelengder. Det gir mørke linjer. Åpne flere laboratoriespektre og se om de lyse linjene ligger på samme steder i solspekteret. Jo flere linjer i mønsteret som stemmer, desto sikrere er vi på hvilket grunnstoff vi ser spor av.</p>${solarSpectraHtml}`
  },
  {
    title: 'Lyset avslører bevegelsen til fjerne stjerner og galakser',
    body: `<p class="key">Lys fra en stjerne som beveger seg mot oss, får kortere bølgelengder (blåforskyvning). Beveger den seg fra oss, blir bølgelengdene lengre (rødforskyvning). Dra i glideren og se hvordan hele mønsteret flytter seg.</p>${stellarMotionHtml}`
  },
  {
    title: 'Et univers som utvider seg og kjøles ned',
    body: `<p class="key">Big Bang-modellen beskriver hvordan et tidlig, varmt og tett univers utvider seg og kjøles ned. Følg hvordan nye partikler og systemer kan dannes når forholdene endrer seg.</p>${universeTimelineHtml}`
  },
  {
    title: 'Tre spor etter Big Bang',
    body: bigBangEvidenceHtml
  }
];

const universeQuestions = [
  {"id":"wv-f13","type":"open","level":"Bruk","prompt":"Absorpsjonslinjene i lyset fra en stjerne er flyttet mot lengre bølgelengder sammenlignet med samme grunnstoff målt i laboratoriet. Hva kaller vi dette, og hva kan det fortelle om bevegelsen?","answer":"Det er <strong>rødforskyvning</strong>. For en stjerne kan det skyldes at stjernen beveger seg fra oss langs synslinjen. For fjerne galakser må universets utvidelse også tas med i forklaringen."},
  {id:'ce-u-01',type:'mcq',level:'Start',prompt:'Hva er et lysår?',choices:['Tiden lyset bruker fra sola til jorda','Avstanden lys tilbakelegger på ett år','Alderen til en stjerne','Hastigheten til lyset i et vakuum'],correct:1,answer:'Et lysår er en <strong>avstand</strong>, omtrent 9,46 billioner kilometer. Lysets reisetid gjør samtidig at vi ser fjerne objekter slik de var tidligere.'},
  {id:'ce-u-02',type:'open',level:'Start',prompt:'Forklar forskjellen på en stjerne og en galakse. Bruk sola og Melkeveien som eksempler.',hint:'Hva produserer lys, og hva er en samling av mange slike objekter?',answer:'Sola er en stjerne: en varm kule av gass/plasma som i hovedserien lager energi ved fusjon. Melkeveien er galaksen sola tilhører: et gravitasjonsbundet system av svært mange stjerner, gass, støv og mørk materie.'},
  {id:'ce-u-03',type:'mcq',level:'Start',prompt:'Hva er hovedkilden til solas energi nå?',choices:['Forbrenning av hydrogen med oksygen','Kjernespalting av uran','Fusjon der hydrogenkjerner bygger helium','Reflektert lys fra andre stjerner'],correct:2,answer:'Hydrogenkjerner fusjonerer til helium i solas indre. Litt av massen omdannes til energi. Dette er en kjernereaksjon, ikke vanlig forbrenning.'},
  {id:'ce-u-04',type:'open',level:'Bruk',prompt:'En elev sier: «Alle stjerner eksploderer og blir sorte hull.» Rett påstanden og beskriv to ulike hovedforløp.',answer:'Stjerner omtrent som sola blir røde kjemper, støter fra seg ytre lag og etterlater en hvit dverg. Massive stjerner kan ende i supernova og etterlate en nøytronstjerne eller et sort hull. Startmasse og massetap er avgjørende.'},
  starTemperatureQuestion,
  starColorQuestion,
  greenStarQuestion,
  starSpectrumQuestion,
  starDopplerQuestion,
  {id:'ce-u-10',type:'open',level:'Utfordring',prompt:'«De røde stjernene er på vei bort fra oss, og de blå er på vei mot oss.» Hvorfor kan vi ikke bruke stjernens samlede farge på denne måten?',answer:'Stjernens samlede farge avhenger sterkt av overflatetemperaturen og kan også påvirkes av støv. Bevegelse bestemmes ved å sammenlikne <strong>plasseringen til kjente spektrallinjer</strong> med laboratoriets linjer. En naturlig blå stjerne kan ha et rødforskjøvet linjemønster.'},
  starlightInformationQuestion,
  {id:'ce-u-11',type:'mcq',level:'Start',prompt:'Hva skjedde omtrent 380 000 år etter Big Bang?',choices:['Solsystemet ble dannet','Universet ble kaldt nok til at nøytrale atomer kunne dannes og lyset kunne reise langt','De første protonene ble til jern','Alle galakser sluttet å bevege seg'],correct:1,answer:'Elektroner ble bundet til atomkjerner. Dermed ble det langt færre frie elektroner som spredte lyset. Universet ble gjennomsiktig; vi observerer den gamle strålingen som kosmisk bakgrunnsstråling.'},
  recombinationTemperatureQuestion,
  {id:'ce-u-12',type:'open',level:'Bruk',prompt:'Nevn tre observasjoner som støtter Big Bang-modellen, og forklar kort hva hver av dem viser.',answer:'<strong>Rødforskyvning:</strong> På store skalaer utvider universet seg. <strong>Kosmisk bakgrunnsstråling:</strong> Gammelt, avkjølt lys passer med et varmt tidlig univers. <strong>Lette grunnstoffer:</strong> Mengdene hydrogen og helium samsvarer med kjernedannelse i den tidlige varme fasen.'},
  {id:'ce-u-13',type:'open',level:'Utfordring',prompt:'Bakgrunnsstrålingen ble sendt ut da universet var omtrent 3000 K. Hvorfor observeres den i dag som kald mikrobølgestråling?',answer:'Universet har utvidet seg mens fotonene har reist. Bølgelengdene er strukket og energien per foton er blitt lavere. Hele strålingsspekteret er rødforskjøvet og svarer i dag til omtrent 2,7 K.'},
  {id:'ce-u-14',type:'open',level:'Bruk',prompt:'Lyset fra en fjern galakse har vært på vei til oss i milliarder av år. På reisen har universet utvidet seg, og fjerne galakser har kommet lenger fra hverandre. Hva skjer da med bølgelengden til lyset? Blir jorda også større?',answer:'Når rommet utvider seg, strekkes bølgene i lyset. Lengre bølgelengde kalles rødforskyvning. Jorda holder omtrent samme størrelse, fordi tyngdekraften og kreftene mellom atomene holder den sammen.'}
];

function mountUniverse(root, api) {
  const disposeLifecycle=mountStellarLifecycle(root);
  const disposeSolar=mountSolarSpectra(root);
  const disposeMotion=mountStellarMotion(root);
  const disposeBlackbody=mountBlackbodyLab(root);
  const disposeTimeline=mountUniverseTimeline(root,api);
  const disposeEvidence=mountBigBangEvidence(root,api);
  return ()=>{disposeLifecycle?.();disposeSolar?.();disposeMotion?.();disposeBlackbody?.();disposeTimeline?.();disposeEvidence?.();};
}

export const universeTopic = {id:'universet',title:'Stjerner og universet',kicker:'Lys som budbringer',summary:'Les stjernelys: temperatur, grunnstoffer og bevegelse. Følg stjerneliv og sporene etter et varmt, ungt univers.',sections:universeSections,terms:[
    {term:'Fusjon',definition:'Lette atomkjerner bindes sammen til tyngre kjerner. I stjerner kan dette frigjøre energi.'},
    {term:'Lysår',definition:'Avstanden lys tilbakelegger på ett år, omtrent 9,46 billioner kilometer.'},
    {term:'Galakse',definition:'Et gravitasjonsbundet system av stjerner, gass, støv og mørk materie.'},
    {term:'Hvit dverg',definition:'En tett, varm stjernerest etter en stjerne med lav eller middels masse. Den kjøles etter hvert som den stråler ut energi.'},
    {term:'Supernova',definition:'En svært kraftig stjerneeksplosjon. En mulig årsak er kjernekollaps i en massiv stjerne.'},
    {term:'Nøytronstjerne',definition:'En svært tett stjernerest som hovedsakelig består av nøytronrikt stoff.'},
    {term:'Sort hull',definition:'Et område i romtiden med en hendelseshorisont som ingenting, heller ikke lys, kan unnslippe innenfra.'},
    {term:'Absorpsjonsspekter',definition:'Et kontinuerlig spekter med mørke linjer der gass har absorbert bestemte bølgelengder.'},
    {term:'Blåforskyvning',definition:'At et kjent linjemønster observeres ved kortere bølgelengder, for eksempel når en stjerne beveger seg mot oss.'},
    {term:'Rødforskyvning',definition:'At et kjent linjemønster observeres ved lengre bølgelengder. Kan blant annet skyldes bevegelse fra oss eller universets utvidelse.'},
    {term:'Kosmisk bakgrunnsstråling',definition:'Gammelt lys fra da universet ble gjennomsiktig omtrent 380 000 år etter Big Bang. Observeres nå hovedsakelig som mikrobølger.'}
  ],questions:universeQuestions,resources:[{label:'NASA: stjerner og stjerneliv',url:'https://science.nasa.gov/universe/stars/types/'},{label:'NASA: universets utvikling',url:'https://science.nasa.gov/universe/overview/'},{label:'PhET: utforsk strålingskurver',url:'https://phet.colorado.edu/en/simulations/blackbody-spectrum'},{label:'CIE 1931-fargedata (CC BY-SA 4.0)',url:'https://doi.org/10.25039/CIE.DS.xvudnb9b'},{label:'David Nash: Stjerneposisjoner i Orion (HYG v4.1, CC BY-SA 4.0)',url:'https://github.com/astronexus/HYG-Database'}],mount:mountUniverse};
