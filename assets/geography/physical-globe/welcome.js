(() => {
  'use strict';
  const home = document.getElementById('welcome');
  const surface = home.querySelector('.earth-view');
  const canvas = document.getElementById('earth-canvas');
  const menu = document.getElementById('earth-menu');
  const navigation = document.getElementById('geography-navigation');
  const directory = new URL('.', document.currentScript.src);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 860px)');
  const rad = Math.PI / 180;
  const radiusFraction = .3728;
  const maxZoom = 2.25;
  const initialLatitude = 47, initialLongitude = 16;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const pointers = new Map();
  let lat = initialLatitude, lon = initialLongitude, zoom = 1, rotationPreference = null;
  let visible = false, loading = false, frame = 0, timer = 0, previous = 0;
  let renderer, texture, transition, lastTap;

  function requestFrame() {
    clearTimeout(timer);
    if (!frame && visible && !document.hidden && renderer && texture) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const spinning = !pointers.size && (rotationPreference ?? !reducedMotion.matches);
    if (transition) {
      const t=clamp((now-transition.start)/320,0,1), eased=1-(1-t)**3;
      lat=transition.lat+transition.dLat*eased;
      lon=transition.lon+transition.dLon*eased;
      zoom=transition.zoom+transition.dZoom*eased;
      if(t===1)transition=null;
    } else if (spinning && previous) lon += Math.min(now - previous, 80) * .0012;
    previous = now;
    lon = ((lon + 180) % 360 + 360) % 360 - 180;
    const pixelRadius = renderer.draw(lat * rad, lon * rad, zoom);
    // At the centre of the screen the atlas supplies one texel per 2πR pixels.
    if (pixelRadius*2*Math.PI > texture.naturalWidth*1.18 && (zoom>1 || !navigator.connection?.saveData)) improve();
    surface.classList.add('has-surface');
    if (transition) requestFrame();
    else if (spinning) timer = setTimeout(requestFrame, 30);
  }
  function stopFrame() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame = previous = 0;
  }
  function stopTransition() {
    transition = null;
    previous = 0;
  }
  function setZoom(factor) {
    stopTransition();
    zoom = clamp(zoom * factor, .78, maxZoom);
    requestFrame();
  }
  function setRotation() {
    transition = null;
    rotationPreference = !(rotationPreference ?? !reducedMotion.matches);
    previous = 0;
    requestFrame();
  }

  // Draw an orthographic globe directly from geographic coordinates. The texture
  // contains the local terrain shading; this shader adds only planetary light.
  function makeGpu(gl) {
    const program = gl.createProgram();
    const vertex = `attribute vec2 point;uniform vec2 view;uniform float radius;
      void main(){gl_Position=vec4(point*2.*(radius+1.)/view,0.,1.);}`;
    // Correct the longitude derivative at the back meridian, where atan wraps
    // from +π to −π. Otherwise the sampler draws a blurry line near the pole.
    const gradients=gl.getExtension('OES_standard_derivatives')&&gl.getExtension('EXT_shader_texture_lod');
    const extensions=gradients?'#extension GL_OES_standard_derivatives : enable\n#extension GL_EXT_shader_texture_lod : enable\n':'';
    const sample=gradients?`vec2 dx=dFdx(uv),dy=dFdy(uv);
        dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
        vec3 land=texture2DGradEXT(relief,uv,dx*.82,dy*.82).rgb;`:'vec3 land=texture2D(relief,uv).rgb;';
    const fragment = extensions+`precision highp float;
      uniform sampler2D relief;
      uniform vec2 view;
      uniform float radius,longitude;
      uniform vec2 tilt;
      void main(){
        vec2 p=(gl_FragCoord.xy-view*.5)/radius;
        float d=length(p);
        float coverage=clamp((1.-d)*radius+.5,0.,1.);
        if(coverage<=0.)discard;
        float z=sqrt(max(0.,1.-d*d));
        vec3 n=vec3(p,z);
        float lat=asin(clamp(p.y*tilt.y+z*tilt.x,-1.,1.));
        float lon=longitude+atan(p.x,z*tilt.y-p.y*tilt.x);
        vec2 uv=vec2(lon/6.283185307+.5,.5-lat/3.141592654);
        ${sample}
        float light=dot(n,vec3(-.40,.44,.805));
        gl_FragColor=vec4(land*(.68+.40*max(0.,light)),coverage);
      }`;
    for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const point = gl.getAttribLocation(program, 'point');
    gl.enableVertexAttribArray(point);
    gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);
    const locations = Object.fromEntries(['view','radius','longitude','tilt'].map(n=>[n,gl.getUniformLocation(program,n)]));
    const map = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, map);
    const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic');
    if(anisotropy){
      const max=gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      gl.texParameterf(gl.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,max));
    }
    return {
      image(image) {
        // A power-of-two atlas permits seamless longitude wrapping and mipmaps in WebGL 1.
        const deviceMax = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        const width = Math.min(deviceMax, 2 ** Math.floor(Math.log2(image.naturalWidth)));
        let tile = image;
        if (width !== image.naturalWidth || image.naturalHeight !== width/2) {
          tile = document.createElement('canvas');
          tile.width = width; tile.height = width/2;
          tile.getContext('2d').drawImage(image,0,0,tile.width,tile.height);
        }
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tile);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
      },
      draw(latitude, longitude, scale) {
        const ratio = Math.min(devicePixelRatio || 1, 2, 2400/Math.max(1,canvas.clientWidth,canvas.clientHeight));
        const width = Math.max(1,Math.round(canvas.clientWidth*ratio)), height = Math.max(1,Math.round(canvas.clientHeight*ratio));
        if (width!==canvas.width || height!==canvas.height) {
          canvas.width=width; canvas.height=height; gl.viewport(0,0,width,height);
        }
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(locations.view,width,height);
        const radius=Math.min(width,height)*radiusFraction*scale;
        gl.uniform1f(locations.radius,radius);
        gl.uniform1f(locations.longitude,longitude);
        gl.uniform2f(locations.tilt,Math.sin(latitude),Math.cos(latitude));
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        return radius;
      }
    };
  }

  // Without WebGL, reuse the latitude and lighting lookup as longitude turns.
  function makeSoftware(target=canvas) {
    const ctx=target.getContext('2d');
    if (!ctx) return null;
    let pixels, mapWidth, mapHeight, cachedLatitude, cachedRadius, cachedWidth, cachedHeight;
    let lookup, rows, lights, output, left, top;
    return {
      image(image) {
        const tile=document.createElement('canvas');
        mapWidth=tile.width=Math.min(3072,image.naturalWidth);
        mapHeight=tile.height=Math.round(mapWidth/2);
        const off=tile.getContext('2d',{willReadFrequently:true});
        off.drawImage(image,0,0,mapWidth,mapHeight);
        pixels=off.getImageData(0,0,mapWidth,mapHeight).data;
        cachedLatitude=NaN;
      },
      draw(latitude,longitude,scale) {
        const ratio=Math.min(1,900/Math.max(1,canvas.clientWidth,canvas.clientHeight));
        const w=Math.max(1,Math.round(canvas.clientWidth*ratio)), h=Math.max(1,Math.round(canvas.clientHeight*ratio));
        const radius=Math.min(w,h)*radiusFraction*scale;
        if (cachedWidth!==w || cachedHeight!==h || cachedLatitude!==latitude || cachedRadius!==radius) {
          if(target.width!==w||target.height!==h){target.width=w;target.height=h;}
          else if(cachedRadius!==radius)ctx.clearRect(0,0,w,h);
          left=Math.max(0,Math.floor(w/2-radius-.5));top=Math.max(0,Math.floor(h/2-radius-.5));
          const rw=Math.min(w-left,Math.ceil(w/2+radius+.5)-left),rh=Math.min(h-top,Math.ceil(h/2+radius+.5)-top);
          output=ctx.createImageData(rw,rh);lookup=new Float32Array(rw*rh);rows=new Int32Array(rw*rh);lights=new Float32Array(rw*rh);
          lookup.fill(-1);
          const sin=Math.sin(latitude),cos=Math.cos(latitude);
          for(let y=0;y<rh;y++){
            const ny=(h/2-y-top-.5)/radius;
            for(let x=0;x<rw;x++){
              const nx=(x+left+.5-w/2)/radius,d=nx*nx+ny*ny;
              const coverage=clamp((1-Math.sqrt(d))*radius+.5,0,1);
              if(!coverage)continue;
              const z=Math.sqrt(Math.max(0,1-d)),i=y*rw+x;
              lookup[i]=(Math.atan2(nx,z*cos-ny*sin)/(2*Math.PI)+.5)*mapWidth;
              rows[i]=clamp(Math.floor((.5-Math.asin(clamp(ny*cos+z*sin,-1,1))/Math.PI)*mapHeight),0,mapHeight-1)*mapWidth;
              lights[i]=.68+.40*Math.max(0,-.40*nx+.44*ny+.805*z);
              output.data[4*i+3]=255*coverage;
            }
          }
          cachedLatitude=latitude;cachedRadius=radius;cachedWidth=w;cachedHeight=h;
        }
        const shift=(longitude/(2*Math.PI)+1)*mapWidth;
        for(let i=0;i<lookup.length;i++)if(lookup[i]>=0){
          const j=(rows[i]+Math.floor(lookup[i]+shift)%mapWidth)*4, k=4*i,light=lights[i];
          output.data[k]=pixels[j]*light;output.data[k+1]=pixels[j+1]*light;output.data[k+2]=pixels[j+2]*light;
        }
        ctx.putImageData(output,left,top);
        return radius;
      }
    };
  }

  const params=new URLSearchParams(location.search);
  let routePending=Boolean(location.hash)||['section','mode','tab','quiz'].some(key=>params.has(key));
  let gl, detailed=false, improving=false, retryAfter=0;
  async function loadTexture(filename) {
    const image=new Image();
    image.src=new URL(filename,directory).href;
    await image.decode();
    return image;
  }
  async function improve() {
    if (detailed || improving || !visible || document.hidden || !renderer || performance.now()<retryAfter) return;
    improving=true;
    try {
      const image=await loadTexture('earth-relief.webp?v=20261201-2');
      if(!visible || document.hidden)return;
      texture=image;
      if(renderer)renderer.image(image);
      detailed=true;
      requestFrame();
    } catch {
      retryAfter=performance.now()+60000;
    } finally {improving=false;}
  }
  async function start() {
    if (loading || document.hidden || routePending || home.style.display==='none') return;
    if (texture) return;
    loading=true;
    try {
      let image;
      try {image=await loadTexture('earth-relief-standard.webp');}
      catch {image=await loadTexture('earth-relief.webp?v=20261201-2');detailed=true;}
      // Give the poster a paint opportunity before the GPU driver compiles the program.
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      if(document.hidden || home.style.display==='none')return;
      gl=canvas.getContext('webgl',{alpha:true,depth:false,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});
      if(gl) {
        try {renderer=makeGpu(gl);renderer.image(image);}
        catch {
          const layer=document.createElement('canvas');
          layer.setAttribute('aria-hidden','true');layer.style.pointerEvents='none';canvas.before(layer);
          renderer=makeSoftware(layer);renderer?.image(image);
        }
      } else {renderer=makeSoftware();renderer?.image(image);}
      if (renderer) {
        texture=image;requestFrame();
      }
    } catch(error) {console.warn('Kunne ikke starte den interaktive relieffglobusen.',error);}
    finally {loading=false;}
  }
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible){start();requestFrame();}else stopFrame();
  });
  observer.observe(home);
  // Start the atlas while the articles and quiz scripts below the globe are still parsing.
  if(routePending) {
    document.addEventListener('DOMContentLoaded',()=>{routePending=false;if(visible)start();},{once:true});
  } else start();
  new ResizeObserver(requestFrame).observe(surface);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFrame();else if(visible){start();requestFrame();}});
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();stopFrame();renderer=null;surface.classList.remove('has-surface');});
  canvas.addEventListener('webglcontextrestored',()=>{if(texture){renderer=makeGpu(gl);renderer.image(texture);requestFrame();}});
  reducedMotion.addEventListener('change',()=>{
    if(reducedMotion.matches){
      if(rotationPreference!==false)rotationPreference=null;
      if(transition){
        lat=transition.lat+transition.dLat;lon=transition.lon+transition.dLon;zoom=transition.zoom+transition.dZoom;
        transition=null;
      }
    }
    previous=0;requestFrame();
  });

  function gesture() {
    const [a,b]=pointers.values();
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.hypot(a.x-b.x,a.y-b.y)}:{x:a.x,y:a.y,gap:0};
  }
  function aim(nextLat,nextLon,nextZoom) {
    stopTransition();
    nextLat=clamp(nextLat,-89.5,89.5);
    if(reducedMotion.matches){lat=nextLat;lon=nextLon;zoom=nextZoom;}
    else {
      const dLon=((nextLon-lon+540)%360)-180;
      transition={start:performance.now(),lat,lon,zoom,dLat:nextLat-lat,dLon,dZoom:nextZoom-zoom};
    }
    requestFrame();
  }
  function focusPoint(clientX,clientY) {
    // Invert the same orthographic projection used by both renderers.
    const box=canvas.getBoundingClientRect(),radius=Math.min(box.width,box.height)*radiusFraction*zoom;
    const x=(clientX-box.left-box.width/2)/radius, y=(box.top+box.height/2-clientY)/radius;
    const distance=x*x+y*y;
    if(distance>1){setRotation();return;}
    const z=Math.sqrt(1-distance),sin=Math.sin(lat*rad),cos=Math.cos(lat*rad);
    const pointLat=Math.asin(clamp(y*cos+z*sin,-1,1))/rad;
    const pointLon=lon+Math.atan2(x,z*cos-y*sin)/rad;
    aim(pointLat,pointLon,Math.min(maxZoom,zoom*1.45));
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0 || pointers.size===2)return;
    canvas.focus({preventScroll:true});canvas.setPointerCapture(event.pointerId);
    const tap=pointers.size===0;
    if(!tap){for(const p of pointers.values())p.tap=false;lastTap=null;}
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY,originX:event.clientX,originY:event.clientY,start:event.timeStamp,tap});
    stopTransition();
  });
  canvas.addEventListener('pointermove',event=>{
    const pointer=pointers.get(event.pointerId);
    if(!pointer)return;
    const before=gesture();
    if(pointer.tap&&Math.hypot(event.clientX-pointer.originX,event.clientY-pointer.originY)<4)return;
    pointer.tap=false;lastTap=null;pointer.x=event.clientX;pointer.y=event.clientY;
    const after=gesture(),speed=1/(rad*Math.min(canvas.clientWidth,canvas.clientHeight)*radiusFraction*zoom);
    lon-=(after.x-before.x)*speed/Math.max(.42,Math.cos(lat*rad));
    lat=clamp(lat+(after.y-before.y)*speed,-89.5,89.5);
    if(before.gap>1&&after.gap>1)zoom=clamp(zoom*after.gap/before.gap,.78,maxZoom);
    requestFrame();
  });
  canvas.addEventListener('pointerup',event=>{
    const pointer=pointers.get(event.pointerId);
    pointers.delete(event.pointerId);
    previous=0;requestFrame();
    if(!pointer?.tap || event.timeStamp-pointer.start>500)return;
    const {clientX:x,clientY:y,timeStamp:time}=event;
    if(lastTap&&time-lastTap.time<360&&Math.hypot(x-lastTap.x,y-lastTap.y)<22){
      lastTap=null;aim(initialLatitude,initialLongitude,1);
    } else {lastTap={x,y,time};focusPoint(x,y);}
  });
  canvas.addEventListener('lostpointercapture',event=>{
    if(pointers.delete(event.pointerId)){previous=0;requestFrame();}
  });
  canvas.addEventListener('wheel',event=>{
    event.preventDefault();setZoom(Math.exp(clamp(-event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?300:1)*.0018,-.6,.6)));
  },{passive:false});
  canvas.addEventListener('keydown',event=>{
    const step=8/zoom;
    switch(event.key) {
      case 'ArrowLeft': stopTransition();lon-=step;break;
      case 'ArrowRight': stopTransition();lon+=step;break;
      case 'ArrowUp': stopTransition();lat=clamp(lat+step,-89.5,89.5);break;
      case 'ArrowDown': stopTransition();lat=clamp(lat-step,-89.5,89.5);break;
      case '+':case '=':setZoom(1.25);break;
      case '-':setZoom(.8);break;
      case ' ':setRotation();break;
      case 'Home':aim(initialLatitude,initialLongitude,1);break;
      default:return;
    }
    event.preventDefault();requestFrame();
  });
  const themeButton = document.getElementById('dark-mode-toggle');
  new MutationObserver(() => themeButton.setAttribute('aria-label', themeButton.title))
    .observe(themeButton, {attributes:true,attributeFilter:['title']});
  function placeThemeButton() {
    const toolbar = narrow.matches ? menu.parentElement : navigation.querySelector('h1');
    toolbar.insertBefore(themeButton, toolbar.querySelector('[data-info-trigger]'));
  }
  placeThemeButton();
  narrow.addEventListener('change', placeThemeButton);
  const menuItems=navigation.querySelectorAll('.menu-header,.submenu-item[onclick]');
  menuItems.forEach(item=>{item.tabIndex=0;item.setAttribute('role','button');});
  navigation.addEventListener('keydown',event=>{
    if((event.key==='Enter'||event.key===' ')&&event.target.matches('.menu-header,.submenu-item[onclick]')){
      event.preventDefault();event.target.click();
    }
  });
  const menuBackdrop=document.getElementById('geography-menu-backdrop');
  const content=document.querySelector('main.content');
  function setMenu(open,restoreFocus=false){
    document.body.classList.toggle('earth-menu-open',open);
    content.inert=open;
    menuBackdrop.hidden=!open;
    menu.setAttribute('aria-expanded',String(open));
    if(open)menuItems[0]?.focus({preventScroll:true});
    else if(restoreFocus)menu.focus();
  }
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  navigation.addEventListener('click',event=>{
    if(event.target.closest('.submenu-item')&&menu.getAttribute('aria-expanded')==='true')setMenu(false);
  });
  document.addEventListener('pointerdown',event=>{
    if(menu.getAttribute('aria-expanded')==='true'&&!navigation.contains(event.target)&&!menu.parentElement.contains(event.target))setMenu(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'&&!document.querySelector('dialog[open]'))setMenu(false,true);
  });
  narrow.addEventListener('change',()=>setMenu(false));
  function syncLayout(){
    const onHome=home.style.display!=='none';
    const wasHome=document.body.classList.contains('geo-home');
    document.body.classList.toggle('geo-home',onHome);
    if(!onHome){if(wasHome)setMenu(false);stopFrame();}
  }
  new MutationObserver(syncLayout).observe(home,{attributes:true,attributeFilter:['style']});
  syncLayout();
})();
