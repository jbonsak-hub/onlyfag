// One self-contained page with every kind in naturfag/kjemi, for reading through them quickly. It works offline from a double click.
// node scripts/build-chemistry-overview.mjs <out.html> [git revision to compare with]
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const root=new URL('../',import.meta.url).pathname,[,,out,since]=process.argv,read=f=>readFileSync(root+f,'utf8');
const files=['data','figures','forms','topics/atoms','topics/ions','topics/bonds','topics/reactions','topics/carbon'],id=f=>'M_'+f.split('/').pop();

// Every module becomes a function that returns what it exports.
const wrap=f=>{const names=[];let s=read(`naturfag/kjemi/${f}.js`)
  .replace(/^import (\{[^}]+\}) from '([^'?]+)[^']*';$/gm,(_,list,from)=>`const ${list}=${id(from.replace('.js',''))};`)
  .replace(/^export (const|function) ([\w$]+)/gm,(_,k,n)=>{names.push(n);return `${k} ${n}`;})
  .replace(/^export \{([^}]+)\};$/gm,(_,list)=>{names.push(...list.split(',').map(n=>n.trim()));return '';});
  if (/^(import|export) /m.test(s)) throw new Error('not bundled: '+f);return `const ${id(f)}=(()=>{\n${s}\nreturn {${names.join(',')}};})();`;};

// New or changed since the given revision: the text of each kind, without the version tags. A kind made by a function has its name in the export.
const marks={},kindsIn=s=>{const all=s.replace(/\?v=[\w-]+|weight:[\d.]+,/g,'').split(/\n(?=(?:const|function|export|\/\/) ?)/),find=name=>all.find(t=>new RegExp(`^(const|function) ${name}\\b`).test(t))||'';
  return Object.fromEntries(all.flatMap(t=>[...[...t.matchAll(/id:'([\w-]+)'/g)].map(m=>[m[1],t]),...(t.startsWith('export')?[...t.matchAll(/(\w+)\('([\w-]+)'/g)].map(m=>[m[2],find(m[1])+m[0]]):[])]));};
if (since) for (const f of files.slice(3)) {
  const before=execFileSync('git',['show',`${since}:naturfag/kjemi/${f}.js`],{cwd:root,encoding:'utf8',maxBuffer:1e8}),old=kindsIn(before),now=kindsIn(read(`naturfag/kjemi/${f}.js`));
  for (const [k,t] of Object.entries(now)) if (!(k in old)) marks[k]='Ny';else if (old[k]!==t||/\b(table|compass)\(/.test(t)) marks[k]='Endret';
}

const styles=[...read('naturfag.html').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n')+'\n'+read('naturfag/kjemi/style.css').replace(/^@import.*$/gm,'');
const groups=[['atoms','atom','Atomer',{identify:'Finn grunnstoff',facts:'Atomdata',trend:'Trender'}],['periodic','periodic','Periodesystem',{general:'Generelt'}],['ionsalts','ionSalt','Ioner og salter',{charged:'Ladde atomer',build:'Bygg salt',hard:'Bygg salt – vanskelig',interpret:'Tolk formel',transfer:'Elektronoverføring'}],['binding','binding','Sterke bindinger',{general:'Generelt',molecules:'Molekyler (utfordring)'}],['polar','polar','Polaritet og svake bindinger',{polarity:'Polar/upolar',weak:'Svake bindinger'}],['solubility','sol','Løselighet',{like:'Likt løser likt',saltstrength:'Salter'}],['balance','balance','Reaksjonslikninger',{basic:'Grunnleggende',hard:'Utfordring'}],['carbon','carbon','Karbonkjemi',{combustion:'Kjemiske reaksjoner med karbon',inorganic:'Uorganiske karbonforbindelser',organic:'Organisk kjemi'}],['combustion','combustion','Forbrenning',{main:''}]];

function app(groups,sets,marks,render,defs) {
  const $=s=>document.querySelector(s),items=[],make=(tag,cls,text)=>{const n=document.createElement(tag);if (cls) n.className=cls;if (text) n.textContent=text;return n;};let answers=false,number=0;
  defs();
  for (const [key,area,title,modes] of groups) {
    const page=make('section','page active');page.id='page-'+(key==='atoms'?'atom':key);page.append(make('h2','',title));const link=make('a','',title);link.href='#'+page.id;$('nav').append(link);
    for (const [mode,name] of Object.entries(modes)) {
      if (name) page.append(make('h3','',name));
      for (const kind of sets[key][mode]) {
        const box=make('article','ov-item'),head=make('div','ov-head'),card=make('div','card'),host=make('div','is-kx'),again=make('button','ov-again','Ny variant');host.id=area+'Area';again.type='button';
        head.append(make('b','',String(++number)));if (marks[kind.id]) head.append(make('span',marks[kind.id]==='Ny'?'is-new':'',marks[kind.id]));head.append(again);card.append(host);box.append(head,card);page.append(box);
        const item={kind,task:null,box,draw(fresh=true) {if (fresh||!item.task) item.task=kind.make();host.dataset.answer='';const r=render(host,item.task,{record(){},next(){}});if (answers) (r.querySelector('[data-solve]')||{click:r.kit.show}).click();}};
        again.onclick=()=>item.draw();items.push(item);
      }
    }
    $('main').append(page);
  }
  $('#ov-count').textContent=number+' oppgavetyper';
  // Layout is measured while drawing, so a figure is drawn when it comes near the screen.
  const seen=new IntersectionObserver(list=>list.forEach(e=>{if (e.isIntersecting) {seen.unobserve(e.target);items.find(i=>i.box===e.target).draw();}}),{rootMargin:'1600px'});items.forEach(i=>seen.observe(i.box));
  const redraw=fresh=>{const y=[...document.querySelectorAll('.ov-item')].find(b=>b.getBoundingClientRect().bottom>70),top=y?.getBoundingClientRect().top;items.forEach(i=>i.task&&i.draw(fresh));if (y) scrollBy({top:y.getBoundingClientRect().top-top,behavior:'instant'});};
  $('#ov-answers').onclick=e=>{answers=!answers;e.target.setAttribute('aria-pressed',answers);e.target.textContent=answers?'Skjul svar':'Vis svar';redraw(false);};
  $('#ov-all').onclick=()=>redraw(true);
  $('#ov-dark').onclick=()=>{const on=document.documentElement.classList.toggle('dark');document.body.classList.toggle('dark',on);};
  $('#ov-changed')?.addEventListener('click',e=>{const on=e.target.getAttribute('aria-pressed')!=='true';e.target.setAttribute('aria-pressed',on);document.body.classList.toggle('only-changed',on);});
  for (const i of items) if (!marks[i.kind.id]) i.box.classList.add('is-same');
}

const own=`
html{font-size:100%!important;scroll-padding-top:112px}body{display:block!important;overflow-x:hidden;font-family:Inter,"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif!important;--nf-dark-canvas:#0f1614}
body::before,body::after{display:none!important}
.ov-bar{position:sticky;top:0;z-index:60;background:var(--panel);border-bottom:1px solid var(--line);padding:9px 20px}.ov-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;max-width:1050px;margin:auto}
.ov-bar h1{font-size:18px;margin:0 6px 0 0}#ov-count{color:var(--muted);font-size:14px;margin-right:auto}
.ov-bar button,.ov-again{font:inherit;font-size:14px;font-weight:700;min-height:36px;padding:0 13px;border:1px solid var(--line);border-radius:9px;background:var(--panel2);color:var(--text);cursor:pointer}.ov-bar button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--panel)}
nav{display:flex;flex-wrap:wrap;gap:2px 13px;max-width:1050px;margin:6px auto 0}nav a{color:var(--accent2);font-size:14px;font-weight:650;text-decoration:none;padding:3px 0}nav a:hover{text-decoration:underline}
main{display:block;max-width:1090px;margin:0 auto;padding:6px 20px 60px}.page{display:block!important;padding:0!important;max-width:none!important}
main h2{font-size:25px;margin:34px 0 4px}main h3{font-size:17px;margin:20px 0 10px;color:var(--muted)}
.ov-item{margin:0 0 26px;min-height:240px}.ov-head{display:flex;align-items:center;gap:10px;margin-bottom:7px}.ov-head b{font-size:18px;min-width:28px}.ov-head span{font-size:12.5px;font-weight:750;padding:3px 9px;border-radius:99px;background:var(--panel2);border:1px solid var(--line);color:var(--muted)}.ov-head .is-new{background:var(--soft);border-color:transparent;color:var(--accent2)}.ov-again{margin-left:auto}
.ov-item .card{width:auto!important;max-width:none!important;min-height:0!important;margin:0!important;padding:20px 22px 24px!important;background:var(--panel);border:1px solid var(--line);border-radius:14px}
.only-changed .is-same{display:none}
@media(max-width:560px){main,.ov-bar{padding-inline:12px}.ov-item .card{padding:14px 13px 20px!important}nav,.ov-row{flex-wrap:nowrap;overflow-x:auto;white-space:nowrap}.ov-row>*{flex:none}#ov-count{display:none}}`;
const html=`<!doctype html>
<html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kjemi: alle oppgavetypene</title>
<style>${styles}</style><style>${own}</style></head>
<body><header class="ov-bar"><div class="ov-row"><h1>Kjemi: nye oppgaver</h1><span id="ov-count"></span>${since?'<button type="button" id="ov-changed" aria-pressed="false">Bare nye og endrede</button>':''}<button type="button" id="ov-answers" aria-pressed="false">Vis svar</button><button type="button" id="ov-all">Nye varianter</button><button type="button" id="ov-dark">Mørk/lys</button></div><nav aria-label="Tema"></nav></header><main></main>
<script>
${files.map(wrap).join('\n')}
(${app})(${JSON.stringify(groups)},{...M_atoms,...M_ions,...M_bonds,...M_reactions,...M_carbon},${JSON.stringify(marks)},M_forms.render,M_figures.defs);
</script></body></html>`;
if ((html.match(/<\/script>/g)||[]).length!==1) throw new Error('a module closes the script');
writeFileSync(out,html);console.log(out,Math.round(html.length/1024)+' kB',Object.values(marks).filter(m=>m==='Ny').length+' new',Object.values(marks).filter(m=>m==='Endret').length+' changed');
