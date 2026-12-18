// Run with node tests/gener-arv.cjs. No DOM or third-party packages needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'../prototyper');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const mod = name => read('gener-arv/'+name);
const names = ['celler','protein','arv','evolusjon','biotek'];
const unique = (values,label) => assert.equal(new Set(values).size,values.length,label);

async function check(){
 const source=read('gener-arv.html');
 assert.match(read('index.html'),/href="gener-arv.html"/);
 const modules=await Promise.all(names.map(f=>{
   assert(source.includes('gener-arv/'+f+'.css') && mod(f+'.css').length);
   assert(mod('app.js').includes("from './"+f+".js'"));
   return import('data:text/javascript;base64,'+Buffer.from(mod(f+'.js')).toString('base64'));
 }));
 const topics=modules.flatMap(m=>m.topics);
 assert.deepEqual(topics.map(t=>t.id),['celler','deling','protein','mutasjon','arv','evolusjon','biotek']);
 const all=topics.flatMap(t=>t.questions);
 unique(all.map(q=>q.id),'Duplicate question id');
 unique(all.map(q=>q.q),'Repeated question');
 unique(topics.flatMap(t=>t.terms.map(([term])=>term.toLowerCase())),'Duplicate term');
 for(const t of topics){
   assert(t.lessons.length>=3 && t.terms.length && t.questions.length>=12,t.id);
   for(const l of t.lessons)assert(l.title && l.lead && l.facts.length && typeof l.model==='function',t.id);
   const levels=t.questions.map(q=>q.level);
   assert.deepEqual([...new Set(levels)],[1,2,3,4],t.id);
   assert.deepEqual(levels,[...levels].sort(),t.id);
   for(const q of t.questions){
     assert(/^[\w-]+$/.test(q.id)&&q.title&&q.q&&q.why&&q.hint,q.id);
     if(q.fig)assert.equal(typeof q.fig,'function');
     switch(q.type){
      case 'mc': case 'multi':
       assert(q.options.length>=3,q.id);
       if(q.type==='multi')assert(q.n>1&&q.n<q.options.length,q.id);
       unique(q.options,q.id);break;
      case 'match':unique(q.pairs.map(p=>p[0]),q.id);break;
      case 'order':unique(q.items,q.id);break;
      case 'input':assert(q.answers.length && q.answers.every(a=>typeof a==='string'),q.id);break;
      case 'open':break;
      default:assert.fail(q.id+' has no renderer');
     }
   }
 }
 assert(all.find(q=>q.id==='arv-rute').caseSensitive,'Gg and gg must differ');
 console.log({topics:topics.length,lessons:topics.flatMap(t=>t.lessons).length,terms:topics.flatMap(t=>t.terms).length,questions:all.length,illustrated:all.filter(q=>q.fig).length,open:all.filter(q=>q.type==='open').length});
}
check().catch(e=>{console.error(e.message);process.exitCode=1});
