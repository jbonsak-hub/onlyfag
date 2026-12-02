/* Project the orbit at northern summer solstice and the same terrestrial globe in close-up. */
(() => {
  'use strict';
  const tau = 2*Math.PI, rad = Math.PI/180;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const mint = '#a7ebd1', gold = '#ffd18b', pale = '#d2e3e8', muted = '#9db4bd';
  const formats = [0,1,2,3,4].map(digits => new Intl.NumberFormat('nb-NO', {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  }));
  const number = (value, decimals) => formats[decimals].format(value);
  const earthURL = '/prototyper/solsystem/teksturer/jorda.webp';

  function stroke(ctx, points, color, width = 1, dash = []) {
    ctx.beginPath();
    points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.lineWidth = width; ctx.strokeStyle = color;
    ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]);
  }
  function dot(ctx, x, y, r, color) {
    ctx.beginPath(); ctx.arc(x,y,r,0,tau); ctx.fillStyle = color; ctx.fill();
  }
  function label(ctx, x, y, value, color, size, align = 'center', weight = 500) {
    ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
    ctx.fillStyle = color; ctx.fillText(value,x,y);
  }
  function ellipse(ctx, x, y, a, b, color, width = 1, dash = []) {
    ctx.beginPath(); ctx.ellipse(x,y,a,b,0,0,tau); ctx.strokeStyle=color; ctx.lineWidth=width;
    ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]);
  }
  function halo(ctx,x,y,r,stops) {
    const gradient = ctx.createRadialGradient(x,y,0,x,y,r);
    for (const [fraction,color] of stops) gradient.addColorStop(fraction,color);
    ctx.fillStyle = gradient; ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function arrow(ctx, x, y, tx, ty, size, color) {
    const norm = Math.hypot(tx,ty) || 1, a = tx/norm, b = ty/norm;
    stroke(ctx,[[x-size*a+.40*size*b,y-size*b-.40*size*a],[x,y],[x-size*a-.40*size*b,y-size*b+.40*size*a]],color,1.55);
  }

  // Cache the inverse projection of the visible hemisphere. Between orbital
  // updates, rotating the painted Earth needs only a longitude shift and lookup.
  function makeEarth(onLoad) {
    const bitmap = document.createElement('canvas'), ink = bitmap.getContext('2d');
    let map = null, image, normals, columns, rows, brightness, limb, surface;
    let lastAxis = [], lastSun = [], lastTurn = NaN, lastFill = 0, size = 0;
    const source = new Image();
    source.onload = () => {
      const atlas = document.createElement('canvas');
      atlas.width = 1024; atlas.height = 512;
      const context = atlas.getContext('2d', {willReadFrequently:true});
      context.drawImage(source,0,0,1024,512);
      map = context.getImageData(0,0,1024,512).data; lastTurn = NaN; onLoad();
    };
    source.src = earthURL;

    function resize(target) {
      size = target; bitmap.width = bitmap.height = size;
      image = ink.createImageData(size,size); surface=image.data;
      normals = new Float32Array(size*size*3);
      columns = new Int16Array(size*size); rows = new Uint32Array(size*size);
      brightness = new Float32Array(size*size); limb = new Float32Array(size*size);
      const centre = size/2, radius = centre-1;
      for (let j=0; j<size; j++) for (let i=0; i<size; i++) {
        const k=j*size+i, x=(i+.5-centre)/radius, y=(centre-j-.5)/radius;
        const rr=Math.hypot(x,y), alpha=clamp((1-rr)*radius+.5,0,1);
        surface[4*k+3]=Math.round(255*alpha);
        if (!alpha) continue;
        const f = Math.max(1,rr);
        normals[3*k]=x/f; normals[3*k+1]=y/f; normals[3*k+2]=Math.sqrt(Math.max(0,1-rr*rr));
      }
      lastAxis=[]; lastSun=[]; lastTurn=NaN;
    }
    function paint(ctx,cx,cy,r,axis,sun,spin,dpr,fillLight=.22) {
      const wanted = Math.max(24, Math.min(356, 2*Math.round(r*Math.min(1.65,dpr))));
      if (wanted!==size) resize(wanted);
      const turn = (Math.round((spin/tau + .5 + 17/360)*1024) & 1023);
      const changed = (a,b) => b.length!==3 || a.some((v,k)=>Math.abs(v-b[k])>.0013);
      const orientation=changed(axis,lastAxis), lighting=changed(sun,lastSun) || Math.abs(fillLight-lastFill)>.002;
      if (orientation || lighting || lastTurn!==turn) {
        const [ax,ay,az]=axis, h=Math.hypot(ax,ay)||1;
        // East lies in the picture plane; the prime meridian faces the viewer.
        const ex=ay/h, ey=-ax/h, fx=ey*az, fy=-ex*az, fz=h;
        for (let k=0; k<size*size; k++) {
          const p=4*k;
          if (!surface[p+3]) continue;
          const x=normals[3*k], y=normals[3*k+1], z=normals[3*k+2];
          if (orientation) {
            columns[k]=Math.round(Math.atan2(x*ex+y*ey,x*fx+y*fy+z*fz)*1024/tau);
            rows[k]=clamp(Math.floor((.5-Math.asin(clamp(ax*x+ay*y+az*z,-1,1))/Math.PI)*512),0,511)*1024;
          }
          if (lighting) {
            const cosine=x*sun[0]+y*sun[1]+z*sun[2], day=Math.max(0,cosine);
            brightness[k]=fillLight+(1.17-fillLight)*Math.sqrt(day);
            limb[k]=(1-z)**3*(.16+.62*Math.max(.03,day));
          }
          const sourceIndex=4*(rows[k]+((columns[k]+turn)&1023)), light=brightness[k], rim=limb[k];
          surface[p]=(map ? map[sourceIndex] : 51)*light+42*rim;
          surface[p+1]=(map ? map[sourceIndex+1] : 109)*light+125*rim;
          surface[p+2]=(map ? map[sourceIndex+2] : 149)*light+171*rim;
        }
        ink.putImageData(image,0,0);
        if (orientation) lastAxis=axis.slice();
        if (lighting) { lastSun=sun.slice(); lastFill=fillLight; }
        lastTurn=turn;
      }
      ctx.save(); ctx.shadowBlur=Math.max(2,r*.07); ctx.shadowColor='rgba(71,179,216,.36)';
      ctx.drawImage(bitmap,cx-r,cy-r,2*r,2*r); ctx.restore();
    }
    return {paint,destroy(){ source.onload=null; }};
  }

  function paintOrbit(ctx, box, p, phase) {
    const {x,y,w,h,compact} = box;
    const combined=p.mechanism==='combined', active=combined || p.mechanism==='eccentricity';
    const labelSize=compact ? 10 : 12;
    const gain = p.trueShape ? 1 : 10, ev=clamp(p.e*gain,0,.75);
    const f=(90-p.perihelion)*rad, major=Math.min(w*.398,h*.378)/(1+.42*ev);
    const minor=major*Math.sqrt(1-ev*ev);
    const cx=x+w*.49-ev*.40*major, cy=y+h*.49;
    const sx=cx+major*ev, sy=cy;
    // True anomaly relative to perihelion; the Sun occupies a focus of the ellipse.
    const rr=major*(1-ev*ev)/(1+ev*Math.cos(f));
    const earthX=sx+rr*Math.cos(f), earthY=sy-rr*Math.sin(f);
    const orbitColor=active ? '#a4dbd9' : '#7babaf';
    const glow=ctx.createRadialGradient(sx,sy,0,sx,sy,major*1.6);
    glow.addColorStop(0,'rgba(218,169,92,.07)'); glow.addColorStop(1,'rgba(70,119,134,.015)');
    ctx.beginPath();ctx.ellipse(cx,cy,major,minor,0,0,tau);ctx.fillStyle=glow;ctx.fill();
    if (ev>.015) ellipse(ctx,sx,sy,major,major,'rgba(140,171,181,.38)',1,[2,5]);
    ellipse(ctx,cx,cy,major,minor,orbitColor,active?1.8:1.45);
    stroke(ctx,[[cx-major,cy],[cx+major,cy]],'rgba(147,176,182,.28)',1,[2,6]);
    stroke(ctx,[[sx,sy],[earthX,earthY]],'rgba(235,191,118,.63)',1.15,[3,4]);
    const arrowAngle=.95;
    const px=cx+major*Math.cos(arrowAngle), py=cy-minor*Math.sin(arrowAngle);
    arrow(ctx,px,py,-major*Math.sin(arrowAngle),-minor*Math.cos(arrowAngle),compact?5:7,orbitColor);
    const sr=clamp(major*.071,4,10);
    halo(ctx,sx,sy,4*sr,[[0,'rgba(255,202,107,.65)'],[.25,'rgba(250,163,61,.33)'],[1,'rgba(227,129,42,0)']]);
    const sun=ctx.createRadialGradient(sx-sr*.26,sy-sr*.33,0,sx,sy,sr);
    sun.addColorStop(0,'#fff6cb');sun.addColorStop(.75,'#ffd37b');sun.addColorStop(1,'#f4a54d');
    dot(ctx,sx,sy,sr,sun);
    label(ctx,sx,sy+sr+12,'Sola',gold,labelSize);
    // Measure with the actual canvas font; on a narrow screen the two bodies
    // can be only a few text widths apart even when their longitudes differ.
    const obstacles=[];
    function reserve(centerX,centerY,halfWidth,halfHeight) {
      obstacles.push([centerX-halfWidth,centerY-halfHeight,centerX+halfWidth,centerY+halfHeight]);
    }
    reserve(sx,sy+sr+12,ctx.measureText('Sola').width/2+4,labelSize*.59+3);
    reserve(sx,sy,sr+3,sr+3);
    const planet=compact?4.2:5.6;
    dot(ctx,earthX,earthY,planet+2,'#142b35');dot(ctx,earthX,earthY,planet,mint);
    // The solstice and perihelion coincide by longitude, independently of zoom.
    const atPerihel = Math.cos(f)>Math.cos(2*rad) && p.e>.0005;
    if (p.e>.0005 && (active || p.mechanism==='precession') && !atPerihel) {
      const ax=cx+major, ay=cy, dx=Math.max(9,major*.15);
      dot(ctx,ax,ay,2.4,gold);
      stroke(ctx,[[ax,ay],[ax+dx*.35,ay-12],[ax+dx*.35,ay-17]],'#bfa777');
      const tagX=clamp(ax+dx*.25,x+27,x+w-27);
      label(ctx,tagX,ay-25,'Perihel',gold,labelSize);
      reserve(tagX,ay-25,ctx.measureText('Perihel').width/2+4,labelSize*.59+3);
      reserve(ax,ay,4,4);
    }
    const earthText=atPerihel?'Jorda ved perihel':'Jorda';
    const half=ctx.measureText(earthText).width/2, high=labelSize*.58;
    const side=earthX<sx?-1:1, outward=earthY<sy?-1:1;
    reserve(earthX,earthY,planet+3,planet+3);
    if (!compact && ev>.015) {
      const referenceX=sx+major*.70+22, referenceY=sy+major*.715+8;
      const keyWidth=ctx.measureText('Sirkel').width;
      reserve(referenceX+keyWidth/2,referenceY,keyWidth/2+2,high);
    }
    const beside=half+planet+7, lift=high+planet+5;
    const offsets=[[0,outward*lift],[0,-outward*lift],[side*beside,0],[-side*beside,0],
      [side*half,outward*(lift+8)],[-side*half,-outward*(lift+8)],[0,outward*(lift+18)],[0,-outward*(lift+18)]];
    let bestOverlap=Infinity, textX=earthX, textY=earthY;
    for (const [tx,ty] of offsets) {
      const lx=clamp(earthX+tx,x+half+4,x+w-half-4);
      const ly=clamp(earthY+ty,y+high+15,y+h-high-30);
      let overlap=0;
      for (const [left,top,right,bottom] of obstacles) {
        overlap+=Math.max(0,Math.min(lx+half,right)-Math.max(lx-half,left))*
          Math.max(0,Math.min(ly+high,bottom)-Math.max(ly-high,top));
      }
      if (overlap<bestOverlap) {bestOverlap=overlap;textX=lx;textY=ly;}
      if (!overlap) break;
    }
    const footX=clamp(earthX,textX-half,textX+half), footY=clamp(earthY,textY-high,textY+high);
    const lineLength=Math.hypot(footX-earthX,footY-earthY);
    if (lineLength>13) {
      const nx=(footX-earthX)/lineLength,ny=(footY-earthY)/lineLength;
      stroke(ctx,[[earthX+nx*(planet+3),earthY+ny*(planet+3)],[footX-2*nx,footY-2*ny]],'rgba(161,219,206,.73)');
    }
    label(ctx,textX,textY,earthText,mint,labelSize);
    // Two gently drifting light marks indicate the direction of the radiative flux.
    if (active && !compact) {
      for (let n=0; n<2; n++) {
        const t=.20+.60*((phase*.10+n*.5)%1);
        const ax=sx+(earthX-sx)*t, ay=sy+(earthY-sy)*t;
        arrow(ctx,ax,ay,earthX-sx,earthY-sy,4,'#e5bd7f');
      }
    }
    const distanceAU=(1-p.e*p.e)/(1+p.e*Math.cos(f));
    const caption = combined ? number(distanceAU,3)+' AE til sola' : !p.trueShape ? 'Baneform ×10' : 'Virkelig baneform';
    label(ctx,x+w*.5,y+h-18,caption,active?mint:muted,labelSize);
    if (!compact && ev>.015) {
      const referenceX=sx+major*.70, referenceY=sy+major*.715;
      stroke(ctx,[[referenceX,referenceY],[referenceX+10,referenceY+8],[referenceX+18,referenceY+8]],
        'rgba(146,172,184,.65)',1,[2,3]);
      label(ctx,referenceX+22,referenceY+8,'Sirkel',muted,labelSize-1,'left');
    }
  }

  function paintCloseup(ctx, box, p, earth, phase, dpr) {
    const {x,y,w,h,compact} = box;
    const combined=p.mechanism==='combined', isTilt=p.mechanism==='tilt';
    const precess=combined || p.mechanism==='precession', highlightLatitude=combined || isTilt;
    const r=Math.min(w*(compact ? .37 : .345),h*.28);
    const cx=x+w*.5, cy=y+h*.548;
    const elevation=(precess?25:16)*rad, upY=Math.cos(elevation), upZ=Math.sin(elevation);
    // In the fixed apsidal frame, Earth's north pole leans sunward at northern summer
    // solstice. Following the data around this frame exposes climatic precession.
    const f=(90-p.perihelion)*rad;
    const azimuth=precess ? f+Math.PI+.99 : 2.52;
    const sun=[Math.cos(azimuth),-Math.sin(azimuth)*upZ,Math.sin(azimuth)*upY];
    const tilt=(highlightLatitude && !p.trueShape ? 23.44+8*(p.tilt-23.44) : p.tilt)*rad;
    const sinTilt=Math.sin(tilt),cosTilt=Math.cos(tilt);
    const axis=[sinTilt*sun[0], cosTilt*upY+sinTilt*sun[1], cosTilt*upZ+sinTilt*sun[2]];
    const poleLength=1.56*r, tip=[cx+poleLength*axis[0],cy-poleLength*axis[1]];
    const projectAxis=t => [cx+poleLength*t[0],cy-poleLength*t[1]];
    const labelSize=compact ? 10 : 12;
    // Parallel incoming rays are drawn in the local close-up rather than diverging
    // from the greatly enlarged Sun symbol in the orbital overview.
    if (isTilt) {
      for (const shift of [-.32,.28,.84]) {
        const ax=cx-r*1.02, ay=cy+r*shift, length=Math.min(w*.12,r*.57);
        stroke(ctx,[[ax-length,ay+length*sun[1]/sun[0]],[ax,ay]],'rgba(241,202,135,.66)',1.2);
        arrow(ctx,ax,ay,-sun[0],sun[1],5,gold);
      }
    }
    const baseline=cy+r*1.17;
    stroke(ctx,[[cx,baseline],[cx,cy-poleLength*upY-7]],'rgba(166,198,207,.62)',1,[3,4]);
    if (precess) {
      const cone=[];
      for (let i=0;i<=96;i++) {
        const a=i*tau/96;
        cone.push(projectAxis([sinTilt*Math.cos(a),cosTilt*upY-sinTilt*Math.sin(a)*upZ]));
      }
      ctx.beginPath(); cone.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));
      ctx.fillStyle='rgba(113,204,182,.09)';ctx.fill();
      stroke(ctx,cone,'#85bcae',1.2,[3,3]);
      const left=cone[48],right=cone[0];
      stroke(ctx,[left,[cx,cy],right],'rgba(135,194,177,.33)',1);
      if (combined && !compact) {
        const endX=Math.max(x+32,left[0]-11);
        stroke(ctx,[left,[endX,left[1]-5]],'rgba(135,194,177,.62)',1);
        label(ctx,endX-3,left[1]-6,'Polbane',muted,labelSize-1,'right');
      }
    }
    const southLength=combined ? Math.min(poleLength,(y+h-35-cy)/Math.max(.1,axis[1])) : poleLength;
    stroke(ctx,[[cx-southLength*axis[0],cy+southLength*axis[1]],tip],mint,2);
    // Precession can turn the night hemisphere towards the viewer; keep enough
    // fill light to locate the highlighted latitude on the terrestrial surface.
    const fillLight=combined ? .26+.16*Math.max(0,-sun[2]) : .22;
    earth.paint(ctx,cx,cy,r,axis,sun,phase*.044,dpr,fillLight);

    // Show only the near portion of the 65° N parallel and the solid pole above
    // the limb; this lets the ocean, cloud texture and terminator stay legible.
    const lateral=Math.hypot(axis[0],axis[1])||1;
    const east=[axis[1]/lateral,-axis[0]/lateral,0];
    const front=[east[1]*axis[2],-east[0]*axis[2],lateral];
    const lat=65*rad, parallel=[];
    const point65 = [cx+r*(axis[0]*Math.sin(lat)+front[0]*Math.cos(lat)),cy-r*(axis[1]*Math.sin(lat)+front[1]*Math.cos(lat))];
    for (let i=0;i<=120;i++) {
      const angle=i*tau/120;
      const a=Math.cos(lat)*Math.cos(angle), b=Math.cos(lat)*Math.sin(angle);
      const z=axis[2]*Math.sin(lat)+a*front[2];
      if (z<.025) { if(parallel.length>1)stroke(ctx,parallel,highlightLatitude?gold:'rgba(239,208,146,.77)',highlightLatitude?1.6:1);parallel.length=0;continue; }
      parallel.push([cx+r*(axis[0]*Math.sin(lat)+a*front[0]+b*east[0]),cy-r*(axis[1]*Math.sin(lat)+a*front[1]+b*east[1])]);
    }
    if(parallel.length>1)stroke(ctx,parallel,highlightLatitude?gold:'rgba(239,208,146,.77)',highlightLatitude?1.6:1);
    if (axis[2]>0) stroke(ctx,[[cx+r*axis[0],cy-r*axis[1]],tip],mint,2.2);
    dot(ctx,tip[0],tip[1],2.2,mint);
    label(ctx,tip[0]+(axis[0]<0?-6:6),tip[1]-6,'N',mint,labelSize+1,axis[0]<0?'right':'left',650);
    if (isTilt) {
      const from=-Math.PI/2, to=Math.atan2(-axis[1],axis[0]);
      const anglePath=[];
      for(let q=0;q<=20;q++){ const t=from+(to-from)*q/20;anglePath.push([cx+r*1.28*Math.cos(t),cy+r*1.28*Math.sin(t)]); }
      stroke(ctx,anglePath,gold,1.5);
    }
    if (highlightLatitude && (!compact || combined)) {
      const tagSize=compact?10:12;
      const tagX=combined ? Math.min(cx+r*.98,x+w-(compact?31:38)) : cx+r*.70+14;
      const tagY=cy-r*.55-5;
      dot(ctx,point65[0],point65[1],compact?1.8:2.5,gold);
      stroke(ctx,[point65,[tagX-10,tagY],[tagX-4,tagY]],'rgba(248,211,140,.72)');
      label(ctx,tagX,tagY,'65° N',gold,tagSize,'left');
    }
    const caption = combined ? number(p.tilt,2)+'° aksehelning' : isTilt ? (p.trueShape?'Virkelig aksehelning':'Endring i helning ×8') :
      precess?'Polens presesjonskjegle':'Jorda forstørret';
    label(ctx,cx,y+h-18,caption,precess||isTilt?mint:muted,labelSize);
  }

  function paintSolsticeFlux(ctx,w,h,bandHeight,flux) {
    const top=h-bandHeight, inset=w<400?14:24;
    ctx.fillStyle='rgba(4,17,24,.56)';ctx.fillRect(0,top,w,bandHeight);
    stroke(ctx,[[inset,top],[w-inset,top]],'rgba(139,179,185,.25)');
    const baseline=top+bandHeight*.49, compact=w<425;
    label(ctx,inset,baseline-(compact?6:0),compact?'Solinnstråling ved 65° N':'Solinnstråling ved 65° N · sommersolverv',
      pale,compact?12:13,'left',560);
    if (compact) label(ctx,inset,baseline+10,'Døgnmiddel ved sommersolverv',muted,10,'left');
    const end=w-inset;
    if (!compact) label(ctx,end,baseline+12,'Døgnmiddel',muted,10,'right');
    label(ctx,end,baseline-(compact?0:5),number(flux,0)+' W/m²',gold,compact?17:20,'right',650);
  }

  window.createMilankovitchScene = host => {
    const canvas=document.createElement('canvas');
    canvas.style.cssText='display:block;width:100%;height:100%;';
    canvas.setAttribute('aria-hidden','true');host.replaceChildren(canvas);
    if (!host.hasAttribute('role')) host.setAttribute('role','img');
    const ctx=canvas.getContext('2d',{alpha:false});
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const earth=makeEarth(schedule);
    let data={e:.016724,tilt:23.446,perihelion:282.04,mechanism:'eccentricity',trueShape:false,playing:false};
    let raf=0,visible=true,destroyed=false,phase=0,last=0,lastPaint=-Infinity,dirty=true;

    function schedule() {
      dirty=true;
      if (!destroyed && !raf && visible && !document.hidden) raf=requestAnimationFrame(frame);
    }
    function frame(now) {
      raf=0;
      if (destroyed || !visible || document.hidden) {last=0;return;}
      const animate=data.playing && !motion.matches;
      if (animate && last) phase+=Math.min(.12,(now-last)/1000);
      last=now;
      if (dirty || (animate && now-lastPaint>=65)) {
        dirty=false; lastPaint=now; draw();
      }
      if (animate) raf=requestAnimationFrame(frame); else last=0;
    }
    function draw() {
      const w=host.clientWidth,h=host.clientHeight;
      if (!w || !h || !ctx) return;
      const dpr=Math.min(devicePixelRatio||1,2);
      if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
        canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineCap='round';ctx.lineJoin='round';
      const bg=ctx.createLinearGradient(0,0,w,h);
      bg.addColorStop(0,'#0e202d');bg.addColorStop(.50,'#0b1a25');bg.addColorStop(1,'#122a34');
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      // Sparse deterministic stars remain still and never compete with the orbit.
      for (let i=1;i<=Math.ceil(w*h/5600);i++) {
        const ax=(i*.618034+(i%9)*.011)%1, ay=(i*.754878+(i%7)*.014)%1;
        dot(ctx,ax*w,ay*h,(i%5===0?.76:.52),'rgba(188,216,223,.42)');
      }
      const compact=w<560, split=w*(compact ? .56 : .51), combined=data.mechanism==='combined';
      const bandHeight=combined ? (w<425?46:52) : 0;
      const top=h<265?12:16, available=h-top-bandHeight-2;
      const orbitBox={x:0,y:top,w:split,h:available,compact};
      const globeBox={x:split,y:top,w:w-split,h:available,compact};
      let leftTitle=compact?'Bane ovenfra':'Jordas bane sett ovenfra';
      let rightTitle=compact?'Sommersolverv':'Jorda ved nordlig sommersolverv';
      if (combined) {
        leftTitle=data.trueShape?'Virkelig baneform':'Eksentrisitet ×10';
        rightTitle=data.trueShape?'Jordaksen og presesjon':'Helningsendring ×8';
      }
      label(ctx,split*.5,top+5,leftTitle,pale,compact?11:13,'center',550);
      label(ctx,split+globeBox.w*.5,top+5,rightTitle,pale,compact?11:13,'center',550);
      paintOrbit(ctx,orbitBox,data,phase);paintCloseup(ctx,globeBox,data,earth,phase,dpr);
      if (combined && Number.isFinite(data.solstice)) paintSolsticeFlux(ctx,w,h,bandHeight,data.solstice);
    }
    const observer=new ResizeObserver(schedule);observer.observe(host);
    const nearby=new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting;last=0;
      if (visible)schedule();else {cancelAnimationFrame(raf);raf=0;}
    });
    nearby.observe(host);
    function visibility(){last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else schedule();}
    document.addEventListener('visibilitychange',visibility);
    motion.addEventListener('change',schedule);
    return {
      update(options) {
        data={...data,...options};
        const detail = data.mechanism==='combined' ? 'Baneform, aksehelning og presesjon vises samtidig. Beregnet døgnmiddel ved 65° nord er '+number(data.solstice,0)+' watt per kvadratmeter.' :
          data.mechanism==='tilt' ? 'Solstrålene og breddegraden 65° nord er markert.' :
          data.mechanism==='precession' ? 'Polen følger en kjegle rundt baneplanets normal.' : 'Sola står i et brennpunkt av ellipsen.';
        host.setAttribute('aria-label','Jordas bane sett ovenfra og nærbilde av jorda ved nordlig sommersolverv. '+detail+
          ' Eksentrisitet '+number(data.e,4)+', aksehelning '+number(data.tilt,2)+' grader, solas lengde ved perihel '+number(data.perihelion,1)+' grader.');
        schedule();
      },
      destroy(){
        destroyed=true;cancelAnimationFrame(raf);observer.disconnect();nearby.disconnect();earth.destroy();
        document.removeEventListener('visibilitychange',visibility);motion.removeEventListener('change',schedule);canvas.remove();
      }
    };
  };
})();
