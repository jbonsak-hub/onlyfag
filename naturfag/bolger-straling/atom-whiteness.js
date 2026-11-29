const storageKey='onlyfag:atom-white-light-best';
let sessionBest=0;

export function whiteLightScore(rgb) {
  const peak=Math.max(...rgb);
  return peak>0?Math.round(100*Math.min(...rgb)/peak):0;
}

function validScore(value) {
  const score=Number(value);
  return Number.isInteger(score)&&score>=0&&score<=100?score:0;
}

export function readWhiteLightBest() {
  try { return Math.max(sessionBest,validScore(localStorage.getItem(storageKey))); }
  catch { return sessionBest; }
}

export function saveWhiteLightBest(score) {
  const previous=readWhiteLightBest();
  const best=Math.max(previous,validScore(score));
  if(best>previous){
    try { localStorage.setItem(storageKey,String(best)); }
    catch { sessionBest=best; }
  }
  return best;
}
