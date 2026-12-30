// The content of the module Gener og arv, without a browser: node tests/gener-arv.cjs
// tests/gener-arv-browser.cjs answers the exercises, and tests/gener-arv-start.cjs walks through Kom i gang.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{registerHooks}=require('node:module'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),home=path.join(root,'prototyper/gener-arv'),read=file=>fs.readFileSync(path.join(home,file),'utf8');
const files=fs.readdirSync(home,{recursive:true}).filter(f=>/\.(js|css)$/.test(f)),code=files.filter(f=>f.endsWith('.js')),page=fs.readFileSync(path.join(root,'prototyper/gener-arv.html'),'utf8');
const unique=(values,label)=>assert.deepEqual(values.filter((v,i)=>values.indexOf(v)!==i),[],label);
registerHooks({resolve:(name,context,next)=>next(name.startsWith('/')&&!name.startsWith(root)?pathToFileURL(root+name.split('?')[0]).href:name,context)});
globalThis.matchMedia??=()=>({matches:false,addEventListener(){}});globalThis.devicePixelRatio??=1;
const bring=file=>import(pathToFileURL(path.join(home,file)).href);
(async()=>{
  assert.match(fs.readFileSync(path.join(root,'prototyper/index.html'),'utf8'),/href="gener-arv\.html"/);

  // One version tag for the whole module, and every import exists.
  const own=new Set();
  for (const [file,text] of [...code.map(f=>[f,read(f)]),['../gener-arv.html',page]]) for (const [,name,tag] of text.matchAll(/(?:from |import\(|import |src=|href=)["'`]([^"'`?$]+\.(?:js|css))\?v=([\w-]+)["'`]/g)) {
    const target=name.startsWith('/')?path.join(root,name):path.resolve(home,path.dirname(file),name);
    assert(fs.existsSync(target),`${file}: ${name}`);if (target.startsWith(home)) own.add(tag);
  }
  assert.equal(own.size,1,`Version tags: ${[...own]}`);
  for (const f of code) for (const [,name] of read(f).matchAll(/from ['"]([^'"]+)['"]/g)) assert(/\?v=/.test(name),`${f}: ${name} has no version tag`);

  // Topics, exercises and concepts.
  const {topics,views}=await bring('topics.js');assert.deepEqual(topics.map(t=>t.id),['celler','protein','deling','mutasjon','arv','evolusjon','biotek']);assert.deepEqual(views.map(v=>v[1]),['Kom i gang','Fagstoff','Oppgavebank','Begreper']);
  const all=[];
  for (const t of topics) {
    for (const folder of ['start','fagstoff','bank']) assert(files.includes(path.join(folder,t.id+'.js')),`${folder}/${t.id}.js`);
    assert(await t.start(),t.id);assert(await t.overview(),t.id);
    const list=await t.bank();assert(list.length>=12,`${t.id}: ${list.length} exercises`);all.push(...list);
    assert.deepEqual([...new Set(list.map(q=>q.level))].sort(),[1,2,3],`${t.id}: levels`);
  }
  unique(all.map(q=>q.id),'Exercises with the same id');
  for (const q of all) {assert.match(q.id,/^[a-z]{2}-[\w-]+$/);assert(q.make||q.q,q.id);}
  const {terms}=await bring('terms.js');assert(terms.length>=100);unique(terms.map(t=>t.term.toLowerCase()),'Concepts listed twice');
  for (const {topic,term,text} of terms) {assert(topics.some(t=>t.id===topic),term);assert(text&&/[.!]$/.test(text)&&text.length<190,`${term}: ${text}`);}

  // Every picture is used, and every picture that is used exists.
  const {art}=await bring('kit/paint.js');assert.equal(typeof art,'function');
  const source=code.map(read).join('\n'),pictures=fs.readdirSync(path.join(home,'art')).map(f=>path.parse(f).name);
  for (const name of pictures) assert(source.includes(name)||/^(ribo|finch|bark|moth|hare|sheep|bee|pea|polymerase|trna|salmon|cas9)/.test(name),`${name} is not used`);
  for (const [,list] of source.matchAll(/\bload\(\w+(?:\.\w+)?,((?:'[\w-]+',?)+)\)/g)) for (const [,name] of list.matchAll(/'([\w-]+)'/g)) assert(pictures.includes(name),`${name} is missing`);

  // Sources for students are public, and no text refers to private teaching material.
  for (const [,url] of read('app.js').matchAll(/'(https?:[^']+)'/g)) assert.match(url,/^https:/);
  assert.doesNotMatch(source+page,/powerpoint|læreren(s)? (powerpoint|presentasjon)|gamle prøver|eksamen fra/i);
  console.log({topics:topics.length,exercises:all.length,concepts:terms.length,pictures:pictures.length});
})().catch(error=>{console.error(error.message);process.exit(1);});
