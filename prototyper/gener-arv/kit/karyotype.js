// The 23 pairs, drawn with measured lengths and places for the centromere. The bands are only an example.
import {chromatid,mix,mother,father,seeded,label,dark,light} from './paint.js?v=20261230-ga1';
const sizes=[248,242,198,190,181,171,159,145,138,133,135,133,114,107,102,90,83,80,59,64,47,51],waists=[.5,.39,.46,.26,.27,.36,.38,.31,.35,.3,.4,.27,.17,.17,.19,.41,.3,.23,.45,.44,.28,.29];
export const chromosomeData={X:{size:156,waist:.39,seed:77},Y:{size:57,waist:.22,seed:91}};
sizes.forEach((size,i)=>{chromosomeData[i+1]={size,waist:waists[i],seed:i+3};});
const bandsOf=(id,color)=>{
  const {size,seed,waist}=chromosomeData[id],r=seeded(seed*17),out=[];let at=.05;
  while (at<.96) {const wide=(4+r()*13)/size;at+=wide/2+(5+r()*11)/size;if (at<.95&&Math.abs(at-waist)>.045) out.push([at,Math.min(wide,.09),mix(color,'#0c1d2a',.42+r()*.3)]);at+=wide/2;}
  return out;
};
export function drawSingle(c,id,x,y,unit,{color=mother,width=.095,angle=0,alpha=1,bend=0}={}) {
  const {size,waist}=chromosomeData[id],len=size*unit;chromatid(c,x,y,len,248*unit*width,{parts:[[0,1,color]],waist,bands:bandsOf(id,color),angle,alpha,bend});return len;
}
export const rows=[[1,2,3,4,5],[6,7,8,9,10,11,12],[13,14,15,16,17,18],[19,20,21,22,'sex']];
export const lengthOf=(id,unit)=>chromosomeData[id].size*unit;
// The place of every pair on the stage: {id: [x, y, unit]}.
export function layout(w,h,{top=16,bottom=6}={}) {
  const small=w<520,out={},heights=[248,171,114,156],gap=small?21:32,free=h-top-bottom-4*gap,unit=Math.min(free/heights.reduce((a,b)=>a+b),w/900),spare=(free-unit*heights.reduce((a,b)=>a+b))/4;let y=top;
  rows.forEach((row,k)=>{const tall=heights[k]*unit;row.forEach((id,i)=>{out[id]=[w*(i+.5)/row.length,y+tall,unit,w/row.length];});y+=tall+gap+spare;});
  return out;
}
export const partner=(id,side,sex)=>id==='sex'?side?sex:'X':id;
// One half of a pair. side 0 is from the mother and 1 from the father.
export function drawHalf(c,id,side,place,{sex='Y',color,alpha=1,dx=0,dy=0}={}) {
  const [x,y,unit]=place,real=partner(id,side,sex),tall=chromosomeData[real].size*unit,off=248*unit*.075;
  drawSingle(c,real,x+(side?off:-off)+dx,y-tall/2+dy,unit,{color:color??(side?father:mother),alpha});
}
