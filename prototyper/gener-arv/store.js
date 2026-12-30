// Results and bookmarks are kept in this browser only.
const key='onlyfag-gener-v2',empty=()=>({results:{},seen:[],marked:[],done:[],last:{}});
let data=empty();
try {data={...data,...JSON.parse(localStorage.getItem(key))};} catch {}
const save=()=>{try {localStorage.setItem(key,JSON.stringify(data));} catch {}};
export const store={
  // Only the first answer to a shown exercise counts, over the latest 20.
  record(topic,ok) {data.results[topic]=[...data.results[topic]??[],ok?1:0].slice(-20);save();},
  percent(topic) {const list=data.results[topic]??[];return list.length?{value:Math.round(100*list.reduce((a,b)=>a+b,0)/list.length),count:list.length}:null;},
  see(id) {data.seen=[...data.seen.filter(other=>other!==id),id].slice(-60);save();},
  get seen(){return data.seen;},
  marked:id=>data.marked.includes(id),
  mark(id) {data.marked=data.marked.includes(id)?data.marked.filter(other=>other!==id):[...data.marked,id];save();},
  isDone:id=>data.done.includes(id),
  done(id) {if (!data.done.includes(id)) {data.done=[...data.done,id];save();}},
  last:topic=>data.last[topic],
  setLast(topic,id) {data.last[topic]=id;save();},
  clear() {data=empty();save();}
};
