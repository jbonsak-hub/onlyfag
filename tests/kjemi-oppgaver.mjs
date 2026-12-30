// The generators in naturfag/kjemi: every kind drawn many times, and the chemistry checked with a parser of its own.
import assert from 'node:assert/strict';
import test from 'node:test';
const dir=new URL('../naturfag/kjemi/',import.meta.url),load=f=>import(new URL(f,dir));
const topics=Object.assign({},...await Promise.all(['atoms','ions','bonds','reactions','carbon'].map(f=>load(`topics/${f}.js`))));
const {mixer,fresh}=await load('mix.js'),{by}=await load('data.js');
const kinds=[];for (const [page,modes] of Object.entries(topics)) {if (typeof modes!=='object') continue;for (const [mode,list] of Object.entries(modes)) for (const k of list) kinds.push({page,mode,...k});}
const kind=id=>kinds.find(k=>k.id===id),draws=(id,n=150)=>Array.from({length:n},()=>kind(id).make());
const plain=s=>String(s).replace(/<[^>]*>/g,'').replace(/[₀-₉]/g,c=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(c));
const atoms=term=>{let [,n,f]=/^(\d*)(.+)$/.exec(term.trim()),out={};n=+n||1;f=f.replace(/\(([^)]+)\)(\d*)/g,(_,g,k)=>g.repeat(+k||1));for (const [,s,k] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) out[s]=(out[s]||0)+n*(+k||1);return out;};
const side=s=>{const sum={};for (const t of s.split(' + ')) for (const [k,v] of Object.entries(atoms(t))) sum[k]=(sum[k]||0)+v;return JSON.stringify(Object.entries(sum).sort());};
const balanced=eq=>{const [l,r]=plain(eq).split(' → ');return side(l)===side(r);};
const charge={Li:1,Na:1,K:1,Rb:1,Cs:1,Be:2,Mg:2,Ca:2,Sr:2,Ba:2,Al:3,F:-1,Cl:-1,Br:-1,I:-1,O:-2,S:-2,Se:-2,N:-3,P:-3};
const gcd=(a,b)=>b?gcd(b,a%b):a,neutral=f=>{const list=Object.entries(atoms(plain(f)));return list.every(([s])=>charge[s])&&list.reduce((s,[k,n])=>s+charge[k]*n,0)===0&&list.reduce((g,[,n])=>gcd(n,g),0)===1;};

test('there are many kinds, with unique names',()=>{assert.ok(kinds.length>=110,String(kinds.length));assert.equal(new Set(kinds.map(k=>k.id)).size,kinds.length);});
test('every draw has a question, one right answer and no loose ends',()=>{
  for (const k of kinds) for (let i=0;i<60;i++) {
    const t=k.make(),where=k.id+': ';assert.ok(t.q&&t.e,where+'question and explanation');
    assert.doesNotMatch(JSON.stringify(t),/undefined|NaN|formelenhet|\[object/,where);
    if (t.form==='choice') {const v=t.options.map(o=>typeof o==='string'?o:String(o.v));assert.equal(new Set(v).size,v.length,where+v);assert.equal(v.filter(x=>x===String(t.a)).length,1,where+v);}
    if (t.form==='multi') assert.ok(t.options.some(o=>o.ok)&&t.options.some(o=>!o.ok),where);
    if (t.form==='place') for (const c of t.chips) assert.ok([].concat(c.to).every(x=>x===null||t.places.some(p=>p.id===x)),where+c.to);
    if (t.form==='numbers') assert.ok(t.fields.every(f=>Number.isInteger(f.a)),where);
    if (t.form==='table') assert.ok(t.a.length&&t.a.every(s=>by[s]),where);
  }
});
test('balanced equations are balanced, and the others are not',()=>{
  for (const id of ['bal-one','bal-one-hard']) for (const t of draws(id)) for (const o of t.options) assert.equal(balanced(o),o===t.a,o);
  for (const t of draws('bal-judge')) for (const c of t.chips) assert.equal(balanced(c.text),c.to==='ja',c.text);
  for (const t of draws('bal-boxes')) assert.ok(balanced(t.a),t.a);
  for (const t of draws('bal-fix')) assert.ok(balanced(/: (.+→.+)\.$/.exec(plain(t.e))[1]),t.e);
  for (const id of ['bal-missing','bal-missing-hard']) for (const t of draws(id)) {const eq=plain(t.figure).replace('?',t.a);assert.ok(balanced(eq),eq);for (const o of t.options) if (o!==t.a) assert.ok(!balanced(plain(t.figure).replace('?',o)),o);}
});
test('salts are neutral, and the wrong formulas are not',()=>{
  for (const id of ['salt-liar','salt-liar-hard']) for (const t of draws(id)) for (const o of t.options) assert.equal(neutral(o),o!==t.a,o+' in '+t.options);
  for (const t of draws('salt-ions')) for (const o of t.options) assert.equal(neutral(o),o===t.a,o);
  for (const id of ['salt-grid','salt-grid-hard','salt-names']) for (const t of draws(id)) for (const c of t.chips) assert.ok(neutral(c.text),c.text);
});
test('rankings can be decided from the trends in groups and periods',()=>{
  for (const [id,down,right] of [['trend-order-r',1,-1],['trend-order-en',-1,1]]) for (const t of draws(id)) {
    // Each step goes the right way in the group, in the period or in both, and never against one of the trends.
    const list=t.places.map(p=>by[p.id]);list.slice(1).forEach((e,i)=>{const a=(e.period-list[i].period)*down,b=(e.group-list[i].group)*right;assert.ok(a>=0&&b>=0&&a+b>0,t.key);});
  }
});
test('the kind changes from task to task, and a task rests for ten draws where the pool allows it',()=>{
  for (const [page,modes] of Object.entries(topics)) for (const [mode,list] of Object.entries(modes)) {
    const mix=mixer([...list,{id:'original',weight:2.5,look:'original',run:true}]),shown=[];
    for (let i=0;i<200;i++) mix.draw({legacy:()=>shown.push(['original','original'+i]),show:t=>shown.push([t.kind,t.key])});
    shown.slice(1).forEach(([k],i)=>assert.notEqual(k,shown[i][0],`${page} ${mode}`));
    assert.ok(new Set(shown.map(s=>s[0])).size===list.length+1,`${page} ${mode}: every kind is used`);
    const share=shown.filter(s=>s[0]==='original').length/200;assert.ok(share>.07&&share<.45,`${page} ${mode}: ${share}`);
  }
  for (const k of kinds) {const seen=[],keys=new Set(Array.from({length:120},()=>k.make().key));if (keys.size<25) continue;const list=Array.from({length:40},()=>fresh(k,seen).key);list.forEach((x,i)=>assert.ok(!list.slice(Math.max(0,i-10),i).includes(x),k.id+' '+x));}
});
