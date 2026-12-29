const nuclei = [
  ['A',4,5,.15,.15], ['B',1,1,.53,.13], ['C',3,4,.84,.19],
  ['D',2,1,.28,.37], ['E',4,3,.68,.39],
  ['F',5,6,.13,.62], ['G',1,2,.49,.60], ['H',3,3,.86,.61],
  ['I',2,2,.30,.85], ['J',4,6,.72,.85]
].map(([label,z,n,x,y]) => ({label,z,n,x,y}));

const lattice = [
  [0,0], [-5,-8.66], [5,-8.66], [10,0], [5,8.66], [-5,8.66], [-10,0],
  [-15,-8.66], [15,8.66], [15,-8.66], [-15,8.66]
];

function nucleusContent({label,z,n}, index) {
  const total=z+n, offset=index * 3 % total;
  const particles=lattice.slice(0,total).map(([x,y], position) => {
    const order=(position + offset) % total;
    const proton=Math.floor((order+1)*z/total) !== Math.floor(order*z/total);
    return {x,y,proton};
  });
  const middleX=(Math.max(...particles.map(p=>p.x)) + Math.min(...particles.map(p=>p.x)))/2;
  const middleY=(Math.max(...particles.map(p=>p.y)) + Math.min(...particles.map(p=>p.y)))/2;
  const spoken=particles.map(({proton})=>proton?'proton':'nøytron').join(', ');
  const circles=particles.map(({x,y,proton})=>
    `<g transform="translate(${x} ${y})"><circle r="4.4" class="${proton?'ra-ig-proton':'ra-ig-neutron'}"/>${proton?'<path d="M-2 0h4M0-2v4" class="ra-ig-plus"/>':''}</g>`
  ).join('');
  return `<button type="button" class="ra-ig-piece" data-ig-piece="${index}" aria-pressed="false" aria-label="Kjerne ${label}. ${spoken}.">
    <svg viewBox="-22 -15 44 30" aria-hidden="true" focusable="false"><g transform="translate(${-middleX} ${-middleY})">${circles}</g></svg>
    <span>${label}</span>
  </button>`;
}

export const isotopeGroupingFigure = `<style>
  .ra-isotope-grouping {container-type:inline-size;min-width:0;color:var(--ink)}
  .ra-ig-board {position:relative;isolation:isolate;min-width:0;height:clamp(272px,63cqi,362px);border:1px solid var(--line);border-radius:8px;background:var(--surface);overflow:hidden}
  .ra-ig-legend,.ra-ig-tools {display:flex;flex-wrap:wrap;align-items:center;gap:5px 11px;margin:0 0 6px}
  .ra-ig-legend span {display:inline-flex;align-items:center;gap:4px;font-size:.84rem;color:var(--muted)}
  .ra-ig-legend i {display:grid;place-items:center;width:1em;height:1em;border-radius:50%;font-style:normal;color:white;background:#236683;line-height:1}
  .ra-ig-legend .ra-ig-legend-proton {background:#a94d28;font-weight:750}
  .ra-ig-board .ra-ig-piece {
    position:absolute;z-index:1;display:grid;grid-template-rows:minmax(0,1fr) auto;place-items:center;
    width:clamp(44px,12cqi,68px);aspect-ratio:1;min-width:0;padding:2px 3px;border:1px solid var(--line);
    border-radius:7px;transform:translate(-50%,-50%);color:var(--ink);background:var(--bg);
    touch-action:none;cursor:grab;user-select:none;
  }
  .ra-ig-board .ra-ig-piece svg {display:block;width:100%;height:100%;min-height:0;overflow:visible;pointer-events:none}
  .ra-ig-board .ra-ig-piece span {font-size:.8rem;font-weight:750;line-height:1;pointer-events:none}
  .ra-ig-board .ra-ig-piece[aria-pressed="true"],.ra-ig-board .ra-ig-piece[data-ig-near] {border-color:var(--green);background:var(--green-soft)}
  .ra-ig-board .ra-ig-piece[data-ig-dragging] {z-index:3;cursor:grabbing}
  .ra-ig-proton {fill:url(#ra-ig-p)}
  .ra-ig-neutron {fill:url(#ra-ig-n)}
  .ra-ig-plus {fill:none;stroke:#fff;stroke-width:1.15;stroke-linecap:round}
  .ra-ig-lines {position:absolute;inset:0;z-index:0;width:100%;height:100%!important;pointer-events:none}
  .ra-ig-lines line {stroke:var(--green);stroke-width:3;stroke-linecap:round}
  .ra-ig-instruction {margin:6px 0;color:var(--muted);font-size:.8rem}
  .ra-ig-tools {margin:0}
  .ra-ig-tools button {min-height:35px;padding:4px 9px;font-size:.86rem}
  .ra-ig-status {min-height:1.3em;margin:5px 0 0;line-height:1.35;font-size:.85rem;color:var(--muted)}
  .ra-ig-status[data-result="correct"] {color:var(--green)}
  .ra-ig-status[data-result="wrong"] {color:var(--red)}
</style>
<div class="ra-isotope-grouping">
  <div class="ra-ig-legend"><span><i class="ra-ig-legend-proton" aria-hidden="true">+</i>Proton</span><span><i aria-hidden="true"></i>Nøytron</span></div>
  <div class="ra-ig-board" role="group" aria-label="Flyttbare atomkjerner" aria-describedby="ra-ig-instructions">
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[['p','#ff9a5c','#d8652c','#8f3712'],['n','#7cc0fb','#3a86cc','#164a80']].map(([kind,...stops])=>`<radialGradient id="ra-ig-${kind}" cx=".36" cy=".3" r=".75">${stops.map((color,i)=>`<stop offset="${i/2}" stop-color="${color}"/>`).join('')}</radialGradient>`).join('')}</defs></svg>
    <svg class="ra-ig-lines" aria-hidden="true" focusable="false"></svg>
    ${nuclei.map(nucleusContent).join('')}
  </div>
  <p id="ra-ig-instructions" class="ra-ig-instruction">Du kan også velge to kjerner etter tur.<span class="sr-only"> Bruk Enter eller mellomrom for å velge, og piltastene for å flytte.</span></p>
  <div class="ra-ig-tools">
    <button type="button" data-ig-check>Sjekk</button>
    <button type="button" class="secondary" data-ig-detach disabled>Løsne</button>
    <button type="button" class="secondary" data-ig-undo disabled>Angre</button>
    <button type="button" class="secondary" data-ig-reset>Nullstill</button>
  </div>
  <p class="ra-ig-status" role="status"></p>
</div>`;

const initialState = () => nuclei.map(({x,y},group)=>({x,y,group}));
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const clamp = (value,min,max) => Math.min(max,Math.max(min,value));

export function mountIsotopeGrouping(root,{onCheck}={}) {
  const board=root.querySelector('.ra-ig-board'), lines=board.querySelector('.ra-ig-lines');
  const buttons=[...board.querySelectorAll('[data-ig-piece]')];
  const status=root.querySelector('.ra-ig-status');
  const detach=root.querySelector('[data-ig-detach]'), undo=root.querySelector('[data-ig-undo]');
  const listeners=new AbortController();
  const listen=(node,event,fn)=>node.addEventListener(event,fn,{signal:listeners.signal});
  let pieces=initialState(), selected=null, nextGroup=pieces.length;
  const history=[];
  let drag, near;
  const handledPointerClicks=new WeakMap();
  let width=0, height=0, tile=0;

  const toPixels=({x,y})=>({x:x*width,y:y*height});
  const toRatios=({x,y})=>({x:x/width,y:y/height});
  const byGroup=group=>pieces.map((piece,index)=>piece.group===group?index:null).filter(index=>index!==null);
  const step=()=>tile+4;
  const margin=()=>tile/2+4;
  const within=()=>({left:margin(),right:width-margin(),top:margin(),bottom:height-margin()});
  const fitted=({x,y})=>{
    const {left,right,top,bottom}=within();
    return {x:clamp(x,left,right),y:clamp(y,top,bottom)};
  };
  const pointOnBoard=(event,offset={x:0,y:0})=>{
    const bounds=board.getBoundingClientRect();
    return fitted({x:event.clientX-bounds.left-board.clientLeft-offset.x,y:event.clientY-bounds.top-board.clientTop-offset.y});
  };

  function measure(){
    width=board.clientWidth;
    height=board.clientHeight;
    tile=buttons[0].offsetWidth;
  }
  function transformButton(index,point){
    Object.assign(buttons[index].style,{left:`${point.x}px`,top:`${point.y}px`});
  }
  function message(text='',result){
    status.textContent=text;
    if(result)status.dataset.result=result;
    else delete status.dataset.result;
  }
  function render(){
    if(!width||!height)return;
    pieces.forEach((piece,index)=>{
      transformButton(index,fitted(toPixels(piece)));
      buttons[index].setAttribute('aria-pressed',String(selected===index));
    });
    detach.disabled=selected===null||byGroup(pieces[selected].group).length<2;
    undo.disabled=!history.length;
    const groups=new Map();
    pieces.forEach((piece,index)=>{
      const group=groups.get(piece.group)??[];
      group.push(fitted(toPixels(pieces[index])));
      groups.set(piece.group,group);
    });
    const edges=[];
    for(const group of groups.values()){
      const connected=[group.pop()];
      while(group.length){
        let source=connected[0], target=group[0], shortest=distance(source,target);
        for(const point of connected)for(const candidate of group){
          const length=distance(point,candidate);
          if(length<shortest){source=point;target=candidate;shortest=length}
        }
        edges.push(`<line x1="${source.x}" y1="${source.y}" x2="${target.x}" y2="${target.y}"/>`);
        connected.push(target);
        group.splice(group.indexOf(target),1);
      }
    }
    lines.setAttribute('viewBox',`0 0 ${width} ${height}`);
    lines.innerHTML=edges.join('');
  }

  function spare(point,occupied){
    const {left,right,top,bottom}=within();
    if(point.x<left||point.x>right||point.y<top||point.y>bottom)return false;
    return occupied.every(other=>Math.abs(point.x-other.x)>=step()-.1||Math.abs(point.y-other.y)>=step()-.1);
  }
  function occupiedExcept(excluded){
    return pieces.flatMap((piece,index)=>excluded.has(index)?[]:[fitted(toPixels(piece))]);
  }
  function nearestAvailable(position,occupied,candidates){
    return candidates.filter(point=>spare(point,occupied))
      .sort((a,b)=>distance(a,position)-distance(b,position))[0];
  }
  function openPosition(position,index){
    const candidates=[fitted(position)];
    const {left,right,top,bottom}=within();
    for(let y=top;y<=bottom;y+=step())for(let x=left;x<=right;x+=step())candidates.push({x,y});
    return nearestAvailable(position,occupiedExcept(new Set([index])),candidates)??fitted(toPixels(pieces[index]));
  }
  function snapPosition(position,index,target){
    const members=byGroup(pieces[target].group).filter(member=>member!==index);
    const originals=members.map(member=>fitted(toPixels(pieces[member])));
    const occupied=occupiedExcept(new Set([index,...members]));
    const shifts=[0,-.15,.15,-.3,.3,-.45,.45];
    const offsets=shifts.flatMap(x=>shifts.map(y=>({x,y}))).sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y));
    const gap=step();
    for(const offset of offsets){
      const shifted=originals.map(({x,y})=>({x:x+offset.x*tile,y:y+offset.y*tile}));
      if(!shifted.every(point=>spare(point,occupied)))continue;
      const adjacent=shifted.flatMap(({x,y})=>[{x:x-gap,y},{x:x+gap,y},{x,y:y-gap},{x,y:y+gap}]);
      const point=nearestAvailable(position,[...occupied,...shifted],adjacent);
      if(point)return {point,edits:offset.x||offset.y?members.map((member,i)=>[member,shifted[i]]):[]};
    }
    return {point:openPosition(position,index),edits:[]};
  }
  function closeTo(position,index){
    let nearest=null, shortest=step()*.91;
    pieces.forEach((piece,candidate)=>{
      if(candidate===index)return;
      const length=distance(position,fitted(toPixels(piece)));
      if(length<shortest){nearest=candidate;shortest=length}
    });
    return nearest;
  }
  function remember(){
    history.push(pieces.map(piece=>({...piece})));
  }
  function place(index,position,target=null){
    const current=fitted(toPixels(pieces[index]));
    const {point,edits}=target===null?{point:openPosition(position,index),edits:[]}:snapPosition(position,index,target);
    const group=target===null?nextGroup++:pieces[target].group;
    if(!edits.length&&distance(point,current)<.1&&(target===null?byGroup(pieces[index].group).length===1:group===pieces[index].group)){
      render();
      return;
    }
    remember();
    for(const [member,spot] of edits)Object.assign(pieces[member],toRatios(spot));
    pieces[index]={...toRatios(point),group};
    selected=null;
    if(target===null)message();
    else message(`Kjerne ${nuclei[index].label} og ${nuclei[target].label} er i samme gruppe.`);
    render();
  }
  function clearNear(){
    if(near!==undefined&&near!==null)delete buttons[near].dataset.igNear;
    near=null;
  }
  function choosePiece(index){
    if(selected!==null&&selected!==index){
      place(selected,fitted(toPixels(pieces[selected])),index);
      return;
    }
    selected=selected===index?null:index;
    message(selected===null?'':`Kjerne ${nuclei[index].label} er valgt.`);
    render();
  }
  function startDrag(event){
    const button=event.target.closest('[data-ig-piece]');
    if(!button||event.button!==0||drag)return;
    if(event.pointerType!=='touch')handledPointerClicks.delete(button);
    const index=Number(button.dataset.igPiece), point=pointOnBoard(event);
    const origin=fitted(toPixels(pieces[index]));
    drag={index,button,id:event.pointerId,x:event.clientX,y:event.clientY,offset:{x:point.x-origin.x,y:point.y-origin.y},moving:false};
  }
  function moveDrag(event){
    if(!drag||event.pointerId!==drag.id)return;
    if(!drag.moving){
      if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<5)return;
      drag.moving=true;
      drag.button.setPointerCapture?.(event.pointerId);
      drag.button.dataset.igDragging='';
    }
    const point=pointOnBoard(event,drag.offset);
    transformButton(drag.index,point);
    clearNear();
    near=closeTo(point,drag.index);
    if(near!==null)buttons[near].dataset.igNear='';
  }
  function finishDrag(event){
    if(!drag||event.pointerId!==drag.id)return;
    const movement=drag;
    drag=null;
    clearNear();
    delete movement.button.dataset.igDragging;
    if(event.type==='pointercancel'){render();return}
    if(!movement.moving){
      if(event.pointerType==='touch'){
        handledPointerClicks.set(movement.button,performance.now());
        choosePiece(movement.index);
      }
      return;
    }
    handledPointerClicks.set(movement.button,performance.now());
    const point=pointOnBoard(event,movement.offset);
    place(movement.index,point,closeTo(point,movement.index));
  }

  measure();
  render();
  listen(board,'pointerdown',startDrag);
  listen(window,'pointermove',moveDrag);
  listen(window,'pointerup',finishDrag);
  listen(window,'pointercancel',finishDrag);
  listen(board,'click',event=>{
    const button=event.target.closest('[data-ig-piece]');
    if(!button){
      if(selected!==null)place(selected,pointOnBoard(event));
      return;
    }
    const handledAt=handledPointerClicks.get(button);
    if(event.detail!==0&&handledAt!==undefined&&performance.now()-handledAt<500)return;
    choosePiece(Number(button.dataset.igPiece));
  });
  listen(board,'keydown',event=>{
    const button=event.target.closest('[data-ig-piece]');
    if(!button)return;
    if(event.key==='Escape'){
      selected=null;
      message();
      render();
      return;
    }
    const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if(!direction)return;
    event.preventDefault();
    const index=Number(button.dataset.igPiece);
    const {x,y}=fitted(toPixels(pieces[index]));
    const point=fitted({x:x+direction[0]*step()*.6,y:y+direction[1]*step()*.6});
    place(index,point,closeTo(point,index));
  });
  listen(detach,'click',()=>{
    if(selected===null)return;
    const index=selected, {x,y}=fitted(toPixels(pieces[index]));
    place(index,{x,y:y+(y>height/2?-step():step())});
    message(`Kjerne ${nuclei[index].label} er løsnet.`);
    buttons[index].focus();
  });
  listen(undo,'click',()=>{
    if(!history.length)return;
    pieces=history.pop();
    selected=null;
    message('Siste flytting er angret.');
    render();
  });
  listen(root.querySelector('[data-ig-reset]'),'click',()=>{
    remember();
    pieces=initialState();
    selected=null;
    message('Brettet er nullstilt.');
    render();
  });
  listen(root.querySelector('[data-ig-check]'),'click',()=>{
    const correct=pieces.every((piece,index)=>pieces.every((other,otherIndex)=>
      (piece.group===other.group)===(nuclei[index].z===nuclei[otherIndex].z)
    ));
    message(correct?'Riktig! Hver gruppe har kjerner med samme protontall.':'Prøv igjen. Sammenlign antallet protoner i kjernene.',correct?'correct':'wrong');
    onCheck?.(correct);
  });
  const observer=new ResizeObserver(()=>{
    measure();
    render();
  });
  observer.observe(board);
  return ()=>{listeners.abort();observer.disconnect()};
}
