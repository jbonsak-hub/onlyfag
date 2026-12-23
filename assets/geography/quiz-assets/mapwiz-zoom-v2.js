// One stable composited surface for the relief and vector water. Geographic
// answers and result overlays still use the real .geo-world-content rectangle.
(() => {
  'use strict';
  let active, saved;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const mercator=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));

  function attach(scroll,metadata) {
    if (!scroll?.isConnected || !metadata || active?.scroll===scroll) return;
    const content=scroll.querySelector('.geo-world-content');
    if (!content) return;
    active?.destroy();
    const image=content.querySelector('.geo-map-image');
    const water=content.querySelector('.geo-map-water');
    const layers=[image,water].filter(Boolean);
    for (const layer of layers) {
      layer.style.width=metadata.width+'px';
      layer.style.height=metadata.height+'px';
      layer.style.transformOrigin='0 0';
      layer.style.willChange='transform';
    }
    Object.assign(scroll.style,{position:'absolute',inset:'0',width:'100%',height:'100%',
      overscrollBehavior:'contain',scrollbarWidth:'none',cursor:'crosshair'});
    scroll.style.setProperty('overflow','auto','important');
    scroll.style.setProperty('touch-action','none','important');
    Object.assign(content.style,{position:'relative',maxWidth:'none',maxHeight:'none',overflow:'clip'});

    const run=typeof geoGuessrState!=='undefined'?geoGuessrState?.startedAt:null;
    const initial=metadata.initialView||metadata;
    const north=mercator(metadata.top),span=north-mercator(metadata.bottom);
    const initialSpan=mercator(initial.top)-mercator(initial.bottom);
    const home={x:.5,y:(north-mercator(initial.top)+initialSpan/2)/span};
    if (!saved || saved.run!==run) saved={run,zoom:1,center:{...home}};
    const abort=new AbortController(),signal=abort.signal,pointers=new Map();
    const update=window.MapWizDetail?.(image,water,signal);
    let size,view,paintedWidth,paintedHeight,frame=0,gesture,suppressUntil=0;

    function refresh() {
      if (view && size) update?.({...view,vw:size.vw,vh:size.vh,zoom:saved.zoom});
    }
    for (const layer of layers) layer.addEventListener('load',refresh,{signal});
    function save() {
      saved.center={x:(view.left+size.vw/2)/view.width,y:(view.top+size.vh/2)/view.height};
    }
    function draw() {
      frame=0;
      if (!scroll.isConnected) return;
      const {width,height,left,top}=view;
      if (paintedWidth!==width || paintedHeight!==height) {
        content.style.setProperty('width',width+'px','important');
        content.style.setProperty('height',height+'px','important');
        const transform='scale('+width/metadata.width+','+height/metadata.height+')';
        for (const layer of layers) layer.style.transform=transform;
        paintedWidth=width;
        paintedHeight=height;
      }
      scroll.scrollLeft=left;
      scroll.scrollTop=top;
      refresh();
    }
    function move(left,top) {
      view.left=clamp(left,0,view.width-size.vw);
      view.top=clamp(top,0,view.height-size.vh);
      save();
      if (!frame) frame=requestAnimationFrame(draw);
    }
    function position(zoom,anchor,point) {
      if (!size) return;
      saved.zoom=clamp(zoom,1,6);
      view={width:size.baseWidth*saved.zoom,height:size.baseHeight*saved.zoom};
      move(anchor.x*view.width-point.x,anchor.y*view.height-point.y);
    }
    function layout() {
      if (!scroll.isConnected) return;
      const vw=scroll.clientWidth,vh=scroll.clientHeight;
      if (!vw || !vh) return;
      size={vw,vh,baseWidth:innerWidth<=700?2*vh:vw,baseHeight:vh*span/initialSpan};
      position(saved.zoom,saved.center,{x:vw/2,y:vh/2});
      cancelAnimationFrame(frame);
      draw();
    }
    function local(x,y) {
      const r=scroll.getBoundingClientRect();
      return {x:x-r.left,y:y-r.top};
    }
    const anchor=p=>({x:(view.left+p.x)/view.width,y:(view.top+p.y)/view.height});
    function reset() { saved.zoom=1; saved.center={...home}; layout(); }
    scroll.addEventListener('wheel',event=>{
      if (!view) return;
      event.preventDefault();
      event.stopPropagation();
      const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?size.vh:1);
      const p=local(event.clientX,event.clientY);
      position(saved.zoom*Math.exp(-delta*.0015),anchor(p),p);
    },{passive:false,signal});
    scroll.addEventListener('scroll',()=>{
      if (frame || !view) return;
      if (Math.abs(scroll.scrollLeft-view.left)<1 && Math.abs(scroll.scrollTop-view.top)<1) return;
      view.left=scroll.scrollLeft;
      view.top=scroll.scrollTop;
      save();
      refresh();
    },{passive:true,signal});
    function pinch() {
      const [a,b]=pointers.values();
      return {distance:Math.hypot(a.x-b.x,a.y-b.y),point:local((a.x+b.x)/2,(a.y+b.y)/2)};
    }
    function beginPinch() {
      const p=pinch();
      gesture={mode:'pinch',distance:p.distance,zoom:saved.zoom,anchor:anchor(p.point)};
      suppressUntil=performance.now()+700;
    }
    scroll.addEventListener('pointerdown',event=>{
      if (!view || event.pointerType==='mouse' && event.button!==0) return;
      pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      scroll.setPointerCapture(event.pointerId);
      if (pointers.size>=2) { beginPinch();event.preventDefault();event.stopPropagation(); }
      else gesture={mode:'pan',x:event.clientX,y:event.clientY,left:view.left,top:view.top,moved:false};
    },{signal});
    scroll.addEventListener('pointermove',event=>{
      if (!pointers.has(event.pointerId) || !gesture) return;
      pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if (pointers.size>=2) {
        if (gesture.mode!=='pinch') beginPinch();
        const p=pinch();
        position(gesture.zoom*p.distance/Math.max(1,gesture.distance),gesture.anchor,p.point);
      } else {
        const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
        if (Math.hypot(dx,dy)>5) gesture.moved=true;
        if (!gesture.moved) return;
        move(gesture.left-dx,gesture.top-dy);
        scroll.classList.add('is-panning');
        scroll.style.cursor='grabbing';
      }
      suppressUntil=performance.now()+700;
      event.preventDefault();
      event.stopPropagation();
    },{signal});
    function end(event) {
      if (!pointers.delete(event.pointerId)) return;
      const moved=gesture?.mode==='pinch'||gesture?.moved;
      if (moved) { suppressUntil=performance.now()+700;event.preventDefault();event.stopPropagation(); }
      if (scroll.hasPointerCapture(event.pointerId)) scroll.releasePointerCapture(event.pointerId);
      if (pointers.size===1) {
        const p=pointers.values().next().value;
        gesture={mode:'pan',x:p.x,y:p.y,left:view.left,top:view.top,moved:!!moved};
      } else if (!pointers.size) gesture=null;
      scroll.classList.remove('is-panning');
      scroll.style.cursor='crosshair';
    }
    for (const type of ['pointerup','pointercancel','lostpointercapture']) scroll.addEventListener(type,end,{signal});
    scroll.addEventListener('click',event=>{
      if (performance.now()<suppressUntil) { event.preventDefault();event.stopImmediatePropagation(); }
    },{capture:true,signal});
    const resize=new ResizeObserver(layout);
    resize.observe(scroll);
    layout();
    active={scroll,reset,
      getState:()=>({zoom:saved.zoom,center:{...saved.center},...view,viewport:size?{width:size.vw,height:size.vh}:null}),
      destroy(){cancelAnimationFrame(frame);resize.disconnect();abort.abort();}
    };
  }
  window.MapWizZoom={attach,reset:()=>active?.reset(),getState:()=>active?.getState()||null};
})();
