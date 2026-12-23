// Keep earlier links playable when we refine the framing or retire a photo.
import {catalog as original} from './catalog.js?v=2';
import landmarks from './world/landmarks.js?v=2';
import batch0 from './world/set-1.js';
import batch1 from './world/set-2.js';
import batch2 from './world/set-3.js';
import batch3 from './world/set-4.js';
import batch4 from './world/set-5.js';
import batch5 from './world/set-6.js';
import {km,fixedPanorama} from '../gateblikk/places.js?v=3';
const catalog=original.concat(batch0,batch1,batch2,batch3,batch4,batch5,landmarks);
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
// Older photos predate the scene tags. Keep their published IDs and framing.
const themes = {
  f: 'w7 w11 w36 p22 p32 p253 p320', v: 'w28 w42 w45 w78 w80 p2 p5 p14 p17 p90 p121 p198 p235 p298',
  n: 'p65 p224 p265 p346 w21', r: 'w10 w12 w31 p29 p152', b: 'w8 w19 w60 p34 p201',
  k: 'w2 w5 w14 w16 w18 w25 w35 w40 w41 w43 w52 w55 w61 w65 w88 p6 p7 p8 p10 p18 p23 p24 p27 p38 p39 p73 p95 p132 p197 p210 s7 s35 s127'
};
const legacy=new Map(Object.entries(themes).flatMap(([t,keys])=>keys.split(' ').map(k=>[k,t])));
export const theme=r=>r[11]||legacy.get(r[0])||'u';
function shuffled(items){
  const rows=Array.from(items);
  for(let i=rows.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [rows[i],rows[j]]=[rows[j],rows[i]];
  }
  return rows;
}
function groups(rows,by){
  const grouped=new Map();
  for(const row of rows){
    const key=by(row);
    if(!grouped.has(key))grouped.set(key,[]);
    grouped.get(key).push(row);
  }
  return [...grouped.values()];
}

// Draw countries first. An extensive photo collection must never buy its
// country extra tickets. Within a country use each view before recycling it.
const countries=groups(active,r=>r[2]);
const wide=r=>r[0].startsWith('m')&&!!r[12];
const weight=(row,chosen,nearby,first)=>{
  const continent=chosen.filter(x=>x[6]===row[6]).length;
  const similar=chosen.filter(x=>theme(x)===theme(row)).length;
  const broad=wide(row)&&chosen.filter(wide).length;
  if(continent>=2||first&&continent||broad>=2||similar>=2)return 0;
  let score=(continent ? .24:1)*(similar ? .46:1)*(broad ? .38:1);
  const here=coords(row);
  if(chosen.some(x=>km(here,coords(x))<650))score*=.06;
  if(nearby.some(x=>km(here,x)<180))score*=.12;
  return score;
};

export function generate(){
  const history=read().map(k=>entries.get(k));
  const rank=new Map(history.map((r,i)=>[r[0],i]));
  const recentCountries=new Set(history.slice(0,50).map(r=>r[2]));
  const frequency=new Map();
  for(const r of history.slice(0,175)){
    frequency.set(r[2],1+(frequency.get(r[2])||0));
  }
  const nearby=history.slice(0,20).map(coords);
  // When all views have been used, take the oldest one. A rolling window
  // avoids the predictable tail of a deck dominated by a few countries.
  const candidates=[];
  for(const photos of countries){
    if(recentCountries.has(photos[0][2]))continue;
    const fresh=photos.filter(r=>!rank.has(r[0]));
    if(fresh.length){
      candidates.push(fresh[Math.floor(Math.random()*fresh.length)]);
    }else{
      const oldest=photos.reduce((a,b)=>rank.get(a[0])>rank.get(b[0])?a:b);
      if(rank.get(oldest[0])>=250)candidates.push(oldest);
    }
  }
  const selected=[];
  while(selected.length<5){
    let best=-1,priority=-1;
    for(let i=0;i<candidates.length;i++){
      const repeats=frequency.get(candidates[i][2])||0;
      const score=weight(candidates[i],selected,nearby,!history.length)*.22**repeats;
      if(!score)continue;
      const ticket=score/(-Math.log(1-Math.random())||Number.EPSILON);
      if(ticket>priority){best=i;priority=ticket}
    }
    // Relax scene/continent preferences only if no eligible country fits.
    if(best<0){
      if(!candidates.length)break;
      best=Math.floor(Math.random()*candidates.length);
    }
    selected.push(...candidates.splice(best,1));
  }
  // Also handle a future reduced catalogue or a deliberately small test set.
  if(selected.length<5){
    for(const row of shuffled(active)){
      if(!selected.some(x=>x[2]===row[2]))selected.push(row);
      if(selected.length===5)break;
    }
  }
  return shuffled(selected).map(([key])=>key);
}
function rights(code){
  if(code==='fal')return {license:'Free Art License',licenseURL:'https://artlibre.org/licence/lal/en/'};
  if(code==='by/2.5/in')return {license:'CC BY 2.5 IN',licenseURL:'https://creativecommons.org/licenses/by/2.5/in/'};
  if(code==='pd')return {license:'Public domain',licenseURL:'https://creativecommons.org/publicdomain/mark/1.0/'};
  const free=code==='zero/1.0';
  return {
    license:free?'CC0':'CC '+code.toUpperCase().replaceAll('/',' '),
    licenseURL:'https://creativecommons.org/'+(free?'publicdomain':'licenses')+'/'+code+'/'
  };
}
// Some stitched photos have a blank cap. These are the usable angles
// above and below the horizon, measured on the reviewed photo.
const coverage={mx110303315:[59,38],mx110073179:[47,37],mx134837258:[35,25],
  "a19d2ef":[90,34],
  "a3d2b37":[90,55],
  "a3f2c43":[90,37],
  "a416c2d":[90,25],
  "a444a4b":[90,40],
  "a4a9b48":[90,58],
  "a7c3376":[90,37],
  "a87377b":[90,37],
  "aaf0fd7":[90,37],
  "ab34b79":[90,40],
  "ab4ad07":[90,43],
  "ad1ff14":[90,34],
  "aef7cf5":[90,34],
  "m179659124":[90,49],
  "m182953264":[90,55],
  "m191103496":[90,55],
  "m191112748":[90,56],
  "m199376005":[90,63],
  "m199802388":[90,56],
  "m200785397":[90,55],
  "m201329163":[90,55],
  "m201330446":[90,55],
  "m202287104":[90,54],
  "m202425410":[90,49],
  "m80198111":[31,90],
  "m92613374":[30,90],
  "m97934959":[76,67],
  "ma12":[90,56],
  "ma13":[90,55],
  "ma29":[90,52]};
// Sites identified by the viewpoint in the scene rather than camera EXIF.
const estimated=new Set(['mp195346172','mp49563113','mp3147294','mp116815551','mlsphinx','mlefes','mlstones','mlangkor','mlnotre','mlforbidden','mlcn','mlrushmore','mlcristo']);
export async function getPlace(key,signal){
  const [,city,country,lat,lon,direction,,credit,lic,dir,file]=entries.get(key);
  const yaw=location.hash.startsWith('#2.')?(previousYaw[key]??direction):direction;
  const base={key,city:key==='w65'?'Louvre, Paris':city,country,lat,lon,estimated:estimated.has(key),yaw,coverage:coverage[key],author:credit,offset:0,north:false,prev:null,next:null};
  if(key.startsWith('s')||key.startsWith('a')){
    // Only the exact reviewed UUID is eligible. Use its camera coordinates
    // for scoring, never the city centre used to check the search area.
    const photo=await fixedPanorama(credit,city,country,signal).catch(error=>{
      signal.throwIfAborted();
      if(!key.startsWith('a'))throw error;
      // A metadata outage must not change the round. The catalog contains
      // the verified SD image URL, credit, licence and bearing for this UUID.
      const [,,,,,,,,author,code,url,,bearing]=entries.get(key);
      return {...base,source:'Panoramax',author,urls:[url],
        offset:bearing??0,north:bearing!=null,
        link:'https://api.panoramax.xyz/#focus=pic&pic='+credit,
        ...rights(code)};
    });
    if(km(photo,base)>10)throw Error('Posisjonen til bildet stemmer ikke');
    return {...photo,key,yaw,coverage:coverage[key]};
  }
  if(key.startsWith('p')){
    const preview='https://cdn.polyhaven.com/asset_img/primary/'+file+'.png?width=2048&height=1024&format=webp';
    const hd='https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/'+file+'.jpg';
    return {...base,source:'Poly Haven',link:'https://polyhaven.com/a/'+file,
      license:'CC0',licenseURL:'https://creativecommons.org/publicdomain/zero/1.0/',
      urls:[preview,hd],hd};
  }
  const [ratio,loop]=entries.get(key).slice(12);
  if(ratio)base.panorama={ratio,loop:!!loop};
  const f=encodeURIComponent(file);
  const root='https://upload.wikimedia.org/wikipedia/commons/';
  const thumb=w=>root+'thumb/'+dir+'/'+f+'/'+w+'px-'+f;
  const original=root+dir+'/'+f;
  const full=['w61','w64'].includes(key)?original:thumb(3840);
  return {...base,source:'Wikimedia Commons',link:'https://commons.wikimedia.org/wiki/File:'+f,
    ...rights(lic),
    urls:base.panorama?[thumb(1920),full,thumb(1280)]:[thumb(1920),full,thumb(1280),thumb(500)],hd:full};
}
