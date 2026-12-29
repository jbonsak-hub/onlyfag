// Small offscreen textures keep the lighting independent of screen resolution.
// The nucleons themselves move and rotate in three dimensions before projection.
const tau=2*Math.PI;
export const mix=(a,b,t)=>a+(b-a)*t;
export function rise(a,b,t){
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
const random=i=>{const n=Math.sin(31.27*i+17.3)*19413.53;return n-Math.floor(n);};

function sphere(proton){
  const canvas=document.createElement('canvas');
  const n=144;
  canvas.width=canvas.height=n;
  const c=canvas.getContext('2d');
  const image=c.createImageData(n,n);
  const base=proton?[255,106,44]:[57,166,255];
  const shadow=proton?[82,12,14]:[5,29,92];
  const rim=proton?[255,145,58]:[92,221,255];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,r2=x*x+y*y;
    if(r2>1)continue;
    const z=Math.sqrt(1-r2),k=4*(i+j*n);
    const light=Math.max(0,.48-.32*x-.54*y+.44*z);
    const shine=Math.max(0,-x*.35-y*.54+z*.765);
    const specular=shine**48*.87+shine**6*.27;
    const edge=(1-z)**2*.9+Math.max(0,y*.82+x*.38-z*.5)**3;
    for(let m=0;m<3;m++)image.data[k+m]=mix(shadow[m],base[m],light)+255*specular+rim[m]*edge;
    image.data[k+3]=Math.min(1,(1-r2)*n*.3)*255;
  }
  c.putImageData(image,0,0);
  return canvas;
}

// Close-packed lattice, clipped to a sphere. Start with 235 nucleons. Two
// neutrons near the neck and the incoming neutron leave in this example.
function lattice(count){
  const points=[];
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++){
    if((i+j+k)%2)continue;
    const x=i+.17+.09*random(points.length),y=j-.1+.09*random(points.length+37),z=k+.08*random(points.length+12);
    points.push({x,y,z,d:x*x+y*y+z*z});
  }
  points.sort((a,b)=>a.d-b.d);
  return points.slice(0,count);
}

function makeNucleus(){
  const material=lattice(235).sort((a,b)=>a.y-b.y);
  const escaping=material.splice(141,2);
  // Map each hemisphere to a daughter cluster, keeping nearby beads together.
  for(const [group,count,protons] of [[0,141,56],[1,92,36]]){
    const particles=group?material.slice(141):material.slice(0,141);
    const targets=lattice(count);
    particles.sort((a,b)=>a.z-b.z||a.x-b.x);
    particles.forEach(p=>{
      const dist=q=>(p.x-q.x)**2+(p.y+(group?-2:2)-q.y)**2+(p.z-q.z)**2;
      const [end]=targets.splice(targets.reduce((best,q,j)=>dist(q)<dist(targets[best])?j:best,0),1);
      Object.assign(p,{end,group});
    });
    particles.sort((a,b)=>random(a.d)-random(b.d));
    particles.forEach((p,i)=>p.kind=i<protons?'p':'n');
  }
  for(const p of escaping)material.push({...p,kind:'n',escaping:true});
  return material;
}


export function particleBrush(c){
  const nucleons=makeNucleus();
  const sprites={p:sphere(true),n:sphere(false)};
  const swatches=new Map();
  function light(x,y,r,color,strength=1,ratio=1){
    if(r<.1||strength<=0)return;
    if(!swatches.has(color)){
      const sprite=document.createElement('canvas');
      sprite.width=sprite.height=192;
      const g=sprite.getContext('2d');
      const paint=g.createRadialGradient(96,96,0,96,96,96);
      [1,.68,.4,.24,.15,.087,.05,.026,.012,.004,0].forEach((v,i)=>paint.addColorStop(i/10,color+Math.round(255*v).toString(16).padStart(2,'0')));
      g.fillStyle=paint;
      g.fillRect(0,0,192,192);
      swatches.set(color,sprite);
    }
    c.save();
    c.globalAlpha*=Math.min(1,strength);
    c.globalCompositeOperation='lighter';
    c.drawImage(swatches.get(color),x-r,y-r*ratio,2*r,2*r*ratio);
    c.restore();
  }
  function bead(kind,x,y,r){
    c.drawImage(sprites[kind],x-r,y-r,2*r,2*r);
  }
  function beam(x1,y1,x2,y2,color,width,alpha=1){
    if(alpha<=0)return;
    c.save();
    c.globalAlpha*=alpha;
    const g=c.createLinearGradient(x1,y1,x2,y2);
    g.addColorStop(0,color+'00');
    g.addColorStop(.8,color+'ab');
    g.addColorStop(1,color);
    c.strokeStyle=g;
    c.lineWidth=width;
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
    c.restore();
  }
  function trail(kind,fromX,fromY,x,y,r){
    const color=kind==='n'?'#50cfff':'#ff8e43';
    beam(fromX,fromY,x,y,color,r*1.4,.14);
    beam(fromX,fromY,x,y,color,Math.max(1,r*.32),.8);
    light(x,y,r*3.9,color,.65);
    bead(kind,x,y,r);
  }

  // Project both daughter nuclei in the same coordinate system as the parent.
  function nucleus(x,y,r,t,split=0,separation=0,ambient=0){
    const points=[];
    // The shape keeps moving gently while the story waits for the next step.
    const turn=.73*t+.2*ambient, wobble=rise(.78,.94,t)*(1-split)*Math.sin(9*ambient)*.062;
    const neck=rise(1.07,1.39,t)*(1-split);
    for(const p of nucleons){
      if(p.escaping&&split>0)continue;
      const side=p.group?1:-1;
      const end=p.end||p;
      const angle=turn+side*split*.72;
      const cos=Math.cos(angle),sin=Math.sin(angle);
      const u=mix(p.x,end.x,split),v=mix(p.z,end.z,split);
      const z=u*sin+v*cos;
      const k=r/(5.25-.12*z);
      const dx=(u*cos-v*sin)*(1-wobble-.16*neck)*k;
      const dy=mix(p.y,end.y,split)*(1+wobble+.3*neck)*k;
      const offset=side*separation;
      points.push({x:x+.95*dx+.31*(dy+offset),y:y-.31*dx+.95*(dy+offset),z,
        r:k*.789,kind:p.kind});
    }
    points.sort((a,b)=>a.z-b.z);
    for(const p of points){
      bead(p.kind,p.x,p.y,p.r);
    }
  }

  // A cached projection is enough for the much smaller nuclei in the distance.
  const seed=document.createElement('canvas');
  seed.width=seed.height=336;
  const g=seed.getContext('2d');
  // Tilted, so the layers of the lattice do not show as flat sides.
  const tilted=nucleons.map(({x,y,z,kind})=>{
    const u=x*.84+z*.54,v=z*.84-x*.54;
    return {kind,x:u,y:y*.88-v*.47,z:v*.88+y*.47};
  });
  for(const p of tilted.sort((a,b)=>a.z-b.z)){
    const k=26.8;
    g.drawImage(sprites[p.kind],168+k*p.x-24,168+k*p.y-24,48,48);
  }
  function farNucleus(x,y,r){
    c.drawImage(seed,x-r,y-r,r*2,r*2);
  }

  function burst(x,y,r,age,number=36){
    if(age<0||age>=1)return;
    c.save();
    const fade=1-rise(.05,1,age);
    const radius=r*(.25+Math.sqrt(age));
    light(x,y,r*1.55,'#ff9c29',.75*fade);
    light(x,y,r*1.55,'#ffbc52',fade,.078);
    light(x,y,r*.49,'#fff5bd',fade);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<number;i++){
      const a=i*2.4,d=radius*(.3+.7*random(i));
      const dx=Math.cos(a)*d,dy=Math.sin(a)*d;
      beam(x+dx*.5,y+dy*.5,x+dx,y+dy,'#ffbb65',.7+1.5*random(i+4),fade);
    }
    c.strokeStyle='#ffc862';
    c.globalAlpha*=.37*fade;
    c.lineWidth=1.2;
    c.beginPath();c.arc(x,y,radius*.74,0,tau);c.stroke();
    c.restore();
  }
  function backdrop(w,h,time,mode){
    const solar=mode==='fusion';
    c.fillStyle='#061526';c.fillRect(0,0,w,h);
    light(w*.58,h*.46,w*.68,solar?'#6d2318':'#0c425e',.66,h/w);
    if(mode==='runaway')light(w*.69,h*.5,w*.68,'#69255a',.55,h/w);
    light(w*.12,h*.82,w*.58,solar?'#6a2115':'#092034',.65,h/w);
    c.save();
    for(let i=0;i<Math.round(w*.38);i++){
      const z=random(i+86);
      const x=(random(i)*w+time*(.4+1.5*z))%w;
      const y=random(i+201)*h+Math.cos(time*.35+i)*5;
      c.globalAlpha=(.16+.32*z)*(.74+.26*Math.sin(i*17+time));
      if(i%10===0)light(x,y,3+z*12,solar?'#ff7c24':'#45bfff',.79);
      c.fillStyle=solar?'#ffbf7f':'#b6ebff';
      c.beginPath();c.arc(x,y,.3+z**3*1.3,0,tau);c.fill();
    }
    c.restore();
  }
  return {light,bead,beam,trail,nucleus,farNucleus,burst,backdrop};
}
