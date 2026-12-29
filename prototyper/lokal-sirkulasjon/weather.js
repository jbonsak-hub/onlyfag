import { coast } from './weather-land.js';

// Both contours and wind tracks come from one idealised pressure field.
// In canvas coordinates a right-hand deflection of (x,y) is (-y,x).
const tau = Math.PI * 2;
const clamp = v => Math.max(0, Math.min(1, v));
const bend = y => .09 * (y - 310) + 14 * Math.sin((y - 310) / 96);
const centres = [[254,341], [746,279]];
function pressure(x,y,gradient) {
  const u = x - 500 + bend(y);
  const v = y - 310 + .126 * (x - 500);
  const a = 242**2, b = 224**2;
  const low = Math.exp(-((u+240)**2 / a + v*v / b));
  const high = Math.exp(-((u-240)**2 / a + v*v / b));
  if (!gradient) return 1010 + 22.5 * (high - low);
  const du = 45 * ((u+240)*low - (u-240)*high) / a;
  const dv = 45 * v * (low-high) / b;
  const dx = du + dv * .126;
  const dy = dv + du * (.09 + 14/96 * Math.cos((y-310)/96));
  return [dx,dy];
}

function velocity(x,y,south,surface) {
  const [dx,dy] = pressure(x,y,true);
  const spin = south ? -1 : 1;
  const drag = surface ? .35 : 0;
  const scale = (surface ? 340 : 450);
  return [scale*(spin*dy-drag*dx), scale*(-spin*dx-drag*dy)];
}

function advance(x,y,south,surface,dt) {
  const [a,b] = velocity(x,y,south,surface);
  const [dx,dy] = velocity(x+a*dt/2,y+b*dt/2,south,surface);
  return [x+dx*dt,y+dy*dt];
}

function contourPoint(k,delta,angle) {
  const [x,y] = centres[k];
  const c = Math.cos(angle), s = Math.sin(angle);
  let l = 0, h = 490;
  for(let i=0;i<14;i++){
    const r = (l+h)/2;
    if ((pressure(x+c*r,y+s*r)-1010) * (k ? 1 : -1) > delta) l = r;
    else h = r;
  }
  return [x+c*l,y+s*l];
}

function buildIsobars() {
  const lines = new Path2D();
  const labels = [];
  for (const k of [0,1]) {
    for(const delta of [20,15,10,5]){
      for(let n=0;n<180;n++) {
        const p=contourPoint(k,delta,n*tau/180);
        if (n === 0) lines.moveTo(...p);
        else lines.lineTo(...p);
      }
      lines.closePath();
      const i = delta/5-1;
      const angle = k*Math.PI + [-1.78,-1.91,-1.97,-1.48][i];
      const [x,y] = contourPoint(k,delta,angle);
      labels.push([x,y,1010 + (k ? delta : -delta)]);
    }
  }
  lines.moveTo(500-bend(0),0);
  for(let y=4;y<=620;y+=4) lines.lineTo(500-bend(y),y);
  labels.push([500-bend(76),76,1010]);
  return {lines,labels};
}
const isobars = buildIsobars();

function tint(ctx,x,y,rad,colour){
  const glow = ctx.createRadialGradient(x,y,0,x,y,rad);
  glow.addColorStop(0,colour);
  glow.addColorStop(1,colour.slice(0,7)+'00');
  ctx.fillStyle = glow;
  ctx.fillRect(0,0,1000,620);
}

function mapLayer(ctx,south,small) {
  const sea = ctx.createLinearGradient(0,0,1000,620);
  sea.addColorStop(0,'#abdaeb');
  sea.addColorStop(.49,'#d1eef3');
  sea.addColorStop(1,'#a9d7e7');
  ctx.fillStyle = sea;
  ctx.fillRect(0,0,1000,620);

  if (!south) {
    const land = new Path2D(coast);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffffff66';
    ctx.stroke(land);
    const green = ctx.createLinearGradient(0,0,100,620);
    green.addColorStop(0,'#b3d4bc');
    green.addColorStop(.6,'#dce5c5');
    green.addColorStop(1,'#c2d8b5');
    ctx.fillStyle = green;
    ctx.fill(land,'evenodd');
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = '#698e88';
    ctx.stroke(land);
  }
  tint(ctx,...centres[0],280,'#ff926d42');
  tint(ctx,...centres[1],280,'#418df94d');
  ctx.lineWidth = small ? 3 : 2.1;
  ctx.strokeStyle = '#254d63b3';
  ctx.stroke(isobars.lines);
}

function annotate(ctx, small, labels){
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (let k=0;k<2;k++) {
    const [x,y] = centres[k];
    const showName = labels && !small;
    tint(ctx,x,y,80,'#fffffffc');
    const letter = k ? 'H' : 'L';
    ctx.font = '850 '+(small ? 94 : 72)+'px system-ui';
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = k ? '#125aa0' : '#bc412a';
    ctx.lineWidth = small ? 8 : 6;
    const cy = showName ? y-15 : y;
    ctx.strokeText(letter,x,cy);
    ctx.fillText(letter,x,cy);
    if (showName) {
      const name = k ? 'Høytrykk' : 'Lavtrykk';
      ctx.font = '700 21px system-ui';
      ctx.fillStyle = '#102d42';
      ctx.strokeText(name,x,y+32);
      ctx.fillText(name,x,y+32);
    }
  }
  if (!labels) return;
  ctx.font = '650 '+(small ? 30 : 21)+'px system-ui';
  ctx.strokeStyle = '#f7fdfc';
  ctx.fillStyle = '#153446';
  ctx.lineWidth = small ? 10 : 7;
  for(const [x,y,p] of isobars.labels) {
    const t = p===1010 ? '1010 hPa' : String(p);
    ctx.strokeText(t,x,y);
    ctx.fillText(t,x,y);
  }
}

// Fixed arrows show the direction even with reduced motion. The shaft is
// integrated through the field on either side of its midpoint.
function drawArrow(ctx,x,y,south,surface,small){
  const n = 12;
  const dt = (small ? 58 : 51)/Math.hypot(...velocity(x,y,south,surface))/n;
  let p = [x,y];
  const points = [p];
  for(let i=0;i<n;i++) {
    p = advance(...p,south,surface,-dt);
    points.unshift(p);
  }
  p = [x,y];
  for(let i=0;i<n;i++) {
    p = advance(...p,south,surface,dt);
    points.push(p);
  }
  const [tx,ty] = p;
  const [vx,vy] = velocity(tx,ty,south,surface);
  const dir = Math.atan2(vy,vx);
  const size = small ? 31 : 22;
  const c = Math.cos(dir)*size;
  const s = Math.sin(dir)*size;
  const shaft = new Path2D();
  shaft.moveTo(...points[0]);
  for(const pt of points.slice(1,-1)) shaft.lineTo(...pt);
  const head = new Path2D();
  head.moveTo(tx+c*.53,ty+s*.53);
  head.lineTo(tx-c*.6+s*.55,ty-s*.6-c*.55);
  head.lineTo(tx-c*.32,ty-s*.32);
  head.lineTo(tx-c*.6-s*.55,ty-s*.6+c*.55);
  head.closePath();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = small ? 16 : 12;
  ctx.strokeStyle = '#ffffffeb';
  ctx.stroke(shaft);
  ctx.lineWidth = small ? 7 : 5;
  ctx.stroke(head);
  ctx.fillStyle = ctx.strokeStyle = '#103b51';
  ctx.lineWidth = small ? 9 : 6.5;
  ctx.stroke(shaft);
  ctx.fill(head);
}

// Staggered traces repeat continuously. A precomputed history keeps dragging
// the playhead deterministic, including when a learner scrubs backwards.
const tickCount = 72;
function buildTraces(south,surface,small){
  const traces = [];
  const gap = small ? 40 : 32;
  let seed = 257;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let y=-70;y<700;y+=gap) {
    for(let x=-70;x<1090;x+=gap) {
      const points = [[x+random()*gap,y+random()*gap]];
      const duration = random() < .5 ? 4 : 3;
      for(let i=1;i<=tickCount;i++){
        points.push(advance(...points[i-1],south,surface,duration/tickCount));
      }
      traces.push({points,shift:random(),duration});
    }
  }
  return traces;
}

function movingWind(ctx,traces,time,small) {
  ctx.lineCap = 'round';
  const parts = 8;
  // Batch all segments of a given opacity into one stroke.
  const paths = Array.from({length:parts},()=>new Path2D());
  for (const {shift,points,duration} of traces) {
    const age = (time/duration + shift) % 1;
    const n = Math.floor(age*tickCount);
    const [x,y] = points[n];
    if(x< -70 || x>1070 || y< -70 || y>690) continue;
    const w = age*tickCount-n;
    let u = x+(points[n+1][0]-x)*w;
    let v = y+(points[n+1][1]-y)*w;
    const opacity = clamp(Math.min(age,1-age)*5);
    for(let j=0;j<parts;j++){
      const i=n-(j+1)*2;
      const index=Math.round((parts-j)*opacity)-1;
      if(i<0 || index<0) break;
      const b=points[i], c=points[i+1], path=paths[index];
      path.moveTo(u,v);
      u=b[0]+(c[0]-b[0])*w;
      v=b[1]+(c[1]-b[1])*w;
      path.lineTo(u,v);
    }
  }
  ctx.strokeStyle = '#ffffff';
  paths.forEach((path,index)=>{
    const s = (index+1)/parts;
    ctx.globalAlpha = s*.92;
    ctx.lineWidth = (small ? 4.9 : 3.5)*Math.sqrt(s);
    ctx.stroke(path);
  });
  ctx.globalAlpha = 1;
}

let cache = {};
export function drawWeather(ctx, {time=0, south=false, surface=false, labels=true, small=false} = {}) {
  const scale = Math.min(2,Math.max(1,ctx.getTransform().a));
  const key = [south,surface,labels,small,scale].join(':');
  if (cache.key !== key) {
    const layer = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(scale*1000);
      canvas.height = Math.ceil(scale*620);
      const paint = canvas.getContext('2d');
      paint.scale(scale,scale);
      return paint;
    };
    const back = layer(), front = layer();
    mapLayer(back,south,small);
    for(const k of [0,1]) {
      for(const angle of [-.98,.11,1.4,2.92]) {
        const [x,y]=contourPoint(k,surface ? 15 : 12.5,k*Math.PI+angle);
        drawArrow(front,x,y,south,surface,small);
      }
    }
    drawArrow(front,500,310,south,surface,small);
    annotate(front,small,labels);
    cache = {key,back:back.canvas,front:front.canvas,traces:buildTraces(south,surface,small)};
  }
  ctx.save();
  ctx.drawImage(cache.back,0,0,1000,620);
  movingWind(ctx,cache.traces,((time%12)+12)%12,small);
  ctx.drawImage(cache.front,0,0,1000,620);
  ctx.restore();
}
