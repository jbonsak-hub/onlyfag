// Keep earlier links playable when we refine the framing or retire a photo.
import {catalog} from './catalog.js?v=2';
import {km,fixedPanorama} from '../gateblikk/places.js?v=3';
const entries=new Map(catalog.map(row=>[row[0],row]));
const retired=new Set(["s3","s6","s14","s17","s83","s157","w51","w44"]);
const previousYaw={"w14":55,"w41":100,"w55":70,"w61":-50,"p5":41,"p22":36,"p23":16,"p210":-7,"s1":0,"s4":0,"s5":0,"s7":0,"s11":0,"s24":0,"s29":0,"s30":0,"s35":0,"s43":0,"s47":0,"s59":0,"s63":0,"s92":0,"s100":0,"s107":0,"s108":0,"s119":0,"s127":0,"s132":0,"s163":0};
export const active=catalog.filter(r=>!retired.has(r[0]));
const historyKey='onlyfag:gateblikk360:v1';
const read=()=>{
  try {
    const h=JSON.parse(localStorage.getItem(historyKey));
    if(Array.isArray(h))return [...new Set(h.filter(id=>entries.has(id)&&!retired.has(id)))];
  }catch{}
  return [];
};
export function remember(key){
  try{localStorage.setItem(historyKey,JSON.stringify([key,...read().filter(k=>key!==k)]))}catch{}
}
export const encodeGame=keys=>'#3.'+keys.join('.');
export function parseGame(hash){
  const [prefix,...keys]=hash.split('.');
  return (prefix==='#2'||prefix==='#3')&&keys.length===5&&new Set(keys).size===5&&keys.every(k=>entries.has(k)&&(prefix==='#2'||!retired.has(k)))?keys:null;
}
const coords=([,,,lat,lon])=>({lat,lon});
// Balance regions across the entire sequence, so later rounds do not
// consist only of photos from the best-covered part of the world.
const landmark=new Set('w2 w5 w10 w12 w18 w19 w28 w35 w36 w43 w52 w61 w65 p6 p7 p14 p17 p18 p23 p24 p38 p39 p73 p90 p95 p132 p197 p198 p210 p253 s7 s35 s127 w48 w70 w74 w88 w96'.split(' '));
export function generate(){
  const recent=read(), selected=[];
  const pool=active.filter(r=>!recent.includes(r[0]));
  // When every photo has been seen, select from the oldest fifth.
  const oldest=recent.slice(-Math.ceil(active.length/5));
  const reserve=oldest.map(id=>entries.get(id));
  while(selected.length<5){
    const i=selected.length;
    const pending=pool.length?pool:reserve;
    const regions=new Map(),countries=new Map();
    for(const r of pending){
      regions.set(r[6],(regions.get(r[6])||0)+1);
      countries.set(r[2],(countries.get(r[2])||0)+1);
    }
    const pickEurope=regions.get('EU')>pending.length*(i<2 ? .25 : .6);
    const previousLandmark=selected.some(r=>landmark.has(r[0]));
    const pickLandmark=!previousLandmark&&i>=2;
    const priority=r=>{
      const near=selected.some(x=>km(coords(x),coords(r))<320);
      const sameCountry=selected.some(x=>x[2]===r[2]);
      const sameRegion=selected.filter(x=>x[6]===r[6]).length;
      const nearby=recent.slice(0,10).some(k=>km(coords(entries.get(k)),coords(r))<100);
      const unwanted=pickEurope?r[6]!=='EU':r[6]==='EU';
      const preferLandmark=landmark.has(r[0])?(previousLandmark?5:pickLandmark?-14:0):0;
      const required=pool.length&&countries.get(r[2])>Math.ceil((pool.length+i)/5)-1;
      return near*90+sameCountry*80+nearby*35+unwanted*24+
        (r[6]!=='EU'?sameRegion*13:0)+preferLandmark-countries.get(r[2])*.35+
        Math.random()*18-(required?55:0);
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
  const [,city,country,lat,lon,direction,,credit,lic,dir,file]=entries.get(key);
  const yaw=location.hash.startsWith('#2.')?(previousYaw[key]??direction):direction;
  const base={key,city,country,lat,lon,yaw,author:credit,offset:0,north:false,prev:null,next:null};
  if(key.startsWith('s')){
    // Only the exact reviewed UUID is eligible. Use its camera coordinates
    // for scoring, never the city centre used to check the search area.
    const photo=await fixedPanorama(credit,city,country,signal);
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
