// Where the parts are in the pictures of the cells, as parts of the width and height.
export const cellShape={animal:694/894,plant:731/915,bacterium:362/873};
export const parts={
  animal:{kjerne:[[.575,.45,.15]],mito:[[.387,.175,.08],[.255,.335,.1],[.125,.52,.09],[.83,.41,.1],[.41,.86,.09]],er:[[.55,.69,.12]],golgi:[[.28,.66,.075]]},
  plant:{kjerne:[[.815,.32,.095]],vakuole:[[.45,.53,.22]],kloroplast:[[.28,.21,.07],[.5,.195,.07],[.12,.43,.07],[.16,.8,.07],[.475,.855,.065],[.67,.855,.065],[.885,.59,.065]],mito:[[.655,.19,.07],[.12,.62,.065],[.33,.855,.06],[.84,.795,.065]]},
  bacterium:{dna:[[.42,.5,.2]],plasmid:[[.675,.35,.05],[.14,.7,.04]]}
};
// The largest box with the shape of the picture inside a frame.
export function fit(name,x,y,w,h) {const k=cellShape[name],width=Math.min(w,h/k);return [x+(w-width)/2,y+(h-width*k)/2,width,width*k];}
