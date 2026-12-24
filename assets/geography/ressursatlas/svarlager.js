// Ett spørsmål per nøkkel. Posisjonen i opplegget kan endres uten at et svar flytter seg til et annet spørsmål.
const prefix='onlyfag:ressursatlas:svar:v1:';
export const answerKey=(n,s)=>prefix+(n+1)+':'+encodeURIComponent(s.id||s.title);

export function notebook(storage=()=>window.localStorage){
 const drafts=new Map();
 function read(n,s){
   const key=answerKey(n,s);
   if(drafts.has(key))return {...drafts.get(key),temporary:true};
   let raw;
   try{raw=storage().getItem(key)}catch{return {text:'',temporary:true}}
   if(raw)try{
     const rec=JSON.parse(raw);
     return {text:typeof rec?.text==='string'?rec.text:'',choice:s.choices?.includes(rec?.choice)?rec.choice:undefined}
   }catch{return {text:'',temporary:true}}
   return {text:''}
 }
 function edit(n,s,patch){
   const key=answerKey(n,s),last=read(n,s);
   const entry={text:patch.text??last.text,choice:Object.hasOwn(patch,'choice')?patch.choice:last.choice};
   try{
     if(entry.text||entry.choice)storage().setItem(key,JSON.stringify(entry));
     else storage().removeItem(key);
     drafts.delete(key);
     return entry
   }catch{
     drafts.set(key,entry);
     return {...entry,temporary:true}
   }
 }
 return {read,edit}
}
export function answered(a){return !!(a.text.trim()||a.choice)}
export function answerSheet(story,entries){
 const lines=[story.title,'OnlyFag · Ressursatlas',''];
 story.steps.forEach((s,i)=>{
   const a=entries[i];
   if(!answered(a))return;
   lines.push((i+1)+'. '+s.title,s.q);
   if(a.choice)lines.push('Mitt valg – '+a.choice);
   if(a.text.trim())lines.push(a.text);
   lines.push('')
 });
 return lines.join('\n')
}
