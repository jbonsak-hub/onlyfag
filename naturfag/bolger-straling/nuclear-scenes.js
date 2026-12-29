import {particleBrush,mix,rise} from './nuclear-particles.js?v=20261230-ra5';
import {createSun} from './solar-disc.js?v=20261213-fusjon';
import {drawSteamCycle} from './steam-cycle.js?v=20261230-ra5';
import {createChainField} from './chain-field.js?v=20261230-ra5';

const clamp=u=>Math.min(1,Math.max(0,u));
const tau=2*Math.PI;

// A single, reversible timeline per scene, given by t. The particle stories do
// not depend on a previous frame, including the camera and the trails. Only the
// plant and the lump of uranium at the end run on their own.
export function createNuclearScene(c,plant) {
  const brush=particleBrush(c);
  const {light,beam,trail,bead,nucleus,farNucleus,burst,backdrop}=brush;
  const field=createChainField(brush);
  let w,h,short,ambient=0,drawSun;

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

  // Every neutron finds a new nucleus: 1, 3, 9 and 27 fissions. g counts the
  // rounds after the first one, and the camera makes room for each new column.
  const spread=.267;
  function column(level,g){
    const first=rise(.45,1.2,g),second=rise(1.45,2.2,g);
    return w*(mix(mix(.183,.115,first),.085,second)+(level+1)*mix(mix(.617,.36,first),.262,second));
  }
  function cascade(g){
    const point=(level,i)=>{
      const n=3**(level+1);
      const jitter=level>0?Math.sin(i*4.1+level)*.02+Math.cos(i*27.4)*.012:0;
      return [column(level,g)+jitter*w,h*(.5+3*spread*((i+.5)/n-.5))];
    };
    const size=level=>Math.min(short*.118*mix(1,.72,rise(.45,1.2,g)),h*3*spread/3**(level+1)*.43);
    for(let level=0;level<=3;level++){
      const age=g-level,radius=size(level),n=3**(level+1);
      if(level>0&&age<-.9)break;
      for(let i=0;i<n;i++){
        const [x,y]=point(level,i);
        const [ax,ay]=level?point(level-1,Math.floor(i/3)):[column(-1,g),h*.5];
        if(level>0||age>0){
          const u=clamp((age+.86)/.86);
          const px=mix(ax,x,u),py=mix(ay,y,u);
          if(px>w+30)continue;
          if(age>0)beam(ax,ay,px,py,'#ffba67',level<2?1.7:1.1,.5);
          else trail('n',mix(ax,x,Math.max(0,u-.22)),mix(ay,y,Math.max(0,u-.22)),px,py,Math.max(2,Math.min(short*.026,radius*.42)));
        }
        if(x>w+radius*2)continue;
        const phase=age-(level?Math.sin(i*7.6)*.03:0);
        if(phase<=0){
          light(x,y,radius*2.7,'#277cff',.32);
          farNucleus(x,y,radius);
        }else{
          const s=rise(0,.3,phase),d=s*radius*.72;
          light(x,y,radius*3.6,'#ff842a',.5);
          for(const dir of [-1,1])farNucleus(x+dir*d*.45,y+dir*d,radius*(1-.46*s));
          burst(x,y,radius*3.1,phase/.5,level<2?20:7);
        }
      }
    }
  }
  function counts(g){
    for(let level=-1;level<3;level++){
      const x=column(level,g),n=3**(level+1);
      if(x<w)layer(rise(0,.2,level<0?1:g-level),()=>label(n===1?'1 spalting':n+' spaltinger',x,h*.965,undefined,undefined,'#ffd58b'));
    }
  }

  function fission(t,controlled,end){
    const g=t-2.825;
    const split=rise(1.26,1.6,t);
    const pull=rise(1.22,2.28,t);
    // Pan towards the next nuclei before the split, then pull back.
    const x=(.62-.275*rise(.94,1.35,t)-.162*rise(1.35,2.26,t))*w+(controlled?0:column(-1,g)-.183*w),y=h*.5;
    const lane=controlled?.305:spread;
    const radius=short*mix(.254,.089,pull)*(controlled?1:mix(1,.76,rise(.45,1.2,g)));
    const gap=h*.225*split*(controlled?1:mix(1,.7,rise(.45,1.2,g)));
    const flight=t<2.26 ? .4*rise(1.31,2.26,t) : .4+.6*clamp((t-2.26)/.565);
    const flash=rise(1.24,1.36,t)*(1-rise(1.4,1.83,t));
    layer(1-end,()=>{
      layer(controlled?1-.75*rise(2.8,3.18,t):1,()=>{
        if(t<1.48){
          light(x,y,radius*2.7,'#2b87ff',.64*(1-split));
          if(t<.85)guide(w*.08,y,x-radius*.85,y,.4);
        }
        for(const sign of [-1,1])if(split>0)light(x+sign*gap*.31,y+sign*gap*.95,radius*2.25,'#ff7538',.68*split);
        nucleus(x,y,radius,Math.min(t,3),split,gap,ambient);
        if(t<.934){
          const nx=mix(.141,.62,clamp(t/.934))*w;
          layer(1-rise(.79,.928,t),()=>{
            trail('n',nx-w*.185*rise(0,.1,t),y,nx,y,radius*.17);
            layer(1-rise(.62,.8,t),()=>label('Nøytron',Math.min(nx,w*.304),y-h*.217,nx,y-radius*.24,'#93e3ff'));
          });
        }
        layer(1-rise(0.77,.91,t),()=>label('Uran-235',x,h*.105,x,y-radius*1.126));
        layer(rise(.99,1.12,t)*(1-rise(1.24,1.32,t)),()=>label('Uran-236, svært ustabil',x,h*.105,x,y-radius*1.15,'#ffd58b'));
        if(t>.77&&t<1.44)light(x-radius*.7,y,radius*.9,'#73eaff',rise(.77,.91,t)*(1-rise(.91,1.44,t)));
        light(x,y,radius*2,'#ff9520',flash);
        burst(x,y,short*.54,(t-1.288)/.66,65);
        layer(rise(1.59,1.76,t)*(1-rise(1.95,2.055,t)),()=>{
          label('Nye nøytroner',mix(x,w*.8,flight)+w*.075,h*.114,mix(x,w*.8,flight)+short*.03,y-flight*lane*h,'#a5eaff');
          label('To mindre kjerner, for eksempel barium og krypton',w*.22,h*.895,x+gap*.31,y+gap*.96+radius*.74);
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
          layer(rise(2.1,2.28,t),()=>{
            label('Kontrollstaver',w*.29,h*.085,rodX-Math.min(h*.055,w*.024)-4,h*.077,'#95f4e3');
            label('Ny spalting',w*.815,h*.151,targetX,y-short*.133);
          });
          const after=rise(2.825,3.06,t);
          light(targetX,y,short*.29,'#1d8fff',.45);
          nucleus(targetX,y,short*.118,t-1.9,after,after*short*.115,ambient);
          burst(targetX,y,short*.35,(t-2.825)/.47);
          if(t>2.91){
            const d=short*(t-2.91)*1.52;
            for(const a of [-.88,0,.88]){
              trail('n',targetX,y,targetX+d*Math.cos(a),y+d*Math.sin(a),short*.018);
            }
          }
        });
      }else{
        layer(reveal,()=>{cascade(g);counts(g);});
      }
      for(const side of [-1,0,1]){
        const endY=y+side*h*lane;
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
    if(end>0)layer(end,()=>controlled?powerPlant():field.draw(c));
  }

  // Phones get an enlarged view of the core above the plant.
  function powerPlant(){
    c.translate(0,-24);
    const tall=h+24;
    if(w>=620){drawSteamCycle(c,w,tall,plant);return;}
    const lens=tall*.53,box=[52,12,w-104,lens-26];
    c.save();c.translate(0,lens);
    const tank=[w*.12,(tall-lens)*.51-(tall-lens)*.25];
    drawSteamCycle(c,w,tall-lens,plant);
    c.restore();
    c.strokeStyle='#86afc7';c.lineWidth=1;c.beginPath();
    c.moveTo(box[0]+8,box[1]+box[3]);c.lineTo(tank[0]-w*.06,lens+tank[1]);
    c.moveTo(box[0]+box[2]*.36,box[1]+box[3]);c.lineTo(tank[0]+w*.06,lens+tank[1]);c.stroke();
    plant.core.fit(...box,6);
    plant.core.draw(c,()=>{c.beginPath();c.roundRect(...box,13);});
    c.strokeStyle='#90c9da';c.lineWidth=3;c.beginPath();c.roundRect(...box,13);c.stroke();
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
        const rotation=Math.cos(t*3+ambient*.5+side*.5)*.49;
        const dy=radius*mix(1.035,.84,third);
        light(cx,y,radius*4.9,'#ed4616',.39);
        for(const dir of [-1,1]){
          const distance=(1-form)*(w*.114-1.04*radius);
          const px=cx+dir*distance+dir*rotation*radius*(1-merge)+side*radius*.1*third;
          const py=y+dir*((1-form)*h*.115+dy);
          const neutron=side===dir;
          const depth=.10*Math.sin(t*3+ambient*.5+dir*side);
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
        drawSun(c,x,y,r,t*5+ambient);
        for(let i=0;i<78;i++){
          const a=i*2.4;
          const d=r*(1.04+((t*.8+ambient*.34+i*.59)%1)*2.72);
          const l=r*.16;
          beam(x+Math.cos(a)*(d-l),y+Math.sin(a)*(d-l),x+Math.cos(a)*d,y+Math.sin(a)*d,'#ffbc53',1.3,.51);
        }
      });
    }
  }

  return {
    field,
    // end is the share of the closing scene: the plant or the lump of uranium.
    render(width,height,mode,t,end,time){
      w=width;ambient=time;
      c.save();
      const solar=mode==='fusion';
      backdrop(w,height,ambient,mode);
      const margin=30;
      c.translate(0,margin);
      h=height-margin-6;
      short=Math.min(w*.66,h);
      field.fit(w,h);
      if(solar)fusion(t);
      else fission(t,mode==='fission',end);
      c.restore();
    }
  };
}
