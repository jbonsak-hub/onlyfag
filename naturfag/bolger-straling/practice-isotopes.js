import {elements} from '../../assets/periodic-table/elements.js';

export const elementNames = Object.fromEntries(elements.map(({z,symbol,name})=>[z,[symbol,name]]));

export function shuffled(items) {
  const copy = [...items];
  for (let i=copy.length-1; i>0; i--) {
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

// Use every item once, keeping the end of a round away from the start of the next.
export function rotation(items) {
  const cooldown=Math.min(10,items.length-1);
  let remaining=[], recent=[];
  return () => {
    if (!remaining.length) remaining=shuffled(items);
    const index=remaining.findIndex(item=>!recent.includes(item));
    const [next]=remaining.splice(index,1);
    recent=[next,...recent].slice(0,cooldown);
    return next;
  };
}
