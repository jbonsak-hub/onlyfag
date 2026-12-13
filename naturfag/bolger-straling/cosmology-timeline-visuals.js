import {prepareWeb} from './cosmic-web.js?v=20261213-kosmos';
import {createPlasma} from './cosmic-plasma.js?v=20261213-kosmos';
import {createSolarSystem} from './cosmic-solar-system.js?v=20261213-kosmos';
import {rise} from './nuclear-particles.js?v=20261213-fusjon';

const tau=2*Math.PI;
function randomSource(start){
  let seed=start;
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function layer(c,alpha,draw){
  if(alpha<=0)return;
  c.save();
  c.globalAlpha*=alpha;
  draw();
  c.restore();
}

// Billboards used only for the optical bloom of individual light sources.
function starBrush(c){
  const brushes=new Map();
  return (x,y,r,color,brightness=1,aspect=1)=>{
    if(r<=0||brightness<=0)return;
    if(!brushes.has(color)){
      const sheet=document.createElement('canvas');
      sheet.width=sheet.height=160;
      const ctx=sheet.getContext('2d'),g=ctx.createRadialGradient(80,80,0,80,80,80);
      for(const [u,a] of [[0,'ff'],[.044,'be'],[.15,'63'],[.32,'29'],[.59,'0b'],[1,'00']])g.addColorStop(u,color+a);
      ctx.fillStyle=g;
      ctx.fillRect(0,0,160,160);
      brushes.set(color,sheet);
    }
    const base=c.globalAlpha;
    c.globalAlpha*=Math.min(1,brightness);
    c.drawImage(brushes.get(color),x-r,y-r*aspect,r*2,r*2*aspect);
    c.globalAlpha=base;
  };
}

// A thick, slowly rotating disk. The arms are density waves, with a
// smoother population of old stars and clumps of young blue stars.
function* prepareGalaxy(){
  const rand=randomSource(639);
  const gaussian=()=>rand()+rand()+rand()+rand()-2;
  const field=new Float32Array(108000*6);
  for(let i=0;i<field.length;i+=6){
    if(i%36000===0)yield;
    const bulge=i%54===0;
    const r=bulge?rand()*.23:(.04+rand()**.91)*(.87+.14*gaussian());
    const arm=i%12?Math.PI:0,spur=i%30===0?1.5:0;
    const scatter=i%18===0?.56:.105+.12*rand();
    const a=bulge?rand()*tau:arm+spur+2.95*Math.log(r+.135)+scatter*gaussian()/(r+.17)
      +.071*Math.sin(26*r+arm)+.031*Math.cos(74*r);
    field[i]=r*Math.cos(a);
    field[i+1]=r*Math.sin(a);
    field[i+2]=gaussian()*(bulge?.113:.018+.021*r);
    field[i+3]=Math.max(0,Math.min(1,(.36-r)*4+gaussian()*.27));
    field[i+4]=rand()**5*Math.min(1,(1.12-r)*2.7);
    field[i+5]=rand();
  }
  // Subpixel point sources. Keep the light of the young blue stars and
  // the older golden population separate until tone mapping the image.
  const disk=document.createElement('canvas'),ctx=disk.getContext('2d');
  const haze=document.createElement('canvas'),clouds=haze.getContext('2d');
  let image,blue,gold;
  return (c,glow,w,h,phase,extent,track)=>{
    const W=Math.min(1050,Math.ceil(w*1.22)),H=Math.ceil(W*h/w);
    if(!image||disk.width!==W||disk.height!==H){
      disk.width=W;disk.height=H;
      haze.width=Math.ceil(W/13);haze.height=Math.ceil(H/13);
      image=ctx.createImageData(W,H);
      blue=new Float32Array(W*H);
      gold=new Float32Array(W*H);
    }
    blue.fill(0);gold.fill(0);
    const radius=Math.min(w*.46,h*.75)*extent;
    const tilt=.54+.21*Math.sin(phase*2),zTilt=Math.sqrt(1-tilt*tilt);
    const a=phase*1.37+.55,ca=Math.cos(a),sa=Math.sin(a);
    const roll=-.26+.14*Math.cos(phase*2.4),cr=Math.cos(roll),sr=Math.sin(roll);
    const left=w*.5-radius*.54*track,top=h*.5+radius*.07*track;
    c.save();
    c.globalCompositeOperation='lighter';
    const light=Math.min(2.9,radius*W/w/275);
    glow(left,top,radius*1.18,'#6268c0',.36,tilt);
    glow(left,top,radius*.65,'#ff9c51',.24,tilt);
    for(let i=0;i<field.length;i+=6){
      const x=field[i],y=field[i+1],z=field[i+2],warm=field[i+3],lum=field[i+4],hue=field[i+5];
      const u=x*ca-y*sa,v=x*sa+y*ca;
      const depth=v*zTilt+z*tilt;
      const k=radius/(1-.235*depth),j=v*tilt-z*zTilt;
      const px=(left+(u*cr-j*sr)*k)*W/w,py=(top+(u*sr+j*cr)*k)*H/h;
      if(px<0||px>=W-1||py<0||py>=H-1||lum<=0)continue;
      const ix=px|0,iy=py|0,b=iy*W+ix,s=px-ix,t=py-iy;
      const amp=light*(.036+lum*.83)*(1-warm*.73);
      const flux=warm>hue?gold:blue;
      flux[b]+=amp*(1-s)*(1-t);flux[b+1]+=amp*s*(1-t);
      flux[b+W]+=amp*(1-s)*t;flux[b+W+1]+=amp*s*t;
      if(lum>.992&&warm<.58){
        const color=hue<.18?'#ff476f':hue>.72?'#76c4ff':'#687bff';
        const size=Math.min(2.6,light);
        glow(px*w/W,py*h/H,23*size,color,.59);
        glow(px*w/W,py*h/H,3.25*size,'#ffffff',.86);
      }
    }
    const pixels=image.data;
    for(let i=0,j=0;i<blue.length;i++,j+=4){
      const a=blue[i],b=gold[i];
      const hot=a/(a+.38),cool=b/(b+.48);
      pixels[j]=hot*(119+98*hot)+cool*179;
      pixels[j+1]=hot*(182+74*hot)+cool*148;
      pixels[j+2]=hot*354+cool*113;
      pixels[j+3]=255;
    }
    ctx.putImageData(image,0,0);
    c.drawImage(disk,0,0,w,h);
    // A low-resolution copy gives star clouds a faint halo.
    c.save();
    c.globalAlpha*=.53;
    clouds.imageSmoothingQuality='high';
    clouds.drawImage(disk,0,0,haze.width,haze.height);
    c.drawImage(haze,0,0,w,h);
    c.restore();
    glow(left,top,radius*.37,'#ffa152',.71,.69);
    glow(left,top,radius*.13,'#ffeeba',.81,.82);
    glow(left,top,radius*.056,'#ffffff',.88,.84);
    glow(left,top,radius*.63,'#ffe6ad',.25,.032);
    if(track>0){
      glow(w*.5,h*.5,Math.min(h,radius*.16),'#ffbc58',track**3);
      glow(w*.5,h*.5,Math.min(h*.45,radius*.072),'#ffedc8',track**3);
    }
    c.restore();
  };
}

function createSky(){
  const random=randomSource(275);
  const points=Array.from({length:1550},()=>[random()-.5,random()-.5,random(),random()**5]);
  return (c,glow,w,h,t,travel)=>{
    const opacity=c.globalAlpha;
    let i=0;
    c.globalCompositeOperation='lighter';
    for(const [x,y,z,b] of points){
      i++;
      const scale=.96+z*.15+.5*z*travel;
      const px=w*(.5+x*scale),py=h*(.5+y*scale);
      if(px<0||px>w||py<0||py>h)continue;
      const intensity=.27+.73*b;
      c.globalAlpha=opacity*intensity;
      c.fillStyle=z<.74?'#aed1ff':'#ffdbb2';
      const size=.46+z*b*1.33;
      c.fillRect(px,py,size,size);
      if(b>.75){
        const r=4+z**4*21;
        const power=.57+.31*Math.sin(t*6+i);
        glow(px,py,r,z<.74?'#619aff':'#ffd393',power);
        if(b>.974){
          glow(px,py,r*1.7,'#c9e7ff',power,.046);
          glow(px,py,r*.06,'#c9e7ff',power,14);
        }
      }
    }
  };
}

// Build the two largest particle buffers in small batches during earlier shots.
// Seeking directly to a shot finishes just its remaining batches synchronously.
function prepareScene(batches){
  let result;
  function advance(){result=batches.next();}
  return {
    warm(){if(!result?.done)advance();},
    draw(...args){
      while(!result?.done)advance();
      result.value(...args);
    }
  };
}

export function createUniverseFilm(canvas){
  const c=canvas.getContext('2d',{alpha:false});
  const glow=starBrush(c);
  const sky=createSky();
  const web=prepareScene(prepareWeb()),galaxy=prepareScene(prepareGalaxy());
  let plasma,system,transition;

  function paint(position,wide){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(width!==canvas.width||height!==canvas.height){
      canvas.width=width;canvas.height=height;
    }
    c.setTransform(width/w,0,0,height/h,0,0);
    c.fillStyle='#030519';c.fillRect(0,0,w,h);
    const t=position;
    if(!wide&&t>.65&&t<2)web.warm();
    if(!wide&&t>=2&&t<3)galaxy.warm();
    if(!wide&&t<=3.045){
      plasma??=createPlasma();
      plasma(c,w,h,t);
      return;
    }
    const returnTrip=t>=6;
    const push=rise(4.22,4.97,t)*(1-rise(6.38,6.99,t));
    const close=rise(5.14,5.62,t)*(1-rise(6.23,6.58,t));
    const webOpacity=wide?1:1-rise(4.22,4.87,t)+rise(6.45,6.92,t);
    const galaxyOpacity=wide?0:rise(4.23,4.96,t)*(1-rise(5.49,5.79,t))+rise(6.21,6.43,t)*(1-rise(6.53,6.98,t));
    const solarOpacity=wide?0:rise(5.49,5.78,t)*(1-rise(6.2,6.4,t));
    const activity=rise(3.88,4.34,t);
    layer(c,webOpacity,()=>{
      const growth=wide?rise(3,7,t):.86*rise(3.18,4.66,t)+.14*rise(4.66,7,t);
      web.draw(c,w,h,growth,wide?1:1+push*5,wide?.16:(t-3.6)*.116,glow,wide?rise(.56,.94,growth):activity);
      if(!wide){
        c.globalCompositeOperation='lighter';
        glow(w*.5,h*.5,h*.58,'#7366fb',activity*.62);
        glow(w*.5,h*.5,h*.32,'#79cfff',activity*.83);
      }
    });
    if(!wide){
      layer(c,1-rise(3.046,3.31,t),()=>{
        const pull=rise(3.046,3.31,t),k=1-.89*pull;
        transition??=document.createElement('canvas').getContext('2d');
        const sheet=transition.canvas;
        if(sheet.width!==width||sheet.height!==height){sheet.width=width;sheet.height=height;}
        transition.setTransform(width/w,0,0,height/h,0,0);
        plasma??=createPlasma();
        plasma(transition,w,h,t);
        transition.save();
        transition.scale(w,h);
        transition.globalCompositeOperation='destination-in';
        const mask=transition.createRadialGradient(.5,.5,.24,.5,.5,.5);
        mask.addColorStop(0,'#fff');mask.addColorStop(1,'rgba(255,255,255,'+(1-rise(0,.15,pull))+')');
        transition.fillStyle=mask;
        transition.globalAlpha=1;
        transition.fillRect(0,0,1,1);
        transition.restore();
        c.drawImage(sheet,w*(1-k)*.5,h*(1-k)*.5,w*k,h*k);
      });
      layer(c,activity*(1-.78*webOpacity),()=>sky(c,glow,w,h,t,push+close));
      layer(c,galaxyOpacity,()=>{
        const extent=(.055+.945*push)*(1+close**3*6);
        galaxy.draw(c,glow,w,h,returnTrip?1.15+(t-6)*.52:t-4.2,extent,close);
      });
      layer(c,solarOpacity,()=>{
        const k=returnTrip?1-.94*rise(6.12,6.5,t):1+.55*(1-close);
        c.translate(w*(1-k)*.5,h*(1-k)*.5);c.scale(k,k);
        system??=createSolarSystem();
        system(c,w,h,t);
      });
    }
  }
  return paint;
}
