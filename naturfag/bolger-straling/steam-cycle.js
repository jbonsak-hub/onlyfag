// A boiling-water plant. Steam runs from the reactor to the turbine;
// the returning water is condensed and pumped back in the same circuit.
export function drawSteamCycle(c, width, height, progress) {
  const w=width, h=height, u=Math.min(w/10.8,h/3.75), t=progress, tau=Math.PI*2;
  const left=w*.12, mid=w*.44, right=w*.663, y=h*.51;
  const rise=(start,span)=>Math.min(1,Math.max(0,(t-start)/span));
  const power=rise(.38,.27), speed=rise(.13,.28);
  const steel=['#3c607b','#90c9da','#264862','#0e293e','#6692a6'];
  const silver=['#6596ab','#e9ffff','#80b9cb','#24506f','#122d45','#5e9aaf'];
  const copper=['#8e4025','#ffb25f','#d87839','#893d1a','#442439','#ae6540'];
  c.save();
  c.lineJoin='round';
  c.lineCap='round';
  function gradient(x1,y1,x2,y2,colors){
    const g=c.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function oval(x,y,a,b,fill){
    c.beginPath(); c.ellipse(x,y,a,b,0,0,tau); c.fillStyle=fill; c.fill();
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    oval(x,y,r,r,g);
  }
  function stroke(color,s){c.strokeStyle=color;c.lineWidth=s;c.stroke();}
  function bar(x,y,len,h,colors){
    c.fillStyle=gradient(x,y,x,y+h,colors);c.fillRect(x,y,len,h);
  }
  function local(x,y,draw){
    c.save();c.translate(x,y);c.scale(u,u);draw();c.restore();
  }
  // Soft backlight behind the nuclear heat source, rotors, and generator.
  glow(left,y,u*1.85,'#f47c2947');
  glow(mid,y,u*2,'#158ac650');
  glow(right,y,u*1.6,'#19859c52');

  function pipe(top){
    const a=left, b=mid+(top?-.86:.64)*u, edge=y+(top?-1:1)*h*.337;
    const d=top?1:-1, bend=u*.21, r=u*.081;
    const metal=gradient(a,edge-r,a,edge+r,silver);
    c.beginPath();c.moveTo(a,y);
    c.lineTo(a,edge+d*bend);c.arcTo(a,edge,a+bend,edge,bend);
    c.lineTo(b-bend,edge);c.arcTo(b,edge,b,edge+d*bend,bend);
    c.lineTo(b,y);
    stroke('#051321',2.6*r);stroke(metal,2.22*r);
    stroke('#13394d',1.78*r);stroke(top?'#348aab':'#1163a3',1.36*r);
    for (const x of [a+.75*u,b-.62*u])bar(x-.046*u,edge-r*1.55,.092*u,r*3.1,silver);
    // Parametrize the two rounded elbows and straight sections by distance.
    const leg=Math.abs(y-edge)-bend, flat=b-a-2*bend, arc=Math.PI*bend/2, len=2*(leg+arc)+flat;
    function point(s){
      if (s<leg) return [a,y-d*s];
      if ((s-=leg)<arc) return [a+bend*(1-Math.cos(s/bend)),edge+d*bend*(1-Math.sin(s/bend))];
      if ((s-=arc)<flat) return [a+bend+s,edge];
      if ((s-=flat)<arc) return [b-bend*(1-Math.sin(s/bend)),edge+d*bend*(1-Math.cos(s/bend))];
      return [b,edge+d*(bend+s-arc)];
    }
    const count=Math.round(len/(u*.45));
    for(let i=0;i<count;i++){
      const s=((i/count+t*1.65)%1)*len;
      const [x1,y1]=point(top?s:len-s), [x2,y2]=point(top?s+r:len-s-r);
      c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2);
      stroke(top?'#d1ffff':'#50cfff',r*.75);
    }
    const x=top?(a+b)/2:w*.31;
    c.beginPath();c.moveTo(x-d*r,edge-1.65*r);c.lineTo(x+d*r,edge);c.lineTo(x-d*r,edge+1.65*r);
    stroke('#123249',r*1.2);stroke('#e1ffff',r*.65);
    if(!top)local(b-.99*u,edge,()=>{
      bar(-.4,-.16,.8,.32,steel);
      for(let j=0;j<7;j++)bar(-.34+j*.102,-.215,.068,.43,['#a5f8ff','#309fd6','#1a4b74']);
    });
  }
  pipe(true);
  pipe(false);

  const tank=(draw)=>local(left,y,()=>{
    c.scale(1,Math.min(1,h*.256/u/1.17));draw();
  });
  tank(()=>{
    const shell=gradient(-.88,0,.88,0,steel);
    c.beginPath();c.roundRect(-.86,-1.17,1.72,2.34,.65);c.fillStyle=shell;c.fill();
    stroke('#86afc7',.015);
    c.beginPath();c.roundRect(-.72,-.99,1.44,1.98,.46);stroke('#082333',.04);c.clip();
    bar(-.7,-1,1.4,2,['#0e2940','#42a1b6','#ff9b27','#431627']);
    glow(0,.47,.99,'#ff9228cc');
    c.beginPath();c.moveTo(-.75,1);
    for(let i=-15;i<=15;i++)c.lineTo(i/20,-.28+.023*Math.sin(24*t+i*.53));
    c.lineTo(.75,1);c.fillStyle='#04253850';c.fill();stroke('#9cf8ff',.021);
    for(let i=0;i<7;i++){
      const x=(i-3)*.165;
      c.fillStyle=gradient(x-.063,0,x+.063,0,['#a7351a','#fff387','#ff8726','#7b2929']);
      c.fillRect(x-.06,-.07,.12,.94);
      bar(x-.06,-.12,.12,.09,silver);
    }
    glow(0,.43,.74,'#ff8a2066');
    c.fillStyle=gradient(-.72,0,.72,0,['#16394dcc','#beeaff18','#ffffff00','#deffff0d','#0e2637cd']);
    c.fillRect(-.72,-1,1.44,2);
    for(let i=0;i<53;i++){
      const f=(i*.377+t*(2.5+i%5*.18))%1, x=.62*Math.sin(i*27)+.035*Math.sin(i+t*18);
      const r=.01+.045*f;
      oval(x,.34-1.34*f,r,r,'#fffdda88');
    }
  });
  tank(()=>{
    for(const sign of [-1,1]){
      const z=sign*.83;
      bar(-.92,z-.084,1.84,.168,silver);
      bar(-.92,z-.016,1.84,.03,steel);
      for(let i=-4;i<=4;i++)oval(i*.21,z-.007,.029,.032,'#0e3047');
      bar(-.17,sign*1.16-.075,.34,.15,steel);
    }
  });

  // View the shaft obliquely. All three rotors turn through the same angle.
  const angle=tau*1.5*(Math.max(0,t-.13)*speed-.14*speed*speed);
  const last=mid+.65*u;
  local(last,y,()=>{
    oval(0,0,.46,1.08,gradient(0,-1,0,1,silver));
    oval(0,0,.425,1.015,gradient(0,-1,0,1,['#214661','#082036','#17334e']));
  });
  bar(mid-u*.83,y-.086*u,right-mid+.83*u,.172*u,silver);
  for(let wheel=2;wheel>=0;wheel--){
    local(mid+(wheel-1)*.635*u,y,()=>{
      const radius=.65+wheel*.17;
      const spread=.39;
      for(let j=0;j<15;j++){
        const a=angle+j*tau/15+wheel*.21;
        const blade=(r,p)=>[r*spread*Math.cos(a+p),r*Math.sin(a+p)];
        const [ex,ey]=blade(radius,.19);
        const g=gradient(0,0,ex,ey,['#163756','#64a5c1','#aae1ef','#3e7190','#9bdaf5']);
        c.beginPath();c.moveTo(...blade(.12,0));
        c.bezierCurveTo(...blade(.4*radius,0),...blade(.6*radius,.1),...blade(radius,.17));
        c.lineTo(...blade(radius,.46));
        c.quadraticCurveTo(...blade(radius*.6,.38),...blade(.12,.31));c.closePath();
        c.fillStyle=g;c.fill();
        c.fillStyle='rgba(5, 30, 58, '+(.21+.18*Math.sin(a))+')';c.fill();
        stroke('#0a2a40',.012);
        c.beginPath();c.moveTo(...blade(.14,.12));c.lineTo(...blade(radius,.28));
        c.lineTo(...blade(radius,.44));c.closePath();c.fillStyle='#c4edff77';c.fill();
      }
      c.beginPath();c.ellipse(0,0,radius*spread,radius,0,0,tau);
      stroke('#8ce2f766',.02);
      bar(-.17,-.19,.18,.38,steel);
      oval(-.17,0,.08,.19,gradient(0,-.2,0,.2,silver));
      oval(-.19,0,.047,.121,'#12344e');
    });
  }
  local(right,y,()=>{
    oval(.5,0,.29,.64,gradient(0,-.7,0,.7,steel));
    bar(-.53,-.65,1.06,1.3,steel);
    for(let j=0;j<11;j++){
      const x=-.36+j*.075;
      bar(x,-.67,.062,1.34,copper);
    }
    for(const x of [-.59,.48])bar(x,-.71,.15,1.42,steel);
    oval(-.59,0,.25,.71,gradient(0,-.71,0,.71,silver));
    oval(-.61,0,.185,.558,gradient(0,-.71,0,.71,steel));
    oval(-.61,0,.095,.27,'#0a293c');
    bar(-.94,-.124,.32,.248,silver);
    oval(-.94,0,.05,.125,'#1c5067');
    c.fillStyle='#08263c';c.beginPath();c.roundRect(-.29,-.3,.61,.6,.11);c.fill();
    stroke('#92b1b9',.022);
    c.beginPath();c.moveTo(.09,-.23);c.lineTo(-.16,.045);c.lineTo(-.016,.045);c.lineTo(-.108,.24);c.lineTo(.162,-.045);c.lineTo(.021,-.045);c.closePath();
    c.fillStyle=power>.35?'#ffea91':'#7094aa';c.fill();
    glow(.015,0,.62,'#ffb431'+Math.round(power*96).toString(16).padStart(2,'0'));
  });

  const city=.88*w;
  local(city,y,()=>{
    c.save();c.globalAlpha*=power;glow(0,0,1.55,'#ffa33851');c.restore();
    for(let i=0;i<11;i++){
      const height=.55+.3*Math.cos(i*2.2);
      bar(.19*(i-5)-.085,.68-height,.17,height,['#20445b','#0f3145']);
    }
  });
  c.beginPath();c.moveTo(right+.8*u,y);c.lineTo(city,y);
  stroke('#173951',u*.062);
  c.save();c.globalAlpha*=power;
  stroke('#ffc35f',u*.032);
  for(let i=0;i<2;i++){
    const x=right+.8*u+(city-right-1.6*u)*((i/2+2*t)%1);
    glow(x,y,u*.18,'#ffc139c0');oval(x,y,u*.057,u*.032,'#ffffbe');
  }
  c.restore();
  local(city,y,()=>{
    for(const [i,levels] of [4,7,9,6,5].entries()){
      const x=(i-2)*.35, top=.68-levels*.16;
      bar(x-.18,top,.32,.74-top,['#47718b','#163650']);
      bar(x+.14,top+.05,.08,.69-top,['#193b50','#0b2235']);
      bar(x-.19,top-.025,.34,.04,silver);
      if (i===2){
        bar(x-.016,top-.24,.036,.24,steel);
        if(power>.8){glow(x,top-.24,.11,'#ff7d52bd');oval(x,top-.24,.02,.02,'#ff9670');}
      }
      for(let j=0;j<levels;j++)for(let k=0;k<2;k++){
        const id=i*17+j*2+k;
        const lit=power>0&&t>.54+(id*23%37)/110&&id%7!==0;
        c.fillStyle=lit?(id%3?'#ffcf6c':'#fff6b0'):'#072439';
        c.fillRect(x-.115+k*.13,top+.056+j*.16,.066,.085);
      }
    }
    bar(-1,.73,2,.026,steel);
  });
  const size=Math.min(15,Math.max(11,Math.min(w/22.5,h/18)),Math.max(12,w/38));
  c.font='600 '+size+'px system-ui, sans-serif';
  c.textAlign='center'; c.textBaseline='middle';
  function label(name,x,z,color='#e1f3ff'){
    c.fillStyle=color;c.fillText(name,x,z);
  }
  label('Reaktor',left,h*.93);
  label('Damp',(left+mid-.86*u)/2,h*.09,'#acf7ff');
  label('Vann',w*.31,h*.93,'#8ad8ff');
  const top=Math.max(h*.09,y-u*1.1-size*1.4);
  label('Turbin',mid+u*.16,top);
  label('Generator',right,top);
  label('Strøm',city,top,'#ffda85');
  c.restore();
}
