import catalog from './catalog.json' with {type:'json'};
import {login, dashboard} from './pages.mjs';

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
function page(html,status=200) {
  const nonce = random();
  return reply(html.replaceAll('<script>', '<script nonce="'+nonce+'">'),status,{
    'Content-Type':'text/html;charset=utf-8',
    'Content-Security-Policy':"default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; script-src 'nonce-"+nonce+"'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
  });
}
function sessionCookie(value,seconds) {
  return '__Secure-ofStat='+value+'; Max-Age='+seconds+'; Path=/stat; Secure; HttpOnly; SameSite=Strict';
}
async function authorize(request,db,key,now,password) {
  const token = /(?:^|;\s*)__Secure-ofStat=([a-f0-9]{64})(?:;|$)/.exec(request.headers.get('Cookie')||'')?.[1];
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
  if (attempt.n>6) return page(login('For mange forsøk. Vent inntil 15 minutter.'),429);
  const raw=await request.text();
  const supplied = new URLSearchParams(raw).get('password') || '';
  const valid = await crypto.subtle.verify('HMAC',key,await mac(key,'password:'+password),encoder.encode('password:'+supplied));
  if (!valid) return page(login('Feil passord. Prøv igjen.'),401);
  const token=random();
  await db.batch([
    db.prepare('DELETE FROM attempts WHERE id=? OR expires<=?').bind(id,now),
    db.prepare('DELETE FROM auth WHERE expires<=?').bind(now),
    db.prepare('INSERT INTO auth(sid,expires) VALUES(?,?)').bind(await tag(key,'login:'+token+':'+password),now+8*HOUR)
  ]);
  return reply(null,303,{'Location':'/stat','Set-Cookie':sessionCookie(token,8*3600)});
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
async function serve(request,env,ctx) {
  const url=new URL(request.url);
  const path=url.pathname;
  if (url.origin!==HOST) return reply(null,404);
  if (path!=='/stat' && !path.startsWith('/stat/')) return fetch(request);
  const isPage=path==='/stat'||path==='/stat/';
  if (!isPage && !['/stat/event','/stat/data','/stat/login','/stat/logout'].includes(path)) return reply(null,404);
  const writing=!isPage && path!=='/stat/data';
  if (request.method!==(writing?'POST':'GET') && !(isPage && request.method==='HEAD')) return reply(null,405);
  if (writing) {
    if (request.headers.get('Origin')!==HOST) return reply(null,403);
    const length=Number(request.headers.get('content-length')??-1);
    if((length<0 && path!=='/stat/logout') || length>1024) return reply(null,413);
  }
  const now=Date.now(), time=oslo(now), db=env.DB;
  const ip=request.headers.get('CF-Connecting-IP')||'';
  if (!db || !env.STAT_PASSWORD) return reply('Ikke konfigurert',503);
  if (path==='/stat/event') {
    const result=await record(request,db,now,time,ip);
    if (result.ok && Math.random()<0.025) ctx.waitUntil(cleanup(db,now,time.day));
    return result;
  }
  const {key,since}=await init(db,time.day);
  if(path==='/stat/login') return signIn(request,db,key,now,env.STAT_PASSWORD,ip);
  const sid=await authorize(request,db,key,now,env.STAT_PASSWORD);
  if (path==='/stat/logout') {
    if(sid) await db.prepare('DELETE FROM auth WHERE sid=?').bind(sid).run();
    return reply(null,204,{'Set-Cookie':sessionCookie('',0)});
  }
  if(!sid) return isPage ? page(login('')) : reply(null,401);
  if(isPage) {
    ctx.waitUntil(cleanup(db,now,time.day));
    return page(dashboard);
  }
  return report(db,now,time.day,since,url.searchParams.get('period')||'7');
}
export default {
  async fetch(request,env,ctx) {
    try { return await serve(request,env,ctx); }
    catch { return reply('Statistikken er midlertidig utilgjengelig.',503); }
  },
  async scheduled(event,env) {
    const day=oslo(event.scheduledTime).day;
    await init(env.DB,day);
    await cleanup(env.DB,event.scheduledTime,day);
  }
};
