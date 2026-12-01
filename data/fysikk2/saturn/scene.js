// A stippled Saturn. The same 3-D points and elastic field drive both renderers.

function makeSculpture(){
  let seed=1789122;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed+.5)/4294967296};
  const tau=2*Math.PI,points=[],threads=[];
  function point(x,y,z,kind,ink,size,grain){
    const i=points.length/9;
    points.push(x,y,z,kind,...ink,size,grain);
    return i;
  }
  // Broken, closely spaced latitude filaments preserve the cloud belts when
  // individual grains separate. Their gentle meander is locked to the globe.
  for(let row=1;row<114;row++){
    const lat=Math.PI*(row/114-.5),cos=Math.cos(lat);
    const count=Math.max(12,Math.round(255*cos)),phase=random()*tau;
    let first,last;
    for(let j=0;j<count;j++){
      const longitude=phase+tau*(j+.36*(random()-.5))/count;
      const phi=lat+.0072*Math.sin(3*longitude+row*.06)*cos+.0035*Math.sin(7*longitude-lat*5)+.005*(random()-.5);
      const y=Math.sin(phi),r=Math.cos(phi);
      const band=Math.sin(y*54+1.2*Math.sin(longitude*2+y*5))*.52+.26*Math.sin(y*108+longitude*.8)+.22*Math.cos(y*15);
      const grain=random(),fleck=.92+.12*random(),warm=(1+band)/2;
      const ink=[(.72+.25*warm)*fleck,(.72+.16*warm)*fleck,(.79-.045*warm)*fleck];
      const i=point(r*Math.cos(longitude),y*.943,r*Math.sin(longitude),0,ink,.53+grain**1.7*1.24,grain);
      if(j===0)first=i;
      if(row%5===0&&j>0&&random()>.11)threads.push(last,i);
      if(row%5===0&&j===count-1)threads.push(i,first);
      last=i;
    }
  }
  // C, B, A and the thin F ring, separated by the Cassini Division.
  const rings=[
    [1.23,1.52,18,155,[.60,.61,.71]],
    [1.53,1.942,48,236,[1.,.75,.45]],
    [1.952,1.967,2,122,[.73,.66,.62]],
    [2.015,2.205,21,182,[.78,.76,.78]],
    [2.220,2.292,9,163,[.83,.79,.73]],
    [2.35,2.357,2,233,[.91,.85,.72]]
  ];
  for(const [inner,outer,rows,baseCount,color] of rings){
    for(let row=0;row<rows;row++){
      const rad=inner+(outer-inner)*(row+.4+.2*random())/rows;
      const phase=random()*tau,count=Math.floor(baseCount*(.83+.26*random())*rad/1.72);
      const groove=.86+.20*Math.sin(rad*137)+.15*Math.sin(rad*44);
      let first,last;
      for(let j=0;j<count;j++){
        const a=phase+tau*(j+.90*(random()-.5))/count;
        const r=rad+(random()-.5)*(outer-inner)/rows*.85;
        const y=(random()-.5)*.016;
        const grain=random(),v=groove*(.75+.43*grain);
        const i=point(r*Math.cos(a),y,r*Math.sin(a),1,color.map(c=>c*v),.41+1.20*grain**1.7,grain);
        if(j===0)first=i;
        if((row===0||row%7===2)&&j>0&&random()>.13)threads.push(last,i);
        if((row===0||row%7===2)&&j===count-1)threads.push(i,first);
        last=i;
      }
    }
  }
  // A few escaped grains keep the outermost ring from reading as a solid rim.
  for(let i=0;i<680;i++){
    const a=random()*tau,rad=2.27+random()**2*.37,e=random();
    point(rad*Math.cos(a),(random()-.5)*.045,rad*Math.sin(a),1,[.48,.46,.48],.45+e*.68,e);
  }
  return {points:new Float32Array(points),threads:new Uint16Array(threads)};
}

function makeField(){
  const reach=132;
  let cols=0,rows=0,w=0,h=0,dx,dy,vx,vy,pixels,live=false,revision=0;
  function resize(width,height){
    w=width;h=height;cols=Math.max(12,Math.min(96,Math.ceil(w/17)));rows=Math.max(12,Math.min(80,Math.ceil(h/17)));
    const n=cols*rows;dx=new Float32Array(n);dy=new Float32Array(n);vx=new Float32Array(n);vy=new Float32Array(n);
    pixels=new Uint8Array(n*4);for(let i=0;i<n;i++){pixels[4*i]=pixels[4*i+1]=128;pixels[4*i+3]=255}
    live=false;revision++;
  }
  function tug(ax,ay,bx,by,strong){
    if(!cols)return;
    const mx=bx-ax,my=by-ay,len=Math.hypot(mx,my);
    const radius=Math.max(30,Math.min(90,Math.min(w,h)*.128))*(strong?1.15:1);
    const power=(strong?1.30:1)*Math.min(1,28/Math.max(1,len));
    const minX=Math.max(0,Math.floor((Math.min(ax,bx)-radius)*cols/w)),maxX=Math.min(cols-1,Math.ceil((Math.max(ax,bx)+radius)*cols/w));
    const minY=Math.max(0,Math.floor((Math.min(ay,by)-radius)*rows/h)),maxY=Math.min(rows-1,Math.ceil((Math.max(ay,by)+radius)*rows/h));
    for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
      const xx=(x+.5)*w/cols,yy=(y+.5)*h/rows;
      const t=len?Math.max(0,Math.min(1,((xx-ax)*mx+(yy-ay)*my)/(len*len))):1;
      const sx=xx-(ax+t*mx),sy=yy-(ay+t*my),dist=Math.hypot(sx,sy);
      if(dist>=radius)continue;
      const weight=(1-(dist/radius)**2)**2;
      const push=(2.4+Math.min(len,22)*1.45)/(dist+2),i=x+y*cols;
      const fx=power*mx+sx*push,fy=power*my+sy*push;
      vx[i]=Math.max(-720,Math.min(720,vx[i]+fx*weight*13.5));
      vy[i]=Math.max(-720,Math.min(720,vy[i]+fy*weight*13.5));
      dx[i]+=fx*weight*.31;dy[i]+=fy*weight*.31;
    }
    live=true;
  }
  function step(dt){
    if(!live)return;
    let energy=0;
    const damp=Math.exp(-6.3*dt);
    for(let i=0;i<dx.length;i++){
      // Semi-implicit damped springs. Energy travels to adjacent grid cells.
      const interior=i>=cols&&i<dx.length-cols&&i%cols>0&&i%cols<cols-1;
      const ax=interior?(dx[i-1]+dx[i+1]+dx[i-cols]+dx[i+cols]-4*dx[i])*36:0;
      const ay=interior?(dy[i-1]+dy[i+1]+dy[i-cols]+dy[i+cols]-4*dy[i])*36:0;
      vx[i]=(vx[i]+(ax-54*dx[i])*dt)*damp;vy[i]=(vy[i]+(ay-54*dy[i])*dt)*damp;
    }
    for(let i=0;i<dx.length;i++){
      dx[i]=Math.max(-reach,Math.min(reach,dx[i]+vx[i]*dt));
      dy[i]=Math.max(-reach,Math.min(reach,dy[i]+vy[i]*dt));
      energy=Math.max(energy,Math.abs(dx[i]),Math.abs(dy[i]),.11*Math.abs(vx[i]),.11*Math.abs(vy[i]));
      pixels[i*4]=Math.round(128+127*dx[i]/reach);pixels[i*4+1]=Math.round(128+127*dy[i]/reach);
    }
    if(energy<.20){
      dx.fill(0);dy.fill(0);vx.fill(0);vy.fill(0);live=false;
      for(let i=0;i<dx.length;i++){pixels[i*4]=128;pixels[i*4+1]=128}
    }
    revision++;
  }
  return {resize,tug,step,reach,get live(){return live},get cols(){return cols},get rows(){return rows},
    get pixels(){return pixels},get dx(){return dx},get dy(){return dy},get revision(){return revision}};
}

function orientation(clock,portrait){
  const spin=.43+clock*.047,tilt=.42+.072*Math.sin(clock*.045+.45);
  const roll=(portrait?.69:.31)+.046*Math.sin(clock*.035-.72);
  const cr=Math.cos(roll),sr=Math.sin(roll),ct=Math.cos(tilt),st=Math.sin(tilt),ca=Math.cos(spin),sa=Math.sin(spin);
  // Columns give local x, y (pole) and z in camera coordinates.
  return new Float32Array([cr*ca+sr*st*sa,sr*ca-cr*st*sa,ct*sa,
    -sr*ct,cr*ct,st,-cr*sa+sr*st*ca,-sr*sa-cr*st*ca,ct*ca]);
}
const shaders={
  vertex:`
attribute vec4 point;
attribute vec3 ink;
attribute vec2 grain;
uniform mat3 camera;
uniform vec2 view;
uniform float scale,dpr,reach; uniform mediump float mode;
uniform sampler2D bends;
varying lowp vec4 tint;
void main(){
  vec3 p=camera*point.xyz;
  bool ring=point.w>.5;
  float dist=length(p.xy);
  vec3 light=normalize(vec3(-.63,.54,.56));
  vec3 pole=camera[1];
  vec3 normal=normalize(p);
  float sun=dot(normal,light);
  float visible=ring?(p.z<0.?smoothstep(.96,1.01,dist):1.):smoothstep(-.055,.055,normal.z);
  float intensity;
  vec3 col;
  if(ring){
    float intercept=-dot(p,light);
    float shadow=intercept>0.?smoothstep(.91,1.10,length(p+intercept*light)):1.;
    float frontal=smoothstep(-1.8,1.7,p.z);
    intensity=.32+.96*shadow+.20*frontal;
    intensity*=.93+.14*grain.y;
    col=ink*intensity+vec3(.025,.029,.05)*(1.-shadow);
  }else{
    intensity=.32+1.13*pow(max(0.,sun),.56);
    float t=-dot(p,pole)/dot(light,pole);
    float rr=length(p+t*light);
    float shadow=t>0. && sun>0.?smoothstep(1.24,1.39,rr)*(1.-smoothstep(2.20,2.29,rr)):0.;
    col=mix(ink,vec3(.46,.56,.74),.32*(1.-smoothstep(-.05,.59,sun)))*intensity*(1.-.39*shadow);
    col+=vec3(.16,.103,.061)*pow(1.-max(0.,normal.z),3.);
    col+=vec3(.135,.085,.036)*smoothstep(.37,.94,sun)*smoothstep(.13,.91,grain.y);
  }
  float perspective=1./(1.-p.z*.047);
  vec2 resolution=view*.5;
  vec2 pixel=resolution+vec2(p.x,-p.y)*scale*perspective;
  vec2 offset=(texture2D(bends,pixel/view).rg*255.-128.)*(reach/127.);
  float strain=clamp(length(offset)/48.,0.,1.);
  float individuality=.61+.73*grain.y;
  pixel+=offset*individuality+vec2(-offset.y,offset.x)*(.22*(grain.y-.5));
  col=mix(col,vec3(1.,.84,.63),strain*(.31+.30*grain.y));
  col+=vec3(.14,.085,.05)*strain;
  gl_Position=vec4(pixel/view*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  float diameter=max(1.26,(grain.x*.97+.46)*pow(scale/140.,.40)*1.18);
  gl_PointSize=diameter*dpr*(1.+strain*.40)*2.48;
  float alpha=visible*(.82+.18*grain.y)*(mode<.5?1.:.37);
  tint=vec4(col,alpha);
}`,
  fragment:`
precision mediump float;
uniform float mode;
varying lowp vec4 tint;
void main(){
  float alpha=tint.a;
  if(mode<.5){
    float r=2.*length(gl_PointCoord-.5);
    float core=1.-smoothstep(.62,1.,r*2.48);
    float glow=.12*(1.-smoothstep(0.,1.,r));
    alpha*=core+(1.-core)*glow;
  }
  if(alpha<.01)discard;
  gl_FragColor=vec4(tint.rgb,alpha);
}`
};

function gpuRenderer(canvas,sculpture,field){
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,depth:false,stencil:false,powerPreference:'low-power'});
  if(!gl||!gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS))return null;
  const program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,shaders.vertex],[gl.FRAGMENT_SHADER,shaders.fragment]]){
    const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,sculpture.points,gl.STATIC_DRAW);
  for(const [name,n,offset] of [['point',4,0],['ink',3,4],['grain',2,7]]){
    const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,36,offset*4);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,sculpture.threads,gl.STATIC_DRAW);
  const u=Object.fromEntries(['camera','view','scale','dpr','mode','reach','bends'].map(k=>[k,gl.getUniformLocation(program,k)]));
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.uniform1i(u.bends,0);gl.uniform1f(u.reach,field.reach);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  let revision=-1,cols=0,rows=0;
  return (w,h,dpr,scale,camera)=>{
    gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix3fv(u.camera,false,camera);gl.uniform2f(u.view,w,h);gl.uniform1f(u.scale,scale);gl.uniform1f(u.dpr,dpr);
    if(revision!==field.revision){
      if(cols!==field.cols||rows!==field.rows){
        cols=field.cols;rows=field.rows;
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,cols,rows,0,gl.RGBA,gl.UNSIGNED_BYTE,field.pixels);
      }else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,cols,rows,gl.RGBA,gl.UNSIGNED_BYTE,field.pixels);
      revision=field.revision;
    }
    gl.uniform1f(u.mode,1);gl.drawElements(gl.LINES,sculpture.threads.length,gl.UNSIGNED_SHORT,0);
    gl.uniform1f(u.mode,0);gl.drawArrays(gl.POINTS,0,sculpture.points.length/9);
  };
}

function flatRenderer(canvas,sculpture,field){
  const context=canvas.getContext('2d'),points=sculpture.points;
  const tones=Array.from({length:64},(_,i)=>{
    const warm=i>=32,k=(i%32)/31;
    return warm?`rgb(${47+190*k},${40+161*k},${40+122*k})`:`rgb(${39+160*k},${46+147*k},${61+130*k})`;
  });
  return (w,h,dpr,scale,m)=>{
    context.setTransform(dpr,0,0,dpr,0,0);context.clearRect(0,0,w,h);
    const paths=tones.map(()=>new Path2D()),dotsize=(scale/140)**.48;
    const cols=field.cols,rows=field.rows,dx=field.dx,dy=field.dy;
    for(let i=0;i<points.length;i+=9){
      const x0=points[i],y0=points[i+1],z0=points[i+2],ring=points[i+3]>.5;
      const x=m[0]*x0+m[3]*y0+m[6]*z0,y=m[1]*x0+m[4]*y0+m[7]*z0,z=m[2]*x0+m[5]*y0+m[8]*z0;
      if((!ring&&z<0)||(ring&&z<0&&x*x+y*y<.975))continue;
      const k=scale/(1-z*.047);
      let px=w*.5+x*k,py=h*.5-y*k;
      if(field.live){
        const gx=Math.max(0,Math.min(cols-1.01,px*cols/w-.5)),gy=Math.max(0,Math.min(rows-1.01,py*rows/h-.5));
        const ix=Math.floor(gx),iy=Math.floor(gy),a=gx-ix,b=gy-iy,j=ix+iy*cols;
        const ax=(1-a)*(1-b),bx=a*(1-b),cx=(1-a)*b,ex=a*b;
        const bendX=ax*dx[j]+bx*dx[j+1]+cx*dx[j+cols]+ex*dx[j+cols+1];
        const bendY=ax*dy[j]+bx*dy[j+1]+cx*dy[j+cols]+ex*dy[j+cols+1];
        const individual=.61+.73*points[i+8];px+=individual*bendX;py+=individual*bendY;
      }
      const sun=-.629*x+.539*y+.56*z;
      const shade=ring?(sun<0&&x*x+y*y+z*z-sun*sun<1?.31:1.23):.32+1.11*Math.pow(Math.max(0,sun),.56);
      const value=Math.max(0,Math.min(31,Math.round(31*(points[i+4]*shade-.12))));
      const warm=points[i+4]>points[i+6]&&shade>.40;
      const s=Math.max(1.05,dotsize*(points[i+7]+.38));
      paths[(warm?32:0)+value].rect(px-s/2,py-s/2,s,s);
    }
    for(let i=0;i<paths.length;i++){context.fillStyle=tones[i];context.fill(paths[i])}
  };
}

function mount(section){
  const canvas=document.createElement('canvas');
  canvas.tabIndex=0;canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','Saturn formet av bevegelige partikler. Beveg pekeren eller dra med en finger gjennom ringene. Piltastene skyver partiklene, og mellomrom pauser rotasjonen.');
  section.replaceChildren(canvas);
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),sculpture=makeSculpture(),field=makeField();
  let draw=null,fallback=null,w=0,h=0,dpr=1,scale=1,time=0,frame=0,last=0,lastPaint=-Infinity,dirty=true,rotates=!motion.matches;
  let isInView=true,hasLayout=false;
  function setupRenderer(){
    try{draw=gpuRenderer(canvas,sculpture,field)}catch{draw=null}
    if(!draw){
      fallback??=document.createElement('canvas');fallback.setAttribute('aria-hidden','true');
      if(!fallback.isConnected)section.prepend(fallback);
      fallback.hidden=false;
      canvas.style.background='transparent';
      draw=flatRenderer(fallback,sculpture,field);
    }else if(fallback)fallback.hidden=true;
  }
  setupRenderer();
  const canDraw=()=>hasLayout&&isInView&&!document.hidden&&section.isConnected;
  function request(){dirty=true;if(!frame&&canDraw())frame=requestAnimationFrame(tick)}
  function tick(now){
    frame=0;
    if(!canDraw()){last=0;return}
    // Resting rotation needs fewer updates than a finger or mouse stroke.
    const interval=field.live?0:1000/32;
    if(dirty||now-lastPaint>=interval){
      const dt=last?Math.min(.14,Math.max(.001,(now-last)/1000)):.016;
      if(rotates)time+=dt;
      if(field.live){
        const steps=Math.ceil(dt/.016);
        for(let i=0;i<steps&&field.live;i++)field.step(dt/steps);
      }
      draw(w,h,dpr,scale,orientation(time,w/h<.9));last=now;lastPaint=now;dirty=false;
    }
    if(rotates||field.live)frame=requestAnimationFrame(tick);else last=0;
  }
  function resize(){
    const box=section.getBoundingClientRect();hasLayout=box.width>0&&box.height>0;
    if(!hasLayout){if(frame)cancelAnimationFrame(frame);frame=0;last=0;return}
    w=box.width;h=box.height;dpr=Math.min(1.8,window.devicePixelRatio||1);
    const portrait=w/h<.9,roll=portrait?.69:.31;
    const halfWidth=2.40*Math.hypot(Math.cos(roll),.46*Math.sin(roll));
    const halfHeight=Math.max(1,2.40*Math.hypot(Math.sin(roll),.46*Math.cos(roll)));
    scale=.512*Math.min(.45*w/halfWidth,.43*h/halfHeight);
    for(const target of [canvas,fallback])if(target){target.width=Math.round(w*dpr);target.height=Math.round(h*dpr)}
    field.resize(w,h);request();
  }
  const previous=new Map();
  function position(e){
    const rect=canvas.getBoundingClientRect();return [e.clientX-rect.left,e.clientY-rect.top];
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    const [x,y]=position(e);previous.set(e.pointerId,[x,y]);canvas.setPointerCapture(e.pointerId);
    field.tug(x,y,x,y,true);request();
  });
  canvas.addEventListener('pointermove',e=>{
    const [x,y]=position(e),p=previous.get(e.pointerId);previous.set(e.pointerId,[x,y]);
    if(p&&(p[0]!==x||p[1]!==y)){field.tug(p[0],p[1],x,y,Boolean(e.buttons));request()}
  });
  canvas.addEventListener('pointerleave',e=>{if(!canvas.hasPointerCapture(e.pointerId))previous.delete(e.pointerId)});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>previous.delete(e.pointerId));
  canvas.addEventListener('keydown',e=>{
    if(e.key===' '){e.preventDefault();rotates=!rotates;request();return}
    const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    const dir=directions[e.key];if(!dir)return;e.preventDefault();
    const x=w*.5,y=h*.50;field.tug(x,y,x+dir[0]*scale*.3,y+dir[1]*scale*.3,true);request();
  });
  function onVisibility(){
    if(!canDraw()){if(frame)cancelAnimationFrame(frame);frame=0;last=0;previous.clear();return}
    last=0;request();
  }
  new IntersectionObserver(([entry])=>{isInView=entry.isIntersecting;onVisibility()}).observe(section);
  new ResizeObserver(resize).observe(section);
  document.addEventListener('visibilitychange',onVisibility);
  motion.addEventListener('change',()=>{rotates=!motion.matches;request()});
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();fallback??=document.createElement('canvas');fallback.setAttribute('aria-hidden','true');
    if(!fallback.isConnected)section.prepend(fallback);
    fallback.hidden=false;draw=flatRenderer(fallback,sculpture,field);resize();
  });
  canvas.addEventListener('webglcontextrestored',()=>{setupRenderer();resize()});
  resize();
}

const root=document.querySelector('#welcome.partikkelrom');
if(root)mount(root);
