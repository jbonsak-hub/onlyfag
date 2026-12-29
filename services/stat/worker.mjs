import catalog from './catalog.json' with {type:'json'};
import '../../assets/geography/place-store.js';
import {placeKeys,login as loginHtml, dashboard, hub, editor, globus, scriptHashes, defaultLevels, legacySize, previousSize, v5Size, levelsDDL, playableMask} from './pages.mjs';

const HOST = 'https://onlyfag.no';
const HOUR = 3600000, DAY = 24 * HOUR;
const encoder = new TextEncoder();
const sources = {
  direct:'Direkte / ukjent', internal:'Fra OnlyFag', search:'Søkemotor',
  school:'Teams og Microsoft 365', social:'Sosiale medier', ai:'KI-tjenester', other:'Andre nettsteder'
};
const schema = [
  'CREATE TABLE IF NOT EXISTS config (id INTEGER PRIMARY KEY, salt TEXT NOT NULL, since TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS auth (sid TEXT PRIMARY KEY, expires INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS attempts (id TEXT PRIMARY KEY, expires INTEGER NOT NULL, n INTEGER NOT NULL)',
  `CREATE TABLE IF NOT EXISTS activity (
    ts INTEGER NOT NULL, day TEXT NOT NULL, hour TEXT NOT NULL, visitor TEXT NOT NULL,
    visit TEXT NOT NULL, subject TEXT NOT NULL, category TEXT NOT NULL, quiz TEXT NOT NULL,
    kind TEXT NOT NULL, country TEXT NOT NULL, region TEXT NOT NULL, device TEXT NOT NULL, source TEXT NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS by_visitor ON activity (visitor, ts DESC)',
  'CREATE INDEX IF NOT EXISTS by_day ON activity (day)'
];
const dateFormat = new Intl.DateTimeFormat('sv-SE',{
  year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', hourCycle:'h23', timeZone:'Europe/Oslo'
});
function oslo(ms) {
  const t = Object.fromEntries(dateFormat.formatToParts(ms).map(p=>[p.type,p.value]));
  return {day:t.year+'-'+t.month+'-'+t.day,hour:t.hour};
}
function daysAgo(day,n) {
  return new Date(Date.parse(day+'T12:00:00Z')-n*DAY).toISOString().slice(0,10);
}
function random() {return crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')}
function hex(bytes) {return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')}
async function mac(key,text) {
  return crypto.subtle.sign('HMAC',key,encoder.encode(text));
}
async function tag(key,text) {return hex(await mac(key,text)).slice(0,32)}
const ready = new WeakMap();
async function init(db,day) {
  if(!ready.has(db)) {
    const setup = async () => {
      const rows = await db.batch([
        ...schema.map(sql=>db.prepare(sql)),
        db.prepare('INSERT OR IGNORE INTO config(id,salt,since) VALUES(1,?,?)').bind(random(),day),
        db.prepare('SELECT salt,since FROM config WHERE id=1')
      ]);
      const {salt,since} = rows.at(-1).results[0];
      const key = await crypto.subtle.importKey('raw',encoder.encode(salt),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
      return {key,since};
    };
    ready.set(db,setup().catch(e=>{ready.delete(db);throw e}));
  }
  return ready.get(db);
}
function reply(body=null,status=200,headers={}) {
  return new Response(body,{status,headers:{
    'Cache-Control':'private, no-store, max-age=0','CDN-Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'origin',
    'X-Robots-Tag':'noindex, nofollow, noarchive','Cross-Origin-Resource-Policy':'same-origin',
    ...headers
  }});
}
function page(name,html,status=200) {
  const globe=name==='globus';
  const self=globe?"'self' ":'';
  const imagery=globe?" https://tiles.maps.eox.at https://elevation-tiles-prod.s3.amazonaws.com https://storage.googleapis.com/global-surface-water/; worker-src 'self'":'';
  return reply(html,status,{
    'Content-Type':'text/html;charset=utf-8',
    'Content-Security-Policy':"default-src 'none'; img-src 'self' data:"+(globe?" blob:":"")+"; style-src "+self+"'unsafe-inline'; script-src "+self+scriptHashes[name]+"; connect-src 'self'"+imagery+"; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
  });
}
function target(next) {
  if(next==='globus')return '/jb/globus';
  if(next==='mapwiz-map')return '/jb/mapwiz?view=map';
  if(next==='mapwiz-new')return '/jb/mapwiz?filter=new';
  if(next==='mapwiz-themes')return '/jb/mapwiz?filter=themes';
  if(next==='mapwiz-previous')return '/jb/mapwiz?filter=previous';
  if(next==='mapwiz-states')return '/jb/mapwiz?filter=states';
  return next==='stat'?'/stat':next==='mapwiz'?'/jb/mapwiz':'/jb';
}
function login(next,message='',status=200) {
  const safeNext=target(next)==='/jb'?'':next;
  return page('login',loginHtml.replace('__NEXT__',safeNext).replace('__ERROR__',message),status);
}
function sessionCookie(value,seconds) {
  return '__Host-ofJB='+value+'; Max-Age='+seconds+'; Path=/; Secure; HttpOnly; SameSite=Strict';
}
async function authorize(request,db,key,now,password) {
  const token = /(?:^|;\s*)__Host-ofJB=([a-f0-9]{64})(?:;|$)/.exec(request.headers.get('Cookie')||'')?.[1];
  if (!token) return null;
  const sid=await tag(key,'login:'+token+':'+password);
  const valid = await db.prepare('SELECT 1 FROM auth WHERE sid=? AND expires>?').bind(sid,now).first();
  return valid ? sid : null;
}
async function signIn(request,db,key,now,password,ip) {
  if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) return reply(null,415);
  const id = await tag(key,'attempt:'+ip);
  const attempt = await db.prepare(`INSERT INTO attempts (id,expires,n) VALUES(?,?,1)
    ON CONFLICT(id) DO UPDATE SET n=CASE WHEN expires<=? THEN 1 ELSE n+1 END,
    expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING n`)
    .bind(id,now+900000,now,now).first();
  if (attempt.n>6) return login('','For mange forsøk. Vent inntil 15 minutter.',429);
  const form=new URLSearchParams(await request.text());
  const supplied=form.get('password')||'';
  const next=form.get('next');
  const valid = await crypto.subtle.verify('HMAC',key,await mac(key,'password:'+password),encoder.encode('password:'+supplied));
  if (!valid) return login(next,'Feil passord. Prøv igjen.',401);
  const token=random();
  await db.batch([
    db.prepare('DELETE FROM attempts WHERE id=? OR expires<=?').bind(id,now),
    db.prepare('DELETE FROM auth WHERE expires<=?').bind(now),
    db.prepare('INSERT INTO auth(sid,expires) VALUES(?,?)').bind(await tag(key,'login:'+token+':'+password),now+8*HOUR)
  ]);
  return reply(null,303,{'Location':target(next),'Set-Cookie':sessionCookie(token,8*3600)});
}
function acceptable(e) {
  if (!e || typeof e!=='object' || Object.keys(e).length!==5) return false;
  const {subject,category,quiz,kind,source}=e;
  if (![subject,category,quiz,kind,source].every(s=>typeof s==='string')) return false;
  if (!Object.hasOwn(sources,source) || !['page','open','play'].includes(kind)) return false;
  if (kind!=='page' && source!=='internal') return false;
  if (subject==='home') return kind==='page' && !category && !quiz;
  if (subject==='quizzes'|| !Object.hasOwn(catalog,subject)) return false;
  if (category && !Object.hasOwn(catalog[subject],category)) return false;
  if (quiz && (subject!=='geografi'||category!=='verden'||!Object.hasOwn(catalog.quizzes,quiz))) return false;
  return kind!=='play' || Boolean(quiz && quiz!=='kart' && quiz!=='geoguessr');
}

async function record(request,db,now,time,ip) {
  const ua=request.headers.get('User-Agent')||'';
  if (!ua || !ip || /bot\b|spider|crawler|headless|phantomjs|lighthouse|preview|monitoring|pingdom|curl\/|wget\//i.test(ua)
      || request.cf?.botManagement?.verifiedBot || request.headers.get('DNT')==='1' || request.headers.get('Sec-GPC')==='1')
    return reply(null,204);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(null,415);
  const event=await request.json().catch(()=>null);
  if (!acceptable(event)) return reply(null,400);
  const {subject,category,quiz,kind,source}=event;
  const {key}=await init(db,time.day);
  const visitor=await tag(key,'visitor:'+ip+'\n'+ua.slice(0,384));
  const country = /^[A-Z]{2}$/.test(request.cf?.country) ? request.cf.country : 'XX';
  const region = country==='NO' ? (request.cf?.region || 'Ukjent').slice(0,60) : '';
  const device = /ipad|tablet|android(?!.*mobile)/i.test(ua) ? 'Nettbrett' : /mobile|iphone|ipod/i.test(ua) ? 'Mobil' : 'Datamaskin';
  const {day,hour}=time;
  // Assign visit and entry source inside a single atomic SQL statement, including concurrent tabs.
  await db.prepare(`WITH recent AS (
    SELECT visit,source FROM activity WHERE visitor=? AND ts>? ORDER BY ts DESC LIMIT 1
  )
  INSERT INTO activity (ts,day,hour,visitor,visit,subject,category,quiz,kind,country,region,device,source)
  SELECT ?,?,?,?,coalesce((SELECT visit FROM recent),?),?,?,?,?,?,?,?,coalesce((SELECT source FROM recent),?)
  WHERE (SELECT count(*) FROM activity WHERE visitor=? AND ts>?) < 120`)
    .bind(visitor,now-1800000, now,day,hour,visitor,crypto.randomUUID(),subject,category,quiz,kind,country,region,device,
          sources[source],visitor,now-60000).run();
  return reply(null,204);
}

async function report(db,now,today,since,period) {
  if(!['today','yesterday','7','30','90'].includes(period)) return reply(null,400);
  const to = period==='yesterday' ? daysAgo(today,1) : today;
  const from = daysAgo(to,(Number(period)||1)-1);
  const slot = from===to ? 'hour' : 'day';
  const common = `WITH a AS MATERIALIZED (
    SELECT visitor,visit,subject,category,quiz,kind,country,region,device,source,${slot} AS slot
    FROM activity WHERE day BETWEEN ? AND ?
  )`;
  // D1 allows at most five compound terms per statement. Use a single read batch.
  const sets = await db.batch([
    db.prepare(common + `SELECT 'total' AS grp,'' AS subject,'' AS key,COUNT(DISTINCT visitor) AS visitors,COUNT(DISTINCT visit) AS visits,
    COUNT(*) FILTER(WHERE kind='page') AS views,COUNT(*) FILTER(WHERE kind!='play' AND category!='') AS opens,
    COUNT(*) FILTER(WHERE kind='play') AS plays FROM a
  UNION ALL
  SELECT 'timeline','',slot,count(DISTINCT visitor),count(DISTINCT visit),sum(kind='page'),sum(kind!='play' AND category!=''),sum(kind='play') FROM a GROUP BY slot
  UNION ALL
  SELECT 'subjects','',subject,count(DISTINCT visitor),count(DISTINCT visit),sum(kind='page'),sum(kind!='play' AND category!=''),sum(kind='play') FROM a WHERE subject!='home' GROUP BY a.subject
  UNION ALL
  SELECT 'categories',subject,category,count(DISTINCT visitor),count(DISTINCT visit),sum(kind='page'),sum(kind!='play'),sum(kind='play') FROM a WHERE category!='' GROUP BY a.subject,category
  UNION ALL
  SELECT 'quizzes','',quiz,count(DISTINCT visitor),count(DISTINCT visit),sum(kind='page'),sum(kind!='play'),sum(kind='play') FROM a WHERE quiz!='' GROUP BY quiz`).bind(from,to),
    db.prepare(common + `SELECT 'countries' AS grp,'' AS subject,country AS key,0 AS visitors,count(DISTINCT visit) AS visits,0 AS views,0 AS opens,0 AS plays FROM a GROUP BY country
  UNION ALL
  SELECT 'regions','',region,0,count(DISTINCT visit),0,0,0 FROM a WHERE country='NO' GROUP BY region
  UNION ALL
  SELECT 'devices','',device,0,count(DISTINCT visit),0,0,0 FROM a GROUP BY device
  UNION ALL
  SELECT 'sources','',source,0,count(DISTINCT visit),0,0,0 FROM a GROUP BY source`).bind(from,to)
  ]);
  const data = {period, from,to,since,generatedAt:new Date(now).toISOString(),catalog,
    timeline:[],subjects:[],categories:[],quizzes:[],countries:[],regions:[],devices:[],sources:[]};
  for (const {grp,...row} of sets.flatMap(s=>s.results)) {
    if (grp==='total') data.total=row;
    else if (['countries','regions','devices','sources'].includes(grp)) data[grp].push({key:row.key,visits:row.visits});
    else data[grp].push(row);
  }
  return reply(JSON.stringify(data),200,{'Content-Type':'application/json;charset=utf-8'});
}
async function cleanup(db,now,day) {
  await db.batch([
    db.prepare('DELETE FROM activity WHERE day < ?').bind(daysAgo(day,89)),
    db.prepare('DELETE FROM attempts WHERE expires<=?').bind(now),
    db.prepare('DELETE FROM auth WHERE expires<=?').bind(now)
  ]);
}
// Den publiserte fordelingen har revisjon 0 inntil eieren lagrer første endring.
// Spiltjenesten leser samme fordeling over HTTP uten egen databasetilgang.
const isLevels=(s,size=defaultLevels.length)=>typeof s==='string'&&s.length===size&&!/[^012]/.test(s);
async function storedLevels(db,table){
  try {
    return await db.prepare('SELECT revision, levels'+(['mapwiz_settings_v7','mapwiz_settings_v8'].includes(table)?', edits':'')+' FROM '+table+' WHERE id=1').first();
  } catch(e) {
    // Missing optional tables are expected before a first publication.
    if(!/no such table: (?:main\.)?mapwiz_settings(?:_v[45678])?\b/i.test(e.message))throw e;
    return null;
  }
}
async function currentLevels(db){
  const active=await storedLevels(db,'mapwiz_settings_v8');
  if(active)return active;
  const old=await storedLevels(db,'mapwiz_settings_v7');
  if(old){
    const updated=PlaceStore.appendCoasts({values:old.levels,edits:JSON.parse(old.edits),revision:old.revision+1});
    return {revision:updated.revision,levels:updated.values,edits:JSON.stringify(updated.edits),initial:true};
  }
  // Read the most recent distribution without writing to any earlier table.
  for(const [table,size] of [['mapwiz_settings_v6',defaultLevels.length],['mapwiz_settings_v5',v5Size],['mapwiz_settings_v4',previousSize],['mapwiz_settings',legacySize]]){
    const row=await storedLevels(db,table);
    if(!row)continue;
    if(!isLevels(row.levels,size))throw Error('Ugyldig nivåfordeling');
    if(size===defaultLevels.length)return row;
    return {revision:row.revision,levels:row.levels+defaultLevels.slice(size),initial:true};
  }
  return {revision:0,levels:defaultLevels,initial:true};
}
function levelsJSON(row,status=200,size=defaultLevels.length){
  return reply(JSON.stringify({revision:row.revision,values:row.levels.slice(0,size)}),status,
    {'Content-Type':'application/json;charset=utf-8'});
}
function placesJSON(row,status=200){
  const snapshot=row.edits?{revision:row.revision,values:row.levels,edits:JSON.parse(row.edits)}:
    PlaceStore.defaults(row.levels,row.revision);
  return reply(JSON.stringify(snapshot),status,{'Content-Type':'application/json;charset=utf-8'});
}
async function writePlaces(request,db){
  if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return reply(null,415);
  const body=await request.json().catch(()=>null);
  if(!PlaceStore.check(body,placeKeys))return reply(null,400);
  const {values,edits,revision}=body;
  const current=await currentLevels(db);
  if(current.revision!==revision)return placesJSON(current,409);
  if(values.length<(current.edits?current.levels:PlaceStore.defaults(current.levels).values).length)return reply(null,400);
  const counts=[0,0,0];
  for(let i=0;i<values.length;i++)if(playableMask[i]==='1'&&edits[i]!==null)counts[values[i]]++;
  if(counts.some(n=>n<14))return reply(null,422);
  if(!current.edits||current.initial)await db.prepare('CREATE TABLE IF NOT EXISTS mapwiz_settings_v8 (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, levels TEXT NOT NULL, edits TEXT NOT NULL)').run();
  const payload=JSON.stringify(edits);
  const saved=current.edits&&!current.initial
    ?await db.prepare('UPDATE mapwiz_settings_v8 SET revision=revision+1,levels=?,edits=? WHERE id=1 AND revision=? RETURNING revision,levels,edits').bind(values,payload,revision).first()
    :await db.prepare('INSERT INTO mapwiz_settings_v8 (id,revision,levels,edits) VALUES (1,?,?,?) ON CONFLICT(id) DO NOTHING RETURNING revision,levels,edits').bind(revision+1,values,payload).first();
  return saved?placesJSON(saved):placesJSON(await currentLevels(db),409);
}
async function writeLevels(request,db){
  if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return reply(null,415);
  let body;
  try{body=await request.json()}catch{return reply(null,400)}
  if(!body||Object.keys(body).length!==2||!Number.isSafeInteger(body.revision)||body.revision<0||!isLevels(body.values))return reply(null,400);
  const {revision,values}=body;
  // Spill med begrenset kategorivalg må kunne trekke en hel runde fra hvert nivå.
  const counts=[0,0,0];
  for(let i=0;i<values.length;i++)if(playableMask[i]==='1')counts[values[i]]++;
  if(counts.some(n=>n<14))return reply(null,422);
  // SQL-betingelsen i selve skrivingen hindrer overskriving fra en eldre fane.
  const current=await currentLevels(db);
  if(current.edits)return reply('Last inn Steder på nytt.',426);
  if(current.revision!==revision)return levelsJSON(current,409);
  if(current.initial)await db.prepare(levelsDDL).run();
  const saved=current.initial
    ? await db.prepare('INSERT INTO mapwiz_settings_v6 (id, revision, levels) VALUES (1, ?, ?) ON CONFLICT(id) DO NOTHING RETURNING revision, levels').bind(revision+1,values).first()
    : await db.prepare('UPDATE mapwiz_settings_v6 SET revision=revision+1, levels=? WHERE id=1 AND revision=? RETURNING revision, levels').bind(values,revision).first();
  return saved?levelsJSON(saved):levelsJSON(await currentLevels(db),409);
}

// The public globe only needs six percentages and their revision. The
// settings live separately from both visitor data and the MapWiz register.
const globeDefault={revision:0,values:[109,35,60,78,128,55]};
function globeJSON(row,status=200){
  const model=row?{revision:row.revision,values:JSON.parse(row.settings)}:globeDefault;
  return reply(JSON.stringify(model),status,{'Content-Type':'application/json;charset=utf-8'});
}
async function currentGlobe(db){
  try{
    return await db.prepare('SELECT revision,settings FROM globe_settings WHERE id=1').first();
  }catch(error){
    // A public read must not create tables before the first authenticated save.
    if(!/no such table: (?:main\.)?globe_settings\b/i.test(error.message))throw error;
    return null;
  }
}
async function writeGlobe(request,db){
  if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return reply(null,415);
  const body=await request.json().catch(()=>null);
  const {revision,values}=body??{};
  if(!Number.isSafeInteger(revision)||revision<0||revision>=Number.MAX_SAFE_INTEGER||
    !Array.isArray(values)||values.length!==6||Object.keys(body).length!==2||
    !values.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=(i===4?200:150)))return reply(null,400);
  const settings=JSON.stringify(values);
  // Compare-and-swap in SQL, including the race between two first saves.
  const current=await currentGlobe(db);
  if((current?.revision??0)!==revision)return globeJSON(current,409);
  let saved;
  if(!current){
    await db.prepare('CREATE TABLE IF NOT EXISTS globe_settings (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, settings TEXT NOT NULL)').run();
    saved=await db.prepare('INSERT INTO globe_settings (id,revision,settings) VALUES (1,1,?) ON CONFLICT(id) DO NOTHING RETURNING revision,settings').bind(settings).first();
  }else{
    saved=await db.prepare('UPDATE globe_settings SET revision=revision+1, settings=? WHERE id=1 AND revision=? RETURNING revision,settings').bind(settings,revision).first();
  }
  return saved?globeJSON(saved):globeJSON(await currentGlobe(db),409);
}

async function serve(request,env,ctx) {
  const url=new URL(request.url);
  if(url.origin!==HOST)return reply(null,404);
  const path=url.pathname.replace(/^\/(jb(?:\/(?:mapwiz|globus))?|stat)\/$/,'/$1');
  if(!/^\/(?:jb|stat)(?:\/|$)/.test(path))return fetch(request);
  const isPage=['/jb','/stat','/jb/mapwiz','/jb/globus'].includes(path);
  const globeData=path==='/jb/globus-data';
  const isLevelsPath=path==='/jb/levels'||path==='/stat/mapwiz-levels';
  const logout=path==='/jb/logout'||path==='/stat/logout';
  const signInPath=path==='/jb/login';
  if(!isPage&&!logout&&!signInPath&&!isLevelsPath&&!globeData&&path!=='/stat/event'&&path!=='/stat/data')return reply(null,404);
  const writing=logout||signInPath||path==='/stat/event'||((path==='/jb/levels'||globeData)&&request.method==='POST');
  if(request.method!==(writing?'POST':'GET')&&!(isPage&&request.method==='HEAD'))return reply(null,405);
  if(writing){
    if(request.headers.get('Origin')!==HOST)return reply(null,403);
    const length=Number(request.headers.get('content-length')??-1);
    if(!Number.isInteger(length)||(length<0&&!logout)||length>(isLevelsPath?(url.searchParams.get('v')==='7'?750000:defaultLevels.length+128):1024))return reply(null,413);
  }
  const db=env.DB;
  if(globeData&&!writing)return db?globeJSON(await currentGlobe(db)):reply(null,503);
  const version=url.searchParams.get('v');
  const size=version==='6'?defaultLevels.length:version==='5'?v5Size:version==='4'?previousSize:legacySize;
  if(isLevelsPath&&!writing&&version==='7')return db?placesJSON(await currentLevels(db)):reply(null,503);
  if(isLevelsPath&&!writing)return db?levelsJSON(await currentLevels(db),200,size):reply(null,503);
  const now=Date.now(),time=oslo(now);
  const ip=request.headers.get('CF-Connecting-IP')||'';
  if(!db||!env.STAT_PASSWORD)return reply('Ikke konfigurert',503);
  if(path==='/stat/event'){
    const result=await record(request,db,now,time,ip);
    if(result.ok&&Math.random()<0.025)ctx.waitUntil(cleanup(db,now,time.day));
    return result;
  }
  const {key,since}=await init(db,time.day);
  if(signInPath)return signIn(request,db,key,now,env.STAT_PASSWORD,ip);
  const sid=await authorize(request,db,key,now,env.STAT_PASSWORD);
  if(logout){
    if(sid)await db.prepare('DELETE FROM auth WHERE sid=?').bind(sid).run();
    return reply(null,204,{'Set-Cookie':sessionCookie('',0)});
  }
  const next=url.searchParams.get('next');
  if(!sid){
    if(path==='/jb')return login(next);
    if(path==='/jb/globus')return reply(null,303,{Location:'/jb?next=globus'});
    const filter=url.searchParams.get('filter');
    const mapwizNext=url.searchParams.get('view')==='map'?'mapwiz-map':['new','states','previous','themes'].includes(filter)?'mapwiz-'+filter:'mapwiz';
    if(isPage)return reply(null,303,{Location:'/jb?next='+(path==='/stat'?'stat':mapwizNext)});
    return reply(null,401);
  }
  if(path==='/jb')return target(next)==='/jb'?page('hub',hub):reply(null,303,{Location:target(next)});
  if(path==='/jb/mapwiz')return page('editor',editor);
  if(path==='/jb/globus')return page('globus',globus);
  if(globeData)return writeGlobe(request,db);
  if(isLevelsPath)return version==='7'?writePlaces(request,db):version==='6'?writeLevels(request,db):reply('Last inn redigeringssiden på nytt.',426);
  if(path==='/stat'){
    ctx.waitUntil(cleanup(db,now,time.day));
    return page('dashboard',dashboard);
  }
  return report(db,now,time.day,since,url.searchParams.get('period')||'7');
}
export default {
  async fetch(request,env,ctx) {
    try { return await serve(request,env,ctx); }
    catch { return reply('Tjenesten er midlertidig utilgjengelig.',503); }
  },
  async scheduled(event,env) {
    const day=oslo(event.scheduledTime).day;
    await init(env.DB,day);
    await cleanup(env.DB,event.scheduledTime,day);
  }
};
