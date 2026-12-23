// Only one visible dashboard request at a time. Elapsed time includes time
// spent in a background tab. Changing views must not renew the deadline.
const minute=60_000;
export function scoreUpdates({load,show,status,tick}){
 let live=false,visible=true,paused=true,started=0,waiting=false;
 let pending,pollTimer,clockTimer,stopTimer;

 function cancel(){
  clearTimeout(pollTimer);
  clearInterval(clockTimer);
  clearTimeout(stopTimer);
  pending?.abort();
  pending=null;
 }
 function pause(reason='paused'){
  cancel();
  paused=true;
  status(reason,true);
 }
 function resume(){
  paused=false;
  started=Date.now();
  waiting=false;
  status('loading',false);
  sync();
 }
 const remaining=()=>started+(waiting?5:30)*minute-Date.now();
 function setLimit(){
  clearTimeout(stopTimer);
  if(remaining()<=0)pause();
  else stopTimer=setTimeout(()=>pause(),remaining());
 }
 function sync(){
  cancel();
  if(paused||!visible)return;
  setLimit();
  if(paused)return;
  if(live)clockTimer=setInterval(tick,1000);
  refresh();
 }
 async function refresh(){
  if(!visible||paused||pending)return;
  if(remaining()<=0)return pause();
  const controller=pending=new AbortController();
  let delay=15_000;
  try{
   const result=await load(live,controller.signal);
   if(controller.signal.aborted)return;
   show(result);
   if(!result.active && result.rows.length)return pause('finished');
   waiting=!result.active;
   setLimit();
   if(paused)return;
   if(live && !waiting)delay=5000;
   status('connected',false);
  }catch{
   if(controller.signal.aborted)return;
   status('retry',false);
   delay=30_000;
  }finally{
   if(pending===controller)pending=null;
  }
  if(!paused && !controller.signal.aborted)pollTimer=setTimeout(refresh,delay);
 }
 return {
  pause,resume,
  get paused(){return paused},
  view(enabled){live=enabled;sync()},
  visibility(shown){visible=shown;sync()}
 };
}
