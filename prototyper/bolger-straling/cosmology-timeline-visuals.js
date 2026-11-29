// A sequence of different schematic fields of view, with shared objects within each scale.
const width=760,height=300;
const mix=(a,b,t)=>a+(b-a)*t;
const unit=value=>Math.max(0,Math.min(1,value));
const fade=(value,start,end)=>{
  const t=unit((value-start)/(end-start));
  return t*t*(3-2*t);
};
const n=value=>Number(value.toFixed(2));
const point=(x,y)=>`${n(x)} ${n(y)}`;
const circle=(x,y,r,attributes)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" ${attributes}/>`;
const layer=(name,opacity,content)=>`<g data-ct-layer="${name}" opacity="${n(opacity)}">${content}</g>`;
const quarkColors=['#f3ab75','#82d4e5','#c9a4f4'];

const palette=[
  [76,36,48],[55,34,56],[35,37,61],[23,40,61],
  [16,32,58],[16,27,50],[18,27,48],[17,26,51]
];
const baseColor=progress=>{
  const i=Math.min(palette.length-2,Math.floor(progress)),fraction=progress-i;
  return `rgb(${palette[i].map((v,c)=>Math.round(mix(v,palette[i+1][c],fraction))).join(',')})`;
};
const seeded=(index,salt)=>Math.abs(Math.sin((index+1)*127.1+salt*311.7)*43758.5453)%1;
const noise=Array.from({length:139},(_,i)=>circle(4+seeded(i,0)*(width-8),4+seeded(i,1)*(height-8),i%13===0?1.3:.64,
  `fill="#b8d4f2" opacity="${n(.13+seeded(i,2)*.47)}"`)).join('');

function spiralArm(){
  return Array.from({length:52},(_,i)=>{
    const t=i/51,angle=5.35*t,r=.025+.97*t;
    return (i?'L':'M')+point(Math.cos(angle)*r,Math.sin(angle)*r*.49);
  }).join(' ');
}

export const timelineSceneDefinitions=`
  <radialGradient id="ct-ember" cx=".18" cy=".32" r=".85">
    <stop stop-color="#e07a54" stop-opacity=".61"/><stop offset=".66" stop-color="#a84468" stop-opacity=".22"/><stop offset="1" stop-color="#513269" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="ct-violet" cx=".83" cy=".61" r=".65">
    <stop stop-color="#8864c1" stop-opacity=".34"/><stop offset="1" stop-color="#543a88" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="ct-gas">
    <stop stop-color="#71b8d0" stop-opacity=".38"/><stop offset=".38" stop-color="#527fb3" stop-opacity=".2"/><stop offset="1" stop-color="#40639c" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="ct-cloud">
    <stop stop-color="#c689aa" stop-opacity=".28"/><stop offset="1" stop-color="#7060a4" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="ct-star-glow">
    <stop stop-color="#fff3bc" stop-opacity=".88"/><stop offset=".26" stop-color="#e9b970" stop-opacity=".39"/><stop offset="1" stop-color="#d4a462" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="ct-sun">
    <stop stop-color="#fffcdf"/><stop offset=".68" stop-color="#ffe497"/><stop offset="1" stop-color="#f3ad5b"/>
  </radialGradient>
  <linearGradient id="ct-light-trail" gradientUnits="userSpaceOnUse" x1="34" x2="722">
    <stop stop-color="#d39a61" stop-opacity=".2"/><stop offset=".58" stop-color="#fae0a2"/><stop offset="1" stop-color="#b2dfee" stop-opacity=".48"/>
  </linearGradient>
  <path id="ct-orbit-arm" d="${spiralArm()}"/>
`;

const anchors=[
  [216,83],[291,64],[251,166],[335,152],
  [62,96],[111,224],[141,150],[182,258],[386,43],[408,219],
  [469,106],[537,254],[567,71],[619,180],[690,228],[697,87]
];
const helium=[277,118];
const charge=(index)=>index!==1&&index!==2;
const freeElectrons=Array.from({length:14},(_,i)=>[29+seeded(i,5)*688,26+seeded(i,6)*241]);
const plasmaTexture=Array.from({length:70},(_,i)=>circle(6+seeded(i,16)*748,8+seeded(i,17)*284,i%7===0?1.5:.7,
  `fill="${i%3===0?'#fed5af':'#ffc196'}" opacity="${n(.17+seeded(i,18)*.35)}"`)).join('');
const targets=[{x:helium[0],y:helium[1],radius:24,count:2},
  ...anchors.slice(4).map(([x,y])=>({x,y,radius:18,count:1}))];

function photon(x,y,angle,color='#ffe2a2'){
  return `<g transform="translate(${point(x,y)}) rotate(${n(angle)})">
    <circle r="18" fill="url(#ct-star-glow)" opacity=".63"/>
    <path d="M-11 0q2.75-6 5.5 0t5.5 0t5.5 0t5.5 0" fill="none" stroke="${color}" stroke-width="2.1" stroke-linecap="round"/>
  </g>`;
}

function matter(progress){
  const bindQuarks=fade(progress,.03,1),fuse=fade(progress,1.63,2),atoms=fade(progress,2.68,3.035);
  const nucleonOpacity=fade(progress,.49,1);
  const nucleons=anchors.map(([x,y],i)=>{
    const groups=i<4?[helium[0]+(i%2?8.2:-8.2),helium[1]+(i<2?-8.2:8.2)]:[x,y];
    const nx=mix(x,groups[0],fuse),ny=mix(y,groups[1],fuse),radius=mix(13,6.8,fuse);
    const ink=charge(i)?'#f09784':'#79b7de';
    const quarks=quarkColors.map((color,j)=>{
      const id=i*3+j,angle=j*Math.PI*2/3+i*1.21;
      const freeX=24+seeded(id,3)*(width-48),freeY=23+seeded(id,4)*(height-46);
      const targetX=nx+Math.cos(angle)*radius*.43,targetY=ny+Math.sin(angle)*radius*.43;
      const qx=mix(freeX,targetX,bindQuarks),qy=mix(freeY,targetY,bindQuarks);
      const glow=circle(qx,qy,mix(7.5,3.1,bindQuarks),`fill="${color}" opacity="${n((1-bindQuarks)*.15)}"`);
      return glow+circle(qx,qy,mix(3.8,2.7,bindQuarks),
        `fill="${color}" opacity="${n(1-fuse)}"`);
    }).join('');
    return `${circle(nx,ny,radius*1.42,`fill="${ink}" opacity="${n(nucleonOpacity*.16)}"`)}
      ${circle(nx,ny,radius,`fill="${ink}" fill-opacity="${n(nucleonOpacity*mix(.52,.94,fuse))}" stroke="${ink}" stroke-opacity="${n(nucleonOpacity*.8)}"`)}
      ${quarks}`;
  }).join('');
  let electron=0;
  const neutral=targets.map(({x,y,radius,count},i)=>{
    const bound=fade(progress,2.64+(i%4)*.024,2.97+(i%5)*.011);
    const dots=Array.from({length:count},(_,j)=>{
      const [fx,fy]=freeElectrons[electron++];
      const angle=i*2.3+Math.PI*j+bound*.45;
      const ex=mix(fx,x+Math.cos(angle)*radius,bound),ey=mix(fy,y+Math.sin(angle)*radius,bound);
      return circle(ex,ey,mix(2.7,3.1,bound),'fill="#8ce3e6"');
    }).join('');
    return circle(x,y,radius,`fill="none" stroke="#a7d1cd" stroke-width="1.3" opacity="${n(bound*.8)}"`)+dots;
  }).join('');

  const scattering=fade(progress,1.9,2.1)*(1-atoms);
  const bent=[[24,135],freeElectrons[5],freeElectrons[9],freeElectrons[4],freeElectrons[8]];
  const flight=clampPath(progress,1.95,2.81)*(bent.length-1);
  const leg=Math.min(bent.length-2,Math.floor(flight)),fraction=flight-leg;
  const [bx,by]=bent[leg],[ex,ey]=bent[leg+1];
  const straight=fade(progress,2.78,3.04);
  const [launchX,rayY]=bent.at(-1);
  const distance=clampPath(progress,2.79,3.65);
  const currentX=mix(launchX,710,distance);
  const rays=`<g opacity="${n(scattering*.78)}">
      <path d="${bent.map(([x,y],i)=>(i?'L':'M')+point(x,y)).join(' ')}" fill="none" stroke="#f5cb80" stroke-width="1.5" stroke-dasharray="4 5"/>
      ${bent.slice(1).map(([x,y])=>circle(x,y,7,'fill="none" stroke="#eac783" opacity=".61"')).join('')}
      ${photon(mix(bx,ex,fraction),mix(by,ey,fraction),Math.atan2(ey-by,ex-bx)*180/Math.PI)}
    </g><g opacity="${n(straight)}">
      <path d="M${point(launchX,rayY)}H722" fill="none" stroke="url(#ct-light-trail)" stroke-width="2.2"/>
      ${photon(currentX,rayY,0)}
    </g>`;
  return `<g opacity="${n(1-fade(progress,.25,1.22))}">${plasmaTexture}</g><g data-ct-component="shared-matter">${nucleons}</g>
    <g data-ct-component="electrons" opacity="${n(fade(progress,1.26,1.96))}">${neutral}</g>
    <g data-ct-component="light">${rays}</g>`;
}

const clampPath=(value,start,end)=>unit((value-start)/(end-start));

const galaxies=[
  [114,194,31,24],[267,135,71,-22],[458,194,48,22],[608,110,62,-26],[682,228,25,17]
];

function star(x,y,r,opacity=1){
  return `<g transform="translate(${point(x,y)})" opacity="${n(opacity)}">
    <circle r="${n(r*5)}" fill="url(#ct-star-glow)"/>
    <path d="M${n(-r*2.4)} 0H${n(r*2.4)}M0 ${n(-r*2.4)}V${n(r*2.4)}" stroke="#ffe9ab" stroke-width=".9" stroke-linecap="round"/>
    <circle r="${n(r)}" fill="#fff2c5"/>
  </g>`;
}

function disk(x,y,r,angle,opacity){
  return `<g transform="translate(${point(x,y)}) rotate(${n(angle)}) scale(${n(r)})" opacity="${n(opacity)}">
    <ellipse rx="1.3" ry=".73" fill="url(#ct-gas)"/>
    <g fill="none" stroke-linecap="round">
      <use href="#ct-orbit-arm" stroke="#83b7d6" stroke-width=".21" opacity=".22"/>
      <use href="#ct-orbit-arm" transform="rotate(180)" stroke="#83b7d6" stroke-width=".19" opacity=".21"/>
      <use href="#ct-orbit-arm" stroke="#c3a6d8" stroke-width=".09" opacity=".55"/>
      <use href="#ct-orbit-arm" transform="rotate(180)" stroke="#a3b7d8" stroke-width=".07" opacity=".62"/>
      <use href="#ct-orbit-arm" stroke="#d7e9fb" stroke-width=".023" opacity=".46"/>
      <use href="#ct-orbit-arm" transform="rotate(180)" stroke="#d7e9fb" stroke-width=".021" opacity=".39"/>
    </g>
    <ellipse rx=".48" ry=".26" fill="url(#ct-star-glow)"/>
    <ellipse rx=".11" ry=".078" fill="#ffe5b1"/>
  </g>`;
}

function stellarField(progress){
  const gather=fade(progress,3.38,4.05),fuse=fade(progress,3.65,4.13);
  const galaxyGrowth=fade(progress,4.02,5.05);
  return galaxies.map(([x,y,r,angle],i)=>{
    const cx=x+34*Math.cos(i*2.2)*(1-galaxyGrowth),cy=y+16*Math.sin(i*2.2)*(1-galaxyGrowth);
    const cloudX=mix(cx-28,cx,gather),cloudY=mix(cy+13,cy,gather);
    const fog=`<g opacity="${n(mix(.84,.37,galaxyGrowth))}">
      <ellipse cx="${n(cloudX)}" cy="${n(cloudY)}" rx="${n(mix(148,82,gather)+r*.3)}" ry="${n(mix(80,50,gather))}" fill="url(#ct-gas)"/>
      <ellipse cx="${n(cloudX+33)}" cy="${n(cloudY-11)}" rx="${n(mix(93,49,gather))}" ry="${n(mix(76,37,gather))}" fill="url(#ct-cloud)"/>
    </g>`;
    const points=Array.from({length:18},(_,j)=>{
      const a=j*2.4+i,d=12+seeded(j+i*18,8)*84;
      const px=cx+Math.cos(a)*d,py=cy+Math.sin(a)*d*.6;
      const arm=j%2*Math.PI+(j%9)*.62,armRadius=(.15+(j%9)*.106)*r;
      const tilt=angle*Math.PI/180;
      const tx=Math.cos(arm)*armRadius,ty=Math.sin(arm)*armRadius*.49;
      const dx=cx+tx*Math.cos(tilt)-ty*Math.sin(tilt),dy=cy+tx*Math.sin(tilt)+ty*Math.cos(tilt);
      return circle(mix(px,dx,galaxyGrowth),mix(py,dy,galaxyGrowth),1+(j%5===0?.65:0),
        `fill="${j%5===0?'#ffe8b4':'#a8d3e5'}" opacity="${n(fuse*(.27+seeded(j,9)*.58))}"`);
    }).join('');
    return fog+disk(cx,cy,mix(14,r,galaxyGrowth),angle,galaxyGrowth*.98)+points
      +star(cx,cy,mix(.2,i===1?4.6:3.3,fuse),fuse*mix(.96,.48,galaxyGrowth));
  }).join('');
}

const orbiters=[
  [42,1.7,'#b7a89c',3.47],[68,3.6,'#dec086',5.95],[101,4.5,'#92cbe7',.7],
  [135,2.9,'#d28771',3.65],[187,8.2,'#e4bd97',.08],[225,5.9,'#c9b992',2.6]
];
const solarX=380,solarY=150;
function system(progress){
  const light=fade(progress,5.59,5.98),formed=fade(progress,5.72,6.03);
  const diskDust=`<g transform="translate(${solarX} ${solarY}) rotate(-10)" opacity="${n(mix(.85,.22,formed))}">
    <ellipse rx="267" ry="115" fill="url(#ct-gas)"/>
    <ellipse rx="192" ry="68" fill="url(#ct-star-glow)" opacity=".28"/>
    ${Array.from({length:8},(_,i)=>`<ellipse rx="${35+i*27}" ry="${16+i*11}" fill="none" stroke="${i%2?'#74a5be':'#dda773'}" stroke-width="${4+i%3*2}" stroke-opacity="${.1+i%3*.035}"/>`).join('')}
    ${Array.from({length:95},(_,i)=>{
      const angle=i*2.399+formed*.67,radius=28+seeded(i,10)*205;
      return circle(Math.cos(angle)*radius,Math.sin(angle)*radius*.42,seeded(i,12)*1.36+.4,`fill="#dfd0c3" opacity="${n(.22+seeded(i,13)*.53)}"`);
    }).join('')}
  </g>`;
  const planets=orbiters.map(([radius,size,color,angle],i)=>{
    const a=angle+clampPath(progress,5.72,7)*(.75-i*.082),x=Math.cos(a)*radius,y=Math.sin(a)*radius*.41;
    const visible=fade(formed,i*.035,.94);
    const rings=i===5?`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(size*1.8*visible)}" ry="${n(size*.55*visible)}" fill="none" stroke="#e4d5ac" opacity="${n(visible*.7)}"/>`:'';
    return `<ellipse rx="${radius}" ry="${n(radius*.41)}" fill="none" stroke="#9ab1c8" stroke-opacity="${n(visible*.4)}"/>`
      +rings+circle(x,y,size*visible,`fill="${color}" opacity="${n(visible)}"`);
  }).join('');
  return diskDust+`<g transform="translate(${solarX} ${solarY}) rotate(-10)">${planets}${circle(0,0,67,'fill="url(#ct-star-glow)"')}
     ${circle(0,0,mix(3,23,light),'fill="url(#ct-sun)"')}</g>`;
}

const webNodes=[
  [34,61],[138,118],[228,58],[353,131],[458,62],[586,115],[695,40],
  [51,247],[174,223],[305,262],[428,212],[552,244],[684,209]
];
const links=[[0,1],[1,2],[1,7],[1,8],[2,3],[2,5],[3,4],[3,5],[3,8],[3,10],[4,5],[5,6],
  [5,10],[5,11],[5,12],[7,8],[8,9],[9,10],[10,11],[11,12]];
function cosmicWeb(progress){
  const structure=fade(progress,6.22,7);
  const paths=links.map(([a,b],i)=>{
    const [x,y]=webNodes[a],[x2,y2]=webNodes[b],bend=(i%2?1:-1)*(13+i%4*7);
    const controlX=mix(x,x2,.52),controlY=mix(y,y2,.48)+bend;
    const path=`M${point(x,y)} Q${point(controlX,controlY)} ${point(x2,y2)}`;
    const faintGalaxies=Array.from({length:7},(_,j)=>{
      const t=(j+1)/8,u=1-t;
      const px=u*u*x+2*u*t*controlX+t*t*x2,py=u*u*y+2*u*t*controlY+t*t*y2;
      return circle(px+(seeded(j,i)*6-3),py+(seeded(j,i+3)*7-3.5),.65+seeded(j,i+14)*.58,
        `fill="#c0d8ed" opacity="${n(structure*(.32+seeded(j,i+7)*.41))}"`);
    }).join('');
    return `<path d="${path}" fill="none" stroke="#586ba9" stroke-width="${n(mix(23,13,structure))}" opacity=".12" stroke-linecap="round"/>
      <path d="${path}" fill="none" stroke="#7e9dcf" stroke-width="${n(mix(7,4,structure))}" opacity=".27"/>
      <path d="${path}" fill="none" stroke="#a3c9e2" stroke-width="1" opacity=".29"/>${faintGalaxies}`;
  }).join('');
  const clusters=webNodes.map(([x,y],i)=>{
    const cloud= `<ellipse cx="${x}" cy="${y}" rx="${35+i%3*12}" ry="${21+i%4*4}" fill="url(#ct-gas)"/>`;
    const group=Array.from({length:3+i%4},(_,j)=>{
      const angle=j*2.39+i,dist=j?mix(33,12+j*3,structure):0;
      return disk(x+Math.cos(angle)*dist,y+Math.sin(angle)*dist*.64,6+seeded(j,i+21)*7,i*29+j*51,.62+seeded(j,i+22)*.28);
    }).join('');
    return cloud+group;
  }).join('');
  return paths+clusters;
}

export function universeVisualFrame(progress){
  const micro=1-fade(progress,3.16,3.87);
  const stars=fade(progress,3.33,3.99)*(1-fade(progress,5.28,5.83));
  const solar=fade(progress,5.35,5.86)*(1-fade(progress,6.19,6.75));
  const web=fade(progress,6.24,7);
  const hot=1-fade(progress,.48,3.12);
  const fog=fade(progress,3.15,4.07);
  const texture=layer('sky',.22+fog*.68,noise);
  const background=`<rect width="${width}" height="${height}" fill="url(#ct-ember)" opacity="${n(hot)}"/>
    <rect width="${width}" height="${height}" fill="url(#ct-violet)" opacity="${n(.36+fog*.64)}"/>`;
  const microScale=mix(1,.78,fade(progress,3.21,3.9)),solarScale=mix(.79,1,fade(progress,5.34,5.88))*(1-fade(progress,6.18,6.77)*.24);
  const zoom=(scale,content)=>`<g transform="translate(${width/2} ${height/2}) scale(${n(scale)}) translate(${-width/2} ${-height/2})">${content}</g>`;
  const scene=background+texture
    +(micro>0?layer('matter',micro,zoom(microScale,matter(progress))):'')
    +(stars>0?layer('stars',stars,stellarField(progress)):'')
    +(solar>0?layer('solar-system',solar,zoom(solarScale,system(progress))):'')
    +(web>0?layer('cosmic-web',web,cosmicWeb(progress)):'');
  return {background:baseColor(progress),scene};
}
