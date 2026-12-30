import { steps, coreLines, lineCount } from '../../assets/matematikk/vektorfelt/geometry.js';

const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
const sectionStep = steps / 12;
const firstSection = 5;
const inkGroup = 6;
const count = steps * lineCount;
const arrowOutline = reach => [[.93,.34],[.70,.085],[reach,.085],[reach,-.085],[.70,-.085],[.93,-.34]];

// The wash and its depth map are sampled on a modest grid. The fine ink and
// arrowheads are still drawn as paths at the canvas's full output resolution.
export function createCanvasRenderer(canvas) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d', { willReadFrequently: true });
  const light = new Float32Array(count);
  let raster, pixels, zBuffer, stride = 0, rows = 0, ox, oy, resolution;
  let px, py, depth, facing, shade, flow, inks, unit, dark;
  let previousInk;
  // Each longitudinal sample gets a ramp of 128 shades. The inner raster loop
  // then only compares depths and writes the winning opaque RGBA pixel.
  const washes = new Uint32Array(steps * 128);
  function cacheWash() {
    if (previousInk === inks) return;
    previousInk = inks;
    const paper = dark ? [20,25,30] : [233,237,230];
    for (let s=0;s<steps;s++) {
      const rgb=inks[s].rgb;
      for (let l=0;l<128;l++) {
        const dye = dark ? .16 + .255*l/127 : .405 - .26*l/127;
        const r=Math.round(paper[0]+(rgb[0]-paper[0])*dye);
        const g=Math.round(paper[1]+(rgb[1]-paper[1])*dye);
        const b=Math.round(paper[2]+(rgb[2]-paper[2])*dye);
        washes[s*128+l]=0xff000000|(b<<16)|(g<<8)|r;
      }
    }
  }

  function prepareSurface(width, height, scale) {
    let l = width, r = 0, t = height, b = 0;
    for (let s = 0; s < steps; s+=2) {
      const row = s * lineCount;
      const next = ((s + 1) % steps) * lineCount;
      const prev = ((s + steps - 1) % steps) * lineCount;
      for (let j = 0; j < coreLines; j+=2) {
        const i = row + j, a = row + (j + coreLines - 1) % coreLines, c = row + (j + 1) % coreLines;
        const x = px[i], y = py[i];
        l = Math.min(l,x); r = Math.max(r,x); t = Math.min(t,y); b = Math.max(b,y);
        const tx = px[next+j]-px[prev+j], ty = py[next+j]-py[prev+j], tz = (depth[next+j]-depth[prev+j])*scale;
        const bx = px[c]-px[a], by = py[c]-py[a], bz = (depth[c]-depth[a])*scale;
        const nx = ty*bz-tz*by, ny = tz*bx-tx*bz, nz = tx*by-ty*bx;
        const sun = (-.42*nx-.46*ny)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1) + .77*facing[i];
        const v = clamp((sun+.72)/1.62, 0, 1);
        light[i] = v*v*(3-2*v)*(1-.62*shade[i]);
      }
    }
    // Quantised allocation sizes allow the tube to rotate and move without
    // creating a new pixel buffer every time its bounding box changes by a pixel.
    ox = Math.max(0, Math.floor(l-3)); oy = Math.max(0, Math.floor(t-3));
    const w = Math.max(1, Math.min(width,r+3)-ox), h = Math.max(1, Math.min(height,b+3)-oy);
    resolution = Math.min(.74, Math.sqrt(105000/(w*h)));
    const sw = 32*Math.ceil(w*resolution/32), sh = 32*Math.ceil(h*resolution/32);
    if (sw>stride || sh>rows || sw*sh<stride*rows*.44) {
      stride = layer.width = sw; rows = layer.height = sh;
      raster = paint.createImageData(sw,sh);
      pixels = new Uint32Array(raster.data.buffer);
      zBuffer = new Float32Array(sw*sh);
    }
    pixels.fill(0);
    zBuffer.fill(-Infinity);
  }

  // Fill the actual projected triangles. The pigment and the occlusion test
  // therefore agree even where the knot folds back onto its own silhouette.
  function triangle(a,b,c,color) {
    const ax=(px[a]-ox)*resolution, ay=(py[a]-oy)*resolution;
    const ux=(px[b]-px[a])*resolution, uy=(py[b]-py[a])*resolution;
    const vx=(px[c]-px[a])*resolution, vy=(py[c]-py[a])*resolution;
    const det=ux*vy-uy*vx;
    if (det <= 1e-5) return; // Back face or wholly edge-on in canvas coordinates.
    let top=a,middle=b,bottom=c;
    if (py[top]>py[middle]) [top,middle]=[middle,top];
    if (py[middle]>py[bottom]) [middle,bottom]=[bottom,middle];
    if (py[top]>py[middle]) [top,middle]=[middle,top];
    const xTop=(px[top]-ox)*resolution,yTop=(py[top]-oy)*resolution;
    const xMid=(px[middle]-ox)*resolution,yMid=(py[middle]-oy)*resolution;
    const xBot=(px[bottom]-ox)*resolution,yBot=(py[bottom]-oy)*resolution;
    const begin=Math.max(0,Math.ceil(yTop-.5)),end=Math.min(rows,Math.ceil(yBot-.5));
    if (begin>=end) return;
    const dz1=depth[b]-depth[a],dz2=depth[c]-depth[a];
    const dl1=light[b]-light[a],dl2=light[c]-light[a];
    const dzx=(dz1*vy-dz2*uy)/det, dzy=(dz2*ux-dz1*vx)/det;
    const dlx=127*(dl1*vy-dl2*uy)/det, dly=127*(dl2*ux-dl1*vx)/det;
    const topSlope = (xMid - xTop) / (yMid - yTop || 1);
    const bottomSlope = (xBot - xMid) / (yBot - yMid || 1);
    const longSlope = (xBot - xTop) / (yBot - yTop);
    // Walk the triangle from its top vertex. Interpolated light and depth advance
    // by a fixed gradient across each scanline, including deformed sections.
    for (let y=begin;y<end;y++) {
      const cy=y+.5;
      const side=xTop+longSlope*(cy-yTop);
      const knee=cy<yMid?xTop+topSlope*(cy-yTop):xMid+bottomSlope*(cy-yMid);
      const left=Math.max(0,Math.ceil(Math.min(side,knee)-.5));
      const right=Math.min(stride,Math.ceil(Math.max(side,knee)-.5));
      let z=depth[a]+dzx*(left+.5-ax)+dzy*(cy-ay);
      let shade=light[a]*127+dlx*(left+.5-ax)+dly*(cy-ay);
      const offset=y*stride;
      for (let i=offset+left,stop=offset+right;i<stop;i++,z+=dzx,shade+=dlx) {
        if (z<=zBuffer[i]) continue;
        zBuffer[i]=z;
        pixels[i]=washes[color + Math.round(shade)];
      }
    }
  }

  function inFront(x,y,z) {
    const col=Math.floor((x-ox)*resolution-.5), row=Math.floor((y-oy)*resolution-.5);
    if (col<0 || row<0 || col+1>=stride || row+1>=rows) return true;
    const i=row*stride+col;
    // The shallowest of the four adjacent samples admits the narrow visible
    // rim of a curve without admitting lines behind the body of a crossing.
    return z+.017 >= Math.min(zBuffer[i],zBuffer[i+1],zBuffer[i+stride],zBuffer[i+stride+1]);
  }

  // Test shared endpoints once. Connected visible segments form a single
  // antialiased path; only a change in visibility needs a sub-segment test.
  const visible = new Uint8Array(count);
  function segment(path,a,b,connect) {
    const first=visible[a],last=visible[b];
    if (first&&last) {
      if (!connect) path.moveTo(px[a],py[a]);
      path.lineTo(px[b],py[b]);return true;
    }
    if (!first&&!last) return false;
    // Locate the contact between a visible line and the tube in front of it.
    const ax=px[a],ay=py[a],az=depth[a],dx=px[b]-ax,dy=py[b]-ay,dz=depth[b]-az;
    const core=a%lineCount<coreLines,fa=facing[a],df=facing[b]-fa;
    let lo=0,hi=1;
    for (let n=0;n<4;n++) {
      const m=(lo+hi)*.5;
      const on=(!core || fa+m*df>-.015) && inFront(ax+m*dx,ay+m*dy,az+m*dz);
      if (on===Boolean(first)) lo=m; else hi=m;
    }
    const cut=(lo+hi)*.5,x=ax+cut*dx,y=ay+cut*dy;
    if (first) {
      if (!connect) path.moveTo(ax,ay);
      path.lineTo(x,y);
    } else {
      path.moveTo(x,y);path.lineTo(px[b],py[b]);
    }
    return Boolean(last);
  }

  function arrow(path,a,b,j,u) {
    const core=j<coreLines,dx=px[b]-px[a],dy=py[b]-py[a],len=Math.hypot(dx,dy);
    const tempo=Math.abs(flow.tempo)*flow.pace[Math.floor(a/lineCount)],grown=clamp((tempo-.06)/.45,0,1);
    if (len<.35 || grown<.08) return;
    const heading=flow.tempo<0?-1:1,tx=heading*dx/len,ty=heading*dy/len,sz=(core?7.8:5.15)*unit*grown;
    if (core) {
      if (facing[a]+u*(facing[b]-facing[a])<.10) return;
      const beside=a-j+(j+1)%coreLines;
      if (Math.abs((px[beside]-px[a])*ty-(py[beside]-py[a])*tx)<2.6*unit) return;
    }
    const x=px[a]+u*dx,y=py[a]+u*dy,z=depth[a]+u*(depth[b]-depth[a]);
    // A straight shaft leaves a curved line, so it stays shorter here than in WebGL.
    const reach=Math.min(.88+.87*tempo,2.5),tail=sz*reach;
    if (!inFront(x,y,z) || !inFront(x-tx*tail,y-ty*tail,z-heading*(depth[b]-depth[a])*tail/len)) return;
    path.moveTo(x,y);
    for (const [back,side] of arrowOutline(reach)) {
      path.lineTo(x-sz*(tx*back+ty*side),y-sz*(ty*back-tx*side));
    }
    path.closePath();
  }

  // The carried colour lies as broad, soft strokes under the lines.
  function drawStain(start) {
    ctx.lineCap='butt';
    for (let s=start;s<start+inkGroup;s+=3) for (let j=0;j<coreLines;j++) {
      const a=s*lineCount+j,m=(s+1)*lineCount+j,b=((s+3)%steps)*lineCount+j,k=4*m,amount=flow.stain[k+3];
      if (amount<.03 || !visible[a] || !visible[b] || facing[m]<.02) continue;
      const beside=m-j+(j+1)%coreLines;
      ctx.lineWidth=Math.max(1,Math.hypot(px[beside]-px[m],py[beside]-py[m])*1.12);
      ctx.strokeStyle='rgb('+Math.round(flow.stain[k]/amount)+','+Math.round(flow.stain[k+1]/amount)+','+Math.round(flow.stain[k+2]/amount)+')';
      ctx.globalAlpha=Math.min(.6,amount*.62);
      ctx.beginPath();ctx.moveTo(px[a],py[a]);ctx.lineTo(px[m],py[m]);ctx.lineTo(px[b],py[b]);ctx.stroke();
    }
    ctx.lineCap='round';
  }

  function draw(frame) {
    const {width,height,pixelRatio}=frame;
    ({px,py,depth,facing,shade,flow,inks,unit,dark}=frame);
    ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
    ctx.clearRect(0,0,width,height);
    prepareSurface(width,height,frame.scale);
    cacheWash();
    for (let s=0;s<steps;s+=2) {
      const row=s*lineCount,next=(s+2)%steps*lineCount,color=(s+1)*128;
      for (let j=0;j<coreLines;j+=2) {
        const k=(j+2)%coreLines;
        triangle(row+j,next+j,next+k,color);
        triangle(row+j,next+k,row+k,color);
      }
    }
    paint.putImageData(raster,0,0);
    ctx.drawImage(layer,ox,oy,stride/resolution,rows/resolution);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (let i=0;i<count;i++) visible[i]=(i%lineCount>=coreLines || facing[i]>-.015) && inFront(px[i],py[i],depth[i]);
    for (let start=0;start<steps;start+=inkGroup) {
      const ink=inks[start+inkGroup / 2].ink, strokes=Array.from({length:6},()=>new Path2D());
      const sections=new Path2D(),majorSections=new Path2D(),coreArrows=new Path2D(),outerArrows=new Path2D();
      for (let j=0;j<lineCount;j++) {
        const core=j<coreLines,view=facing[(start+inkGroup / 2)*lineCount+j];
        const bin=core?1+Math.round(clamp(view,0,1)*4):0;
        const period=core?21:42,phase=((j-(core?0:coreLines))*5.71+flow.offset)%period;
        let connected=false;
        for (let s=start;s<start+inkGroup;s++) {
          const a=s*lineCount+j,b=((s+1)%steps)*lineCount+j;
          connected=segment(strokes[bin],a,b,connected);
          const from=flow.q[s],step=flow.q[s+1]-from,u=(((phase-from)%period+period)%period)/step;
          if ((!core || j%2===0) && u<1) arrow(core?coreArrows:outerArrows,a,b,j,u);
        }
      }
      for (let s=start;s<start+inkGroup;s++) {
        if ((s - firstSection)%sectionStep !== 0) continue;
        const row=s*lineCount,path=(s - firstSection)%(4*sectionStep)===0?majorSections:sections;
        let connected=false;
        for (let j=0;j<coreLines;j++) connected=segment(path,row+j,row+(j+1)%coreLines,connected);
      }
      if (flow.stained) drawStain(start);
      ctx.strokeStyle=ctx.fillStyle=ink;
      for (let k=0;k<6;k++) {
        ctx.lineWidth=(k===0?.62:.60+.39*(k-1)/4)*unit;
        ctx.globalAlpha=k===0?.42:.49+.4*(k-1)/4;ctx.stroke(strokes[k]);
      }
      ctx.globalAlpha=.36;ctx.lineWidth=.70*unit;ctx.stroke(sections);
      ctx.globalAlpha=.57;ctx.lineWidth=1.02*unit;ctx.stroke(majorSections);
      ctx.globalAlpha = .65;
      ctx.fill(outerArrows);
      ctx.globalAlpha = .89;
      ctx.fill(coreArrows);
    }
    ctx.globalAlpha=1;
  }
  return {draw};
}
