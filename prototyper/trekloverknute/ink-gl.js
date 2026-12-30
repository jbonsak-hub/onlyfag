import { steps, coreLines, lineCount } from '../../assets/matematikk/vektorfelt/geometry.js';

const vertexSource = `
attribute vec3 aPosition;
attribute vec2 aUV, aSurface, aExtrude;
attribute vec3 aInk;
attribute vec4 aFlow, aStain;
uniform vec2 uSize;
uniform float uUnit, uDpr, uWisp;
varying vec2 vUV, vSurface;
varying vec3 vInk;
varying vec4 vFlow, vStain;
varying float vNear;
void main(){
  // The outer ribbons include a transparent margin for the feathered stroke and arrow tips.
  float margin = 2.55 * uUnit + 1.0/uDpr;
  vec2 p = aPosition.xy + aExtrude * margin * uWisp;
  gl_Position = vec4(p/uSize * vec2(2.,-2.) + vec2(-1.,1.), -.25*aPosition.z, 1.);
  vUV = aUV;
  vSurface = vec2(aSurface.x, mix(aSurface.y, aSurface.y*margin*uDpr, uWisp));
  vInk = aInk;
  vFlow = aFlow;
  vStain = aStain;
  vNear = smoothstep(-1.35,1.15,aPosition.z);
}`;

const fragmentSource = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform float uUnit, uDpr, uDark, uTime, uTempo, uWisp;
uniform vec3 uPaper;
varying vec2 vUV, vSurface;
varying vec3 vInk;
varying vec4 vFlow, vStain; // flow: volume coordinate, local pace, shadow, swelling
varying float vNear;

// Distances in physical pixels. Both wings and the shaft share the tip's direction.
// The shaft grows with the speed, as arrows do in a vector field.
float arrowInk(float back, float across, float size, float reach){
  float side = abs(across);
  float point = min((.37*back-side)*.94, .74*size + .70*side - back);
  float shaft = min(min(back-.48*size, size*reach-back), max(.50, .078*size)-side);
  return smoothstep(-.68,.68,max(point,shaft));
}
void main(){
  vec2 ds = vec2(dFdx(vUV.x),dFdy(vUV.x));
  vec2 dj = vec2(dFdx(vUV.y),dFdy(vUV.y));
  vec2 dq = vec2(dFdx(vFlow.x),dFdy(vFlow.x));
  float front = smoothstep(-.12,.90,vSurface.x);
  float pixelUnit = uUnit*uDpr;
  // Colour carried by the current tints both the wash and the lines.
  float stain = clamp(vStain.a,0.,1.);
  vec3 ink = mix(vInk,vStain.rgb/max(vStain.a,.001),min(1.,stain*1.6));
  float tempo = abs(uTempo)*vFlow.y;
  float heading = uTempo<0. ? -1. : 1.;
  float grown = smoothstep(.06,.55,tempo);
  float reach = min(1.05+.87*tempo, 1.92+1.35*log2(max(1.,tempo)));
  if(uWisp>.5){
    float offset = vSurface.y;
    float width = (.62+.75*stain)*pixelUnit;
    float line = clamp(.5*width+.5-abs(offset),0.,1.);
    float phase = mod(vUV.y*5.71+uTime,42.);
    float back = heading*(mod(phase-vFlow.x+21.,42.)-21.) / max(length(dq),.0001);
    float head = arrowInk(back,offset,5.15*pixelUnit*grown,reach);
    float alpha = max(line*(.32+.21*front+.30*stain),head*grown*(.55+.20*front));
    alpha *= .62+.38*vNear;
    gl_FragColor = vec4(ink*alpha,alpha);
    return;
  }

  // The coordinates are continuous around the entire tube. Surface pigment,
  // streamlines and arrowheads therefore share exactly the same depth sample.
  float shadow = clamp(vFlow.z,0.,1.);
  float light = smoothstep(-.72,.90,vSurface.y)*(1.-.62*shadow);
  float sheen = smoothstep(.38,.86,light);
  float gleam = smoothstep(.905,.985,vSurface.y)*(1.-shadow);
  float dye = mix(.40-.255*light+.13*shadow,(.13+.275*light)*(1.-.30*shadow),uDark);
  dye += stain*mix(.40,.42,uDark)*(.55+.45*light);
  dye *= mix(1.,.74+.26*vNear,uDark);
  vec3 wash = mix(uPaper,ink,dye);
  wash = mix(wash,mix(ink,vec3(1.),.75),sheen*mix(.085,.11,uDark)+gleam*mix(.26,.13,uDark));

  float spacing = 1./max(length(dj),.0001);
  float ring = floor(vUV.y+.5);
  float offset = (vUV.y-ring)*spacing;
  // Engraved lines swell on the shaded side and thin out towards the light.
  float weight = mix(1.-light,light,uDark);
  float width = (.52+.26*front+.52*weight+.45*stain)*pixelUnit;
  float line = clamp(.5*width+.5-abs(offset),0.,1.);
  // At a grazing angle several lines project into one pixel. Integrate their
  // remaining tint instead of flickering between fully black and empty pixels.
  float resolved = smoothstep(.95,2.45,spacing/max(1.,width));
  line = mix(.15*min(1.,width/spacing),line,resolved);
  float density = line*(.47+.38*front+.10*weight);

  // Fine diagonal strokes cross the lines: in the shadow on light paper, and
  // on the lit ridge when the ink itself is light.
  float slant = vUV.x*2.-vUV.y;
  float slantPitch = 1./max(length(2.*ds-dj),.0001);
  float slantOffset = abs(slant-floor(slant+.5))*slantPitch;
  float tone = mix(max(shadow*1.05,.52*(1.-smoothstep(.02,.30,light))),.60*smoothstep(.72,1.,light),uDark)*smoothstep(-.02,.42,front);
  float slantWidth = tone*1.05*pixelUnit;
  float hatch = clamp(.5*slantWidth+.5-slantOffset,0.,1.)*smoothstep(.04,.30,tone);
  hatch *= smoothstep(2.2,4.2,slantPitch/pixelUnit);
  density = max(density,hatch*mix(.62,.40,uDark));

  // Twelve transverse parameter curves close on the tube. Every fourth cut
  // marks the next third of the knot. They recede gently towards the silhouette.
  float sectionStep = ${(steps/12).toFixed(1)};
  float section = floor((vUV.x-5.)/sectionStep+.5);
  float sectionDistance = abs(vUV.x-5.-section*sectionStep)/max(length(ds),.0001);
  float principal = 1.-step(.5,mod(section,4.));
  float sectionWidth = mix(.70,1.02,principal)*pixelUnit;
  float transverse = clamp(.5*sectionWidth+.5-sectionDistance,0.,1.);
  density = max(density,transverse*mix(.36,.59,principal)*smoothstep(-.04,.69,vSurface.x));

  vec2 normal = dj*spacing, tangent = vec2(normal.y,-normal.x);
  float perPixel = abs(dot(dq,tangent));
  float onLine = vFlow.x - dot(dq,normal)*offset;
  float phase = mod(mod(ring,${coreLines.toFixed(1)})*5.71+uTime,21.);
  float back = heading*(mod(phase-onLine+10.5,21.)-10.5) / max(perPixel,.0001);
  float head = arrowInk(back,offset,7.8*pixelUnit*grown,reach);
  float room = smoothstep(1.8,4.8,spacing/pixelUnit)*grown;
  if(mod(ring,2.)<.5) density = max(density,head*room*(.80+.20*front));
  density *= .80+.20*vNear;
  // Along the outline the far side of the tube fades into the paper.
  float rim = smoothstep(.0,.20,vSurface.x);
  density = max(density,(1.-rim)*mix(.34,.22,uDark)*(.6+.4*vNear));
  gl_FragColor = vec4(mix(wash,ink,density),1.);
}`;

const floatsPerVertex = 20; // projected position, parameter, facing/light, ink, ribbon offset, current, carried colour
const outerLines = lineCount-coreLines;

function gridIndices(rows, segments, base = 0) {
  const indices = new Uint16Array(rows*segments*6);
  for (let row=0, k=0; row<rows; row++) {
    for (let j=0; j<segments; j++) {
      const a=base+row*(segments+1)+j, b=a+segments+1;
      indices[k++]=a; indices[k++]=b; indices[k++]=b+1;
      indices[k++]=a; indices[k++]=b+1; indices[k++]=a+1;
    }
  }
  return indices;
}
const tubeTopology = gridIndices(steps,coreLines);
const ribbonTopology = new Uint16Array(steps*outerLines*6);
for (let j=0; j<outerLines; j++) ribbonTopology.set(gridIndices(steps,1,j*(steps+1)*2),j*steps*6);

function makeProgram(gl) {
  const program = gl.createProgram();
  const shaders = [];
  try {
    for (const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]) {
      const shader = gl.createShader(type);
      shaders.push(shader); gl.shaderSource(shader,source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    return program;
  } catch(error) {
    gl.deleteProgram(program); throw error;
  } finally { for (const shader of shaders) gl.deleteShader(shader); }
}

function fillVertices(batch, ribbons, state, refreshInk) {
  const {px,py,depth,facing,shade,flow,inks,scale:zScale}=state, data=batch.data;
  const strands = ribbons ? outerLines : coreLines;
  for (let s=0; s<=steps; s++) {
    const row = (s%steps)*lineCount, prev = ((s+steps-1)%steps)*lineCount, next = ((s+1)%steps)*lineCount;
    const rgb = inks[s%steps].rgb, pace = flow.pace[s%steps], swell = flow.swell[s%steps];
    for (let lane=0; lane<(ribbons ? strands : strands+1); lane++) {
      const j = ribbons ? coreLines+lane : lane%coreLines, i = row+j;
      const tx = px[next+j]-px[prev+j], ty = py[next+j]-py[prev+j];
      let normalX=0, normalY=0, light=0;
      if (ribbons) {
        const length = Math.hypot(tx,ty) || 1;
        normalX=-ty/length; normalY=tx/length;
      } else {
        const left=row+(j+coreLines-1)%coreLines, right=row+(j+1)%coreLines;
        const bx=px[right]-px[left], by=py[right]-py[left], bz=(depth[right]-depth[left])*zScale;
        const tz=(depth[next+j]-depth[prev+j])*zScale;
        const nx=ty*bz-tz*by, ny=tz*bx-tx*bz, nz=tx*by-ty*bx;
        const length=Math.sqrt(nx*nx+ny*ny+nz*nz) || 1;
        light=(-.42*nx-.46*ny)/length+.77*facing[i];
      }
      const vertex = ribbons ? (lane*(steps+1)+s)*2 : s*(coreLines+1)+lane;
      for (let k=0; k<(ribbons ? 2 : 1); k++) {
        const a=(vertex+k)*floatsPerVertex, side=k*2-1;
        data[a]=px[i]; data[a+1]=py[i]; data[a+2]=depth[i];
        data[a+5]=facing[i]; data[a+6]=ribbons ? side : light;
        data[a+13]=pace; data[a+14]=ribbons ? 0 : shade[i]; data[a+15]=swell;
        for (let c=0;c<3;c++) data[a+16+c]=flow.stain[4*i+c]/255;
        data[a+19]=flow.stain[4*i+3];
        if (refreshInk) {
          data[a+3]=s; data[a+4]=lane; data[a+12]=flow.q[s];
          data[a+7]=rgb[0]/255; data[a+8]=rgb[1]/255; data[a+9]=rgb[2]/255;
        }
        if(ribbons){data[a+10]=normalX*side;data[a+11]=normalY*side;}
      }
    }
  }
}

export function createInkRenderer(canvas, onRestore) {
  let gl;
  try {
    gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      depth: true,
      stencil: false,
      failIfMajorPerformanceCaveat: true,
      premultipliedAlpha: true,
      powerPreference: 'low-power'
    });
  } catch {
    return null;
  }
  if (!gl) return null;

  function releaseContext() {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }

  // Some browsers grant the caveat-checked context on a software renderer.
  // Keep the regular Canvas renderer for those devices.
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  if (/swiftshader|llvmpipe|softpipe|lavapipe|software rasterizer|microsoft basic render driver/i.test(renderer)) {
    return releaseContext();
  }

  let program, attributes, uniforms, tube, ribbons, previousInk, last;
  let lost = false;
  function makeBatch(vertices, indices) {
    const buffer = gl.createBuffer();
    const elements = gl.createBuffer();
    const data = new Float32Array(vertices * floatsPerVertex);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    return { buffer, elements, data, count: indices.length };
  }

  function initialize() {
    if (!gl.getExtension('OES_standard_derivatives') || !gl.getContextAttributes()?.depth) return false;
    program = makeProgram(gl);
    const layout = [['aPosition', 3, 0], ['aUV', 2, 3], ['aSurface', 2, 5], ['aInk', 3, 7], ['aExtrude', 2, 10], ['aFlow', 4, 12], ['aStain', 4, 16]];
    attributes = layout.map(([name, size, offset]) => [gl.getAttribLocation(program, name), size, offset * 4]);
    uniforms = {};
    for (const name of ['uSize', 'uUnit', 'uDpr', 'uDark', 'uWisp', 'uPaper', 'uTime', 'uTempo']) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    tube = makeBatch((steps + 1) * (coreLines + 1), tubeTopology);
    ribbons = makeBatch((steps + 1) * outerLines * 2, ribbonTopology);
    previousInk = null;
    return true;
  }

  function renderBatch(batch) {
    gl.bindBuffer(gl.ARRAY_BUFFER, batch.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, batch.data);
    for (const [index, size, offset] of attributes) {
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index, size, gl.FLOAT, false, floatsPerVertex * 4, offset);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, batch.elements);
    gl.drawElements(gl.TRIANGLES, batch.count, gl.UNSIGNED_SHORT, 0);
  }

  function draw(state) {
    last = state;
    if (lost || !state.width || !state.height || gl.isContextLost()) return;
    const { width, height, inks, unit, dark, flow } = state;
    const changed = previousInk !== inks;
    fillVertices(tube, false, state, changed);
    fillVertices(ribbons, true, state, changed);
    previousInk = inks;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(uniforms.uSize, width, height);
    gl.uniform1f(uniforms.uDpr, canvas.width / width);
    gl.uniform1f(uniforms.uUnit, unit);
    gl.uniform1f(uniforms.uDark, dark ? 1 : 0);
    gl.uniform1f(uniforms.uTime, flow.offset);
    gl.uniform1f(uniforms.uTempo, flow.tempo);
    if (dark) gl.uniform3f(uniforms.uPaper, 20/255, 25/255, 30/255);
    else gl.uniform3f(uniforms.uPaper, 233/255, 237/255, 230/255);
    gl.uniform1f(uniforms.uWisp, 0);
    renderBatch(tube);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.uniform1f(uniforms.uWisp, 1);
    renderBatch(ribbons);
  }

  function onLost(event) {
    event.preventDefault();
    lost = true;
  }

  function onRestored() {
    try { lost = !initialize(); }
    catch { lost = true; }
    if (!lost && last) draw(last);
    if (!lost && onRestore) onRestore();
  }

  function destroy() {
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onRestored);
    if (!lost) {
      for (const batch of [tube, ribbons]) {
        gl.deleteBuffer(batch.buffer);
        gl.deleteBuffer(batch.elements);
      }
      gl.deleteProgram(program);
    }
    lost = true;
    last = null;
  }

  try {
    if (!initialize()) return releaseContext();
  } catch (error) {
    console.warn('WebGL-vektorfelt:', error.message);
    return releaseContext();
  }
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  return { draw, destroy };
}
