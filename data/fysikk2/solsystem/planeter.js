// Each planet is a sphere intersected in view space. The ring is a second
// surface in Saturn's equatorial plane and can pass in front of the globe.
const vertex = `
attribute vec2 corner;
uniform vec2 screen, center;
uniform float radius, extent;
varying vec2 p;
void main(){
  p=corner*extent;
  vec2 xy=center+vec2(p.x,-p.y)*radius;
  gl_Position=vec4(xy/screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;
const fragment = `
precision highp float;
varying vec2 p;
uniform sampler2D surface, ringMap;
uniform vec3 light, pole, prime, base;
uniform float kind, radius, spin, mapped, ringMapped;
const float PI=3.14159265;
void main(){
  float d=length(p), aa=1./radius;
  float disk=1.-smoothstep(1.-aa*.65,1.+aa*.65,d);
  float z=sqrt(max(0.,1.-d*d));
  vec3 n=normalize(vec3(p,z));
  vec3 east=cross(pole,prime);
  vec2 uv=vec2(fract(atan(dot(n,east),dot(n,prime))/(2.*PI)+.5+spin),
               .5-asin(clamp(dot(n,pole),-1.,1.))/PI);
  vec3 albedo=mix(base,SAMPLE_SURFACE.rgb,mapped);
  if(kind==1.){
    float value=dot(albedo,vec3(.38,.49,.13));
    float textureGlow=clamp(value*1.28,0.,1.);
    vec3 solar=mix(vec3(.96,.48,.09),vec3(1.,.96,.73),textureGlow);
    solar*=.84+.16*sqrt(z);
    float angle=atan(p.y,p.x);
    float rays=.83+.12*sin(angle*9.)+.05*sin(angle*21.+.9);
    float edge=max(0.,d-1.);
    float halo=(.57*exp(-5.8*edge)+.16*exp(-1.65*edge))*rays;
    float alpha=disk+halo*(1.-disk);
    gl_FragColor=vec4(mix(vec3(1.,.54,.145),solar,disk/max(alpha,.0001)),alpha);
    return;
  }
  float lambert=dot(n,light);
  float ambient=.25+.13*z+.06*(1.-smoothstep(15.,65.,radius));
  vec3 body=pow(albedo,vec3(.88))*(ambient+.76*pow(max(0.,lambert),.66)) + vec3(.013,.019,.026)*(1.-z);
  if(kind==3.){
    float sky=pow(1.-z,3.1)*smoothstep(-.46,.65,lambert);
    body+=vec3(.13,.40,.66)*sky;
  }
  if(kind==2.){
    float nz=abs(pole.z)<.009?(pole.z<0.?-.009:.009):pole.z;
    float rz=-dot(pole.xy,p)/nz;
    vec3 ringPos=vec3(p,rz);
    float rr=length(ringPos);
    if(rr>=1.11 && rr<=2.33 && (d>1. || rz>z)){
      float u=(rr-1.11)/1.22;
      vec4 rings=texture2D(ringMap,vec2(u,.5));
      if(ringMapped<.5){
        float bands=.55+.08*sin(70.*rr)+.07*sin(340.*rr);
        float gap=1.-smoothstep(.015,.04,abs(rr-1.97));
        rings=vec4(vec3(.95,.84,.66)*bands,.82-gap*.75);
      }
      float t=-dot(ringPos,light);
      float shadow=t>0.?smoothstep(.89,1.07,length(ringPos+t*light)):1.;
      vec3 col=rings.rgb*(.38+.67*shadow);
      float alpha=rings.a+disk*(1.-rings.a);
      if(alpha<.01)discard;
      gl_FragColor=vec4((col*rings.a+body*disk*(1.-rings.a))/alpha,alpha);
      return;
    }
    float denom=dot(pole,light);
    if(abs(denom)>.015 && lambert>0.){
      float t=-dot(pole,n)/denom;
      float r=length(n+t*light);
      if(t>0. && r>1.11 && r<2.33)body*=1.-.49*texture2D(ringMap,vec2((r-1.11)/1.22,.5)).a;
    }
  }
  if(disk<.005)discard;
  gl_FragColor=vec4(body,disk);
}`;
const ids=['sol','merkur','venus','jorda','mars','jupiter','saturn','uranus','neptun'];
const baseColours=['#ffba60','#aaa49b','#c9a479','#5892b3','#b46848','#d1ad88','#c3b59a','#89c9d5','#487ab8'];

function makeProgram(gl){
  const program=gl.createProgram();
  let sourceFragment=fragment.replace('SAMPLE_SURFACE','texture2D(surface,uv)');
  if(gl.getExtension('OES_standard_derivatives')&&gl.getExtension('EXT_shader_texture_lod')){
    // The texture wraps at the meridian. Unwrap the two gradients before
    // selecting their mip level so the seam receives the same detail.
    sourceFragment='#extension GL_OES_standard_derivatives : enable\n#extension GL_EXT_shader_texture_lod : enable\n'+fragment
      .replace('vec3 albedo=', 'vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);vec3 albedo=')
      .replace('SAMPLE_SURFACE','texture2DGradEXT(surface,uv,dx,dy)');
  }
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,sourceFragment]]){
    const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  return program;
}

export function createPlanetRenderer(canvas,assetsUrl,invalidate){
  const maps=new Map();
  let engine=null, fallback=null;
  function init(){
    const gl=canvas.getContext('webgl',{alpha:true,depth:false,stencil:false,antialias:false,premultipliedAlpha:true});
    if(!gl)return;
    const program=makeProgram(gl);gl.useProgram(program);
    const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(program,'corner');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    const u=Object.fromEntries(['screen','center','radius','extent','surface','ringMap','light','pole','prime','base','kind','spin','mapped','ringMapped'].map(k=>[k,gl.getUniformLocation(program,k)]));
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    // One complete texture per sampler also works before an image has arrived.
    const textures=new Map();
    for(const id of [...ids,'ring']){
      const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,id==='ring'?0:255]));
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      textures.set(id,tex);
    }
    engine={gl,u,textures};
    for(const [id,img] of maps)upload(id,img);
    canvas.hidden=false;if(fallback)fallback.hidden=true;
  }
  function upload(id,img){
    if(!engine)return;
    const {gl,textures}=engine;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures.get(id));
    let pixels=img;
    if((img.width&(img.width-1)) || (img.height&(img.height-1))){
      const staging=document.createElement('canvas');staging.width=2**Math.floor(Math.log2(img.width));staging.height=2**Math.floor(Math.log2(img.height));
      const context=staging.getContext('2d');context.imageSmoothingQuality='high';context.drawImage(img,0,0,staging.width,staging.height);pixels=staging;
    }
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    if(id!=='ring')gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
    gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  }
  try{init()}catch{engine=null}
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();engine=null;invalidate()});
  canvas.addEventListener('webglcontextrestored',()=>{try{init()}catch{engine=null}invalidate()});
  for(const id of [...ids,'ring']){
    const image=new Image();
    image.onload=()=>{maps.set(id,image);upload(id,image);invalidate()};
    image.src=new URL('teksturer/'+id+'.webp',assetsUrl);
  }
  const rgb=baseColours.map(hex=>[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)/255));
  return function draw(width,height,dpr,items){
    if(!engine){
      if(!fallback){fallback=document.createElement('canvas');fallback.className=canvas.className;canvas.after(fallback)}
      fallback.hidden=false;canvas.hidden=true;
      resize(fallback,width,height,dpr);
      drawFallback(fallback.getContext('2d'),width,height,dpr,items,maps);
      return;
    }
    resize(canvas,width,height,dpr);
    const {gl,u,textures}=engine;gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.screen,width,height);gl.uniform1i(u.surface,0);gl.uniform1i(u.ringMap,1);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,textures.get('ring'));gl.uniform1f(u.ringMapped,maps.has('ring')?1:0);
    gl.activeTexture(gl.TEXTURE0);
    for(const item of items){
      const {id,x,y,r,light,north,prime,spin}=item;
      const kind=id==='sol'?1:id==='saturn'?2:id==='jorda'?3:0;
      gl.uniform2f(u.center,x,y);gl.uniform1f(u.radius,r);gl.uniform1f(u.extent,kind===1?3.8:kind===2?2.35:1+1.5/r);
      gl.uniform1f(u.kind,kind);gl.uniform1f(u.mapped,maps.has(id)?1:0);gl.uniform1f(u.spin,spin);
      gl.uniform3fv(u.light,light);gl.uniform3fv(u.pole,north);gl.uniform3fv(u.prime,prime);gl.uniform3fv(u.base,rgb[ids.indexOf(id)]);
      gl.bindTexture(gl.TEXTURE_2D,textures.get(id));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    }
  };
}
function resize(canvas,width,height,dpr){
  const w=Math.round(width*dpr),h=Math.round(height*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
}
function drawFallback(ctx,width,height,dpr,items,maps){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  for(const {id,x,y,r,light,north,spin} of items){
    ctx.save();ctx.translate(x,y);
    if(id==='sol'){
      const glow=ctx.createRadialGradient(0,0,r*.8,0,0,3*r);
      glow.addColorStop(0,'rgba(255,182,77,.7)');glow.addColorStop(.24,'rgba(255,145,40,.18)');glow.addColorStop(1,'rgba(255,141,36,0)');
      ctx.fillStyle=glow;ctx.fillRect(-3*r,-3*r,6*r,6*r);
    }
    const ring=front=>{
      const angle=Math.atan2(north[0],north[1]);
      ctx.save();ctx.rotate(angle);ctx.scale(1,Math.max(.04,Math.abs(north[2])));
      const start=(front===(north[2]>0))?0:Math.PI;
      for(const [rad,col,stroke] of [[1.45,'#8c806e',.34],[1.79,'#d0bca0',.32],[2.10,'#a19483',.22]]){
        ctx.beginPath();ctx.arc(0,0,rad*r,start,start+Math.PI);ctx.lineWidth=stroke*r;ctx.strokeStyle=col;ctx.stroke();
      }ctx.restore();
    };
    if(id==='saturn')ring(false);
    ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();ctx.fillStyle=baseColours[ids.indexOf(id)];ctx.fillRect(-r,-r,2*r,2*r);
    const img=maps.get(id);
    if(img){
      const longitude=((spin%1)+1)%1*img.width;
      ctx.drawImage(img,-longitude/img.width*4*r-r,-r,4*r,2*r);ctx.drawImage(img,3*r-longitude/img.width*4*r,-r,4*r,2*r);
    }
    if(id!=='sol'){
      const shadow=ctx.createRadialGradient(light[0]*r*.54,-light[1]*r*.54,0,-light[0]*r*.45,light[1]*r*.45,1.5*r);
      shadow.addColorStop(0,'rgba(7,9,18,0)');shadow.addColorStop(.4,'rgba(7,9,18,.2)');shadow.addColorStop(1,'rgba(4,7,13,.88)');
      ctx.fillStyle=shadow;ctx.fillRect(-r,-r,2*r,2*r);
    }ctx.restore();
    if(id==='saturn')ring(true);
    ctx.restore();
  }
}
