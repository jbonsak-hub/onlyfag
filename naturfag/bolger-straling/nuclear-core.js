import {glow,streak,drawBall,clamp,lerp,smooth} from './nucleon-engine.js?v=20261230-ra4';

// The core of a reactor. Every neutron either hits uranium, is caught by a
// control rod or disappears. The power follows the number of neutrons.
export const steady=[55,80];
const full=52,limit=118;
export function createCore() {
  let out=0,rods=0,power=0,neutrons=[],flashes=[],bubbles=[],steam=0,source=0,scram=0,map=null;
  const core={
    get out(){return out;},get power(){return power;},get scram(){return scram>0;},
    // Starts in steady operation, with the neutrons already on their way.
    reset(value) {out=rods=value;power=settled();flashes=[];bubbles=[];scram=0;seed();},
    set(value) {if (scram<=0) out=clamp(value);},
    contains:(x,y)=>!!map&&x>map.x&&x<map.x+map.w&&y>map.y-14&&y<map.y+map.h,
    get travel(){return map?map.bottom-map.top:1;},
    // The drawing box may change size at any time.
    fit(x,y,w,h,count=6) {
      if (map&&map.x===x&&map.y===y&&map.w===w&&map.h===h) return;
      const gap=w/count,fuel=[],control=[];
      for (let i=0;i<count;i++) fuel.push(x+gap*(i+.5));
      for (let i=1;i<count;i++) control.push(x+gap*i);
      const surface=y+h*.2;
      map={x,y,w,h,gap,fuel,control,surface,top:surface+h*.07,bottom:y+h*.94,pellet:Math.max(5,gap*.25)};
      flashes=[];bubbles=[];seed();
    },
    step(dt) {
      if (!map) return;
      if (scram>0) {scram-=dt;out=Math.max(0,out-dt*3);}
      rods+=(out-rods)*Math.min(1,dt*9);
      source-=dt;
      if (source<=0) {source=.45;if (neutrons.length<5) send(...point());}
      for (const n of neutrons) {
        n.u+=dt/n.time;
        if (n.u>=1) {n.gone=true;if (n.end==='uranium'&&neutrons.length<220) fission(...n.to);}
      }
      neutrons=neutrons.filter(n=>!n.gone);
      for (const f of flashes) f.life-=dt*2.6;
      flashes=flashes.filter(f=>f.life>0);
      power+=(neutrons.length/full*100-power)*Math.min(1,dt*1.6);
      const p=clamp(power/100,0,1.2);
      if (Math.random()<p*dt*46) bubbles.push({x:lerp(map.x+6,map.x+map.w-6,Math.random()),y:map.bottom,r:1.3+Math.random()*map.h*.012,phase:Math.random()*6});
      for (const b of bubbles) b.y-=dt*map.h*(.35+p*.3);
      bubbles=bubbles.filter(b=>b.y>map.surface);
      steam+=dt;
      if (power>limit&&scram<=0) scram=1.6;
    },
    draw(c,vessel) {
      const {x,y,w,h,gap}=map,p=clamp(power/100,0,1.25),bottom=y+h;
      c.save();vessel();c.clip();
      const back=c.createLinearGradient(0,y,0,bottom);
      back.addColorStop(0,'#0e2940');back.addColorStop(.32,'#2f8aa3');back.addColorStop(1,'#0d3a55');
      c.fillStyle=back;c.fillRect(x-2,y-2,w+4,h+4);
      const heat=c.createLinearGradient(0,y,0,bottom);
      heat.addColorStop(.2,'#ff9b2700');heat.addColorStop(.7,'#ff9b27');heat.addColorStop(1,'#7a2a1f');
      c.globalAlpha=clamp(p*.95);c.fillStyle=heat;c.fillRect(x-2,y-2,w+4,h+4);c.globalAlpha=1;
      if (power>limit-6||scram>0) {c.fillStyle='#ff3b1f55';c.fillRect(x-2,y-2,w+4,h+4);}
      c.strokeStyle='#9cf8ff';c.lineWidth=1.6;c.beginPath();
      for (let i=0;i<=30;i++) {const px=x+w*i/30,py=map.surface+h*.008*(1+p)*Math.sin(steam*4+i*.6);if (i) c.lineTo(px,py);else c.moveTo(px,py);}
      c.stroke();
      for (let i=0;i<12;i++) {c.fillStyle=`rgba(225,250,255,${.2*smooth(4,40,power)})`;c.beginPath();c.arc(x+w*((i*.37+steam*.05*(i%3+1))%1),y+h*(.06+.1*Math.abs(Math.sin(i+steam))),h*.045,0,7);c.fill();}
      for (const b of bubbles) {c.fillStyle='#fffdda88';c.beginPath();c.arc(b.x+Math.sin(b.y*.08+b.phase)*3,b.y,b.r,0,7);c.fill();}
      // Fuel rods with uranium pellets.
      for (const fx of map.fuel) {
        c.fillStyle='#9db4bf';c.beginPath();c.roundRect(fx-map.pellet/2-1.6,map.top-3,map.pellet+3.2,map.bottom-map.top+6,3);c.fill();
        const n=Math.max(6,Math.floor((map.bottom-map.top)/(map.pellet*.95))),step=(map.bottom-map.top)/n;
        for (let i=0;i<n;i++) {
          const v=clamp(p*.85+.1*Math.sin(i*2.1+fx));
          c.fillStyle=`rgb(${lerp(88,255,v)},${lerp(92,168,v)},${lerp(74,58,v)})`;
          c.fillRect(fx-map.pellet/2,map.top+i*step+.7,map.pellet,step-1.4);
        }
      }
      // Control rods hang from the lid.
      const length=map.bottom-map.top,rw=Math.max(5,gap*.21);
      for (const rx of map.control) {
        const top=map.top-rods*length;
        c.fillStyle='#b9c6cd';c.fillRect(rx-1.5,top-length*1.2,3,length*1.2);
        const g=c.createLinearGradient(rx-rw/2,0,rx+rw/2,0);
        g.addColorStop(0,'#4d6272');g.addColorStop(.4,'#22313d');g.addColorStop(1,'#0c151c');
        c.fillStyle=g;c.strokeStyle='#61ecd9';c.lineWidth=1.1;c.beginPath();c.roundRect(rx-rw/2,top,rw,length,3);c.fill();c.stroke();
      }
      for (const f of flashes) {
        glow(c,f.x,f.y,gap*(.5+(1-f.life)*.5),'#ffe4a0',f.life);
        const d=(1-f.life)*gap*.26;c.globalAlpha=f.life;c.fillStyle='#ffd08a';
        for (const side of [-1,1]) {c.beginPath();c.arc(f.x+Math.cos(f.a)*d*side,f.y+Math.sin(f.a)*d*side,map.pellet*.26,0,7);c.fill();}
        c.globalAlpha=1;
      }
      const r=clamp(gap*.115,2.6,4.6);
      for (const n of neutrons) {
        const px=lerp(n.from[0],n.to[0],n.u),py=lerp(n.from[1],n.to[1],n.u),b=Math.max(0,n.u-.22),fade=n.end==='lost'?1-n.u:1;
        streak(c,lerp(n.from[0],n.to[0],b),lerp(n.from[1],n.to[1],b),px,py,'#a6dcff',r*.52,.8*fade);
        c.globalAlpha=fade;drawBall(c,'n',px,py,r);c.globalAlpha=1;
        if (n.end==='rod'&&n.u>.88) glow(c,...n.to,gap*.32,'#61ecd9',(n.u-.88)*7);
      }
      c.restore();
    }
  };
  // The power the core ends up with when the rods are left in place.
  const settled=()=>clamp((out-.12)/.62,0,1.6)*100;
  function seed() {
    neutrons=[];
    if (map) while (neutrons.length<power/100*full) {send(...point());neutrons.at(-1).u=Math.random();}
  }
  const point=()=>[map.fuel[Math.floor(Math.random()*map.fuel.length)],lerp(map.top,map.bottom,Math.random())];
  // How many new fissions one fission leads to. It settles at one on average.
  function next() {
    return Math.floor(1+clamp((settled()/100-neutrons.length/full)*1.1,-.75,.2)+Math.random());
  }
  function send(x,y,hit=Math.random()<.34) {
    const inside=1-rods;
    let to,end='lost';
    if (hit) {to=point();end='uranium';}
    else if (Math.random()<.35+inside*.6&&inside>.04) {
      const near=map.control.map(v=>[Math.abs(v-x),v]).sort((a,b)=>a[0]-b[0])[Math.floor(Math.random()*2)][1];
      to=[near,lerp(map.top,lerp(map.top,map.bottom,inside),Math.random())];end='rod';
    } else {
      const a=Math.random()*6.283;
      to=[clamp(x+Math.cos(a)*map.gap*3,map.x+4,map.x+map.w-4),clamp(y+Math.sin(a)*map.gap*3,map.surface,map.y+map.h-4)];
    }
    neutrons.push({to,from:[x,y],end,u:0,time:.38+Math.random()*.3});
  }
  function fission(x,y) {
    flashes.push({x,y,life:1,a:Math.random()*3});
    const hits=next();
    for (let i=0;i<3;i++) send(x,y,i<hits);
  }
  return core;
}
