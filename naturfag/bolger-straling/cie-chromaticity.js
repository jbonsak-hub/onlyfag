import {blackbodyPhysics} from './blackbody-viewport.js?v=20261130-planck-visning';
import {cie1931Observer} from './cie-1931-observer.js?v=20261130-cieoppgaver';

export const srgbPrimaries=Object.freeze({
  red:Object.freeze([.64,.33]),
  green:Object.freeze([.30,.60]),
  blue:Object.freeze([.15,.06])
});

const d65=[.3127,.3290];
const palette=new URL('./cie-xy-palette.webp',import.meta.url).href;
const width=370,height=386,left=49,bottom=348,unit=366;
const right=left+unit*.8,top=bottom-unit*.9;
const axis=([x,y])=>[left+unit*x,bottom-unit*y];
const point=xy=>axis(xy).map(value=>value.toFixed(2)).join(' ');
const outlinePath=points=>points.map((xy,i)=>(i?'L':'M')+point(xy)).join(' ');
const normalizedXy=(x,y,z)=>{
  const total=x+y+z;
  return total>0?[x/total,y/total]:null;
};

// The published CIE 1931 2° data are sampled every 5 nm in the local table.
export const spectralLocus=cie1931Observer.map(([wavelength,x,y,z])=>[wavelength,...normalizedXy(x,y,z)]);
const spectralBoundary=outlinePath(spectralLocus.map(([,x,y])=>[x,y]))+' Z';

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

export function isInSrgbGamut(xy){
  if(!xy)return false;
  const [a,b,c]=Object.values(srgbPrimaries);
  const side=([x,y],[xx,yy])=>(xx-x)*(xy[1]-y)-(yy-y)*(xy[0]-x);
  return side(a,b)>=-1e-7 && side(b,c)>=-1e-7 && side(c,a)>=-1e-7;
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
const planckPath=outlinePath(Array.from({length:96},(_,i)=>planckChromaticity(1500*(20000/1500)**(i/95))));
const gamut=outlinePath(Object.values(srgbPrimaries))+' Z';
const safeText=label=>String(label).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const numeric=number=>number.toLocaleString('nb-NO',{maximumFractionDigits:1});

const styles=`<style>
.cie-chart{margin:0;min-width:0}
.cie-chart svg{display:block;width:100%;height:auto;max-height:none;max-width:420px;margin-inline:auto}
.cie-chart svg text{font-family:inherit}
.cie-axis-text{fill:var(--muted,#425852);font-size:14px;font-weight:550}
.cie-axis-name{font-size:17px;fill:var(--ink,#20352e);font-weight:700}
.cie-grid{stroke:var(--line,#dce5de);stroke-width:1}
.cie-color-name{font-size:14px;font-weight:780;text-anchor:middle;fill:#1e232a;paint-order:stroke;stroke:#ffffffcc;stroke-width:2.6;stroke-linejoin:round}
.cie-wave-text{font-size:13px;fill:var(--ink,#20352e);paint-order:stroke;stroke:var(--bg,#edf1eb);stroke-width:2.7;stroke-linejoin:round}
.cie-primary-label{font-size:13px;font-weight:800;fill:#17232b;paint-order:stroke;stroke:#fff;stroke-width:2.7;stroke-linejoin:round}
.cie-chart .cie-marker[visibility=hidden]{pointer-events:none}
.cie-key{display:flex;flex-wrap:wrap;gap:2px 11px;align-items:center;justify-content:center;margin:-1px 0 0;font-size:.82rem;color:var(--ink)}
.cie-key span{display:inline-flex;align-items:center;gap:5px}
.cie-key i{display:inline-block;width:16px;border-top:2px solid currentColor}
.cie-key .cie-key-gamut{border-top-style:dashed}
.cie-key .cie-key-white{width:7px;height:7px;border:1px solid currentColor;background:#fff;transform:rotate(45deg);margin-inline:3px}
.cie-chart figcaption{margin:5px 2px 0;color:var(--muted);line-height:1.4;font-size:.77rem;text-align:center}
</style>`;

const gridTicks=[.2,.4,.6,.8];
const grid=gridTicks.map(value=>{
  const [x,y]=axis([value,value]);
  return `<path d="M${x} ${top}V${bottom}M${left} ${y}H${right}" fill="none" class="cie-grid"/>
    <text class="cie-axis-text" x="${x}" y="${bottom+22}" text-anchor="middle">${numeric(value)}</text>
    <text class="cie-axis-text" x="${left-8}" y="${y+5}" text-anchor="end">${numeric(value)}</text>`;
}).join('');
const hueNames=[
  ['Grønt',.146,.719],['Turkis',.097,.45],['Blått',.151,.159],
  ['Fiolett',.288,.085],['Gult',.491,.457],['Rødt',.645,.279]
];
const hueLabels=hueNames.map(([hue,x,y])=>{
  const [sx,sy]=axis([x,y]);
  return `<text x="${sx}" y="${sy}" class="cie-color-name">${hue}</text>`;
}).join('');
const spectralMarkers=[
  [450,15,-9],[490,-10,-11],[500,13,-9],[520,8,-13],[550,13,-4],[580,13,-5],[650,13,-8]
];
const wavelengthLabels=spectralMarkers.map(([w,dx,dy])=>{
  const [x,y]=axis(spectralLocus.find(([nm])=>nm===w).slice(1));
  return `<path d="M${x} ${y}l${dx*.59} ${dy*.59}" stroke="var(--muted,#52685f)" fill="none"/>
    <text x="${x+dx}" y="${y+dy+4}" text-anchor="${dx<0?'end':'start'}" class="cie-wave-text">${w}</text>`;
}).join('');
const dots=[
  ['R',srgbPrimaries.red,10,-3],['G',srgbPrimaries.green,5,-8],['B',srgbPrimaries.blue,7,-6]
].map(([label,xy,dx,dy])=>{
  const [x,y]=axis(xy);
  return `<circle cx="${x}" cy="${y}" r="3.8" fill="#17212b" stroke="#fff" stroke-width="1.5"/>
    <text x="${x+dx}" y="${y+dy}" class="cie-primary-label">${label}</text>`;
}).join('');
const whitePoint=`<path d="M0 -4l4 4 -4 4 -4 -4Z" transform="translate(${point(d65)})" fill="#fff" stroke="#1b2732" stroke-width="1.3" data-cie-white-point><title>D65, sRGB-hvitpunktet</title></path>`;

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
  const description=`Den buede grensa viser fargene til lys med én bølgelengde, med bølgelengdene angitt i nanometer. Inne i den stiplede trekanten ligger fargene i sRGB. Diamanten viser sRGB-hvitpunktet.${planck?' Den heltrukne linja viser fargen til en ideell varmekilde ved ulike temperaturer.':''}`;
  const name=safeText(id);
  return `${styles}<figure class="cie-chart">
    <svg data-cie-figure="${name}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${name}-cie-title" aria-describedby="${name}-cie-description">
      <title id="${name}-cie-title">Synlige farger i CIE 1931-diagrammet</title>
      <desc id="${name}-cie-description">${description}</desc>
      <defs><clipPath id="${name}-cie-outline"><path d="${spectralBoundary}"/></clipPath></defs>
      ${grid}
      <path d="M${left} ${top}V${bottom}H${right}" fill="none" stroke="var(--muted,#50665b)" stroke-width="1.4"/>
      <text y="${top+7}" x="${left-8}" class="cie-axis-name" text-anchor="end">y</text>
      <text y="${bottom+23}" x="${right+17}" class="cie-axis-name">x</text>
      <text y="${bottom+22}" x="${left-5}" text-anchor="end" class="cie-axis-text">0</text>
      <image href="${palette}" x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" preserveAspectRatio="none" clip-path="url(#${name}-cie-outline)" aria-hidden="true"/>
      <path d="${spectralBoundary}" fill="none" stroke="var(--muted,#43564f)" stroke-width="1.25" data-cie-spectral-locus/>
      ${hueLabels}
      ${wavelengthLabels}
      <path d="${gamut}" fill="none" stroke="#fff9" stroke-width="3.7"/>
      <path d="${gamut}" fill="none" stroke="#282936" stroke-width="1.7" stroke-dasharray="5 4" data-cie-gamut/>
      ${dots}
      ${whitePoint}
      ${planck?`<path d="${planckPath}" fill="none" stroke="#fffaca" stroke-width="4.2" stroke-linecap="round"/>
        <path d="${planckPath}" fill="none" stroke="#33252b" stroke-width="1.8" stroke-linecap="round" data-cie-planck-locus/>`:''}
      ${markers.map(markerMarkup).join('')}
    </svg>
    <div class="cie-key" aria-hidden="true">
      <span><i class="cie-key-gamut"></i>sRGB</span><span><i class="cie-key-white"></i>Hvitpunkt</span>
      ${planck?'<span><i></i>Temperaturlinja</span>':''}
    </div>
    <figcaption>Fargene utenfor trekanten er tilnærmet på skjermen.
      <a href="https://doi.org/10.25039/CIE.DS.xvudnb9b" target="_blank" rel="noopener">CIE 1931-data</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.
    </figcaption>
  </figure>`;
}
