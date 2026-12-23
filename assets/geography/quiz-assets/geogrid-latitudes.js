// Keep the same clues on older shared boards and in the standalone game's dialog.
export function withLatitude(label){
  const north='23,4° N',south='23,4° S';
  if(/\([\d.,]+°/.test(label))return label;
  let value;
  if(/Krepsens vendekrets|Tropic of Cancer/i.test(label))value=north;
  else if(/Steinbukkens vendekrets|Tropic of Capricorn/i.test(label))value=south;
  else if(/mellom vendekretsene|between the tropics/i.test(label))value=north+'–'+south;
  else if(/ekvator|equator|nullmeridian|prime meridian|Greenwich/i.test(label))value='0°';
  if(!value)return label;
  if(/tropic/i.test(label))value=value.replaceAll(',','.');
  return label+' ('+value+')';
}

function attach(doc){
  const heading=doc.querySelector('.geogrid-side h2'),board=doc.querySelector('#geogridBoard');
  if(!heading || !board || heading.nextElementSibling?.classList.contains('area-note'))return;
  const note=doc.createElement('div');
  note.className='area-note';
  note.style.cssText='font-size:14px;font-weight:650;line-height:1.35;margin-top:7px;padding:6px 10px;border-radius:8px;background:#fff3cd;color:#654204;width:fit-content;max-width:100%;box-sizing:border-box;text-wrap:balance';
  heading.after(note);
  function update(){
    const en=doc.documentElement.lang==='en';
    const line=en?'Less familiar countries earn more points.':'Mindre kjente land gir flere poeng.';
    if(note.textContent!==line)note.textContent=line;
    for(const el of doc.querySelectorAll('.geogrid-criterion,.geogrid-modal-criteria span')){
      // Preserve the original text node for the game's language switcher.
      const text=el.firstChild?.nodeValue;
      if(!text)continue;
      const suffix=withLatitude(text).slice(text.length);
      let addition=el.querySelector('.degrees');
      if(!suffix){addition?.remove();continue}
      if(!addition){
        addition=doc.createElement('span');
        addition.className='degrees';
        addition.style.cssText='font:inherit;color:inherit;background:none;padding:0';
        if(el.classList.contains('geogrid-criterion')){
          el.style.flexDirection='column';
          addition.style.fontSize='.94em';
        }
        el.append(addition);
      }
      if(addition.textContent!==suffix)addition.textContent=suffix;
    }
  }
  const observer=new MutationObserver(update);
  for(const el of [board,doc.querySelector('.geogrid-modal-criteria')]){
    if(el)observer.observe(el,{childList:true,characterData:true,subtree:true});
  }
  observer.observe(doc.documentElement,{attributes:true,attributeFilter:['lang']});
  update();
}
const frame=document.querySelector('body[data-quiz="geogrid"] #maplab-frame');
if(frame){
  frame.addEventListener('load',()=>attach(frame.contentDocument));
  if(frame.contentDocument?.readyState==='complete')attach(frame.contentDocument);
}

