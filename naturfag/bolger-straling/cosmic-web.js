import {mix,rise} from './nuclear-particles.js?v=20261213-fusjon';

// A reversible illustration of structure formation, in comoving coordinates.
// Advect the SAME tracers out of voids, towards sheets, filaments and knots.
// Warped Voronoi cells approximate the network without an N-body simulation.
const stride=8;
const spanX=3.55,spanY=1.74;

// A site farther from a cell's centre than the third closest site plus
// the cell diagonal cannot be among the nearest three anywhere in it.
function neighborhoods(sites,step){
  const columns=Math.ceil(spanX/step),rows=Math.ceil(spanY/step),cells=[];
  const distances=new Float64Array(sites.length);
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const x=(i+.5)*step-spanX*.5,y=(j+.5)*step-spanY*.5;
    let a=Infinity,b=Infinity,d=Infinity;
    for(let s=0;s<sites.length;s++){
      const dx=sites[s][0]-x,dy=sites[s][1]-y,r=dx*dx+dy*dy;
      distances[s]=r;
      if(r<a){d=b;b=a;a=r;}
      else if(r<b){d=b;b=r;}
      else if(r<d)d=r;
    }
    const limit=(Math.sqrt(d)+Math.SQRT2*step)**2;
    const group=[];
    for(let s=0;s<sites.length;s++)if(distances[s]<=limit)group.push(sites[s]);
    cells.push(group);
  }
  return (x,y)=>cells[Math.floor((x+spanX*.5)/step)+columns*Math.floor((y+spanY*.5)/step)];
}

function* matterField(){
  const particles=new Float32Array(132000*stride);
  const junctions=new Map();
  let seed=375;
  function rand(){
    seed=(Math.imul(seed,1664525)+1013904223)|0;
    return (seed>>>0)/4294967296;
  }
  const jitter=()=>rand()+rand()+rand()-1.5;
  const {sin,cos}=Math;
  let k=0;
  for(const [count,spacing,depth,weight] of [[84000,.361,0,1],[31000,.198,-.51,.48],[17000,.50,.31,.26]]){
    // Give the camera a junction to track all the way to a local galaxy.
    const sites=[];
    if(depth===0)for(const a of [.23,2.51,4.47])sites.push([cos(a)*.153,sin(a)*.153]);
    for(let u=-1.93;u<2.4;u+=spacing)for(let v=-1.15;v<1.42;v+=spacing){
      const x=u+(rand()-.5)*spacing*.88,y=v+(rand()-.5)*spacing*.88;
      if(depth!==0||x*x+y*y>.063)sites.push([x,y]);
    }
    const neighbors=neighborhoods(sites,spacing*.4);
    for(let i=0;i<count;i++){
      if(i%6500===0)yield;
      const x=spanX*(rand()-.5),y=spanY*(rand()-.5),near=neighbors(x,y);
      let a=1e3,b=1e3,d=1e3,A,B,D;
      for(let s=0;s<near.length;s++){
        const site=near[s],dx=x-site[0],dy=y-site[1],r=dx*dx+dy*dy;
        if(r>=d)continue;
        if(r<b){
          d=b;D=B;
          if(r<a){b=a;B=A;a=r;A=site;}else{b=r;B=site;}
        }else{d=r;D=site;}
      }
      // The two closest voids define a filament. A third draws matter
      // along it, towards the intersection of the three bisectors.
      const ax=B[0]-A[0],ay=B[1]-A[1],bx=D[0]-A[0],by=D[1]-A[1];
      const step=(b-a)/(2*(ax*ax+ay*ay));
      const det=ax*by-ay*bx;
      const along=((d-a)*.5-step*(ax*bx+ay*by))/det;
      const atKnot=Math.abs(along)<.67 && rand()<.32;
      const pull=atKnot?1:Math.min(.28,rand()*.34/Math.abs(along));
      const u=x+ax*step-ay*pull*along,v=y+ay*step+ax*pull*along;
      const dust=rand(),haze=.002+.044*dust*dust*dust*dust;
      // Multiple scales of distortion give a strand a diffuse halo, fine
      // branches and substructure. The common central knot stays at (0,0).
      const f=u+.036*sin(v*18+u*7)+.011*sin(v*43-u*39)+.003*sin(u*251+v*94);
      const g=v+.035*sin(u*16-v*8)+.010*sin(u*54+v*25)+.003*sin(v*267-u*59);
      const z=depth+.14*sin(9*v+5*u)+.04*sin(17*v-20*u);
      // Count the mass converging on each junction before adding its halo.
      if(atKnot&&depth===0&&Math.abs(f)<1.1&&Math.abs(g)<.45){
        const key=Math.round(f*1000)*1000+Math.round(g*1000);
        const knot=junctions.get(key);
        if(knot)knot.count++;
        else junctions.set(key,{x:f,y:g,z,count:1});
      }
      const width=atKnot?haze*.72:haze;
      particles[k++]=x;particles[k++]=y;
      particles[k++]=f+width*jitter();particles[k++]=g+width*jitter();
      particles[k++]=z+.17*jitter();
      particles[k++]=z+width*jitter();
      const intensity=rand();
      particles[k++]=weight*(.26+intensity*intensity*intensity*1.35);
      particles[k++]=.84+rand()*.16;
    }
  }
  const knots=[...junctions.values()].sort((a,b)=>b.count-a.count).slice(0,12);
  return {particles,knots};
}

// Main light is accumulated at subpixel locations, rather than drawing lines
// between knots. Downsampled copies provide the diffuse halo around each knot.
export function* prepareWeb(){
  const {particles:points,knots}=yield* matterField();
  const field=document.createElement('canvas'),halo=document.createElement('canvas');
  const ctx=field.getContext('2d'),blur=halo.getContext('2d');
  let image,pixels,flux;
  const palette=new Uint8ClampedArray(4096*4);
  const colors=new Uint32Array(palette.buffer);
  for(let i=0;i<4096;i++){
    const light=i/100;
    const grain=1-Math.exp(-light*3.3),blue=1-Math.exp(-light*1.05);
    const warm=1-Math.exp(-light*.38);
    palette[i*4]=grain*26+blue*58+warm*305;
    palette[i*4+1]=grain*34+blue*105+warm*151;
    palette[i*4+2]=grain*105+blue*154-warm*183;
    palette[i*4+3]=255;
  }
  return function drawWeb(c,w,h,collapse,zoom,yaw,glow,activity=0){
    const W=Math.min(1050,Math.ceil(w*1.09)),H=Math.ceil(W*h/w);
    if(!image||field.width!==W||field.height!==H){
      field.width=W;field.height=H;
      halo.width=Math.ceil(W/19);halo.height=Math.ceil(H/19);
      image=ctx.createImageData(W,H);
      pixels=new Uint32Array(image.data.buffer);
      flux=new Float32Array(W*H);
    }
    flux.fill(0);
    const tilt=yaw*.58,ca=Math.cos(yaw),sa=Math.sin(yaw);
    const scale=Math.max(H,W/2.7)*zoom;
    const exposure=(.37+collapse*.86)*Math.min(1.5,scale/390);
    for(let k=0;k<points.length;k+=stride){
      const p=Math.min(1,collapse*points[k+7]*1.064);
      const x=mix(points[k],points[k+2],p),y=mix(points[k+1],points[k+3],p);
      const z=mix(points[k+4],points[k+5],p);
      const projected=scale/(1-.42*(z*ca-x*sa));
      const px=W*.5+(x*ca+z*sa)*projected,py=H*.5+(y+z*tilt)*projected;
      if(px<0||px>=W-1||py<0||py>=H-1)continue;
      const ix=px|0,iy=py|0,b=iy*W+ix,s=px-ix,t=py-iy,amp=points[k+6]*exposure;
      flux[b]+=amp*(1-s)*(1-t);flux[b+1]+=amp*s*(1-t);
      flux[b+W]+=amp*(1-s)*t;flux[b+W+1]+=amp*s*t;
    }
    for(let i=0;i<flux.length;i++){
      pixels[i]=colors[Math.min(4095,Math.round(flux[i]*100))];
    }
    ctx.putImageData(image,0,0);
    c.save();
    c.globalCompositeOperation='lighter';
    const alpha=c.globalAlpha;
    c.drawImage(field,0,0,w,h);
    blur.imageSmoothingQuality='high';
    blur.drawImage(field,0,0,halo.width,halo.height);
    c.globalAlpha=alpha*.95;
    c.drawImage(halo,0,0,w,h);
    c.drawImage(halo,0,0,w,h);
    if(glow&&activity>0){
      c.globalAlpha=alpha;
      for(let i=0;i<knots.length;i++){
        const {x,y,z}=knots[i];
        const ignition=rise(.07+i*.051,.28+i*.051,activity);
        if(!ignition)continue;
        const projected=scale/(1-.42*(z*ca-x*sa));
        const px=w*(.5+(x*ca+z*sa)*projected/W),py=h*(.5+(y+z*tilt)*projected/H);
        const flash=4*ignition*(1-ignition);
        const r=Math.max(17,Math.min(w,h)*.084)*(1-i*.027)*(1+.76*flash);
        const brightness=.68*ignition+.56*flash;
        glow(px,py,r,i%3?'#57caff':'#ff9939',brightness);
        glow(px,py,r*1.42,'#fff7e4',brightness,.055);
        glow(px,py,r*.20,'#ffffff',ignition);
      }
    }
    c.restore();
  };
}
