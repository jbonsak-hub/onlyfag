// A weak signal and noise that is always there. The bits are read the way a
// receiver does it: by comparing the signal with the carrier in each field.
import {seeded} from '../nucleon-engine.js?v=20261230-bf1';
import {carrier,lowBit} from './radio-kit.js?v=20261230-bf1';
const samples=60;
export function makeNoise(n,seed,level=.13) {
  const random=seeded(seed),count=n*samples,raw=Float32Array.from({length:count+4},()=>(random()+random()+random()-1.5)*2.2*level);
  return u=>{const k=Math.max(0,Math.min(n-.001,u))*samples,i=Math.floor(k),a=raw[i],b=raw[i+1];return a+(b-a)*(k-i);};
}
// How large the signal is, compared with one kilometre from the mast.
export const gain=km=>1/km;
export function receive(bits,noise,size) {
  const shape=carrier(bits),limit=(1+lowBit)/2*size;
  return [...bits].map((_,i)=>{let sum=0;for (let k=0;k<samples;k++) {const u=i+(k+.5)/samples;sum+=(shape(u)*size+noise(u))*Math.sin((u-i)*6*Math.PI);}return sum*2/samples>limit?'1':'0';}).join('');
}
export const majority=rows=>[...rows[0]].map((_,i)=>rows.filter(r=>r[i]==='1').length*2>rows.length?'1':'0').join('');
