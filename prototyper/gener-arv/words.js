// The list of concepts and the cards. Both use the same definitions.
import {topics} from './topics.js?v=20261230-ga1';
const plain=text=>text.toLocaleLowerCase('nb').replace(/<[^>]+>/g,'');
const sorted=list=>[...list].sort((a,b)=>a.term.localeCompare(b.term,'nb'));
const shuffled=list=>{const a=[...list];for (let i=a.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

export function glossary(host,terms,topic) {
  const list=sorted(terms);
  host.innerHTML=`<div class="gl-bar"><input type="search" placeholder="Søk i begrepene" aria-label="Søk i begrepene"><button type="button">Øv med kort</button></div><dl class="gl-list"></dl>`;
  const input=host.querySelector('input'),box=host.querySelector('dl');
  const draw=()=>{
    const wanted=plain(input.value.trim()),hits=list.filter(t=>plain(t.term+' '+t.text).includes(wanted));
    box.innerHTML=hits.map(t=>`<div><dt>${t.term}</dt><dd>${t.text}</dd></div>`).join('')||'<p>Ingen treff.</p>';
  };
  input.addEventListener('input',draw);draw();
  let stop=null;
  host.querySelector('button').onclick=()=>{
    if (!topic) {location.hash='alle/kort';return;}
    host.replaceChildren();stop=flashcards(host,terms,topic);host.querySelector('.fc-card').focus();
  };
  return ()=>stop?.();
}

export function flashcards(host,terms,topic) {
  let stack=shuffled(terms),at=0,start=null;
  host.innerHTML=`<div class="gl-bar">${topic?'<button type="button" data-list>Vis listen</button>':`<select aria-label="Tema"><option value="">Alle temaer</option>${topics.map(t=>`<option value="${t.id}">${t.title}</option>`).join('')}</select>`}<button type="button" data-mix>Bland kortene</button></div>
  <div class="fc"><button type="button" class="fc-card" aria-pressed="false"><span><span></span><span></span></span></button><div class="fc-row"><button type="button" class="secondary" data-go="-1" aria-label="Forrige kort">←</button><output></output><button type="button" class="secondary" data-go="1" aria-label="Neste kort">→</button></div></div>`;
  const card=host.querySelector('.fc-card'),[front,back]=card.querySelectorAll('span>span'),count=host.querySelector('output');
  const show=()=>{
    const turned=card.getAttribute('aria-pressed')==='true',{term,text}=stack[at];
    card.setAttribute('aria-pressed','false');front.innerHTML=term;count.textContent=`${at+1} av ${stack.length}`;card.setAttribute('aria-label',term+'. Trykk for å snu kortet.');
    // The answer is written after the card has turned back.
    if (turned) setTimeout(()=>{if (stack[at]?.term===term) back.innerHTML=text;},230);else back.innerHTML=text;
  };
  const go=step=>{at=(at+step+stack.length)%stack.length;show();};
  const flip=()=>{
    const open=card.getAttribute('aria-pressed')!=='true';card.setAttribute('aria-pressed',String(open));
    card.setAttribute('aria-label',open?`${stack[at].term}: ${back.textContent}`:stack[at].term+'. Trykk for å snu kortet.');
  };
  card.addEventListener('click',()=>{if (start!=='swiped') flip();start=null;});
  card.addEventListener('touchstart',event=>{const t=event.touches[0];start=[t.clientX,t.clientY];},{passive:true});
  card.addEventListener('touchend',event=>{
    if (!Array.isArray(start)) return;
    const t=event.changedTouches[0],dx=t.clientX-start[0],dy=t.clientY-start[1];
    if (Math.abs(dx)>45&&Math.abs(dx)>1.4*Math.abs(dy)) {event.preventDefault();go(dx<0?1:-1);}
    start=null;
  });
  host.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if (b?.dataset.go) go(Number(b.dataset.go));
    if (b&&'mix' in b.dataset) {stack=shuffled(stack);at=0;show();}
    if (b&&'list' in b.dataset) {stop();host.replaceChildren();inner=glossary(host,terms,topic);}
  });
  host.querySelector('select')?.addEventListener('change',event=>{stack=shuffled(terms.filter(t=>!event.target.value||t.topic===event.target.value));at=0;show();});
  const keys=event=>{
    if (event.target.matches?.('input,select,textarea')||document.querySelector('dialog[open]')) return;
    if (event.key==='ArrowRight'||event.key==='ArrowLeft') {event.preventDefault();go(event.key==='ArrowRight'?1:-1);}
    if (event.code==='Space'&&(event.target===card||!event.target.closest?.('button,a'))) {event.preventDefault();flip();}
  };
  // The space bar also clicks a focused button when it is released.
  const release=event=>{if (event.code==='Space'&&event.target===card) event.preventDefault();};
  let inner=null;
  const stop=()=>{removeEventListener('keydown',keys);removeEventListener('keyup',release);};
  addEventListener('keydown',keys);addEventListener('keyup',release);
  show();
  return ()=>{stop();inner?.();};
}
