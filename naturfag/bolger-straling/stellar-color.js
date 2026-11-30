import {blackbodyPhysics} from './blackbody-viewport.js?v=20261129-planck-sammenlikning';

// Analytic fit to the CIE 1931 2° standard observer (Wyman, Sloan and Shirley).
function colorMatching(wavelength) {
  const gaussian = (center,lower,upper) => Math.exp(-.5*((wavelength-center)*(wavelength<center?lower:upper))**2);
  return [
    .362*gaussian(442,.0624,.0374)+1.056*gaussian(599.8,.0264,.0323)-.065*gaussian(501.1,.049,.0382),
    .821*gaussian(568.8,.0213,.0247)+.286*gaussian(530.9,.0613,.0322),
    1.217*gaussian(437,.0845,.0278)+.681*gaussian(459,.0385,.0725)
  ];
}

const observerSamples = Array.from({length:81},(_,index)=>{
  const wavelength = 380+index*5;
  return {wavelength,xyz:colorMatching(wavelength)};
});

export function xyToDisplayRgb(x,y) {
  const z = 1-x-y;
  const linear = [
    3.240454*x-1.537139*y-.498531*z,
    -.969266*x+1.876011*y+.041556*z,
    .055643*x-.204026*y+1.057225*z
  ];
  const strongest = Math.max(...linear);
  return linear.map(value=>{
    const channel = Math.max(0,value/strongest);
    const display = channel<=.0031308?12.92*channel:1.055*channel**(1/2.4)-.055;
    return Math.round(display*255);
  });
}

export function apparentColor(temperature) {
  const xyz = [0,0,0];
  for (const sample of observerSamples) {
    const power = blackbodyPhysics.spectralExitance(sample.wavelength/1000,temperature);
    for (let index=0;index<xyz.length;index++) xyz[index] += power*sample.xyz[index];
  }
  const [x,y,z]=xyz;
  const total=x+y+z;
  return xyToDisplayRgb(x/total,y/total);
}
