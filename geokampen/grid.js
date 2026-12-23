import {withLatitude} from '../assets/geography/quiz-assets/geogrid-latitudes.js?v=2';
import {pool, candidates, cellPoints} from '../assets/geography/quiz-assets/geogrid-rules.js';
const sorted=pool.slice().sort((a,b)=>a.localeCompare(b,'nb'));
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f.]/g,'').trim().toLowerCase();
const byName=new Map(pool.map((name,i)=>[norm(name),i]));
export function render({root,question:q,submit,save,draft,signal,escape:esc}){
  q={...q,rows:q.rows.map(withLatitude),cols:q.cols.map(withLatitude)};
  const cells=candidates(q.profile);
  if(q.bonus) for(const ids of cells) ids.sort((a,b)=>q.bonus[b]-q.bonus[a]||pool[a].localeCompare(pool[b],'nb'));
  const solved=new Map(),used=new Set(),wrong=Array(9).fill(0),history=[];
  let active=-1,raw=0,submitted=false;
  const label=i=>[q.rows[Math.floor(i/3)],q.cols[i%3]];
  const axis=s=>'<div class="gg-axis">'+esc(s).replace(/(\d) (?=\d{3})/g,'$1 ').replace(/–/g,'–&#8203;').replace(/(Hoved|hoved)(stad)/g,'$1&shy;$2')
    .replace(/(lande)(grens)/g,'$1&shy;$2').replace(/(bok)(staver)/g,'$1&shy;$2')+'</div>';
  const row=(s,r)=>axis(s)+[0,1,2].map(c=>{
    const i=r*3+c;
    return '<button type="button" class="gg-cell" data-cell="'+i+'" aria-label="'+esc(label(i).join(' · '))+'"><span aria-hidden="true">+</span></button>';
  }).join('');
  root.innerHTML=`<div class="gg">
    <div class="gg-top"><div class="gg-heading"><h2>Fyll tre valgfrie ruter</h2>
      <p class="gg-note"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="m12 1 3.2 7.1 7.8.9-5.8 5.5 1.6 7.6-6.8-3.9-6.8 3.9 1.6-7.6L1 9l7.8-.9Z"/></svg>${q.bonus?'Mindre kjente land':'Mindre land'} gir flere poeng</p></div>
    <div class="gg-totals" aria-live="polite"><b id="gg-count"></b><span id="gg-points"></span></div></div>
    <div class="gg-board"><div class="gg-axis gg-corner" aria-hidden="true">×</div>
      ${q.cols.map(axis).join('')}${q.rows.map(row).join('')}</div>
    <p class="gg-help">Bruk hvert land én gang. Ruter med få mulige svar gir ekstra poeng. Feil svar koster 10 brettpoeng i den ruta.</p>
    <dialog class="gg-dialog" aria-labelledby="gg-title">
      <form><h2 id="gg-title">Hvilket land passer begge?</h2>
        <div id="gg-pair"></div>
        <input class="field" list="gg-countries" placeholder="Skriv et land …" aria-label="Land" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="65" required>
        <datalist id="gg-countries"></datalist>
        <div id="gg-hint" role="status"></div>
        <div class="row"><button type="button" class="btn">Avbryt</button><button class="btn primary" type="submit">Svar</button></div>
      </form>
    </dialog>
  </div>`;
  const get=s=>root.querySelector(s);
  const dialog=get('.gg-dialog'),input=get('.gg-dialog input'),hint=get('#gg-hint');
  const buttons=[...root.querySelectorAll('.gg-cell')];
  function update(){
    get('#gg-count').textContent=solved.size+' av 3';
    get('#gg-points').textContent=raw+' / '+q.max+' brettpoeng';
  }
  function finish(){
    if(signal.aborted||submitted)return;
    submitted=true;
    submit(history.slice());
  }
  function value(i,id){
    const base=cellPoints(q,cells[i],id);
    return Math.max(25,base-10*wrong[i]);
  }
  function move(i,id,replaying=false){
    if(!Number.isInteger(i)||i<0||i>8||!pool[id]||solved.has(i)||used.has(id)||solved.size>=3)return;
    const ids=cells[i],rank=ids.indexOf(id),name=pool[id];
    if(rank<0){
      // The standalone score reaches its floor before 20 errors in a cell.
      if(wrong[i]<20){wrong[i]++;history.push([i,name]);}
      if(!replaying){
        save(history.slice());
        hint.textContent=name+' passer ikke begge kriteriene. Prøv igjen.';
        input.focus();
        input.select();
      }
      return;
    }
    const points=value(i,id);
    raw+=points;
    solved.set(i,id);
    used.add(id);
    history.push([i,name]);
    if(dialog.open) dialog.close();
    const button=buttons[i];
    button.classList.add('gg-right');
    button.disabled=true;
    button.innerHTML='<strong>'+esc(name)+'</strong><small>+'+points+' p</small>';
    button.setAttribute('aria-label',label(i).join(' · ')+' · '+name+' · '+points+' poeng');
    update();
    if(replaying) return;
    save(history.slice());
    if(solved.size===3)finish();
    else buttons.find(b=>!b.disabled)?.focus({preventScroll:true});
  }
  for(const [i,button] of buttons.entries()){
    button.onclick=()=>{
      if(submitted||solved.has(i))return;
      active=i;
      get('#gg-pair').innerHTML=label(i).map(s=>'<b>'+esc(s)+'</b>').join('<span>+</span>');
      get('#gg-countries').innerHTML=sorted.filter(n=>!used.has(byName.get(norm(n)))).map(n=>'<option value="'+esc(n)+'"></option>').join('');
      hint.textContent='';
      input.value='';
      dialog.showModal();
      input.focus();
    };
  }
  get('.gg-dialog button[type="button"]').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
  get('.gg-dialog form').onsubmit=e=>{
    e.preventDefault();
    const id=byName.get(norm(input.value));
    if(id===undefined){hint.textContent='Velg et land i lista.';return;}
    if(used.has(id)){hint.textContent='Du har allerede brukt '+pool[id]+'.';return;}
    move(active,id);
  };
  signal.addEventListener('abort',()=>{if(dialog.open)dialog.close();},{once:true});
  if(Array.isArray(draft))for(const entry of draft){
    if(Array.isArray(entry))move(entry[0],pool.indexOf(entry[1]),true);
  }
  update();
  if(solved.size===3)setTimeout(finish,0);
  return result=>{
    if(dialog.open)dialog.close();
    submitted=true;
    get('.gg-help').textContent='Trykk på en rute for å se alle svar og brettpoeng.'+
      (wrong.some(Boolean)?' Trekk for feil er regnet med i den aktuelle ruta.':'');
    const item=(i,id)=>{
      const chosen=solved.get(i)===id;
      return `<div class="gg-option${chosen?' picked':''}"><span>${chosen?'✓ ':''}${esc(pool[id])}</span><b>${value(i,id)}</b></div>`;
    };
    for(const [i,ids] of cells.entries()){
      const chosen=solved.get(i);
      // Show a spread of scores, always including the player's own choice.
      const examples=new Set([ids[0],ids.at(-1)]);
      if(chosen!==undefined)examples.add(chosen);
      if(examples.size<3)examples.add(ids[Math.floor(ids.length/2)]);
      const button=buttons[i];
      button.disabled=false;
      button.classList.add('gg-review');
      button.innerHTML=ids.filter(id=>examples.has(id)).map(id=>item(i,id)).join('');
      button.setAttribute('aria-label',label(i).join(' · ')+'. Vis alle '+ids.length+' svar.');
      button.onclick=()=>{
        dialog.innerHTML=`<div class="gg-all"><h2 id="gg-title">Mulige svar</h2>
          <div id="gg-pair">${label(i).map(s=>'<b>'+esc(s)+'</b>').join('<span>+</span>')}</div>
          <p>Brettpoeng${wrong[i]?' etter '+wrong[i]+' feil i ruta':''}</p>
          <div class="gg-options">${ids.map(id=>item(i,id)).join('')}</div>
          <button type="button" class="btn wide">Lukk</button></div>`;
        dialog.querySelector('button').onclick=()=>dialog.close();
        dialog.showModal();
      };
    }
  };
}

