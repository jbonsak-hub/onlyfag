// node clay.cjs name:W:H … : draws scenes/<name>.glsl with ray marching, to $GENER_ARV_WORK/clay
const {chromium}=require('playwright'),fs=require('fs'),D=__dirname+'/',out=process.env.GENER_ARV_WORK+'/clay/';
(async()=>{const jobs=process.argv.slice(2).map(s=>{const [n,w,h,mask]=s.split(':');return {n,w:+w,h:+h,mask:+(mask||0)};});
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>console.log(m.text()));
for(const j of jobs){const t0=Date.now();const src=fs.readFileSync(D+'common.glsl','utf8')+fs.readFileSync(D+'scenes/'+j.n+'.glsl','utf8')+'\n'+fs.readFileSync(D+'main.glsl','utf8');
const url=await p.evaluate(async({src,w,h,mask})=>{const T=128,g=document.createElement('canvas');g.width=g.height=T;const gl=g.getContext('webgl2',{premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)return 'nogl';
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(o));return o;};const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,src));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return 'link '+gl.getProgramInfoLog(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(pr,n),out=document.createElement('canvas');out.width=w;out.height=h;const c=out.getContext('2d'),im=c.createImageData(w,h),buf=new Uint8Array(T*T*4);gl.uniform2f(U('uFull'),w,h);gl.uniform1i(U('uMask'),mask);
for(let y=0;y<h;y+=T)for(let x=0;x<w;x+=T){gl.uniform2f(U('uOff'),x,y);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,T,T,gl.RGBA,gl.UNSIGNED_BYTE,buf);for(let j=0;j<T&&y+j<h;j++){const n=Math.min(T,w-x);im.data.set(buf.subarray(j*T*4,j*T*4+n*4),((h-1-y-j)*w+x)*4);}await 0;}
c.putImageData(im,0,0);return out.toDataURL('image/png');},{src,...j});
if(!url.startsWith('data')){console.log(j.n,url);continue;}fs.writeFileSync(out+j.n+(j.mask?'-mask':'')+'.png',Buffer.from(url.split(',')[1],'base64'));console.log(j.n,Date.now()-t0,'ms');}
await b.close();})().catch(e=>console.log(e.message.slice(0,400)));
