import {withLatitude} from '../assets/geography/quiz-assets/geogrid-latitudes.js';
// Same ascending area order as the GeoGrid snapshot in grid.mjs.
const pool=["Vatikanstaten","Monaco","San Marino","Liechtenstein","Malta","Andorra","São Tomé og Príncipe","Luxemburg","Palestina","Kypros","Vanuatu","Trinidad og Tobago","Libanon","Brunei","Kosovo","Qatar","Jamaica","Montenegro","Gambia","Øst-Timor","Bahamas","Kuwait","Eswatini","Slovenia","Fiji","El Salvador","Djibouti","Belize","Israel","Rwanda","Salomonøyene","Nord-Makedonia","Burundi","Ekvatorial-Guinea","Lesotho","Haiti","Armenia","Albania","Belgia","Moldova","Taiwan","Guinea-Bissau","Bhutan","Nederland","Danmark","Estland","Sveits","Slovakia","Den dominikanske republikk","Bosnia-Hercegovina","Costa Rica","Kroatia","Irland","Togo","Litauen","Latvia","Sri Lanka","Georgia","Panama","Sierra Leone","Serbia","De forente arabiske emirater","Tsjekkia","Østerrike","Jordan","Aserbajdsjan","Ungarn","Portugal","Liberia","Sør-Korea","Island","Guatemala","Bulgaria","Malawi","Honduras","Cuba","Benin","Eritrea","Nord-Korea","Nicaragua","Hellas","Bangladesh","Tadsjikistan","Surinam","Nepal","Tunisia","Uruguay","Kambodsja","Syria","Senegal","Kirgisistan","Belarus","Guyana","Laos","Romania","Guinea","Ghana","Uganda","Storbritannia","Ecuador","Gabon","Burkina Faso","New Zealand","Filippinene","Oman","Polen","Italia","Elfenbenskysten","Vietnam","Malaysia","Kongo-Brazzaville","Finland","Tyskland","Zimbabwe","Norge","Paraguay","Japan","Irak","Sverige","Jemen","Kamerun","Usbekistan","Papua Ny-Guinea","Turkmenistan","Somalia","Spania","Thailand","Ukraina","Madagaskar","Kenya","Marokko","Botswana","Den sentralafrikanske republikk","Sør-Sudan","Frankrike","Afghanistan","Myanmar","Zambia","Tyrkia","Mosambik","Chile","Namibia","Pakistan","Nigeria","Venezuela","Tanzania","Egypt","Mauritania","Bolivia","Etiopia","Colombia","Niger","Sør-Afrika","Mali","Angola","Tsjad","Peru","Mongolia","Iran","Libya","Indonesia","Sudan","Saudi-Arabia","Mexico","Algerie","DR Kongo","Kasakhstan","Argentina","India","Australia","Brasil","Kina","USA","Canada","Russland"];
const sorted=pool.slice().sort((a,b)=>a.localeCompare(b,'nb'));
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f.]/g,'').trim().toLowerCase();
const byName=new Map(pool.map((name,i)=>[norm(name),i]));
export function render({root,question:q,submit,save,draft,signal,escape:esc}){
  q={...q,rows:q.rows.map(withLatitude),cols:q.cols.map(withLatitude)};
  const cells=Array.from({length:9},(_,cell)=>{
    const mask=(1<<Math.floor(cell/3))|(8<<(cell%3));
    return q.profile.flatMap((v,i)=>(v&mask)===mask?[i]:[]);
  });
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
    <div class="gg-top"><div><h2>Fyll tre valgfrie ruter</h2><p class="gg-note">Mindre land gir flere poeng.</p></div>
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
    const ids=cells[i],rank=ids.indexOf(id);
    const base=100+Math.round(80*Math.max(0,Math.min(1,(32-ids.length)/30)))+
      Math.round(26*(1-rank/(ids.length-1)));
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
