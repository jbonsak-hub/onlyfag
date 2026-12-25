const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const read = relative => fs.readFileSync(path.join(__dirname,relative),'utf8').replace(/\r\n?/g,'\n');
function editorData(){
  const {ids,values}=JSON.parse(read('../../assets/geography/mapwiz-levels.json'));
  const file=read('../../assets/geography/quiz-assets/mapwiz-prototype-data-e1f055944754.js');
  const data=JSON.parse(file.slice(file.indexOf('window.MAPWIZ_PROTOTYPE_DATA=')+'window.MAPWIZ_PROTOTYPE_DATA='.length).trim().replace(/;$/,''));
  const flags=new Map(data.countries.map(c=>[c.name,c.flag]));
  const rows=ids.map((id,i)=>{
    let [type,name]=JSON.parse(id);
    if(type==='states')name=name.replace(/^Delstaten /,'');
    else if(['Alaska','Florida','Hawaii'].includes(name))type='states';
    const row=[type,name,+values[i]];
    if(type==='flags'){if(!flags.get(name))throw Error('Mangler flagg '+name);row.push(flags.get(name))}
    return row
  });
  const {levels,version,retiredTargets}=data.difficulties;
  return JSON.stringify({rows,levels,version,retiredTargets,ref:'842'}).replaceAll('<','\\u003c')
}
const hashes = {}, output = [];
for(const name of ['login','dashboard','hub','editor']){
  const html=read('_templates/'+name+'.html').replace('@@DATA@@',editorData);
  const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)];
  hashes[name]=scripts.map(([,src])=>"'sha256-"+createHash('sha256').update(src).digest('base64')+"'").join(' ')||"'none'";
  output.push('export const '+name+' = '+JSON.stringify(html)+';');
}
const {ids,values}=JSON.parse(read('../../assets/geography/mapwiz-levels.json'));
if(typeof values!=='string'||!/^[012]{842}$/.test(values)) throw new Error('Ugyldig MapWiz-fordeling');
if(!Array.isArray(ids)||ids.length!==values.length||new Set(ids).size!==ids.length)throw new Error('Ugyldige MapWiz-ID-er');
const playable = new Set(['capitals','cities','landmarks','nature','mountains','straits','islands','lakes','seas','deserts','ranges','rivers','states']);
const mask=ids.map(id=>playable.has(JSON.parse(id)[0])?'1':'0').join('');
const ddl=read('migrations/20261225_jb_mapwiz_settings.sql');
output.push('export const scriptHashes = '+JSON.stringify(hashes)+';',
  'export const defaultLevels = '+JSON.stringify(values)+';',
  'export const playableMask = '+JSON.stringify(mask)+';',
  'export const levelsDDL = '+JSON.stringify(ddl)+';');
fs.writeFileSync(path.join(__dirname,'pages.mjs'),output.join('\n')+'\n');
