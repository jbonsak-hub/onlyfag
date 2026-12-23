// Keep earlier links playable when we refine the framing or retire a photo.
import {km,fixedPanorama} from '../gateblikk/places.js?v=3';
import {entries,retired,drawPlaces,estimated,nameOf} from './selection.js';
export {active,theme} from './selection.js';
const previousYaw={"w14":55,"w41":100,"w55":70,"w61":-50,"p5":41,"p22":36,"p23":16,"p210":-7,"s1":0,"s4":0,"s5":0,"s7":0,"s11":0,"s24":0,"s29":0,"s30":0,"s35":0,"s43":0,"s47":0,"s59":0,"s63":0,"s92":0,"s100":0,"s107":0,"s108":0,"s119":0,"s127":0,"s132":0,"s163":0};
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

export function generate(){return drawPlaces(5,read())}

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
// These are the three HD layouts of the reviewed Panoramax hosts. The
// original SD image remains playable if the optional HD upgrade fails.
function highResolution(sd){
  if(sd.includes('/api/pictures/'))return sd.replace('/sd.jpg','/hd.jpg');
  const dir=sd.startsWith('https://panoramax.openstreetmap.fr/')?'/images/':'/permanent/';
  return sd.replace(/\/derivat(?:iv)?es\//,dir).replace('/sd.jpg','.jpg');
}
export async function getPlace(key,signal){
  const [,city,country,lat,lon,direction,,credit,lic,dir,file]=entries.get(key);
  const yaw=location.hash.startsWith('#2.')?(previousYaw[key]??direction):direction;
  const base={key,city:nameOf(entries.get(key)),country,lat,lon,estimated:estimated.has(key),yaw,coverage:coverage[key],author:credit,offset:0,north:false,prev:null,next:null};
  if(key.startsWith('s')||key.startsWith('a')){
    // Keep the start view independent of a potentially slow metadata request.
    const [,,,,,,,,author,code,url,,bearing,hd]=entries.get(key);
    if(url){
      const full=hd||highResolution(url);
      return {...base,source:'Panoramax',author,urls:[url,full],hd:full,
        offset:bearing??0,north:bearing!=null,
        link:'https://api.panoramax.xyz/#focus=pic&pic='+credit,...rights(code)};
    }
    // A retired photo can still appear in an old shared link.
    const photo=await fixedPanorama(credit,city,country,signal);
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
