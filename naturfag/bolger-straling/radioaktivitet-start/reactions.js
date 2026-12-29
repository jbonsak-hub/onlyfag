import {tiles,symbolOf,elementName} from './chart.js?v=20261230-ra5';

// Nuclear reactions for the endless practice. Written as «before > after | what
// the reaction is known for». The text is shown once the equation is complete.
const known=`
Am-241 > Np-237 + α | Noen røykvarslere inneholder litt americium-241.
Ra-226 > Rn-222 + α | Slik dannes radongassen som kan sive inn i kjellere.
U-238 > Th-234 + α | Halveringstiden er 4,5 milliarder år. Det er omtrent like lenge som jorda har eksistert.
U-235 > Th-231 + α | De fleste kjernekraftverk bruker denne uranisotopen.
Pu-238 > U-234 + α | Varmen fra plutonium-238 gir strøm til romsondene Voyager og til Mars-bilen Curiosity.
Ra-223 > Rn-219 + α | Radium-223 brukes mot kreft som har spredt seg til skjelettet. Medisinen ble utviklet i Norge.
Rn-222 > Po-218 + α | Radon er en gass du puster inn. Polonium er et fast stoff og kan bli sittende i lungene.
Th-232 > Ra-228 + α | Det er mye thorium i fjellet i Fensfeltet i Telemark.
Cm-244 > Pu-240 + α | Mars-biler har brukt curium-244 til å finne ut hva steiner er laget av.
Bi-209 > Tl-205 + α | Fram til 2003 trodde alle at vismut-209 var stabil. Halveringstiden er over en milliard ganger universets alder.
Po-210 > Pb-206 + α | Marie Curie oppdaget polonium og oppkalte det etter hjemlandet Polen.
H-3 > He-3 + β⁻ | Hydrogen-3 får noen klokkevisere og nødutgangsskilt til å lyse uten strøm.
K-40 > Ca-40 + β⁻ | Kalium-40 finnes i bananer og i deg. I kroppen din skjer dette noen tusen ganger i sekundet.
C-14 > N-14 + β⁻ | Dette henfallet er klokka som avslørte alderen til mannen i isen.
Co-60 > Ni-60 + β⁻ | Strålingen fra kobolt-60 brukes til å drepe bakterier på sprøyter og bandasjer.
Sr-90 > Y-90 + β⁻ | Strontium likner på kalsium. Derfor kan det bli lagret i skjelettet.
I-131 > Xe-131 + β⁻ | Skjoldbruskkjertelen tar opp jod. Derfor kan jod-131 brukes mot kreft akkurat der.
Cs-137 > Ba-137 + β⁻ | Cesium-137 fra Tsjernobyl-ulykken i 1986 finnes fortsatt i sopp og beitedyr i Norge.
Rb-87 > Sr-87 + β⁻ | Dette henfallet går så sakte at det brukes til å finne alderen på noen av jordas eldste bergarter.
Na-24 > Mg-24 + β⁻ | Natrium-24 kan blandes i vann for å finne lekkasjer i rør under bakken.
Lu-177 > Hf-177 + β⁻ | Lutetium-177 brukes mot prostatakreft som har spredt seg.
P-32 > S-32 + β⁻ | Fosfor-32 har hjulpet biologer med å finne ut hvordan planter tar opp gjødsel.
Pb-214 > Bi-214 + β⁻ | Dette skjer i lufta i alle hus der det er radon.
C-11 > B-11 + β⁺ | Karbon-11 brukes til å ta bilder av hjernen. Halvparten er borte etter 20 minutter, så det må lages på sykehuset.
N-13 > C-13 + β⁺ | I 2017 oppdaget forskere at lyn kan lage nitrogen-13 i lufta.
O-15 > N-15 + β⁺ | Leger kan bruke oksygen-15 til å se hvor blodet strømmer i hjernen.
F-18 > O-18 + β⁺ | Sukker med fluor-18 samler seg i kreftsvulster, så de lyser opp på bildet.
Na-22 > Ne-22 + β⁺ | Forskere bruker ofte natrium-22 når de trenger positroner.
Ga-68 > Zn-68 + β⁺ | Gallium-68 brukes til å finne små svulster i kroppen.
Rb-82 > Kr-82 + β⁺ | Rubidium-82 viser leger hvor godt blodet når fram i hjertet.
Al-26 > Mg-26 + β⁺ | Aluminium-26 dannes i store stjerner. Det finnes spredt i Melkeveien.
Tc-99* > Tc-99 + γ | Dette er det vanligste radioaktive stoffet på sykehus. Gammastrålingen går ut av kroppen og treffer kameraet.
Ni-60* > Ni-60 + γ | Denne kjernen er igjen etter at kobolt-60 har sendt ut et elektron.
n + N-14 > C-14 + p | Slik lages karbon-14 høyt oppe i lufta, der nøytroner treffer nitrogen.
α + N-14 > O-17 + p | Dette så Ernest Rutherford i 1919. For første gang ble ett grunnstoff gjort om til et annet med vilje.
α + Be-9 > C-12 + n | Slik oppdaget James Chadwick nøytronet i 1932.
α + Al-27 > P-30 + n | Irène og Frédéric Joliot-Curie laget slik det første kunstige radioaktive stoffet i 1934.
n + B-10 > Li-7 + α | Dette skjer når bor i en kontrollstav fanger et nøytron.
n + Co-59 > Co-60 | Slik lages kobolt-60 til sykehus. Vanlig kobolt legges i en reaktor.
H-2 + H-3 > He-4 + n | Dette er fusjonen forskere prøver å få til i kraftverk på jorda.
H-2 + p > He-3 + γ | Dette skjer hele tiden i sentrum av sola.
He-3 + He-3 > He-4 + 2p | Dette er det siste trinnet i fusjonen i sola.
He-4 + He-4 + He-4 > C-12 | Slik lager gamle stjerner karbon. Nesten alt karbonet i kroppen din er blitt til på denne måten.
n + U-235 > Ba-141 + Kr-92 + 3n | Dette er fisjon i et kjernekraftverk. Uran kan dele seg på mange ulike måter.
n + U-235 > Xe-140 + Sr-94 + 2n | Når uran deler seg, kommer det oftest ut to eller tre nøytroner.
n + U-235 > La-147 + Br-87 + 2n | De to bitene er sjelden like store. Her er den ene mye tyngre enn den andre.
`;
export const particles={
  'α':{name:'alfapartikkel',a:4,z:2},'β⁻':{name:'elektron',a:0,z:-1},'β⁺':{name:'positron',a:0,z:1},
  'γ':{name:'gammafoton',a:0,z:0},n:{name:'nøytron',a:1,z:0},p:{name:'proton',a:1,z:1}
};
const numbers=new Map(tiles.map(({z,symbol})=>[symbol,z]));
function term(text) {
  const [,count,name]=text.trim().match(/^(\d?)(.+)$/),amount=Number(count)||1;
  if (particles[name]) return {...particles[name],kind:name,count:amount};
  const [,symbol,a,star]=name.match(/^([A-Z][a-z]?)-(\d+)(\*?)$/),z=numbers.get(symbol);
  return {kind:'nucleus',a:Number(a),z,star,count:amount,name:elementName(z)};
}
function parse(text,fact='') {
  const [before,after]=text.split('>').map(side=>side.split('+').map(term));
  return {id:text.trim(),before,after,fact,decay:before.length===1};
}
export const reactions=known.trim().split('\n').map(line=>{const [text,fact]=line.split('|');return parse(text,fact.trim());});

// The rest of the chart supplies decays without a story of their own.
const steps={a:['α',-2],m:['β⁻',1]};
const loose=tiles.filter(({z,kind})=>steps[kind]&&z>5&&z<100);
function fromChart(random) {
  const {z,n,symbol,kind}=loose[Math.floor(random()*loose.length)],[particle,dz]=steps[kind],a=z+n;
  return parse(`${symbol}-${a} > ${symbolOf(z+dz)}-${a-particles[particle].a} + ${particle}`);
}

const sum=(terms,key)=>terms.reduce((total,t)=>total+t[key]*t.count,0);
export const totals=(reaction,key)=>[sum(reaction.before,key),sum(reaction.after,key)];
// Every way of leaving out one part of a reaction.
export function openings({before,after,decay}) {
  const all=[...before,...after],list=[];
  all.forEach((t,at)=>{
    const parent=at<before.length;
    if (t.kind==='nucleus') {
      if (!t.star) list.push({at,part:'both'},{at,part:'a'},{at,part:'z'});
    } else {
      if (t.count===1&&!(decay&&parent)) list.push({at,part:'kind'});
      if (t.count>1) list.push({at,part:'count'});
    }
  });
  return list;
}
const first=[['Po-210 > Pb-206 + α',{at:2,part:'kind'}],['P-32 > S-32 + β⁻',{at:1,part:'both'}],['Ra-226 > Rn-222 + α',{at:0,part:'both'}]];

// Decays come first. Later every other equation is a reaction where something
// hits a nucleus. The same reaction does not return until ten others are done.
export function createDeck(random=Math.random) {
  let count=0,recent=[],last='';
  const any=list=>list[Math.floor(random()*list.length)];
  return {
    next() {
      let reaction,gap;
      const start=first[count];
      if (start) {reaction=reactions.find(({id})=>id===start[0]);gap=start[1];}
      else {
        const wanted=count>=5&&count%2?'hit':count%3===2?'chart':'decay';
        do reaction=wanted==='chart'?fromChart(random):any(reactions.filter(({decay})=>decay===(wanted==='decay'))); while (recent.includes(reaction.id));
        const parts=openings(reaction),fresh=parts.filter(({part,at})=>`${part}${at}`!==last);
        const kinds=[...new Set((fresh.length?fresh:parts).map(({part})=>part))],part=any(kinds);
        gap=any((fresh.length?fresh:parts).filter(o=>o.part===part));
      }
      count++;last=`${gap.part}${gap.at}`;recent=[reaction.id,...recent].slice(0,10);
      return {...reaction,gap};
    }
  };
}
