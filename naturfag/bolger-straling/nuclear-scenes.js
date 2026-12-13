import {particleBrush,mix,rise} from './nuclear-particles.js?v=20261213-fusjon';
import {createSun} from './solar-disc.js?v=20261213-fusjon';
import {drawSteamCycle} from './steam-cycle.js?v=20261213-fusjon';

const clamp=u=>Math.min(1,Math.max(0,u));
const tau=2*Math.PI;

// A single, reversible timeline per scene. t ranges from 0 to 4. Nothing
// depends on a previous frame, including the camera and the particle trails.
export function createNuclearScene(canvas) {
  const c=canvas.getContext('2d',{alpha:false});
  const {light,beam,trail,bead,nucleus,farNucleus,burst,backdrop}=particleBrush(c);
  let w,h,short,drawSun;

  function layer(opacity,paint){
    if(opacity<=0)return;
    c.save();c.globalAlpha*=opacity;paint();c.restore();
  }
  function label(text,x,y,endX,endY,color='#d5eefa'){
    c.save();
    const size=Math.max(12,Math.min(16,w/54));
    c.font='600 '+size+'px system-ui,sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    const pad=c.measureText(text).width/2+7;
    x=Math.min(w-pad,Math.max(pad,x));
    if(endX!==undefined){
      c.beginPath();
      c.moveTo(x,y+(endY<y?-1:1)*size*.82);
      c.lineTo(endX,endY);
      c.strokeStyle=color+'a0';c.lineWidth=1.05;c.stroke();
      c.beginPath();c.arc(endX,endY,2.2,0,tau);c.fillStyle=color;c.fill();
    }
    c.strokeStyle='#08162cbb';c.lineWidth=3;c.lineJoin='round';c.strokeText(text,x,y);
    c.fillStyle=color;c.fillText(text,x,y);
    c.restore();
  }
  function guide(x1,y1,x2,y2,opacity){
    c.save();
    c.globalAlpha*=opacity;c.strokeStyle='#95deff';c.lineWidth=1.4;
    c.setLineDash([3,6]);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
    c.restore();
  }

  // Two schematic absorber rods frame the continuing neutron's path.
  function rod(x,y,side){
    const width=Math.min(h*.109,w*.048),body=h*.62;
    c.save();
    c.translate(x,y);c.scale(1,-side);
    const metal=c.createLinearGradient(-width/2,0,width/2,0);
    ['#7298ae','#32465f','#aeccdc','#e0ecf3','#91adc3','#45667d','#16293e','#537485'].forEach((color,i)=>metal.addColorStop(i/7,color));
    c.fillStyle=metal;
    c.beginPath();c.roundRect(-width/2,-body,width,body,[0,0,width*.46,width*.46]);c.fill();
    c.fillStyle='#08182891';c.fillRect(-width/2,-body,width,body-width*1.27);
    for(let z=1.2;z<5;z+=.5){
      c.fillStyle='#a4def145';c.fillRect(-width/2,-z*width,width,1);
    }
    c.fillStyle='#194058';c.fillRect(-width*.53,-width*1.25,width*1.06,width*.4);
    c.fillStyle='#61ecd9';c.fillRect(-width*.52,-width*1.18,width*1.04,width*.15);
    light(0,-width*1.1,width*1.7,'#42eacd',.44,.35);
    c.restore();
  }

  // Scale back from three visible hits to the spreading front of the chain.
  // The geometry shows successive generations, not elapsed physical time.
  function cascade(t){
    // Track the advancing front so every new split stays in the frame.
    const generation=5*clamp((t-2.825)/.945);
    const pull=rise(0,4.7,generation),wave=rise(3.27,3.94,t);
    const stride=mix(.245,.166,pull)*w;
    const origin=mix(.8,.909,rise(0,1,generation))*w-generation*stride;
    const spacing=mix(.305,.283,pull);
    const span=Math.min(h,w*.66);
    const point=(level,i)=>{
      const n=3*(2**level);
      const jitter=level?Math.sin(i*1.4+level)*.118+Math.cos(i*27.4)*.071:0;
      return [origin+stride*(level+jitter),h*(.5+3*spacing*((i+.5+(level ? .18*Math.sin(i*4.7):0))/n-.5))];
    };
    for(let level=0;level<=5;level++){
      const age=t-(2.825+level*.189);
      if(age<-.44)break;
      const radius=Math.min(span*mix(.118,.078,pull)*(.74**level),h*.398/(3*2**level));
      for(let i=0;i<3*(2**level);i++){
        const [x,y]=point(level,i);
        if(x>w+radius+stride)continue;
        const delay=level?Math.sin(i*7.6)*.018:0;
        const phase=age-delay;
        const parent=Math.floor(i/2);
        const start=(level>1?Math.sin(parent*7.6)*.018:0)-.189;
        if(level>0&&age>start){
          const [ax,ay]=point(level-1,parent);
          const u=clamp((age-start)/(delay-start));
          const px=mix(ax,x,u),py=mix(ay,y,u);
          if(phase>0){
            beam(ax,ay,px,py,'#ffad49',Math.max(2,radius*.72),.19);
            beam(ax,ay,px,py,'#ffba67',level<3?2:1.4,.94);
          }else{
            trail('n',ax,ay,px,py,Math.max(2,radius*.34));
          }
        }
        if(phase<=0){
          light(x,y,radius*2.7,'#277cff',.32);
          farNucleus(x,y,radius);
        }else{
          const s=rise(0,.145,phase);
          const d=s*radius*.76;
          for(const dir of [-1,1])farNucleus(x+dir*d*.5,y+dir*d,radius*(1-.52*s));
          light(x,y,radius*5.3,'#ff842a',.48+.28*wave);
          burst(x,y,radius*3,phase/.34,level<2?18:5);
        }
      }
    }
    if(wave>0){
      const front=w*(.56+.35*wave);
      light(front,h*.5,w*.44,'#ff6c23',.52*wave,h/w*1.9);
      // Superpose the energy from the many simultaneous events. Draw
      // individual glowing filaments instead of flashing the entire frame.
      c.save();
      c.globalCompositeOperation='lighter';
      for(let i=0;i<145;i++){
        const a=2.4*i;
        const y=h*(.065+.87*(i/145));
        const drift=((a+t*1.45)%1);
        const end=front+w*(.016*Math.cos(a*.4)+.133*(drift-.53)-.097*Math.cos(i*.043));
        const alpha=wave*Math.sin(drift*Math.PI);
        beam(end-w*(.03+.06*drift),y,end,y+h*.05*Math.sin(a), '#ffbf69',.72+drift,alpha);
        light(end,y+h*.05*Math.sin(a),h*(.02+drift*.085),'#ff782c',alpha*.52);
      }
      c.restore();
    }
  }

  function fission(t,controlled){
    const split=rise(1.26,1.6,t);
    const pull=rise(1.22,2.28,t);
    // Pan towards the next nuclei before the split, then pull back.
    const x=(.62-.275*rise(.94,1.35,t)-.162*rise(1.35,2.26,t))*w,y=h*.5;
    const radius=short*mix(.254,.089,pull);
    const gap=h*.225*split;
    const flight=t<2.26 ? .4*rise(1.31,2.26,t) : .4+.6*clamp((t-2.26)/.565);
    const flash=rise(1.24,1.36,t)*(1-rise(1.4,1.83,t));
    const sceneEnd=controlled?rise(3.025,3.17,t):0;
    layer(1-sceneEnd,()=>{
      layer(1-rise(2.8,3.18,t),()=>{
        if(t<1.48){
          light(x,y,radius*2.7,'#2b87ff',.64*(1-split));
          if(t<.85)guide(w*.08,y,x-radius*.85,y,.4);
        }
        for(const sign of [-1,1])if(split>0)light(x+sign*gap*.31,y+sign*gap*.95,radius*2.25,'#ff7538',.68*split);
        nucleus(x,y,radius,t,split,gap);
        if(t<.934){
          const nx=mix(.141,.62,clamp(t/.934))*w;
          layer(1-rise(.79,.928,t),()=>{
            trail('n',nx-w*.185,y,nx,y,radius*.17);
            layer(1-rise(.62,.8,t),()=>label('Nøytron',Math.min(nx,w*.304),y-h*.217,nx,y-radius*.24,'#93e3ff'));
          });
        }
        layer(1-rise(0.77,.91,t),()=>label('Uran-235',x,h*.105,x,y-radius*1.126));
        if(t>.77&&t<1.44)light(x-radius*.7,y,radius*.9,'#73eaff',rise(.77,.91,t)*(1-rise(.91,1.44,t)));
        light(x,y,radius*2,'#ff9520',flash);
        burst(x,y,short*.54,(t-1.288)/.66,65);
        layer(rise(1.59,1.76,t)*(1-rise(1.95,2.055,t)),()=>{
          label('Nye nøytroner',w*.77,h*.114,mix(x,w*.8,flight)+short*.044,y-flight*.305*h,'#a5eaff');
          label('To mindre kjerner',w*.18,h*.895,x+gap*.31,y+gap*.96+radius*.74);
        });
      });

      const reveal=rise(1.88,2.28,t);
      const targetX=w*.8,rodX=w*.505;
      if(controlled){
        const travel=rise(1.98,2.36,t);
        if(travel>0){
          c.save();
          c.beginPath();c.rect(0,0,w,h+6);c.clip();
          for(const side of [-1,1])rod(rodX,y+side*h*(.51-.38*travel),side);
          c.restore();
        }
        layer(reveal,()=>{
          layer(rise(2.1,2.28,t)*(1-rise(2.9,3,t)),()=>{
            label('Kontrollstaver',w*.29,h*.085,rodX-Math.min(h*.055,w*.024)-4,h*.077,'#95f4e3');
            label('Ny spalting',w*.815,h*.151,targetX,y-short*.133);
          });
          const after=rise(2.825,3.06,t);
          light(targetX,y,short*.29,'#1d8fff',.45);
          nucleus(targetX,y,short*.118,t*.72,after,after*short*.115);
          burst(targetX,y,short*.35,(t-2.825)/.47);
          if(t>2.91){
            const d=short*(t-2.91)*1.52;
            for(const a of [-.88,0,.88]){
              trail('n',targetX,y,targetX+d*Math.cos(a),y+d*Math.sin(a),short*.018);
            }
          }
        });
      }else{
        layer(reveal,()=>cascade(t));
      }
      for(const side of [-1,0,1]){
        const endY=y+side*h*.305;
        const px=mix(x,targetX,flight);
        const py=mix(y,endY,flight);
        const stop=controlled&&side;
        const limit=stop?rodX:targetX;
        const hitY=stop?mix(y,endY,(rodX-x)/(targetX-x)):endY;
        if(px<limit&&flight>0){
          const size=short*mix(.038,.026,pull);
          if(reveal>0)guide(px,py,limit,hitY,reveal*.42);
          const tailX=Math.max(x,px-w*.137);
          const tailY=mix(y,endY,(tailX-x)/(targetX-x));
          trail('n',tailX,tailY,px,py,size);
        }else if(stop&&px>=limit&&t>=2){
          const age=(t-2.375)/.61;
          light(rodX,hitY,short*.148,'#61e5ff',1-rise(.23,1,age));
          burst(rodX,hitY,short*.15,age,13);
        }
      }
    });
    if(controlled)layer(rise(3.04,3.21,t),()=>{
      c.translate(0,-24);
      drawSteamCycle(c,w,h+24,clamp((t-3.05)/.95));
    });
  }

  function gamma(x,y,side,distance,age){
    layer(1-rise(.57,1,age),()=>{
      c.beginPath();
      for(let k=0;k<=65;k++){
        const d=distance*(age*.74+k/230);
        const px=x+side*d,py=y-.9*d+Math.sin(k*.35)*4;
        if(k===0)c.moveTo(px,py);else c.lineTo(px,py);
      }
      c.strokeStyle='#ffe9a7';c.lineWidth=2;c.stroke();
      light(x+side*distance*age*.74,y-.9*distance*age*.74,28,'#ffb246',.85);
    });
  }

  // Two parallel branches of the proton–proton chain (pp I). Hydrogen-2
  // captures another proton before the two helium-3 nuclei can combine.
  function fusion(t){
    const x=w*.5,y=h*.5;
    const merge=rise(2.01,2.53,t);
    const exit=rise(2.51,2.94,t);
    const zoom=rise(3.03,3.63,t);
    const radius=short*mix(.098,.132,merge)*(1-zoom);
    const form=rise(.08,.77,t), third=rise(1.08,1.64,t);
    const shown=rise(.62,.76,t);
    const gap=mix(.239*w,.916*radius,merge);
    layer(1-zoom,()=>{
      const points=[];
      for(const side of [-1,1]){
        const cx=x+side*gap;
        const rotation=Math.cos(t*3+side*.5)*.49;
        const dy=radius*mix(1.035,.84,third);
        light(cx,y,radius*4.9,'#ed4616',.39);
        for(const dir of [-1,1]){
          const distance=(1-form)*(w*.114-1.04*radius);
          const px=cx+dir*distance+dir*rotation*radius*(1-merge)+side*radius*.1*third;
          const py=y+dir*((1-form)*h*.115+dy);
          const neutron=side===dir;
          const depth=.10*Math.sin(t*3+dir*side);
          beam(px+dir*radius*2*(1-form),py+dir*radius*(1-form),px,py,'#ff8544',radius*.75,.29);
          points.push({x:px,y:py,z:depth,r:radius*(1+depth),blue:neutron?shown:0});
        }
        if(t>=.7){
          burst(cx,y,short*.36,(t-.7)/.42);
          const depart=clamp((t-.72)/.38);
          if(depart>0&&depart<1){
            const px=cx+side*short*.43*depart,py=y+short*.41*depart;
            layer(1-rise(.6,1,depart),()=>{
              beam(cx,y,px,py,'#ffabb4',2);
              light(px,py,short*.046,'#ff7a92');
              label('e⁺',px,py,undefined,undefined,'#ffced7');
            });
          }
        }
        if(t>=1){
          const arrival=clamp((t-1.08)/.55);
          const dx=radius*1.42+mix(w*.306,0,arrival);
          // Approach the two deuterons from the *outside*, then eject
          // these two protons as the helium-4 nucleus forms in the middle.
          const px=mix(cx+side*dx,x+side*w*.396,exit);
          const py=y+side*(radius*.18+short*(.09*(1-arrival)+exit*.174));
          const tx=px+side*(1-arrival)*short*.22-side*exit*short*.46;
          const ty=py+side*(1-arrival)*short*.09-side*exit*short*.16;
          if(arrival<1||exit>0)beam(tx,ty,px,py,'#ff8c43',radius*.34,.72);
          points.push({x:px,y:py,z:-.32+.46*exit,r:radius*(.95-.21*exit),blue:0});
        }
        if(t>=1.585&&t<2.04){
          burst(cx,y,short*.35,(t-1.585)/.46);
          gamma(cx,y,side,short*.6,(t-1.585)/.46);
        }
      }
      points.sort((a,b)=>a.z-b.z);
      for(const p of points){
        light(p.x,p.y,p.r*2,p.blue>.5?'#419aff':'#ff6a26',.31);
        if(p.blue<1)bead('p',p.x,p.y,p.r);
        if(p.blue>0)layer(p.blue,()=>bead('n',p.x,p.y,p.r));
      }
      burst(x,y,short*.65,(t-2.452)/.58,58);
      layer(1-rise(.36,.57,t),()=>label('Hydrogenkjerner',x,h*.105));
      layer(rise(.78,.93,t)*(1-rise(1.27,1.48,t)),()=>label('Hydrogen-2',x,h*.105));
      layer(rise(1.71,1.9,t)*(1-rise(2.18,2.41,t)),()=>label('Helium-3',x,h*.105));
      layer(rise(2.6,2.76,t),()=>{
        label('Helium-4',x,h*.105,x,y-2.18*radius,'#ffe7ac');
        layer(rise(2.72,2.9,t),()=>{
          for(const side of [-1,1])label('Proton',x+side*w*.38,h*.865,x+side*w*.396,y+side*short*.174+radius,'#ffc29a');
        });
      });
    });
    if(zoom>0){
      drawSun??=createSun();
      layer(zoom,()=>{
        c.translate(0,-12*zoom);
        const r=short*(.403+(1-zoom)**2*1.09);
        drawSun(c,x,y,r,t*5);
        for(let i=0;i<78;i++){
          const a=i*2.4;
          const d=r*(1.04+((t*1.66+i*.59)%1)*2.72);
          const l=r*.16;
          beam(x+Math.cos(a)*(d-l),y+Math.sin(a)*(d-l),x+Math.cos(a)*d,y+Math.sin(a)*d,'#ffbc53',1.3,.51);
        }
      });
    }
  }

  return function render(mode,t){
    w=canvas.clientWidth;
    const height=canvas.clientHeight;
    if(!w||!height)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const pixelWidth=Math.round(w*dpr),pixelHeight=Math.round(height*dpr);
    if(canvas.width!==pixelWidth||canvas.height!==pixelHeight){
      canvas.width=pixelWidth;canvas.height=pixelHeight;
    }
    c.setTransform(pixelWidth/w,0,0,pixelHeight/height,0,0);
    c.save();
    const solar=mode==='fusion';
    backdrop(w,height,t*5,mode);
    const margin=30;
    c.translate(0,margin);
    h=height-margin-6;
    short=Math.min(w*.66,h);
    if(solar)fusion(t);
    else fission(t,mode==='fission');
    c.restore();
  };
}
