/* Share the Geography sidebar and theme without sharing the map's CSS. */
(() => {
  const section=document.getElementById('ytre-marin-grense'),frame=document.getElementById('marine-limit-frame');
  if(!section||!frame)return;
  const send=()=>{
    if(frame.hasAttribute('src'))frame.contentWindow?.postMessage({type:'marine-limit-host',visible:section.classList.contains('active'),dark:document.body.classList.contains('dark-mode')},location.origin);
  };
  function sync(){
    const open=section.classList.contains('active');
    document.body.classList.toggle('marine-limit-open',open);
    if(open&&!frame.hasAttribute('src'))frame.src=frame.dataset.src;
    if(open||location.hash==='#ytre-marin-grense'){
      const active=document.querySelector('.page-section.active');
      history.replaceState(null,'',location.pathname+location.search+(open?'#ytre-marin-grense':active?'#'+active.id:''));
    }
    send();
  }
  frame.addEventListener('load',send);
  new MutationObserver(sync).observe(section,{attributes:true,attributeFilter:['class']});
  new MutationObserver(send).observe(document.body,{attributes:true,attributeFilter:['class']});
  sync();
})();
