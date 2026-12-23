// Entries are append-only. Version 1 links use the position in these lists.
// Search windows are for finding a photo only. The camera GPS fixes the answer.
export const windows=[
  ['Paris','Frankrike',48.855,2.348],['Amsterdam','Nederland',52.368,4.9],
  ['Toronto','Canada',43.655,-79.398],['Des Moines','USA',41.59,-93.621],
  ['Taipei','Taiwan',25.045,121.533],['Cuenca','Ecuador',-2.897,-79.005],
  ['İstanbul','Tyrkia',41.034,28.978],['Zürich','Sveits',47.374,8.537],
  ['Madison','USA',43.073,-89.393],['Kansas City','USA',39.099,-94.58],
  ['Bergen','Norge',60.388,5.325],['Berlin','Tyskland',52.515,13.387],
  ['Roma','Italia',41.894,12.487],['Brussel','Belgia',50.847,4.351],
  ['Lisboa','Portugal',38.72,-9.143],['Tunis','Tunisia',36.807,10.18],
  ['Dakar','Senegal',14.706,-17.461],['Kappstaden','Sør-Afrika',-33.922,18.422],
  ['Sydney','Australia',-33.875,151.205],['Melbourne','Australia',-37.818,144.962],
  ['Buenos Aires','Argentina',-34.604,-58.397],['Montevideo','Uruguay',-34.899,-56.168],
  ['Tokyo','Japan',35.683,139.765],['Bangkok','Thailand',13.747,100.525],
  ['Reykjavík','Island',64.14,-21.925],['Oslo','Norge',59.914,10.755],
  ['Montréal','Canada',45.517,-73.574],['Omaha','USA',41.26,-95.952],
  ['São Paulo','Brasil',-23.554,-46.641],['Kuala Lumpur','Malaysia',3.152,101.7],
  ['Nairobi','Kenya',-1.282,36.829],['Wellington','New Zealand',-41.291,174.778],
  ['New York','USA',40.74,-73.991],['Stockholm','Sverige',59.33,18.065],
  ['Praha','Tsjekkia',50.084,14.427],['Barcelona','Spania',41.398,2.169],
  ['Auckland','New Zealand',-36.851,174.769],['Taipei','Taiwan',25.072,121.584],
  ['Paris','Frankrike',48.879,2.365],['Amsterdam','Nederland',52.357,4.868]
];
// Location, country, latitude, longitude, creator, Creative Commons licence,
// file path in Wikimedia Commons and preferred initial rotation (not north).
const br=(id,dir,lat,lon)=>['Santa Helena de Goiás','Brasil',lat,lon,'Túllio F','by-sa/4.0',dir,'Roads_photos_360_in_Santa_Helena_de_Goiás_'+id+'.jpg',0];
const photos=[
  br(93,'4/44',-17.815006,-50.614665),br(94,'c/c1',-17.814868,-50.614576),
  br(95,'6/6b',-17.814733,-50.614490),br(96,'8/86',-17.814611,-50.614413),br(97,'8/81',-17.814494,-50.614339),
  ['Mexico by','Mexico',19.434121,-99.140902,'ProtoplasmaKid','by-sa/4.0','7/7d','Panorama_esférico_de_Eje_Central_y_Avenida_Madero.jpg',0],
  ['Bethesda','USA',38.981090,-77.095042,'G. Edward Johnson','by/4.0','0/0a','Bethesda_Ave_and_Woodmont_Ave_Bethesda_MD_2025-07-27_10-21-08_1.jpg',0],
  ['Hobart','Australia',-42.885,147.331389,'Roger / Flickr','by/2.0','6/60','School_Climate_Strike_360_(46702556255).jpg',0],
  ['Beijing','Kina',40.046852,116.414728,'Cicero101 / Mapillary','by-sa/4.0','4/4a','Mapillary_(Cicero101)_2025-05-28_04H28M51S000_(680091904808405_at_XTC9dhJDkEaFH7geBL1S4K)_taken_with_360camera_equirectangular.jpg',0],
  ['Kasuga','Japan',33.538038,130.45055,'AsPJT','zero/1.0','4/46','Fukuoka-shi_Nakoku,_Top_360-degree.jpg',0],
  ['Kappstaden','Sør-Afrika',-34.187588,18.421976,'Greg Zaal og Rico Cilliers / Poly Haven','zero/1.0','a/a9','Red_hill_straight_–_Panorama_(Greg_Zaal_and_Rico_Cilliers_via_Poly_Haven).jpg',0],
  ['Simon’s Town','Sør-Afrika',-34.223141,18.465978,'Greg Zaal / Poly Haven','zero/1.0','c/c7','Simons_town_road_–_Panorama_(Greg_Zaal_via_Poly_Haven).jpg',0],
  ['London','Storbritannia',51.526655,-.056465,'Andreas Mischok / Poly Haven','zero/1.0','0/0c','Urban_street_02_–_Panorama_(Andreas_Mischok_via_Poly_Haven).jpg',0],
  ['Benejúzar','Spania',38.078198,-.838168,'Abelardo Lopez-Palacios','by-sa/4.0','2/22','Benejúzar_3_-_Esferofoto_en_Plaza_de_España.jpg',0],
  ['København','Danmark',55.682227,12.574180,'Stig Nygaard','by/2.0','c/c4','Kultorvet_360°.jpg',0],
  ['Mariana','Brasil',-20.37348,-43.420054,'Túllio F','by-sa/4.0','7/78','Conjunto_arquitetônico_e_urbanístico_de_Mariana_(360_View)_193.jpg',0],
  ['Santa Fe','Argentina',-31.63605,-60.7014,'TitiNicola','by-sa/4.0','5/5a','Festejos_en_Santa_Fe_por_la_clasificación_de_Argentina_a_la_final_del_mundial_de_Qatar_2022_-_360°_01.jpg',0],
  ['Podgorica','Montenegro',42.465097,19.297532,'brackone / Mapillary','by-sa/4.0','a/a9','Mapillary_(1712955395970474,_GFyU45gBVwra89d1ONSD7u)_(brackone)_2025-05-04_14H57M25S000.jpg',0],
  ['Podgorica','Montenegro',42.464932,19.297955,'brackone / Mapillary','by-sa/4.0','4/44','Mapillary_(1196437182263833,_GFyU45gBVwra89d1ONSD7u)_(brackone)_2025-05-04_14H57M31S000.jpg',0],
  ['London','Storbritannia',51.500759,-.12121,'Domob','by-sa/4.0','6/6f','Westminster_Bridge_panosphere_20250522.jpg',0],
  ['Paris','Frankrike',48.861689,2.333418,'Daniel Kraft','by-sa/3.0','d/d6','Louvre_panosphere_20200303.jpg',0],
  ['Madrid','Spania',40.411042,-3.682441,'G. Edward Johnson','by/4.0','8/81','360_panorama_Fountain_of_the_Fallen_Angel_Madrid_2026-08-15_05-06-50_1.jpg',0]
];
function commons(i){
  const [city,country,lat,lon,author,lic,dir,file,offset]=photos[i], f=encodeURIComponent(file);
  const base='https://upload.wikimedia.org/wikipedia/commons/';
  const thumb=n=>base+'thumb/'+dir+'/'+f+'/'+n+'px-'+f;
  const original=base+dir+'/'+f;
  const full=[14,17,18].includes(i)?original:thumb(3840);
  const range=i<5?[0,4]:[17,18].includes(i)?[17,18]:[i,i];
  return {key:'w'+i,city,country,lat,lon,author,license:lic==='zero/1.0'?'CC0':'CC '+lic.toUpperCase().replace('/',' '),
    licenseURL:'https://creativecommons.org/'+(lic==='zero/1.0'?'publicdomain':'licenses')+'/'+lic+'/',
    source:'Wikimedia Commons',link:'https://commons.wikimedia.org/wiki/File:'+f,
    urls:[full,thumb(1920),thumb(1280)],offset,prev:i>range[0]?'w'+(i-1):null,next:i<range[1]?'w'+(i+1):null};
}

const api='https://api.panoramax.xyz/api/search?';
const idPattern=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const keyParts=k=>/^p(\d+)_([0-9a-f-]{36})$/.exec(k);
const secure=s=>typeof s==='string' && /^https:\/\//.test(s);
function validKey(k){
  const p=keyParts(k);
  return p?!!windows[p[1]]&&idPattern.test(p[2]):/^w\d+$/.test(k)&&!!photos[k.slice(1)];
}
export function encodeGame(keys) {
  return '#1.'+keys.join('.');
}
export function parseGame(hash) {
  const [version,...keys]=hash.slice(1).split('.');
  return version==='1'&&keys.length===5&&keys.every(validKey)&&new Set(keys).size===5?keys:null;
}
const rad=Math.PI/180;
export function km(a,b){
  const h=Math.sin((b.lat-a.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lon-a.lon)*rad/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(h,1)));
}
export const points=d=>Math.round(100*Math.exp(-Math.max(0,d-10)/2050));
const cache=new Map();
function feature(f,idx,location=windows[idx]){
  const p=f?.properties,c=f?.geometry?.coordinates;
  if(!p||p['pers:interior_orientation']?.field_of_view!==360||!idPattern.test(f.id)||
    !/^(?:CC-BY(-SA)?-[234]\.0|CC0-1\.0)$/.test(p.license)||!c?.slice(0,2).every(Number.isFinite)||
    !secure(f.assets?.sd?.href)||!p['geovisio:producer'])return null;
  const [city,country]=location;
  const neighbour=rel=>{
    if(idx==null)return null;
    const l=f.links.find(l=>l.rel===rel);
    const id=l?.id||l?.href?.split('?')[0].split('/').pop();
    return idPattern.test(id)?'p'+idx+'_'+id:null;
  };
  const key='p'+idx+'_'+f.id;
  const lic=p.license.slice(3).toLowerCase().replace(/-(\d\.0)$/,'/$1');
  const photo={key,city,country,lon:c[0],lat:c[1],offset:p['view:azimuth']??0,north:Number.isFinite(p['view:azimuth']),
    prev:neighbour('prev'),next:neighbour('next'),source:'Panoramax',
    urls:[f.assets.sd.href,f.assets.hd?.href].filter(secure),hd:secure(f.assets.hd?.href)?f.assets.hd.href:null,
    author:p['geovisio:producer'],license:p.license.replace('CC-','CC ').replace(/-(\d\.0)$/,' $1'),
    licenseURL:'https://creativecommons.org/'+(p.license==='CC0-1.0'?'publicdomain/zero/1.0':'licenses/'+lic)+'/',
    link:'https://api.panoramax.xyz/#focus=pic&pic='+f.id};
  if(idx!=null)cache.set(key,photo);
  return photo;
}
async function search(query,signal){
  const res=await fetch(api+query,{signal:AbortSignal.any([signal,AbortSignal.timeout(6500)])});
  if(!res.ok)throw Error('Klarte ikke å hente gaten');
  return (await res.json()).features;
}
export async function fixedPanorama(id,city,country,signal){
  if(!idPattern.test(id))throw Error('Ukjent bilde');
  const f=(await search('ids='+id,signal)).find(f=>f.id===id);
  const photo=feature(f,null,[city,country]);
  if(!photo)throw Error('Bildet er ikke tilgjengelig');
  return photo;
}
export async function getPlace(key,signal){
  if(!validKey(key))throw Error('Ukjent bilde');
  if(key[0]==='w')return commons(Number(key.slice(1)));
  if(cache.has(key))return cache.get(key);
  const [,idx,id]=keyParts(key);
  const f=(await search('ids='+id,signal)).find(f=>f.id===id);
  const result=feature(f,Number(idx));
  if(!result)throw Error('Bildet er ikke tilgjengelig');
  return result;
}
function shuffle(values){
  const v=values.slice();
  for(let i=v.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [v[i],v[j]]=[v[j],v[i]];
  }
  return v;
}
async function route(index,signal){
  const [,,lat,lon]=windows[index];
  const x=lon+(Math.random()-.5)*.023,y=lat+(Math.random()-.5)*.018;
  const box=[x-.016,y-.014,x+.016,y+.014].map(n=>n.toFixed(5)).join(',');
  const items=await search('bbox='+box+'&filter=field_of_view%3D360&limit=8',signal);
  for(const item of shuffle(items)){
    const p=feature(item,index);
    if(p?.prev&&p.next&&km(p,{lat,lon})<5)return p.key;
  }
}
// Use a different part of the world for each stop. An unavailable provider
// may be replaced only while creating a new game, never inside a shared one.
const pools=[
  [[0,1,7,11,12,13,14,10,24,25,33,34,35,38,39],[0,1,38,39],[12,13,14,17,19,20,21]],
  [[2,3,8,9,26,27,32],[2,3,8],[5,6]],
  [[4,6,22,23,29,37],[4,37],[8,9]],
  [[5,20,21,28],[5],[2,15,16]],
  [[15,16,17,18,19,30,31,36],[],[7,10,11]]
];
const recentKey='gateblikk:history:1';
function historyList(){
  try{
    const stored=JSON.parse(localStorage.getItem(recentKey)||'[]');
    return Array.isArray(stored)?stored.filter(k=>typeof k==='string'&&validKey(k)):[];
  }catch{return []}
}
export function remember(key){
  try{localStorage.setItem(recentKey,JSON.stringify([...new Set([key,...historyList()])].slice(0,15)))}catch{}
}
export function generate(signal) {
  const recent=historyList(),order=shuffle([0,1,2,3,4]);
  const recentCities=recent.map(k=>k[0]==='w'?photos[k.slice(1)][0]:windows[keyParts(k)[1]][0]);
  // Prefer a continuous street at the first stop. Rotate cities even when
  // a provider has thousands of alternative pictures of the same city.
  const available=n=>!recentCities.slice(0,5).includes(windows[n][0]);
  const first=order.findIndex(g=>pools[g][1].some(available));
  const pos=first<0?order.findIndex(g=>g!==4):first;
  [order[0],order[pos]]=[order[pos],order[0]];
  return order.map(async (group,i)=>{
    const [all,core,alternates]=pools[group];
    const orderByCity=(arr,source=windows)=>{
      const penalty=k=>{const j=recentCities.indexOf(source[k][0]);return j===-1?0:16-j};
      return shuffle(arr).sort((a,b)=>penalty(a)-penalty(b));
    };
    const main=orderByCity(core);
    const other=orderByCity(all.filter(available));
    const candidates=i===0?[main[0]]:[other[0],main.find(available)??other[1]].filter(n=>n!=null);
    if(i>0)await new Promise(done=>setTimeout(done,220*i));
    for(const n of new Set(candidates)){
      signal.throwIfAborted();
      try{
        const key=await route(n,signal);
        if(key&&!recent.includes(key))return key;
      }catch{signal.throwIfAborted()}
    }
    return 'w'+orderByCity(alternates,photos)[0];
  });
}
