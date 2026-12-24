import {fuels,layers,layerById} from './layers.js';
import {palette,fmt,keyText} from './ui.js';
export {init,series,sourceMix,values,allYears,countries,byName,amount,leader,scaleFor,powerColors};
const countries={},byName=[],series={};
const powerColors=Object.fromEntries(Object.entries(fuels).map(([k,[name,c]])=>[k,c]));
function init(geo,packed,potential){
 for(const {id,properties:{name}} of geo.objects.countries.geometries)countries[id]=name;
 for(const [id,name] of Object.entries(countries))byName.push({id,name,key:keyText(name+' '+id)});
 byName.sort((a,b)=>a.name.localeCompare(b.name,'nb'));
 countries.WLD='Verden';
 for(const [id,[codes,years]] of Object.entries(packed)){
   const cc=codes.match(/.../g);series[id]={};
   for(const [y,raw] of Object.entries(years)){
    const a=series[id][y]={};
    raw.split(',').forEach((v,i)=>{if(v!=='')a[cc[i]]=+v})
   }
 }
 for(let l of potential){
   Object.assign(l,{group:0,section:'Naturgitt potensial',theme:l.id==='solressurs'?'gold':'blue',scale:1});
   layers.push(l);layerById[l.id]=l
 }
}
const lookup=id=>id==='mix'?'electricity_generation':id;
function allYears(l){return l.values?[l.year]:Object.keys(series[lookup(l.id)]).map(Number)}
function sourceMix(c,y){
 const gen=series.electricity_generation[y]?.[c];
 if(!gen||gen<=0)return [];
 return Object.entries(fuels).map(([id,[name,color]])=>{
  const n=series[id+'_electricity'][y]?.[c];return {id,name,color,value:n,share:n/gen*100}
 }).filter(x=>x.value>0).sort((a,b)=>b.value-a.value);
}
function leader(c,y){const m=sourceMix(c,y);if(!m.length)return;
 if(m.length>1&&m[0].value===m[1].value)return {id:'tie',name:'Delt førsteplass',color:'#869b9a',share:m[0].share};
 return m[0]
}
function values(l,y,res){return l.values?(res?{...l.reserves,WLD:l.reserveWorld}:{...l.values,WLD:l.world}):series[lookup(l.id)][y]||{}}
function amount(l,y,res,c){
 const v=values(l,y,res)[c];
 return v==null?undefined:v/(l.scale||1)
}
function scaleFor(l,y,res){
 let mix=l.id==='mix',vs=values(l,y,res),list=Object.entries(vs).filter(([id,v])=>id!=='WLD'&&v!=null).map(([id,v])=>({id,value:v/(l.scale||1)})).sort((a,b)=>b.value-a.value);
 let top={},pal=mix?{}:palette(l,list.map(d=>d.value));
 if(mix)for(const {id} of list)top[id]=leader(id,y);
 const color=id=>(mix?top[id]?.color:vs[id]!=null?pal.scale(vs[id]/(l.scale||1)):null)||'#d4dfdd';
 const text=id=>{
  if(mix&&id!=='WLD')return top[id]?top[id].name+' · '+fmt(top[id].share)+' %':'Mangler tall';
  if(vs[id]==null)return 'Mangler tall';
  return fmt(vs[id]/(l.scale||1))+' '+(mix?'TWh':l.unit)
 };
 return {color,text,list,top,pal};
}
