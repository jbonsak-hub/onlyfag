import {createSun} from './solar-disc.js?v=20261213-fusjon';

const tau=2*Math.PI;
const clamp=x=>Math.max(0,Math.min(1,x));
function smooth(a,b,t){
  const f=clamp((t-a)/(b-a));
  return f*f*(3-2*f);
}
function image(width){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=width;
  return sheet.getContext('2d');
}

// Compressed distances, radii and orbital periods, in order outwards from the Sun.
// The phase is chosen for the still at the solar-system milestone.
const planets=[
  [.094,.0085,3.52,'#bbafa3'], [.136,.013,5.20,'#f9c282'],
  [.176,.014,.52,'#378adb'], [.209,.0105,2.43,'#eb7542'],
  [.293,.035,2.92,'#e0ad87'], [.35,.026,.78,'#e2bc83'],
  [.409,.019,3.92,'#6ed4d9'], [.467,.018,-.38,'#3c6feb']
];

function surface(index,base,random){
  const n=112, c=image(n);
  c.fillStyle=base;
  c.beginPath();c.arc(n/2,n/2,n/2,0,tau);c.fill();c.clip();
  if(index===2){
    for(let k=0;k<170;k++){
      c.fillStyle=['#8ca65e','#bea96c','#395c43','#f1ce97'][k%4];
      c.beginPath();
      const a=k*.19;
      c.ellipse(54+33*Math.sin(a)+12*random(),45+35*Math.cos(1.8*a)+7*random(),9*random(),11*random(),a,0,tau);
      c.fill();
    }
  }
  if(index===4||index===5){
    for(let y=0;y<n;y++){
      const lat=Math.asin((y-n*.5)/(n*.5));
      const shade=Math.sin(lat*15)+.5*Math.sin(lat*43)+random()*.38;
      c.strokeStyle=shade<0?'#6e321f':'#fff5e3';
      c.globalAlpha=Math.abs(shade)*(index===4 ? .53 : .31);
      c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(48,y+3*Math.sin(lat*7),n,y-2);c.stroke();
    }
    if(index===4){
      c.globalAlpha=.9;
      c.beginPath();c.ellipse(73,74,12,6,.1,0,tau);c.fillStyle='#a74320';c.fill();
      c.strokeStyle='#fce4bb';c.lineWidth=2;c.stroke();
    }
  }
  for(let k=0;k<1000;k++){
    c.fillStyle=k%2?'#fff':'#16222f';
    c.globalAlpha=.14*random();
    c.fillRect(n*random(),n*random(),6*random(),5*random());
  }
  if(index===2||index===1){
    for(let k=0;k<45;k++){
      c.globalAlpha=.24+random()*.52;
      c.strokeStyle='#fff';
      const x=random()*n,y=random()*n;
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+4,y+9,x+18,y+2,x+28,y+10);c.stroke();
    }
  }
  return c.canvas;
}

// A thin, turbulent gas disk. Separate sheets rotate at different rates;
// grains and orbiting bodies are projected individually below.
function gasSheet(random){
  const size=384,c=image(size),pixels=c.createImageData(size,size);
  const lattice=Float32Array.from({length:65536},random);
  const noise=(x,y)=>{
    const a=Math.floor(x),b=Math.floor(y);
    const i=a&255,j=(a+1)&255,k=(b&255)*256,l=((b+1)&255)*256;
    const u=x-a,v=y-b;
    return (1-u)*(lattice[k+i]*(1-v)+lattice[l+i]*v)+u*(lattice[k+j]*(1-v)+lattice[l+j]*v);
  };
  // All points at a given radius have the same twist and radial ripples.
  const ring=Array.from({length:2048},(_,i)=>{
    const r=i/2048,twist=5*Math.log(r+.04);
    return {u:20*Math.cos(twist),v:20*Math.sin(twist),
      base:1+.23*Math.sin(136*r)+.17*Math.sin(248*r),
      heat:1-smooth(.1,.88,r),fade:1-smooth(.65,1,r)};
  });
  const data=pixels.data;
  for(let i=0;i<size*size;i++){
    const x=2*(i%size)/size-1,y=2*Math.floor(i/size)/size-1;
    const r=Math.sqrt(x*x+y*y);
    if(r>=1)continue;
    const {u,v,base,heat,fade}=ring[Math.floor(r*2048)];
    const p=u*x-v*y,q=v*x+u*y;
    const cloud=noise(p,q)+.38*noise(3*p,3*q)+.31*noise(6*p,6*q)+.25*random();
    const light=(base+.25*Math.sin(91*r+cloud))*cloud*cloud*fade;
    data[4*i]=255*heat+86;
    data[4*i+1]=117+36*heat;
    data[4*i+2]=240-151*heat;
    data[4*i+3]=103*light;
  }
  c.putImageData(pixels,0,0);
  return c.canvas;
}

function halo(c,x,y,r,tint){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,tint);
  g.addColorStop(.19,tint+'86');
  g.addColorStop(.54,tint+'24');
  g.addColorStop(1,tint+'00');
  c.fillStyle=g;
  c.fillRect(x-r,y-r,2*r,2*r);
}

function planet(c,body,texture,ring){
  const {x,y,r,depth,index}=body;
  if(r<.3)return;
  const direction=Math.atan2(-y,-x);
  c.save();
  c.translate(x,y);c.scale(r,r);
  c.rotate(index===5?-.29:.14);
  if(index===5)c.drawImage(ring,-2.09,-.58,4.18,1.16);
  c.drawImage(texture,-1,-1,2,2);
  c.save();
  // Light always falls on the side facing the Sun. Foreground planets
  // show less of their day side than those on the far side of the disk.
  c.rotate(direction-(index===5?-.29:.14));
  const phase=depth*.79;
  const shade=c.createRadialGradient(.79+phase*.44,0,.05,.64,0,1.79);
  shade.addColorStop(0,'#fff8cf55');
  shade.addColorStop(.14,'#fff8cf12');
  shade.addColorStop(clamp(.44-.18*phase),'#1e183343');
  shade.addColorStop(clamp(.68-.17*phase),'#08091be1');
  shade.addColorStop(1,'#02091dfb');
  c.fillStyle=shade;c.beginPath();c.arc(0,0,1,0,tau);c.fill();
  const air=c.createLinearGradient(-1,0,1,0);
  air.addColorStop(0,'#e2f3ff17');air.addColorStop(.58,'#fce2ba47');air.addColorStop(1,'#fff3dddb');
  c.strokeStyle=air;c.lineWidth=.046;c.stroke();
  c.restore();
  if(index===5)c.drawImage(ring,0,ring.height/2,ring.width,ring.height/2,-2.09,0,4.18,.58);
  c.restore();
}

export function createSolarSystem(){
  let seed=70941;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const textures=planets.map((p,i)=>surface(i,p[3],random));
  const ring=image(280);
  for(let r=72;r<=137;r++){
    if(r>=115&&r<=119)continue;
    ring.strokeStyle=r>119?'#947254':'#fce2b6';
    ring.globalAlpha=.35+random()*.61;ring.lineWidth=1.2;
    ring.beginPath();ring.arc(140,140,r,0,tau);ring.stroke();
  }
  const belt=Array.from({length:520},()=>[.23+random()*.037,random()*tau,random()]);
  const speed=a=>Math.pow(.235/a,1.5);
  const grains=Array.from({length:1750},(_,i)=>{
    const target=i%3===0 ? i%8 : -1;
    const a=target<0 ? .062+.435*random() : planets[target][0]+.046*(random()-.5);
    const angle=target<0 ? random()*tau : planets[target][2]+1.7*(random()-.5);
    return {a,angle,z:random()-.5,size:random(),rate:speed(a),target};
  });
  let gas,sun;
  return function drawSolarSystem(c,w,h,u){
    const t=u-5.5,collapse=smooth(0,.45,t),clear=smooth(.20,.51,t);
    const scale=Math.min(w,h*2.17);
    const inclination=(.49-.16*collapse+.077*t)*Math.min(1.38,1.98*h/w);
    const spin=.91*(t-.5);
    c.save();
    c.translate(w*.5,h*.5);
    c.rotate(-.19+.14*t);
    const opacity=c.globalAlpha;
    const orbit=(a,angle)=>{
      const depth=Math.sin(angle),size=scale*a;
      return {x:size*Math.cos(angle),y:size*depth*inclination,depth};
    };
    const bodies=planets.map(([a,r,angle],index)=>{
      const phase=angle+spin*speed(a);
      const projected=orbit(a,phase);
      const size=smooth(.22+.016*index,.43+.009*index,t);
      return {...projected,phase,r:scale*r*(1+.17*projected.depth)*size,index};
    });
    c.save();c.globalCompositeOperation='lighter';
    c.scale(1,inclination);
    if(clear<1){
      gas??=gasSheet(random);
      c.globalAlpha=opacity*(1-clear)*.81;
      c.rotate(spin*1.4);c.drawImage(gas,-.55*scale,-.55*scale,1.1*scale,1.1*scale);
      c.rotate(spin*1.7);c.drawImage(gas,-.49*scale,-.49*scale,.98*scale,.98*scale);
    }
    c.restore();
    // Dust lanes are progressively swept clear, leaving the asteroid belt.
    if(clear<1){
      c.save();
      c.fillStyle='#ffe3ac';
      for(const {a,angle,z,size,rate,target} of grains){
        const offset=.049*scale*z*(1-collapse);
        // Local grains converge along the orbit instead of cutting through
        // the Sun. Other grains diffuse away as the disk clears.
        const phase=angle+spin*rate;
        const f=target<0 ? 0 : smooth(.12+.07*size,.39+.012*target,t);
        const {x,y}=target<0 ? orbit(a,phase) : orbit(
          a+f*(planets[target][0]-a),phase+f*(bodies[target].phase-phase));
        c.globalAlpha=opacity*(1-clear)*(.23+.75*size);
        const d=scale*(.00065+.00155*size+.0018*f);
        c.fillRect(x,y+offset,d,d);
      }
      c.restore();
    }
    c.save();c.lineWidth=.9;
    for(const [a] of planets){
      c.strokeStyle='#87beed';
      c.globalAlpha=opacity*clear*.31;
      c.beginPath();c.ellipse(0,0,scale*a,scale*a*inclination,0,0,tau);c.stroke();
    }
    c.fillStyle='#fff2d8';
    for(const [a,angle,size] of belt){
      const {x,y}=orbit(a,angle+spin*speed(a));
      c.globalAlpha=opacity*size*.68;
      const d=scale*(.00062+.00074*size);
      c.fillRect(x,y,d,d);
    }
    c.restore();
    for(const b of bodies)if(b.depth<0)planet(c,b,textures[b.index],ring.canvas);
    const solarRadius=scale*(.024+.023*collapse);
    c.save();c.globalCompositeOperation='lighter';
    c.globalAlpha=opacity*(.71-.18*clear);
    halo(c,0,0,scale*(.38-.16*clear),'#ff7d22');
    c.scale(1,.036);halo(c,0,0,.56*scale,'#ff922b');
    c.restore();
    if(clear<1){
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=opacity*(1-clear);
      halo(c,0,0,solarRadius*2.4,'#fff8bf');
      c.scale(.09,1);halo(c,0,0,h*.43,'#82d6ff');
      c.restore();
    }
    // A bright protostar emerges first. Build the detailed photosphere
    // only as the gas clears, away from the disk's texture setup frame.
    if(t>.13){
      sun??=createSun();
      c.globalAlpha=opacity*smooth(.13,.24,t);
      sun(c,0,0,solarRadius,t*9);
      c.globalAlpha=opacity;
    }
    for(const b of bodies)if(b.depth>=0)planet(c,b,textures[b.index],ring.canvas);
    c.restore();
  };
}
