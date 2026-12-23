// Keep earlier links playable when we refine the framing or retire a photo.
import {catalog as original} from './catalog.js?v=2';
import batch0 from './world/set-1.js';
import batch1 from './world/set-2.js';
import batch2 from './world/set-3.js';
import batch3 from './world/set-4.js';
import batch4 from './world/set-5.js';
import batch5 from './world/set-6.js';
import {km,fixedPanorama} from '../gateblikk/places.js?v=3';
const catalog=original.concat(batch0,batch1,batch2,batch3,batch4,batch5);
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

// Systematic sampling: give each territory an interval proportional to its
// remaining photos and take equally spaced points. Tiny pools last through
// the sequence, while larger pools cannot dominate a single game.
function draw(pool,count,prior,recent){
  const regions=groups(pool,r=>r[6]).map(rows=>groups(rows,r=>r[2]));
  const stride=pool.length/count;
  // Reserve a proportional share for common scenes too. Otherwise, rare
  // landscapes all get used up early and the last games are all roads.
  const targets=groups(pool,theme).filter(g=>g.length>=stride)
    .map(g=>[theme(g[0]),Math.floor(g.length/stride+Math.random())]);
  let best,lowest=Infinity;
  for(let tryNo=0;tryNo<18;tryNo++){
    const chosen=[...prior];
    let penalty=0,at=Math.random()*stride;
    for(const region of shuffled(regions)){
      for(const photos of shuffled(region)){
        while(at<photos.length&&chosen.length<prior.length+count){
          const r=photos[Math.floor(at)];
          for(const x of chosen){
            if(x[2]===r[2])penalty+=100;
            if(km(coords(x),coords(r))<450)penalty+=18;
          }
          const repeats=chosen.filter(x=>theme(r)===theme(x)).length;
          if(repeats>=2)penalty+=20;
          penalty+=recent.some(x=>km(coords(x),coords(r))<160)?8:0;
          chosen.push(r);
          at+=stride;
        }
        at-=photos.length;
      }
    }
    for(const [t,n] of targets){
      penalty+=Math.abs(chosen.filter(row=>theme(row)===t).length-n)*4;
    }
    const variety=new Set(chosen.map(theme)).size;
    penalty+=Math.max(0,Math.min(4,chosen.length)-variety)*3;
    const continents=new Set(chosen.map(r=>r[6])).size;
    penalty+=Math.max(0,Math.min(3,chosen.length)-continents)*16;
    if(chosen.length===prior.length+count&&penalty<lowest){
      best=chosen;lowest=penalty;
      if(!penalty)break;
    }
  }
  return best||prior.concat(shuffled(pool).slice(0,count));
}

export function generate(){
  const history=read(),seen=new Set(history);
  const pool=active.filter(r=>!seen.has(r[0]));
  const recent=history.slice(0,15).map(k=>entries.get(k));
  // Start with five continents and repeat this format every ten games.
  // Weight by supply so even the smallest region lasts for many games.
  let candidates=pool;
  if(history.length%50<5&&pool.length>=100){
    const regions=groups(pool,r=>r[6]).map(rows=>({
      rows,order:Math.random()**(1/rows.length)
    })).sort((a,b)=>b.order-a.order).slice(0,5);
    if(regions.length===5){
      const size=Math.min(...regions.map(g=>g.rows.length));
      candidates=regions.flatMap(g=>shuffled(g.rows).slice(0,size));
    }
  }
  let selected=pool.length<=5?pool:draw(candidates,5,[],recent);
  if(selected.length<5){
    const oldest=history.slice(-Math.ceil(active.length/5)).map(id=>entries.get(id));
    selected=draw(oldest,5-selected.length,selected,recent);
  }
  return shuffled(selected).map(([key])=>key);
}
function rights(code){
  const free=code==='zero/1.0';
  return {
    license:free?'CC0':'CC '+code.toUpperCase().replaceAll('/',' '),
    licenseURL:'https://creativecommons.org/'+(free?'publicdomain':'licenses')+'/'+code+'/'
  };
}
// Some stitched photos have a blank cap. These are the usable angles
// above and below the horizon, measured on the reviewed photo.
const coverage={"a19d2ef":[90,34],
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
export async function getPlace(key,signal){
  const [,city,country,lat,lon,direction,,credit,lic,dir,file]=entries.get(key);
  const yaw=location.hash.startsWith('#2.')?(previousYaw[key]??direction):direction;
  const base={key,city,country,lat,lon,yaw,coverage:coverage[key],author:credit,offset:0,north:false,prev:null,next:null};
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
  const f=encodeURIComponent(file);
  const root='https://upload.wikimedia.org/wikipedia/commons/';
  const thumb=w=>root+'thumb/'+dir+'/'+f+'/'+w+'px-'+f;
  const original=root+dir+'/'+f;
  const full=['w61','w64'].includes(key)?original:thumb(3840);
  return {...base,source:'Wikimedia Commons',link:'https://commons.wikimedia.org/wiki/File:'+f,
    ...rights(lic),
    urls:[thumb(1920),full,thumb(1280),thumb(500)],hd:full};
}
