import {catalog as original} from './catalog.js?v=2';
import cameras from './world/cameras.js';
import landmarks from './world/landmarks.js?v=3';
import batch0 from './world/set-1.js';
import batch1 from './world/set-2.js';
import batch2 from './world/set-3.js';
import batch3 from './world/set-4.js';
import batch4 from './world/set-5.js';
import batch5 from './world/set-6.js';
// Replace the first-generation Panoramax search centres with the actual
// camera locations. Both the quiz server and the player read the same rows.
const catalog=original.map(row=>{
  const camera=cameras[row[0]];
  if(!camera)return row;
  const [lat,lon,author,license,sd,bearing,hd]=camera;
  return [...row.slice(0,3),lat,lon,...row.slice(5,8),author,license,sd,row[11],bearing,hd];
}).concat(batch0,batch1,batch2,batch3,batch4,batch5,landmarks);
export const entries=new Map(catalog.map(row=>[row[0],row]));
export const retired=new Set(["s3","s6","s14","s17","s83","s157","w51","w44"]);
export const active=catalog.filter(r=>!retired.has(r[0]));
// Older photos predate the scene tags. Keep their published IDs and framing.
const themes = {
  f: 'w7 w11 w36 p22 p32 p253 p320', v: 'w28 w42 w45 w78 w80 p2 p5 p14 p17 p90 p121 p198 p235 p298',
  n: 'p65 p224 p265 p346 w21', r: 'w10 w12 w31 p29 p152', b: 'w8 w19 w60 p34 p201',
  k: 'w2 w5 w14 w16 w18 w25 w35 w40 w41 w43 w52 w55 w61 w65 w88 p6 p7 p8 p10 p18 p23 p24 p27 p38 p39 p73 p95 p132 p197 p210 s7 s35 s127'
};
const legacy=new Map(Object.entries(themes).flatMap(([t,keys])=>keys.split(' ').map(k=>[k,t])));
export const theme=r=>r[11]||legacy.get(r[0])||'u';

export const heritage=new Set('mlathens mlangkor mlbagan mlchichen p7 mldelphi mlefes mp30666363 ml185936502 mlbel mlpers mp108350131 mlpompeii mlstones mltikal mltroy mlthames mlberlin mp77013428 mlcn mlparis mlmidtown ml180149742 mlcristo mlrushmore mlsphinx mlalhambra mlforbidden mlwhitehouse mlhagia mlsagrada w65 mlnotre mlmoscow mltaj mlversailles mlgolden'.split(' '));
export const nature=new Set('mp54526861 w28 mlniagara mf71274322 mlvalley mlcanyon mlokavango a6fd8f7 mp182102817 mf121086914 mp84651731 mlrum mlyellow mlyosemite'.split(' '));

// Additional distinct views, including the Great Wall, Table Mountain,
// Piazza San Marco, Abu Simbel, the Mekong Delta and the Darvaza crater.
export const featured=new Set([...heritage,...nature,
  ...('w2 w14 w16 w18 w36 w61 w66 p6 p8 p17 p18 p23 p39 p90 p95 p253 p320 p346 m135242873 '+
    'm146393414 ma18 ma24 ma26 m146033080 mf1525740 mf88717541 mf93734381 mf2493208 '+
    'mx198600138 mx110303315 mlteotihuacan mp19194455 mp53883042 mp54243029 mp78307371 '+
    'mp105367911 mp183278268 mp22536034 mp27628434 mp35462632 mp58581712 mp87424168 '+
    'mp40106687 mp56564118 mp33041499').split(' ')]);

// Sites identified by the viewpoint in the scene rather than camera EXIF.
export const estimated=new Set(['mp195346172','mp49563113','mp3147294','mp116815551','mlsphinx','mlefes','mlstones','mlangkor','mlnotre','mlforbidden','mlcn','mlrushmore','mlcristo']);
export const nameOf=r=>r[0]==='w65'?'Louvre, Paris':r[0]==='a6fd8f7'?'Pampas, sør for Pehuajó':r[1];

const countries=new Map(), places=new Map();
for(const r of active){
  const [id,,label,lat,lon]=r;
  const country=label==='Myanmar (Burma)'?'Myanmar':label;
  const parallel=lat*Math.PI/180, meridian=lon*Math.PI/180;
  const place={id,country,area:r[6],scene:theme(r),wide:id.startsWith('m')&&!!r[12],
    x:Math.cos(parallel)*Math.cos(meridian), y:Math.cos(parallel)*Math.sin(meridian), z:Math.sin(parallel)};
  places.set(id,place);
  if(!countries.has(country))countries.set(country,{regular:[],sights:[]});
  const group=countries.get(country);
  (featured.has(id)?group.sights:group.regular).push(place);
}
// The dot product of two points on the unit sphere is the cosine of their
// angular distance. It also works across the international date line.
const near=(a,b,limit)=>a.x*b.x+a.y*b.y+a.z*b.z>limit;
const closeBy=Math.cos(650/6371), recentlyVisited=Math.cos(180/6371);

// Rotate photos separately for each type of view. Even when recycling, skip
// the last 250 IDs. An old favourite cannot recur for at least 50 full games.
function candidate(list,rank,random){
  let oldest,age=-1;
  const fresh=[];
  for(const p of list){
    const i=rank.get(p.id);
    if(i===undefined)fresh.push(p);
    else if(i>=250&&i>age){oldest=p;age=i}
  }
  return fresh.length?fresh[Math.floor(random()*fresh.length)]:oldest;
}

function choose(pool,group,chosen,nearby,first,random){
  let best=-1,priority=-1;
  for(let i=0;i<pool.length;i++){
    const p=pool[i][group];
    if(!p)continue;
    let area=0,similar=0,wide=0,close=false;
    for(const other of chosen){
      if(other.area===p.area)area++;
      if(other.scene===p.scene)similar++;
      if(other.wide&&p.wide)wide++;
      if(near(other,p,closeBy))close=true;
    }
    if(area>=2||first&&area||wide>=2||similar>=2)continue;
    let weight=pool[i].weight*(area ? .24:1)*(similar ? .46:1)*(wide ? .38:1);
    if(heritage.has(p.id)||nature.has(p.id))weight*=1.75;
    if(close)weight*=.06;
    if(nearby.some(q=>near(p,q,recentlyVisited)))weight*=.12;
    const ticket=weight/(-Math.log(1-random())||Number.EPSILON);
    if(ticket>priority){best=i;priority=ticket}
  }
  return best;
}

// A round in Gateblikk has five photos. Geokampen can request up to 30 at
// once. Draw in blocks of five so that recognisable views are spaced out.
// Input history is newest first; the caller decides when to remember a photo.
export function drawPlaces(count,history=[],random=Math.random){
  if(!Number.isInteger(count)||count<1||count>30)throw RangeError('Expected 1–30 places');
  const recent=[...new Set(history)].map(k=>places.get(k)).filter(Boolean);
  const rank=new Map(recent.map((p,i)=>[p.id,i]));
  const blocked=new Set(recent.slice(0,50).map(p=>p.country));
  const nearby=recent.slice(0,20);
  const frequency=new Map();
  for(const {country} of recent.slice(0,175)){
    frequency.set(country,1+(frequency.get(country)||0));
  }
  const pool=[];
  function addCountry(country,views){
    const sights=candidate(views.sights,rank,random);
    const regular=candidate(views.regular,rank,random);
    if(!sights&&!regular)return;
    // A large archive earns a modest bonus, capped even for 100+ photos.
    const size=views.sights.length+views.regular.length;
    const weight=(1+Math.min(.92,.22*Math.log2(size)))*.28**(frequency.get(country)||0);
    pool.push({sights,regular,weight});
  }
  for(const [country,views] of countries){
    if(!blocked.has(country))addCountry(country,views);
  }
  // An imported history can have exhausted almost all small collections.
  // Restore the least recent countries only as needed, never recent photos.
  if(pool.length<count){
    for(const country of [...blocked].reverse()){
      addCountry(country,countries.get(country));
      if(pool.length>=count)break;
    }
  }
  if(pool.length<count)throw RangeError('Not enough distinct places');
  const ids=[];
  while(ids.length<count){
    const n=Math.min(5,count-ids.length);
    const target=Math.floor(.27*n+random());
    const chosen=[];
    while(chosen.length<n){
      let group=chosen.length<target?'sights':'regular';
      const first=!ids.length&&!recent.length;
      let i=choose(pool,group,chosen,nearby,first,random);
      // If a category has run out, retain the geographic spread first.
      if(i<0){
        group=group==='regular'?'sights':'regular';
        i=choose(pool,group,chosen,nearby,first,random);
      }
      if(i<0)i=Math.floor(random()*pool.length);
      const [entry]=pool.splice(i,1);
      chosen.push(entry[group]||entry.regular||entry.sights);
    }
    for(let i=n-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [chosen[i],chosen[j]]=[chosen[j],chosen[i]];
    }
    ids.push(...chosen.map(p=>p.id));
  }
  return ids;
}
