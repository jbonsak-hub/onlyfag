import {planckChromaticity} from './cie-chromaticity.js?v=20261209-varme-stjerner';

// Normalize the strongest linear sRGB channel, then apply display exposure
// before encoding. This keeps the chromaticity aligned with the CIE diagram.
export function xyToDisplayRgb(x,y,intensity=1) {
  const z = 1-x-y;
  const linear = [
    3.240454*x-1.537139*y-.498531*z,
    -.969266*x+1.876011*y+.041556*z,
    .055643*x-.204026*y+1.057225*z
  ];
  const strongest = Math.max(...linear);
  return linear.map(value=>{
    const channel = Math.max(0,value/strongest)*intensity;
    const display = channel<=.0031308?12.92*channel:1.055*channel**(1/2.4)-.055;
    return Math.round(display*255);
  });
}

export function apparentColor(temperature,intensity=1) {
  const xy = planckChromaticity(temperature);
  return xy ? xyToDisplayRgb(...xy,intensity) : [0,0,0];
}
