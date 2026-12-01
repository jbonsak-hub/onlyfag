/* Isolate the tsunami layout while sharing the geography page's theme. */
(() => {
  const section=document.getElementById('indre-tsunami'),frame=document.getElementById('tsunami-model-frame');
  if(!section||!frame)return;
  const send=()=>{
    if(frame.hasAttribute('src'))frame.contentWindow?.postMessage({type:'tsunami-model-host',visible:section.classList.contains('active'),dark:document.body.classList.contains('dark-mode')},location.origin);
  };
  function sync(){
    const open=section.classList.contains('active');
    document.body.classList.toggle('tsunami-model-open',open);
    if(open&&!frame.hasAttribute('src'))frame.src=frame.dataset.src;
    if(open||location.hash==='#indre-tsunami'){
      const active=document.querySelector('.page-section.active');
      history.replaceState(null,'',location.pathname+location.search+(open?'#indre-tsunami':active?'#'+active.id:''));
    }
    send();
  }
  frame.addEventListener('load',send);
  new MutationObserver(sync).observe(section,{attributes:true,attributeFilter:['class']});
  new MutationObserver(send).observe(document.body,{attributes:true,attributeFilter:['class']});
  sync();
})();
