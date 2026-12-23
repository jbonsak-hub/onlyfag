// Keys and directions are permanent, even when an image leaves the active pool.
import {catalog} from './catalog.js?v=1';
import {km,fixedPanorama} from '../gateblikk/places.js?v=3';
const entries=new Map(catalog.map(row=>[row[0],row]));
const historyKey='onlyfag:gateblikk360:v1';
const read=()=>{
  try {
    const h=JSON.parse(localStorage.getItem(historyKey));
    if(Array.isArray(h))return [...new Set(h.filter(id=>entries.has(id)))];
  }catch{}
  return [];
};
export function remember(key){
  try{localStorage.setItem(historyKey,JSON.stringify([key,...read().filter(k=>key!==k)]))}catch{}
}
export const encodeGame=keys=>'#2.'+keys.join('.');
export function parseGame(hash){
  const [prefix,...keys]=hash.split('.');
  return prefix==='#2'&&keys.length===5&&new Set(keys).size===5&&keys.every(k=>entries.has(k))?keys:null;
}
const coords=([,,,lat,lon])=>({lat,lon});
// Balance regions across the entire sequence, so later rounds do not
// consist only of photos from the best-covered part of the world.
const landmark=new Set('w2 w5 w10 w12 w18 w19 w28 w35 w36 w43 w52 w61 w65 p6 p7 p14 p17 p18 p23 p24 p38 p39 p73 p90 p95 p132 p197 p198 p210 p253 s3 s7 s35 s127'.split(' '));
export function generate(){
  const recent=read(), selected=[];
  const pool=catalog.filter(r=>!recent.includes(r[0]));
  // When every photo has been seen, select from the oldest fifth.
  const oldest=recent.slice(-Math.ceil(catalog.length/5));
  const reserve=oldest.map(id=>entries.get(id));
  while(selected.length<5){
    const i=selected.length;
    const pending=pool.length?pool:reserve;
    const regions=new Map(),countries=new Map();
    for(const r of pending){
      regions.set(r[6],(regions.get(r[6])||0)+1);
      countries.set(r[2],(countries.get(r[2])||0)+1);
    }
    const pickLarge=regions.get('EU')>pending.length*(i<2 ? .25 : .6);
    const pickLandmark=!selected.some(r=>landmark.has(r[0]))&&i>=2;
    const priority=r=>{
      const near=selected.some(x=>km(coords(x),coords(r))<320);
      const sameCountry=selected.some(x=>x[2]===r[2]);
      const sameRegion=selected.filter(x=>x[6]===r[6]).length;
      const nearby=recent.slice(0,10).some(k=>km(coords(entries.get(k)),coords(r))<100);
      const unwanted=pickLarge?r[6]!=='EU':r[6]==='EU';
      const previousLandmark=selected.some(x=>landmark.has(x[0]));
      const preferLandmark=landmark.has(r[0])?(previousLandmark?5:pickLandmark?-14:0):0;
      return near*90+sameCountry*80+nearby*35+unwanted*24+
        (r[6]!=='EU'?sameRegion*12:0)+preferLandmark-countries.get(r[2])*.35+Math.random()*18;
    };
    const ranked=pending.map(r=>[priority(r),r]).sort((a,b)=>a[0]-b[0]);
    const row=ranked[0][1];
    pending.splice(pending.indexOf(row),1);
    selected.push(row);
  }
  for(let i=selected.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [selected[i],selected[j]]=[selected[j],selected[i]];
  }
  return selected.map(([key])=>key);
}
export async function getPlace(key,signal){
  const [id,city,country,lat,lon,yaw,region,author,lic,dir,file]=entries.get(key);
  const base={key,city,country,lat,lon,yaw,author,offset:0,north:false,prev:null,next:null};
  if(key.startsWith('s')){
    // Only the exact reviewed UUID is eligible. Use its camera coordinates
    // for scoring, never the city centre used to check the search area.
    const photo=await fixedPanorama(author,city,country,signal);
    if(km(photo,base)>10)throw Error('Posisjonen til bildet stemmer ikke');
    return {...photo,key,yaw};
  }
  if(key.startsWith('p')){
    const preview='https://cdn.polyhaven.com/asset_img/primary/'+file+'.png?width=2048&height=1024&format=webp';
    const hd='https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/'+file+'.jpg';
    return {...base,source:'Poly Haven',link:'https://polyhaven.com/a/'+file,
      license:'CC0',licenseURL:'https://creativecommons.org/publicdomain/zero/1.0/',
      urls:[preview,hd],hd};
  }
  const f=encodeURIComponent(file);
  const root='https://upload.wikimedia.org/wikipedia/commons/';
  const thumb=w=>root+'thumb/'+dir+'/'+f+'/'+w+'px-'+f;
  const original=root+dir+'/'+f;
  const full=['w61','w64'].includes(key)?original:thumb(3840);
  return {...base,source:'Wikimedia Commons',link:'https://commons.wikimedia.org/wiki/File:'+f,
    license:lic==='zero/1.0'?'CC0':'CC '+lic.toUpperCase().replace('/',' '),
    licenseURL:'https://creativecommons.org/'+(lic==='zero/1.0'?'publicdomain':'licenses')+'/'+lic+'/',
    urls:[thumb(1920),full,thumb(1280)],hd:full};
}
