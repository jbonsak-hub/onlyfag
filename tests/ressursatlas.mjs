// Kjør fra en ren utsjekk med «node tests/ressursatlas.mjs». Ingen nett- eller npm-avhengigheter.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const build = process.argv.includes('--build');
const root = new URL(build ? './' : '../', import.meta.url);
const folder = 'assets/geography/ressursatlas/';
const read = path => readFileSync(new URL(path, root), 'utf8');
const asset = file => read(build ? (file.startsWith('atlas-') ? file : 'out/'+file) : folder+file);
const html = read(build ? 'ressursatlas.html' : 'geografi/ressursatlas.html');
const scripts = [...html.matchAll(/<script\b[^>]*?src="([^"?]+)(?:\?[^"]*)?"/g)].map(m => m[1]);
const files = ['d3.min.js','topojson.min.js','atlas-mineraler.js','atlas-ruter.js','atlas.js'];
assert.deepEqual(scripts.filter(s => s.includes('ressursatlas/')), files.map(f => '../' + folder + f));
assert.match(html, /<script\b[^>]*type="module"[^>]*atlas\.js/);
const main = asset('atlas.js');
for (const name of ['layers.js','kurs.js','map.js','serier.json','verden.json']) assert(main.includes(name), name);
globalThis.window = {};
for (const file of files.slice(0,-1)) new Script(asset(file), {filename:file}).runInThisContext();
const load = file => import('data:text/javascript;base64,' + Buffer.from(asset(file)).toString('base64'));
const {layers, layerById, fuels, groups} = await load('layers.js');
const dataURI=file=>'data:text/javascript;base64,'+Buffer.from(asset(file)).toString('base64');
const linked=asset('stories.js').replace(/from '\.\/([^']+)'/g,(_,name)=>"from '"+dataURI(name.split('?')[0])+"'");
const {stories}=await import('data:text/javascript;base64,'+Buffer.from(linked).toString('base64'));
for(const file of ['kurs.css','kraftlab.css','auralab.css','svar.css'])assert(html.includes(folder+file));
for(const file of ['kurskart.js','kraftlab.js','stories.js','auralab.js','svar.js'])assert(asset('kurs.js').includes(file));
assert.equal(typeof (await load('map.js')).createMap,'function');
const {minerals, routes, passages} = window;
assert(minerals.length >= 22 && routes.length >= 28 && passages.length >= 12 && stories.length >= 8);
const topo = JSON.parse(asset('verden.json'));
const features = topojson.feature(topo, topo.objects.countries).features;
const countries = new Set(features.map(f => f.id));
const point = p => p?.length === 2 && p.every((n,i) => Number.isFinite(n) && Math.abs(n) <= [180,90][i]);
assert(countries.size >= 230 && !countries.has('WLD'));
for (const {id,properties:p,geometry} of features)
  assert(/^[A-Z]{3}$/.test(id) && p.name && point([p.x,p.y]) && geometry.coordinates.length, id);
const series = JSON.parse(asset('serier.json'));
for (const [id, [keys, rows]] of Object.entries(series)) {
  const codes = keys.match(/.../g);
  assert(codes.join('') === keys && new Set(codes).size === codes.length, id);
  assert(codes.every(c => countries.has(c) || c === 'WLD'), id);
  assert(Object.keys(rows).length > 1, id);
  for (const [year,row] of Object.entries(rows)) {
    assert(Number.isInteger(+year) && +year >= 2000 && +year <= 2025, id + ' ' + year);
    const cells = row.split(',');
    assert(cells.length === codes.length && cells.some(Boolean) && cells.every(s => s === '' || (s.trim() && Number.isFinite(+s))), id);
  }
}
assert.equal(Object.keys(layerById).length, layers.length);
for (const {id,name,description,unit,scale,group,cuts} of layers) {
  assert(name && description && groups[group] && Number.isFinite(scale) && scale > 0, id);
  if (id === 'mix') continue;
  assert(unit && (series[id] || minerals.some(m => m.id === id)), id);
  if (series[id]) assert(cuts?.length && cuts.every((x,i) => Number.isFinite(x) && (!i || x > cuts[i-1])), id);
}
function value(id, year, code) {
  const [keys, rows] = series[id];
  const entry = rows[year].split(',')[keys.match(/.../g).indexOf(code)];
  return entry ? Number(entry) / layerById[id].scale : null;
}
for (const [id,year,code,unit,n] of [
  ['electricity_generation',2025,'NOR','TWh',160.81], ['net_elec_imports',2025,'NOR','TWh',-23.1],
  ['AG.PRD.CREL.MT',2024,'WLD','mill. tonn',3130.5], ['IS.SHP.GOOD.TU',2024,'SGP','mill. TEU',41.1241],
  ['ER.FSH.AQUA.MT',2024,'NOR','tusen tonn',1667.25], ['AG.LND.ARBL.HA',2024,'IND','mill. ha',153.81],
  ['coal_production',2024,'NOR','TWh',null], ['nuclear_electricity',2025,'NOR','TWh',0]
]) {
  assert.deepEqual([layerById[id].unit, value(id,year,code)], [unit,n], id);
}
const sum = nums => nums.reduce((x,y) => x+y,0);
const mix = Object.keys(fuels).map(k => value(k + '_electricity',2025,'WLD'));
assert(mix.every(Number.isFinite) && Math.abs(sum(mix) - value('electricity_generation',2025,'WLD')) < 1);
for (const m of minerals) {
  assert(Number.isFinite(m.world) && m.world > 0 && m.values && layerById[m.id]?.unit === m.unit, m.id);
  for (const [data,world,year] of [[m.values,m.world,m.year],[m.reserves,m.reserveWorld,m.reserveYear]]) {
    if (!data && year === undefined) continue;
    assert(year === 2025 && Object.entries(data).every(([c,n]) => countries.has(c) && Number.isFinite(n) && n>0), m.id);
    if (world != null) assert(sum(Object.values(data)) <= world*1.02, m.id);
  }
}
const trade = new Map([...routes,...passages].map(r => [r.id,r]));
assert.equal(trade.size, routes.length + passages.length);
for (const x of [...layers,...trade.values()]) assert(x.name && x.description && x.source && new URL(x.url).protocol === 'https:',x.id);
for (const p of passages) {
  assert(point(p.xy) && routes.some(r => r.via.includes(p.id)),p.id);
  if (p.oil) assert(p.oil.length===6 && p.oil.every(n => Number.isFinite(n) && n>=0),p.id);
}
assert.deepEqual(trade.get('hormuz').oil.slice(2), [21.6,15,5.1,9.1]);
for (const r of routes) {
  assert(['Varer','Metaller','Kull','Gass','Strøm','Mat','Olje'].includes(r.cargo), r.id);
  assert(['Skip','Rør','Jernbane','Kraftledning'].includes(r.type) && r.from && r.to && r.path.length>=2 && r.path.every(point),r.id);
  assert(r.via.every(id => trade.get(id)?.xy), r.id);
}
const potential=JSON.parse(asset('potensial.json'));
assert.deepEqual(potential.map(x=>x.id),['solressurs','havvindpotensial']);
const experiments=new Set(), sims=new Set();
const {auraMap,placeNames}=await load('aura-kart.js');
const {notebook,answerKey,answerSheet,answered}=await load('svarlager.js');
const keys=new Set();
let steps=0;
for(const story of stories){
  assert(story.title && story.tag && story.intro && story.steps.length>=7);
  for(const s of story.steps){
    steps++;
    const key=answerKey(stories.indexOf(story),s);
    assert(!keys.has(key),key);keys.add(key);
    if(s.area){
      const {url,bounds:[w,S,e,N]}=auraMap[s.area],inside=([x,y])=>x>=w&&x<=e&&y>=S&&y<=N;
      assert(asset(url).startsWith('RIFF'));
      assert(s.pins.length&&s.pins.every(k=>placeNames[k]&&inside(auraMap.points[k])),s.title);
      for(const k of s.water||[])assert(auraMap.lines[k].every(inside),s.title);
    }
    const {layer:id,route,title,text,q,deep,source,land,compare,year,reserve}=s;
    assert(title && text && text.length<=240 && q?.endsWith('?') && q.length<=125 && deep?.length>=80,title);
    assert(route?trade.has(route):id==='base'||layerById[id],title);
    if(id==='base')assert(source?.length,title);
    if(source) for(const [name,url] of Array.isArray(source[0])?source:[source])
      assert(name && new URL(url).protocol==='https:',title);
    if(s.focus) assert(point(s.focus.slice(0,2)) && s.focus[2]>0,title);
    if(s.ice) assert(d3.geoArea(s.ice)>0 && d3.geoArea(s.ice)<Math.PI,title);
    if(s.sim)sims.add(s.sim);
    if(s.experiment)experiments.add(s.experiment);
    for(const l of s.lines||[])for(const p of l.parts||[l.points])assert(p.length>=2 && p.every(point),title);
    for(const [x,y,name] of s.labels||[])assert(point([x,y]) && name,title);
    for(const [name,n] of s.bars||[])assert(name && Number.isFinite(n),title);
    for(const c of [land,compare].filter(Boolean)){
      assert(countries.has(c),title+' '+c);
      if(id==='base')continue;
      const key=id==='mix'?'electricity_generation':id;
      const ok=series[key]?(year?[year]:Object.keys(series[key][1])).some(y=>value(key,y,c)!=null):
        Number.isFinite((reserve?layerById[key].reserves:layerById[key].values)?.[c]);
      assert(ok,title+' '+c+' '+key);
    }
  }
}
assert.equal(stories.length,13);
assert.equal(steps,130);
assert.deepEqual(sims,new Set(['need','build','stress','cost','fall','lager']));
assert.deepEqual(experiments,new Set(['cobalt','grain','speed','ice']));
const memory=new Map(),storage=()=>({
  getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)
});
const t=stories[12],s=t.steps.find(a=>a.choices),choice=s.choices[0];
const valueText='ÆØÅ <tekst>\nNeste linje';
const student=notebook(storage);
student.edit(12,s,{text:valueText});
student.edit(12,s,{choice});
const reopened=notebook(storage);
assert.deepEqual(reopened.read(12,s),{choice,text:valueText});
assert(!answered(reopened.read(0,s)));
const txt=answerSheet(t,t.steps.map(z=>reopened.read(12,z)));
assert(txt.includes(valueText)&&txt.includes(s.q)&&txt.includes(choice));
reopened.edit(12,s,{text:'',choice:undefined});
assert.equal(memory.size,0);
const blocked=notebook(()=>{throw Error('Lagring er blokkert')});
assert(blocked.edit(12,s,{text:valueText}).temporary);
assert.equal(blocked.read(12,s).text,valueText);
console.log(`OK · ${countries.size} land/områder · ${layers.length+potential.length} lag · ${routes.length} ruter · ${passages.length} passasjer · ${stories.length} opplegg · ${steps} steg`);