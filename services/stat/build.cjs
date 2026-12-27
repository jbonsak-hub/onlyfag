const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const read = relative => fs.readFileSync(path.join(__dirname,relative),'utf8').replace(/\r\n?/g,'\n');
const {ids,values,added,themes,geo}=JSON.parse(read('../../assets/geography/mapwiz-levels.json'));
const legacySize=842, previousSize=992, v5Size=1093;
if(createHash('sha256').update(JSON.stringify(ids.slice(0,v5Size))).digest('hex')!=='b155767c9fda3e90aa16ac9cf9f4a5d4406216bdcd37d831fecec622e6eab53c')
  throw new Error('Rekkefølgen i MapWiz versjon 5 er endret');
if(typeof values!=='string'||values.length<=v5Size||/[^012]/.test(values)) throw new Error('Ugyldig MapWiz-fordeling');
if(!Array.isArray(ids)||ids.length!==values.length||new Set(ids).size!==ids.length)throw new Error('Ugyldige MapWiz-ID-er');
// D1 and draft positions are immutable. Sort the display only.
if(createHash('sha256').update(JSON.stringify(ids.slice(0,legacySize))).digest('hex')!=='0fdf50bc9a8a57c6c0faa10e1102cea3b96c85e7cde966cc2f53a99c85299fc5')
  throw new Error('Rekkefølgen i den gamle MapWiz-lista er endret');
if(createHash('sha256').update(JSON.stringify(ids.slice(0,previousSize))).digest('hex')!=='c3e2831ccae982f2d48bd2b869c077b709405ce89d63a4e18cdb2d19a46b7945')
  throw new Error('Rekkefølgen i MapWiz versjon 4 er endret');
if(Object.keys(added).length!==previousSize-legacySize||ids.slice(legacySize,previousSize).some(id=>!added[id]))throw new Error('Ugyldig gruppe fra MapWiz versjon 4');
if(Object.keys(themes).length!==ids.length-previousSize||ids.slice(previousSize).some(id=>!themes[id]?.answer||!themes[id]?.categoryLabel))
  throw new Error('Mangler fasit eller kategori for nye MapWiz-oppgaver');
require('../../assets/geography/place-store.js');
const {jbBank}=require('../geography-scores/jb-bank.mjs');
const details=ids.map((id,i)=>{
  const [,prompt,lat,lon]=JSON.parse(id), t=jbBank.targets[i],theme=themes[id];
  return {type:t.type,name:t.place,description:t.explanation||theme?.explanation||('Flagget til '+t.place+'.'),
    lat,lon,geo:geo[i],...(theme?{prompt,answer:theme.answer}:{})};
});
if(!PlaceStore.check(PlaceStore.defaults(values),details))throw Error('Ugyldig stedsregister');
function editorData(){
  const file=read('../../assets/geography/quiz-assets/mapwiz-prototype-data-e1f055944754.js');
  const data=JSON.parse(file.slice(file.indexOf('window.MAPWIZ_PROTOTYPE_DATA=')+'window.MAPWIZ_PROTOTYPE_DATA='.length).trim().replace(/;$/,''));
  const {image,width,height,top,bottom,initialView,hydrology,projection}=data.worldMap;
  if(projection!=='mercator'||!image||!hydrology?.image)throw Error('Mangler MapWiz-kart');
  const worldMap={image,width,height,water:hydrology.image,top,bottom,initialView};
  const flags=new Map(data.countries.map(c=>[c.name,c.flag]));
  const themeLabels={};
  const rows=ids.map((id,i)=>{
    let [type,name]=JSON.parse(id);
    if(type==='states')name=name.replace(/^Delstaten /,'');
    else if(['Alaska','Florida','Hawaii'].includes(name))type='states';
    const row=[type,name,+values[i]];
    if(i>=previousSize){
      const {answer,categoryLabel}=themes[id];
      // Each group can contain several display labels, e.g. Sport and Fotballstadion.
      themeLabels[type]=({sport:'Sport',records:'Geografiske rekorder',curiosities:'Kuriositeter'})[type]||categoryLabel;
      row.push(null,answer)
    }else if(type==='flags'){
      const flag=added[id]?.flag??flags.get(name);
      if(!flag||!/^data:image\/svg\+xml;|^\/assets\/geography\/map-symbols\/countries\/[a-z0-9-]+\.svg$/.test(flag))throw Error('Mangler flagg '+name);
      row.push(flag)
    }
    return row
  });
  const {levels,version,retiredTargets}=data.difficulties;
  if(new Set(rows.map(r=>JSON.stringify(r.slice(0,2)))).size!==rows.length)throw Error('Dobbelt navn i samme kategori');
  return JSON.stringify({rows,details,worldMap,levels,version,retiredTargets,legacySize,previousSize,v5Size,themeLabels}).replaceAll('<','\\u003c')
}
const hashes = {}, output = [];
for(const name of ['login','dashboard','hub','editor','globus']){
  const html=read('_templates/'+name+'.html').replace('@@DATA@@',editorData).replace('@@STORE@@',()=>read('../../assets/geography/place-store.js'))
    .replace('@@MAP@@',()=>read('_templates/places-map.js'));
  const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)];
  hashes[name]=scripts.map(([,src])=>"'sha256-"+createHash('sha256').update(src).digest('base64')+"'").join(' ')||"'none'";
  output.push('export const '+name+' = '+JSON.stringify(html)+';');
}
const playable = new Set(['capitals','cities','landmarks','nature','mountains','straits','islands','lakes','seas','deserts','ranges','rivers','states']);
const mask=ids.map(id=>playable.has(JSON.parse(id)[0])?'1':'0').join('');
const ddl=read('migrations/20261225_jb_mapwiz_v6.sql');
output.push('export const placeKeys = '+JSON.stringify(details.map(({name,type,prompt})=>({name,type,prompt})))+';',
  'export const scriptHashes = '+JSON.stringify(hashes)+';',
  'export const legacySize = '+legacySize+';',
  'export const previousSize = '+previousSize+';',
  'export const v5Size = '+v5Size+';',
  'export const defaultLevels = '+JSON.stringify(values)+';',
  'export const playableMask = '+JSON.stringify(mask)+';',
  'export const levelsDDL = '+JSON.stringify(ddl)+';');
fs.writeFileSync(path.join(__dirname,'pages.mjs'),output.join('\n')+'\n');
