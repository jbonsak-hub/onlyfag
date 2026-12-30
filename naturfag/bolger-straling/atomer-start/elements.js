// The strongest visible lines of each element, in nm (NIST). Weaker lines are left out.
// Each line is [wavelength, strength in the drawing].
const element=(id,name,glow,lines,fact)=>({id,name,glow,lines,fact});
export const elements=[
  element('H','hydrogen','#ff6fc4',[[410.2,.5],[434,.65],[486.1,.85],[656.3,1]],'Ni av ti atomer i universet er hydrogen.'),
  element('He','helium','#ffc9a0',[[447.1,.75],[471.3,.4],[492.2,.4],[501.6,.7],[587.6,1],[667.8,.8],[706.5,.55]],'Helium fyller ballonger og kjøler ned MR-maskiner på sykehus.'),
  element('Li','litium','#ff4a4a',[[460.3,.4],[610.4,.75],[670.8,1]],'Litium er i batteriet i mobilen din.'),
  element('Ne','neon','#ff6a35',[[540.1,.45],[585.2,.9],[614.3,.7],[640.2,1],[650.7,.7],[692.9,.8],[703.2,.8]],'Neon lyser i røde neonskilt. Skilt med andre farger har andre stoffer i seg.'),
  element('Na','natrium','#ffd23c',[[589,1],[589.6,.9]],'Natrium er i bordsalt. Litt salt i en gassflamme gir en sterk gul farge.'),
  element('Ar','argon','#b58cff',[[415.9,.45],[420.1,.45],[696.5,.7],[706.7,.7],[738.4,.75],[750.4,1],[763.5,1]],'Nesten én prosent av lufta du puster i, er argon.'),
  element('K','kalium','#d79bff',[[404.4,.8],[766.5,1],[769.9,1]],'Kalium er i bananer, poteter og i alle cellene i kroppen din.'),
  element('Ca','kalsium','#ff9a5a',[[422.7,1],[585.7,.6],[612.2,.7],[616.2,.75],[643.9,.8],[646.3,.7]],'Kalsium er i melk, bein og tenner.'),
  element('Cu','kobber','#6bf5a0',[[510.6,.8],[515.3,.9],[521.8,1],[578.2,.7]],'Kobber er i strømledninger. Det kan farge flammer grønne.'),
  element('Zn','sink','#8fb4ff',[[468,.7],[472.2,.85],[481.1,1],[636.2,.6]],'Et lag med sink beskytter lyktestolper mot rust.'),
  element('Cd','kadmium','#8fd0ff',[[467.8,.6],[480,.75],[508.6,.9],[643.8,1]],'Den røde linja til kadmium ble brukt i 1892 til å måle nøyaktig hvor lang en meter er.'),
  element('In','indium','#6f73ff',[[410.2,.9],[451.1,1]],'Indium har navn etter den indigoblå linja si. I dag er det i berøringsskjermer.'),
  element('Cs','cesium','#8f9dff',[[455.5,1],[459.3,.75],[621.3,.4],[672.3,.55],[697.3,.65]],'Cesium ble oppdaget i 1860 på grunn av de to blå linjene. Navnet betyr himmelblå.'),
  element('Ba','barium','#8dff7a',[[553.5,1],[577.8,.5],[611.1,.75],[649.9,.75],[659.5,.55]],'Barium gir grønt fyrverkeri.'),
  element('Hg','kvikksølv','#a9d4ff',[[404.7,.7],[435.8,1],[546.1,.95],[577,.6],[579.1,.6]],'Kvikksølv finnes i gamle lysrør.'),
  element('Tl','thallium','#59ff8c',[[535,1]],'Thallium ble oppdaget i 1861, da en forsker så en grønn linje ingen kjente fra før.')
];
export const elementById=Object.fromEntries(elements.map(e=>[e.id,e]));

// Dark lines in starlight. Calcium has lost one electron in the stars, so the lines differ from the lamp.
export const starElements=[
  {id:'H',name:'hydrogen',lines:[410.2,434,486.1,656.3]},
  {id:'He',name:'helium',lines:[402.6,447.1,501.6,587.6,667.8]},
  {id:'Na',name:'natrium',lines:[589,589.6]},
  {id:'Mg',name:'magnesium',lines:[516.7,517.3,518.4]},
  {id:'Ca',name:'kalsium',lines:[393.4,396.8]},
  {id:'Fe',name:'jern',lines:[404.6,438.4,440.5,495.8,527]}
];
const everything={H:.75,Na:.75,Mg:.7,Ca:.92,Fe:.6};
export const stars=[
  {id:'sirius',name:'Sirius',color:'#a9c8ff',depth:{H:.9}},
  {id:'sun',name:'Sola',color:'#ffe9a8',depth:everything,size:1.7},
  {id:'rigel',name:'Rigel',color:'#9fbcff',depth:{H:.7,He:.6},fact:'Rigel er foten til Orion. Lyset du ser, forlot stjerna på 1100-tallet.'},
  {id:'arcturus',name:'Arcturus',color:'#ffb060',depth:{...everything,H:.55,Fe:.75},fact:'Arcturus er en oransje kjempestjerne, omtrent 25 ganger så bred som sola.'},
  {id:'spica',name:'Spica',color:'#9ab8ff',depth:{H:.65,He:.7},fact:'Spica er mer enn dobbelt så bred og fire ganger så varm som sola.'},
  {id:'vega',name:'Vega',color:'#bdd3ff',depth:{H:.9,Ca:.5},fact:'Om 12 000 år er det Vega som er nordstjerna.'},
  {id:'procyon',name:'Procyon',color:'#fff3d6',depth:{...everything,H:.85,Fe:.5},fact:'Procyon er en av naboene våre. Lyset bruker bare elleve og et halvt år hit.'}
];
