import {pool, bonus, candidates, cellPoints, drawBoards} from '../../assets/geography/quiz-assets/geogrid-rules.js';

// Exact best achievable score over three distinct cells and countries.
// At most two better countries per cell can already be taken.
function maximum(cells) {
  const choices=cells.flatMap((ids,cell)=>ids.map(id=>({
    id,cell,points:cellPoints({bonus},ids,id)
  })).sort((a,b)=>b.points-a.points).slice(0,3))
    .sort((a,b)=>b.points-a.points);
  let max=0;
  for(const a of choices){
    if(3*a.points<=max) break;
    for(const b of choices){
      if(a.points+2*b.points<=max) break;
      if(b.cell===a.cell || b.id===a.id) continue;
      const c=choices.find(x=>x.cell!==a.cell && x.cell!==b.cell && x.id!==a.id && x.id!==b.id);
      if(c) max=Math.max(max,a.points+b.points+c.points);
    }
  }
  return max;
}
export function generate(mode,count,random=Math.random) {
  if(mode!=='geogrid' || !Number.isInteger(count) || count<0 || count>30) throw Error('invalid_config');
  const label = c => c.label;
  return drawBoards(count, random).map(({rows,cols,cells,profile}) => ({
    public:{rows:rows.map(label), cols:cols.map(label), profile, bonus, hintsEnabled:true, max:maximum(cells)},
    secret:{}
  }));
}
function invalid(){ throw Error('invalid_answer'); }
// Validate the exact same move sequence at hint time and on submission.
function evaluate(q,answer,fullPriceMoves=Infinity) {
  if(!Array.isArray(answer) || answer.length>183) invalid();
  const cells=candidates(q.public.profile),used=new Set(),solved=new Set(),wrong=Array(9).fill(0);
  let raw=0;
  for(const [index,move] of answer.entries()){
    if(!Array.isArray(move) || move.length!==2 || solved.size===3) invalid();
    const [cell,name]=move;
    if(!Number.isInteger(cell) || cell<0 || cell>8 || solved.has(cell) || used.has(name)) invalid();
    const id=pool.indexOf(name);
    if(id<0) invalid();
    const ids=cells[cell],rank=ids.indexOf(id);
    if(rank===-1){ if(++wrong[cell]>20) invalid(); continue; }
    used.add(name);
    solved.add(cell);
    const points=Math.max(25,cellPoints(q.public,ids,id)-10*wrong[cell]);
    raw+=index<fullPriceMoves ? points : Math.round(points/2);
  }
  return {raw,solved:solved.size};
}
export function validateHint(q,moves) {
  if(!q.public.hintsEnabled || evaluate(q,moves).solved>=3) invalid();
}
export function grade(mode,q,answer,hintMoves) {
  if(mode!=='geogrid' || !Array.isArray(answer)) invalid();
  // The server owns the boundary. An empty prefix means the hint was used
  // before the first guess. Neither a reload nor a later hint can move it.
  if(hintMoves && JSON.stringify(answer.slice(0,hintMoves.length))!==JSON.stringify(hintMoves)) throw Error('retry');
  const {solved,raw}=evaluate(q,answer,hintMoves?.length);
  if(solved!==3) invalid();
  return {points:Math.round(100*raw/q.public.max),feedback:'Tre riktige · '+raw+' av '+q.public.max+' brettpoeng.'};
}
export function skip(){return {points:0,feedback:'Mulige svar er vist på brettet.'};}

