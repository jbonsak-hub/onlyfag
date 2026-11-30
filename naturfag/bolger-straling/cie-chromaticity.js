import {blackbodyPhysics} from './blackbody-viewport.js?v=20261130-planck-visning';
import {cie1931Observer} from './cie-1931-observer.js?v=20261130-cieoppgaver';

export const srgbPrimaries=Object.freeze({
  red:Object.freeze([.64,.33]),
  green:Object.freeze([.30,.60]),
  blue:Object.freeze([.15,.06])
});

const palette=new URL('./cie-xy-palette.webp?v=20261130-cie-forenklet',import.meta.url).href;
// The raster maps x = 0–0.8 and y = 0–0.9 through the sRGB D65 matrix.
// It clips negative channels and normalizes to the strongest channel.
// CIE 1931 data: https://doi.org/10.25039/CIE.DS.xvudnb9b
// Data and the derived locus geometry: CC BY-SA 4.0.
const left=49,bottom=348,unit=366;
const paletteWidth=unit*.8,paletteHeight=unit*.9;
const project=([x,y])=>[left+unit*x,bottom-unit*y];
const point=xy=>project(xy).map(value=>value.toFixed(2)).join(' ');
const outlinePath=points=>points.map((xy,i)=>(i?'L':'M')+point(xy)).join(' ');
const normalizedXy=(x,y,z)=>{
  const total=x+y+z;
  return total>0?[x/total,y/total]:null;
};

const decodeSrgb=channel=>{
  const value=channel/255;
  return value<=.04045?value/12.92:((value+.055)/1.055)**2.4;
};

/** sRGB is encoded per channel, and mixtures are computed in linear light. */
export function srgbToXy(rgb){
  const [r,g,b]=rgb.map(decodeSrgb);
  return normalizedXy(.4124564*r+.3575761*g+.1804375*b,
    .2126729*r+.7151522*g+.0721750*b,.0193339*r+.1191920*g+.9503041*b);
}

/** Chromaticity of a Planck spectrum, independently of the overall intensity. */
export function planckChromaticity(temperature){
  if(!(temperature>0&&Number.isFinite(temperature)))return null;
  let x=0,y=0,z=0;
  for(let i=0;i<cie1931Observer.length;i++){
    const [wavelength,xBar,yBar,zBar]=cie1931Observer[i];
    const edge=i===0||i===cie1931Observer.length-1;
    const weight=blackbodyPhysics.spectralExitance(wavelength/1000,temperature)*(edge?.5:1);
    x+=xBar*weight;
    y+=yBar*weight;
    z+=zBar*weight;
  }
  return normalizedXy(x,y,z);
}
const primaries=Object.values(srgbPrimaries);
const planckPoints=Array.from({length:160},(_,i)=>planckChromaticity(250*(20000/250)**(i/159)));
const planckPath=outlinePath(planckPoints);
const gamut=outlinePath(primaries)+' Z';
const safeText=label=>String(label).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

// Extend the triangle only far enough to include the blackbody colours that
// lie beyond it. Every point in this hull is a mixture of visible chromaticities.
function convexHull(points){
  const sorted=[...points].sort(([x,y],[nextX,nextY])=>x-nextX||y-nextY);
  const cross=([x,y],[bx,by],[cx,cy])=>(bx-x)*(cy-y)-(by-y)*(cx-x);
  function boundary(order){
    const result=[];
    for(const xy of order){
      while(result.length>1&&cross(result.at(-2),result.at(-1),xy)<=0)result.pop();
      result.push(xy);
    }
    return result.slice(0,-1);
  }
  return [...boundary(sorted),...boundary(sorted.reverse())];
}

function frame(points){
  const pairs=points.map(project);
  const x=pairs.map(([value])=>value),y=pairs.map(([,value])=>value);
  const minX=Math.min(...x),minY=Math.min(...y);
  return [minX-25,minY-25,Math.max(...x)-minX+52,Math.max(...y)-minY+50]
    .map(value=>value.toFixed(2)).join(' ');
}

const extendedGamut=convexHull([...primaries,...planckPoints]);
const planckField=outlinePath(extendedGamut)+' Z';
const rgbFrame=frame(primaries),planckFrame=frame(extendedGamut);

const styles=`<style>
.cie-chart{margin:0;min-width:0}
.cie-chart svg{display:block;width:100%;height:auto;max-height:none;max-width:420px;margin-inline:auto}
.cie-chart svg .cie-primary-label{font-family:inherit;font-size:14px;font-weight:800;fill:var(--ink,#20352e)}
.cie-chart .cie-marker[visibility=hidden]{pointer-events:none}
</style>`;

const corners=[
  ['R','red',10,-7,'start'],['G','green',0,-8,'middle'],['B','blue',-8,15,'end']
].map(([label,key,dx,dy,anchor])=>{
  const [x,y]=project(srgbPrimaries[key]);
  return `<text x="${x+dx}" y="${y+dy}" text-anchor="${anchor}" class="cie-primary-label" data-cie-primary="${key}">${label}</text>`;
}).join('');

function markerMarkup({key,label,kind,xy}){
  const target=kind==='target';
  const attributes=xy?`transform="translate(${point(xy)})" data-cie-x="${xy[0]}" data-cie-y="${xy[1]}"`:'visibility="hidden"';
  return `<g class="cie-marker" data-cie-marker="${safeText(key)}" ${attributes}>
    <title>${safeText(label)}</title>
    ${target?'<circle r="9" fill="none" stroke="#fff" stroke-width="4"/><circle r="9" fill="none" stroke="#19232e" stroke-width="2"/>':
      '<circle r="5.4" fill="#17212b" stroke="#fff" stroke-width="2.6"/>'}
  </g>`;
}

export function setChromaticityMarker(root,key,xy){
  const marker=root.querySelector(`[data-cie-marker="${key}"]`);
  if(!marker)return;
  if(xy){
    marker.removeAttribute('visibility');
    marker.setAttribute('transform',`translate(${point(xy)})`);
    marker.setAttribute('data-cie-x',xy[0]);
    marker.setAttribute('data-cie-y',xy[1]);
  }else{
    marker.setAttribute('visibility','hidden');
    marker.removeAttribute('data-cie-x');
    marker.removeAttribute('data-cie-y');
  }
}

export function chromaticityFigure({id,planck=false,markers=[]}){
  const description=`Hjørnene i trekanten viser rødt, grønt og blått.${planck?' Linja viser fargen ved ulike temperaturer.':''}`;
  const name=safeText(id);
  const field=planck?planckField:gamut;
  return `${styles}<figure class="cie-chart">
    <svg data-cie-figure="${name}" viewBox="${planck?planckFrame:rgbFrame}" role="img" aria-labelledby="${name}-cie-title" aria-describedby="${name}-cie-description">
      <title id="${name}-cie-title">${planck?'Farger og temperaturlinje':'Fargetrekant for rødt, grønt og blått'}</title>
      <desc id="${name}-cie-description">${description}</desc>
      <defs><clipPath id="${name}-cie-outline"><path d="${field}"/></clipPath></defs>
      <image href="${palette}" x="${left}" y="${bottom-paletteHeight}" width="${paletteWidth}" height="${paletteHeight}" preserveAspectRatio="none" clip-path="url(#${name}-cie-outline)" aria-hidden="true"/>
      ${planck?`<path d="${field}" fill="none" stroke="#1b2933" stroke-opacity=".55" stroke-width="1.2" stroke-linejoin="round"/>`:''}
      <path d="${gamut}" fill="none" stroke="#1b2933" stroke-opacity=".76" stroke-width="1.4" stroke-linejoin="round" data-cie-gamut/>
      ${corners}
      ${planck?`<path d="${planckPath}" fill="none" stroke="#fff9e9" stroke-width="4.3" stroke-linecap="round"/>
        <path d="${planckPath}" fill="none" stroke="#2b2428" stroke-width="1.8" stroke-linecap="round" data-cie-planck-locus/>`:''}
      ${markers.map(markerMarkup).join('')}
    </svg>
  </figure>`;
}
