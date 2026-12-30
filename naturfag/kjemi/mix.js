// Draws the next task so that neither the kind of task nor the way it looks repeats itself.
// kinds: [{id, weight, look, make}] or {id, weight, run, area} for the original generators on the page.
export const words=node=>{const q=(node.querySelector('.question')||node).textContent.replace(/\s+/g,' ').trim();return q.split(' ').slice(0,3).join(' ').toLowerCase();};
export function fresh(kind,seen) {
  let best=null,age=Infinity;
  for (let i=0;i<40&&age>=0;i++) {const task=kind.make();task.kind=kind.id;task.key=kind.id+':'+(task.key??task.q+'|'+JSON.stringify(task.a??''));const at=seen.lastIndexOf(task.key);if (at<age) {best=task;age=at;}}
  seen.push(best.key);return best;
}
export function mixer(kinds,{memory=10,random=Math.random}={}) {
  const seen=[],shown=[],looks=[];
  const choose=()=>{
    const rest=Math.min(3,Math.floor((kinds.length-1)/2)),recent=shown.slice(-rest);
    const open=kinds.filter(k=>!rest||!recent.includes(k.id)),weight=k=>(k.weight??1)*(k.look&&k.look===looks.at(-1)?(looks.at(-2)===k.look?0:.35):1);
    let list=open.map(k=>[k,weight(k)]);if (!list.some(([,w])=>w>0)) list=open.map(k=>[k,1]);
    let left=random()*list.reduce((s,[,w])=>s+w,0);for (const [k,w] of list) {left-=w;if (left<=0&&w>0) return k;}return list.find(([,w])=>w>0)[0];
  };
  return {
    // legacy(kind, tooCommon) draws one of the page's own tasks; show(task) renders one of the new ones.
    draw({legacy,show}) {
      const kind=choose();let task=null;
      if (kind.run) legacy(kind,shown.slice(-4));
      else {task=fresh(kind,seen);if (seen.length>memory*4) seen.shift();show(task);}
      shown.push(kind.id);looks.push(kind.look||kind.id);if (shown.length>8) shown.shift();if (looks.length>8) looks.shift();return {kind,task};
    },
  };
}
