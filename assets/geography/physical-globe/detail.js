// Each tile spans 15° with two extra texels on every side for linear sampling.
// Prioritize the centre of the actual orthographic viewport, including when
// longitude wraps or the viewport contains a pole. Never prefetch the world.
function visibleTiles(lat,lon,scale,w,h) {
  const radius=Math.min(w,h)*scale;
  const sin=Math.sin(lat), cos=Math.cos(lat);
  const tiles=new Map();
  for (let i=-12;i<=12;i++) for (let j=-12;j<=12;j++) {
    const x=i*w/(24*radius), y=j*h/(24*radius), d=x*x+y*y;
    if (d>1) continue;
    const z=Math.sqrt(1-d);
    const u=(.5+(lon+Math.atan2(x,z*cos-y*sin))/(2*Math.PI)+1)%1;
    const v=.5-Math.asin(Math.max(-1,Math.min(1,y*cos+z*sin)))/Math.PI;
    const id=Math.floor(u*24)+24*Math.min(11,Math.floor(v*12));
    if (!tiles.has(id) || tiles.get(id)>d) tiles.set(id,d);
  }
  return [...tiles.keys()].sort((a,b)=>tiles.get(a)-tiles.get(b)).slice(0,16);
}

export function detailCache(redraw, idle) {
  const resident=new Map(), pending=new Map(), failed=new Map();
  let current, wanted=[], view, repaint;
  function refresh() {
    if (!idle()) return;
    // Avoid rendering a full frame after each small tile on slower machines.
    if (!pending.size || !repaint) {
      clearTimeout(repaint);
      repaint=setTimeout(()=>{repaint=0;if (idle()) redraw();},pending.size?160:0);
    }
  }
  async function load(id,renderer) {
    const control=new AbortController();
    pending.set(id,control);
    let bitmap;
    try {
      const url=new URL(`detail/${id%24}-${Math.floor(id/24)}.webp`,import.meta.url);
      const response=await fetch(url,{signal:control.signal,priority:'low'});
      if (!response.ok) throw Error('Kartdata mangler');
      bitmap=await createImageBitmap(await response.blob());
      if (renderer!==current || !idle() || !wanted.includes(id) || control.signal.aborted) return;
      if (bitmap.width!==904 || bitmap.height!==904) throw Error('Ugyldig kartutsnitt');
      const evicted=resident.size<16 ? undefined : [...resident.keys()].find(key=>!wanted.includes(key));
      const slot=resident.get(evicted) ?? resident.size;
      renderer.storeTile(id,slot,evicted,bitmap);
      resident.delete(evicted);
      resident.set(id,slot);
    } catch (error) {
      // Leave the base atlas in place offline. Retry only after a later gesture.
      if (!control.signal.aborted) failed.set(id,performance.now()+60000);
    } finally {
      bitmap?.close();
      if (pending.get(id)===control) pending.delete(id);
      pump();
      refresh();
    }
  }
  function pump() {
    if (!idle()) return;
    for (const id of wanted) {
      if (pending.size>=2) return;
      if (resident.has(id) || pending.has(id) || failed.get(id)>performance.now()) continue;
      load(id,current);
    }
  }
  return {
    update(renderer,lat,lon,scale,w,h) {
      if (!idle()) return;
      const key=[lat,lon,scale,w,h].join('/');
      if (renderer!==current || view!==key) {
        if (renderer!==current) resident.clear();
        wanted=visibleTiles(lat,lon,scale,w,h);
        for (const [id,task] of pending) if (renderer!==current || !wanted.includes(id)) task.abort();
        current=renderer;
        view=key;
      }
      pump();
    }
  };
}
