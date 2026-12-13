// Positions, scattering events and the camera depend only on the playhead.
// That makes the same microscopic field reversible, including while paused.
import {mix,rise} from './nuclear-particles.js?v=20261213-fusjon';

const tau=Math.PI*2;
function random(i){
  const v=Math.sin(i*113.4+37.8)*13791.17;
  return v-Math.floor(v);
}
const palette={
  proton:['#ffbd6b','#fd7029','#7c1021'],
  neutron:['#9aeeff','#348efb','#15236a'],
  quark1:['#ffffe1','#ffcf50','#c7270a'],
  quark2:['#e2ffff','#79e6ff','#165ba4'],
  quark3:['#fff4fa','#ff6aae','#8c124e']
};

function texture(n,draw){
  const image=document.createElement('canvas');
  image.width=image.height=n;
  const g=image.getContext('2d');
  g.translate(n/2,n/2);g.scale(n/2,n/2);
  draw(g);
  return image;
}
function radial(g,x,y,r,stops){
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  for(const [point,c] of stops)grad.addColorStop(point,c);
  g.fillStyle=grad;
  g.fillRect(-1,-1,2,2);
}
function sphere([glint,tone,shade]){
  return texture(144,g=>{
    g.beginPath();g.arc(0,0,.99,0,tau);g.clip();
    radial(g,-.34,-.45,1.38,[[0,glint],[.42,tone],[.91,shade],[1,tone]]);
    radial(g,-.36,-.46,.33,[[0,'#fff'],[.34,'#ffffffaa'],[1,'#ffffff00']]);
    radial(g,0,0,1,[[0,shade+'00'],[.7,shade+'00'],[.94,glint+'63'],[1,glint]]);
  });
}
function haze(color){
  return texture(96,g=>radial(g,0,0,1,[[0,color],[.15,color+'a2'],[.4,color+'34'],[.72,color+'0a'],[1,color+'00']]));
}
function electronCloud(){
  return texture(256,g=>{
    radial(g,0,0,1,[[0,'#1963c938'],[.45,'#22bfefa2'],[.69,'#56f5db4f'],[1,'#1e9ee200']]);
    for(let i=0;i<2100;i++){
      const d=Math.sqrt(random(i))*.91,a=random(i+5000)*tau;
      g.globalAlpha=(1-d)*random(i+6800)*.92;
      g.fillStyle='#beffff';
      g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d,.002+random(i+4000)*.008,0,tau);g.fill();
    }
  });
}

// A foreground helium group and twelve nearby hydrogen nuclei. The other
// particles are drawn deeper in the field, with parallax as the camera moves.
const sites=[
  [.10,.21,.59],[.26,.09,.38],[.50,.086,.48],[.72,.12,.6],[.88,.24,.76],
  [.16,.51,.86],[.84,.53,.86],[.09,.82,.59],[.26,.86,.46],[.50,.90,.52],
  [.77,.875,.63],[.92,.82,.56],[.5,.5,1]
];
const cluster=[[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]];

export function createPlasma(){
  const beads=Object.fromEntries(Object.entries(palette).map(([name,colors])=>[name,sphere(colors)]));
  const cloud=electronCloud(),heat=haze('#ff9040'),gold=haze('#ffd679'),mist=haze('#478fff');
  const aqua=haze('#61fbea'),white=haze('#ffffff');
  const glows={proton:heat,neutron:mist,quark1:gold,quark2:aqua,quark3:haze('#ff4b93')};
  // Only the soft backdrop can be rendered at a lower resolution.
  const sky=document.createElement('canvas');
  sky.width=160;sky.height=96;
  const g=sky.getContext('2d',{alpha:false});

  return function draw(c,w,h,t){
    if(w<=0||h<=0)return;
    const s=Math.min(h,w*.74),base=c.globalAlpha;
    const cool=rise(0,2.9,t),bound=rise(2.73,3.02,t);
    const shrink=1-.36*rise(1.15,2.05,t)-.24*rise(2.33,2.99,t);
    const pan=Math.sin(t*2.1)*.049,yaw=.18*Math.sin(t*2.3),pitch=.13*Math.cos(t*2.1);
    const zoom=1+.21*(1-rise(0,1.56,t))+.075*Math.sin(t*4.2);
    function sprite(image,x,y,r,alpha=1,ratio=1){
      if(alpha<=0||r<.05)return;
      c.globalAlpha=base*Math.min(1,alpha);
      c.drawImage(image,x-r,y-r*ratio,2*r,2*r*ratio);
    }
    function glow(image,x,y,r,alpha,ratio){
      c.globalCompositeOperation='lighter';
      sprite(image,x,y,r,alpha,ratio);
      c.globalCompositeOperation='source-over';
    }
    c.save();
    // Broad, drifting regions of incandescent plasma, with no point of origin.
    g.setTransform(sky.width/w,0,0,sky.height/h,0,0);
    g.globalCompositeOperation='source-over';g.globalAlpha=1;
    g.fillStyle='#051227';g.fillRect(0,0,w,h);
    g.fillStyle='#490d20';g.globalAlpha=1-cool;g.fillRect(0,0,w,h);
    g.globalCompositeOperation='lighter';
    for(let i=0;i<28;i++){
      const x=w*(random(i)-.08+.16*Math.sin(t*1.9+7*i)),y=h*(random(60+i)+.15*Math.cos(i+t));
      const r=s*(.8+random(30+i));
      g.globalAlpha=.134*(1-cool)**1.8;
      g.drawImage(i%3?heat:gold,x-r,y-r*.6,2*r,1.2*r);
      g.globalAlpha=.065*cool;
      g.drawImage(mist,x-1.16*s,y-.75*s,2.32*s,1.5*s);
    }
    c.drawImage(sky,0,0,w,h);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<390;i++){
      const z=(random(i+7)+t*.25)%1;
      const depth=(.59+z*z*1.03)*zoom;
      const x=w*(.5+(random(i+411)-.5)*depth+pan*z+.071*Math.sin(t*4+i));
      const y=h*(.5+(random(i+850)-.5)*depth+.108*Math.cos(t*3.2+i*2.34));
      const r=s*(.001+z*z*.004),f=Math.sin(z*Math.PI)*(.26+.6*random(1450+i));
      if(i%5===0){
        sprite(heat,x,y,r*17,f*.61*(1-cool));
        sprite(mist,x,y,r*17,f*.61*cool);
      }
      sprite(i%3?white:gold,x,y,r*mix(2.4,6,rise(.81,.91,z)),f);
      if(i%2&&t<.95)sprite(beads['quark'+(1+i%3)],x,y,r*2.9,f*(1-rise(.35,.95,t)));
    }
    c.globalCompositeOperation='source-over';

    function site(i){
      const [x,y,z]=sites[i];
      const angle=i*2.396+t*2.9;
      const sx=(x-.5)*w/s+.037*Math.cos(angle),sy=(y-.5)*h/s+.035*Math.sin(angle*.83);
      const depth=(z-.72)*Math.cos(yaw)-sx*Math.sin(yaw);
      const projected=zoom/(1-.24*(depth*Math.cos(pitch)-sy*Math.sin(pitch)));
      return {
        x:w*.5+s*(projected*(sx*Math.cos(yaw)+(z-.72)*Math.sin(yaw))+pan*z),
        y:h*.5+s*projected*(sy*Math.cos(pitch)+depth*Math.sin(pitch)),
        z:z*projected
      };
    }
    const nucleons=[],electrons=[];
    for(const [i] of sites.entries()){
      const center=site(i),main=i===12;
      const r=s*.093*center.z*shrink;
      const capture=main?rise(2.65,2.92,t):rise(2.73+random(i)*.07,3,t);
      if(capture>0){
        const outer=s*(main?.232:.177)*center.z;
        sprite(cloud,center.x,center.y,outer*capture,.95*capture);
        glow(aqua,center.x,center.y,outer*.82,.21*capture);
      }
      for(let n=0;n<(main?4:1);n++){
        let {x,y,z}=center;
        if(main){
          // Two deuterons assemble first. Turn the four nucleons in depth
          // while those two pairs merge into one compact helium nucleus.
          const [dx,dy,dz]=cluster[n],tilt=.34*Math.cos(t*5);
          const pair=rise(1.18,1.64,t),helium=rise(1.62,1.96,t);
          z=1+.11*(dz*Math.cos(tilt)-dx*Math.sin(tilt));
          x+=dx*.164*s*(1-pair)+(dx*Math.cos(tilt)+dz*Math.sin(tilt))*r*.92;
          y+=dy*.103*s*(1-helium)+dy*r*.9;
        }
        nucleons.push({x,y,z,r:main?r*z:r,n:i+n,kind:main&&n%2?'neutron':'proton'});
      }
      for(let j=0;j<(main?2:1);j++){
        const phase=i*7.1+j*3.16+t*12.2;
        const a=s*(.126+.044*Math.sin(phase*.7))*(1-capture);
        const x=center.x+a*Math.cos(phase),y=center.y+a*Math.sin(phase*1.2+j*.54);
        electrons.push({x,y,alpha:rise(1.24,1.96,t)*(1-capture)});
      }
    }

    nucleons.sort((a,b)=>a.z-b.z);
    for(const {x,y,z,r,n,kind} of nucleons){
      const capture=rise(.25+.2*random(n),.93,t);
      const shell=rise(.63+.06*random(n),.99,t);
      const core=rise(.996,1.36,t);
      const shine=.61+.38*Math.min(1,z);
      glow(glows[kind],x,y,3.7*r,shell*.52);
      if(t<1)glow(white,x,y,3*r,shell*(1-shell)*2.3,.25);
      sprite(beads[kind],x,y,r,shell*shine);
      if(core<1){
        for(let q=0;q<3;q++){
          const type='quark'+(q+1);
          const angle=q*tau/3+n*5+t*7;
          const spin=t*6.8+q*4.1+n*2.43;
          const freedom=(1-capture)*s;
          const px=x+.47*r*Math.cos(angle)+freedom*.176*Math.cos(spin);
          const py=y+.46*r*Math.sin(angle)+freedom*.183*Math.sin(spin*.79+n);
          const qr=mix(.32,.23,shell)*r*(1+.23*Math.sin(spin));
          const alpha=(1-core)*shine;
          if(capture<1){
            for(let j=1;j<6;j++){
              const past=spin-.074*j;
              sprite(glows[type],x+.47*r*Math.cos(angle)+freedom*.176*Math.cos(past),
                y+.46*r*Math.sin(angle)+freedom*.183*Math.sin(past*.79+n),qr*2,alpha*(1-capture)*(.6-.097*j));
            }
          }
          glow(glows[type],px,py,qr*4.1,alpha*.67);
          sprite(beads[type],px,py,qr,alpha);
        }
      }
    }

    // The scattered light changes direction at free electrons. After
    // recombination, the same colour is seen on longer, direct paths.
    if(t>1.65){
      c.lineCap='round';c.lineJoin='round';
      for(let i=0;i<3;i++){
        const phase=t*8+i*17.71;
        const step=Math.floor(phase),u=phase-step;
        const locate=k=>electrons[(k*5+i*3)%electrons.length];
        const a=locate(step),b=locate(step+1);
        const x=mix(a.x,b.x,u),y=mix(a.y,b.y,u);
        const alpha=rise(1.65,2.22,t)*(1-rise(2.64,2.94,t));
        if(alpha>0){
          c.strokeStyle='#ffd479';c.lineWidth=Math.max(1,s*.0044);
          c.beginPath();c.moveTo(x,y);
          for(let j=0;j<3;j++){
            const p=locate(step-j);
            c.globalAlpha=base*alpha*(.75-(j+u)*.25);c.lineTo(p.x,p.y);c.stroke();
            c.beginPath();c.moveTo(p.x,p.y);
          }
          glow(gold,a.x,a.y,s*.092,alpha*(1-u)**4,.23);
          glow(gold,x,y,s*.068,alpha);sprite(white,x,y,s*.019,alpha);
        }
      }
    }
    for(const {x,y,alpha} of electrons){
      glow(aqua,x,y,s*.057,alpha*.96);sprite(aqua,x,y,s*.023,alpha);sprite(white,x,y,s*.014,alpha);
    }
    if(bound>0){
      for(let i=0;i<9;i++){
        const path=(t*2.67+i*.381)%1;
        const x=w*(path*1.6-.19),y=h*(.135+i*.111)-x*.08;
        const tail=w*.411;
        const pen=c.createLinearGradient(x-tail,y,x,y);
        pen.addColorStop(0,'#ffd56a00');pen.addColorStop(1,'#fff0ab');
        c.strokeStyle=pen;c.globalAlpha=base*bound*.91;c.lineWidth=Math.max(1,s*.004);
        c.beginPath();c.moveTo(x-tail,y+tail*.08);c.lineTo(x,y);c.stroke();
        glow(gold,x,y,s*.092,bound*.9);glow(gold,x,y,s*.14,bound*.77,.12);
        sprite(white,x,y,s*.023,bound);
      }
    }
    c.restore();
  };
}
