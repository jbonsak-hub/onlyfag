// Shared parts for the lesson about the electromagnetic spectrum.
import {clamp,lerp} from '../nucleon-engine.js?v=20261230-un1';
export const lightSpeed=299792458;
// From long to short waves. `from` and `to` are wavelengths in metres.
export const bands=[
  {id:'radio',name:'Radiobølger',from:1e3,to:.3,color:'#7aa7c7'},
  {id:'mikro',name:'Mikrobølger',from:.3,to:1e-3,color:'#4fb3a5'},
  {id:'ir',name:'Infrarød stråling',from:1e-3,to:780e-9,color:'#d9644a'},
  {id:'synlig',name:'Synlig lys',from:780e-9,to:380e-9,color:'#f2f2f2'},
  {id:'uv',name:'Ultrafiolett stråling',from:380e-9,to:10e-9,color:'#8f63d6'},
  {id:'rontgen',name:'Røntgenstråling',from:10e-9,to:10e-12,color:'#7f9bd8'},
  {id:'gamma',name:'Gammastråling',from:10e-12,to:1e-14,color:'#b1c94e'}
];
export const bandAt=length=>bands.find(b=>length>b.to)??bands.at(-1);
// Colour of a warm surface in a thermal camera, from cold to hot.
const steps=[[8,[10,8,40]],[18,[48,18,104]],[25,[128,28,122]],[31,[206,58,78]],[37,[246,128,44]],[48,[255,206,74]],[70,[255,252,226]]];
export function heat(t) {
  let i=1;while (i<steps.length-1&&t>steps[i][0]) i++;
  const [[a,p],[b,q]]=[steps[i-1],steps[i]],u=clamp((t-a)/(b-a));return `rgb(${p.map((v,k)=>Math.round(lerp(v,q[k],u))).join()})`;
}
export const rainbow=['#6a1fb5','#3b3fe0','#1c8df0','#13c3a5','#3fc33a','#d6dc28','#f6a11c','#e8432b','#9c1414'];
export function rainbowFill(c,x0,x1) {const g=c.createLinearGradient(x0,0,x1,0);rainbow.slice().reverse().forEach((color,i)=>g.addColorStop(i/(rainbow.length-1),color));return g;}
// The spectrum as a strip from long to short waves, on a scale with powers of ten.
export const place=length=>clamp((3-Math.log10(length))/17);
export const lengthAt=u=>10**(3-17*u);
export function spectrumStrip(c,x,y,w,h,{active}={}) {
  c.save();c.beginPath();c.roundRect(x,y,w,h,h/2);c.clip();
  for (const b of bands) {const a=x+place(b.from)*w,e=x+place(b.to)*w;c.globalAlpha=active&&active!==b.id?.42:1;c.fillStyle=b.id==='synlig'?rainbowFill(c,a-3,e+3):b.color;c.fillRect(a-(b.id==='synlig'?3:0),y,e-a+(b.id==='synlig'?6:.6),h);}
  c.restore();
}
