import { values, moons } from './sculpture.js';
import { lanes, sectors, innermost, outermost, amplitude } from './field.js';

const vertex = `
precision highp float;
attribute vec4 point;
attribute vec3 ink;
attribute vec3 grain; // size, brightness, own phase
uniform mat3 camera;
uniform vec3 light;
uniform vec2 view, shepherds;
uniform float scale, dpr, reach, time;
uniform mediump float mode;
uniform vec4 moon[${moons.length}];
uniform vec4 storm[4]; // longitude, latitude, radius, strength
uniform sampler2D bends, wakes;
varying lowp vec4 tint;
const float pi = 3.14159265, tau = 6.2831853;

float orbit(float r){ return .235*pow(1.23/r,1.5); }
float wind(float latitude){ return .118*(1.+.13*exp(-latitude*latitude/.09)+.035*cos(latitude*9.)); }
vec3 trace(float row, float own, float r){
  float near = ${innermost.toFixed(2)}+(row+.5)*${((outermost-innermost)/lanes).toFixed(8)};
  vec3 t = texture2D(wakes,vec2((own+(orbit(r)-orbit(near))*time)/tau,(row+.5)/${lanes.toFixed(1)})).rgb;
  return vec3((t.rg*255.-128.)/127.,t.b);
}
float turn(float angle){ return mod(angle+pi,tau)-pi; }
// How much light each ring stops.
float opacity(float r){
  float c = smoothstep(1.21,1.26,r)*(1.-smoothstep(1.51,1.54,r));
  float b = smoothstep(1.51,1.55,r)*(1.-smoothstep(1.935,1.955,r));
  float a = smoothstep(2.00,2.02,r)*(1.-smoothstep(2.28,2.30,r));
  return .26*c+.92*b+.62*a;
}
void main(){
  float kind = point.w, glow = 0., crowd = 0., visible = 1., glint = 0.;
  vec3 pole = camera[1], q, p, col = ink;
  vec2 center = view*.5, pixel;

  if(kind>2.5){
    // Stars: so far away that only the turning of the view moves them.
    vec3 far = camera*vec3(cos(point.x)*cos(point.y),sin(point.x),cos(point.x)*sin(point.y));
    pixel = center+vec2(far.x,-far.y)/max(.05,-far.z)*.60*max(view.x,view.y);
    vec2 at = vec2(pixel.x-center.x,center.y-pixel.y)/scale;
    float away = abs(pole.z)<.02 ? 9. : length(vec3(at,-dot(at,pole.xy)/pole.z));
    visible = step(far.z,-.12)*smoothstep(.985,1.02,length(at))*(1.-opacity(away));
    visible *= .80+.20*sin(time*(.7+grain.z)+grain.z*50.);
  }else{
    if(kind>1.5){
      vec4 body = moon[int(point.z+.5)];
      vec3 n = vec3(cos(point.x)*cos(point.y),sin(point.x),cos(point.x)*sin(point.y));
      p = camera*(body.xyz+n*body.w);
      vec3 facing = camera*n;
      float sun = dot(facing,light), behind = -dot(p,light);
      float shadow = behind>0. ? smoothstep(.95,1.02,length(p+behind*light)) : 1.;
      col = ink*(.16+1.05*pow(max(0.,sun),.7)*shadow);
      visible = smoothstep(-.05,.10,facing.z);
      if(p.z<0.) visible *= smoothstep(.97,1.01,length(p.xy));
    }else if(kind>.5){
      float r = point.x, own = point.y, angle = own+mod(time*orbit(r),tau);
      // The lasting trace of a touch, stored in orbit coordinates.
      if(r<${outermost.toFixed(2)}){
        // Every row of the texture keeps the pace of its own orbit. Look each one up where this grain is now.
        float row = (r-${innermost.toFixed(2)})/${((outermost-innermost)/lanes).toFixed(8)}-.5, first = floor(row), part = row-first;
        vec3 a = trace(first-1.,own,r), b = trace(first,own,r), c = trace(first+1.,own,r), d = trace(first+2.,own,r), wake = mix(b,c,part);
        vec2 swing = wake.rg*${amplitude.toFixed(3)};
        // Where the orbits crowd together the ring is dense and bright, as in a real density wave.
        crowd = (mix(a.r,b.r,part)-mix(c.r,d.r,part))*${(amplitude/(2*(outermost-innermost)/lanes)).toFixed(4)};
        r += swing.x; angle += 2.*swing.y/r; glow = wake.b;
      }
      // Two small moons tug at the narrow F ring as they pass.
      if(abs(point.x-2.352)<.02) for(int i=0;i<2;i++){
        float ahead = turn(angle-(i==0?shepherds.x:shepherds.y)), side = i==0 ? 1. : -1.;
        float trail = side*ahead<0. ? 0. : side*ahead;
        r += side*(-.030*exp(-ahead*ahead/.006)+(trail>0.?.021*sin(trail*21.)*exp(-trail*1.5):0.));
      }
      q = vec3(r*cos(angle),point.z,r*sin(angle));
      p = camera*q;
      float dist = length(p.xy);
      visible = p.z<0. ? smoothstep(.96,1.01,dist) : 1.;
      float behind = -dot(p,light);
      float shadow = behind>0. ? smoothstep(.93,1.04,length(p+behind*light)) : 1.;
      // From the shaded side only the light that seeps through the rings remains.
      float lit = smoothstep(-.05,.07,pole.z*sign(dot(light,pole)));
      float through = 1.-opacity(point.x);
      float intensity = (.13+1.17*shadow)*mix(.10+.62*through,1.,lit);
      intensity *= .93+.14*grain.y;
      col = ink*intensity+vec3(.022,.027,.045)*(1.-shadow);
      // Against the light the finest dust shines brightest.
      col += ink*shadow*pow(max(0.,-light.z),2.)*(.24+2.0*through*through);
      glint = step(.78,grain.y)*pow(.5+.5*sin(time*(.9+2.6*fract(grain.z*7.3))+grain.z*41.),30.)*shadow*lit;
      col += vec3(1.,.95,.86)*glint*.8+vec3(.13,.09,.05)*glow*shadow;
      col *= clamp(1.+.95*crowd,.30,2.1);
    }else{
      float lat = point.x, lon = point.y+mod(time*wind(point.z),tau), white = 0.;
      for(int i=0;i<4;i++){
        // A storm winds the cloud bands up around its eye.
        vec4 s = storm[i];
        if(s.w<=0.) continue;
        float wide = max(.2,cos(s.y));
        vec2 d = vec2(turn(lon-s.x)*wide,lat-s.y);
        float near = exp(-dot(d,d)/(s.z*s.z)), a = 3.4*s.w*near*near;
        d = mat2(cos(a),sin(a),-sin(a),cos(a))*d*(1.-.22*s.w*near);
        lon = s.x+d.x/wide; lat = s.y+d.y;
        white = max(white,s.w*smoothstep(.22,.95,near));
      }
      // The jet stream around the north pole runs in a hexagon.
      float c = pi*.5-lat;
      if(c<.55){
        float side = mod(lon-time*.045,pi/3.)-pi/6.;
        float k = exp(-pow((c-.235)/.115,2.));
        c *= 1.+k*1.15*(cos(pi/6.)/cos(side)/.945-1.);
        col *= 1.+.30*exp(-pow((point.x-1.335)/.022,2.))-.22*exp(-pow((point.x-1.375)/.03,2.));
        lat = pi*.5-c;
      }
      q = vec3(cos(lat)*cos(lon),sin(lat)*.943,cos(lat)*sin(lon));
      p = camera*q;
      vec3 normal = normalize(p);
      float sun = dot(normal,light);
      visible = smoothstep(-.055,.055,normal.z);
      float intensity = .20+1.18*pow(max(0.,sun),.62);
      float t = -dot(p,pole)/dot(light,pole);
      float shadow = t>0. && sun>0. ? opacity(length(p+t*light)) : 0.;
      col = mix(col,vec3(1.,.97,.90),.75*white);
      col = mix(col,vec3(.44,.55,.76),.36*(1.-smoothstep(-.05,.55,sun)))*intensity*(1.-.72*shadow);
      float rim = 1.-max(0.,normal.z);
      col += vec3(.16,.103,.061)*rim*rim*rim*smoothstep(-.6,.2,sun);
      col += vec3(1.35,1.,.66)*pow(rim,4.)*max(0.,-light.z)*smoothstep(-.45,.05,sun);
      col += vec3(.135,.085,.036)*smoothstep(.37,.94,sun)*smoothstep(.13,.91,grain.y)+vec3(.12)*white*max(0.,sun);
    }
    pixel = center+vec2(p.x,-p.y)*scale/(1.-p.z*.047);
  }

  vec2 offset = (texture2D(bends,pixel/view).rg*255.-128.)*(reach/127.);
  float strain = clamp(length(offset)/48.,0.,1.), individuality = .61+.73*grain.y;
  pixel += offset*individuality+vec2(-offset.y,offset.x)*(.22*(grain.y-.5));
  col = mix(col,vec3(1.,.84,.63),strain*(.31+.30*grain.y));
  col += vec3(.14,.085,.05)*strain;
  gl_Position = vec4(pixel/view*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  float diameter = max(1.26,(grain.x*.97+.46)*pow(scale/140.,.40)*1.18)*(1.+.75*glint);
  gl_PointSize = diameter*dpr*(1.+strain*.40)*2.48;
  tint = vec4(col,visible*(.82+.18*grain.y)*(mode<.5?1.:.37));
}`;
const fragment = `
precision mediump float;
uniform float mode;
varying lowp vec4 tint;
void main(){
  float alpha = tint.a;
  if(mode<.5){
    float r = 2.*length(gl_PointCoord-.5);
    float core = 1.-smoothstep(.62,1.,r*2.48);
    float glow = .12*(1.-smoothstep(0.,1.,r));
    alpha *= core+(1.-core)*glow;
  }
  if(alpha<.01) discard;
  gl_FragColor = vec4(tint.rgb,alpha);
}`;

export function gpuRenderer(canvas, sculpture, field, wakes) {
  const gl = canvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: true, depth: false, stencil: false, powerPreference: 'low-power'});
  if (!gl || gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 2) return null;
  const large = gl.getExtension('OES_element_index_uint');
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader); gl.deleteShader(shader);
  }
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, sculpture.points, gl.STATIC_DRAW);
  for (const [name, size, offset] of [['point', 4, 0], ['ink', 3, 4], ['grain', 3, 7]]) {
    const at = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, values*4, offset*4);
  }
  if (large) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, sculpture.threads, gl.STATIC_DRAW); }
  const u = Object.fromEntries(['camera', 'light', 'view', 'shepherds', 'scale', 'dpr', 'reach', 'time', 'mode', 'moon', 'storm', 'bends', 'wakes'].map(name => [name, gl.getUniformLocation(program, name)]));
  const texture = (unit, wrap) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  texture(0, gl.CLAMP_TO_EDGE); texture(1, gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sectors, lanes, 0, gl.RGBA, gl.UNSIGNED_BYTE, wakes.pixels);
  gl.uniform1i(u.bends, 0); gl.uniform1i(u.wakes, 1); gl.uniform1f(u.reach, field.reach);
  gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let bent = -1, waked = wakes.revision, cols = 0, rows = 0;
  const count = sculpture.points.length/values;
  return state => {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix3fv(u.camera, false, state.camera); gl.uniform3fv(u.light, state.light); gl.uniform2f(u.view, state.width, state.height);
    gl.uniform1f(u.scale, state.scale); gl.uniform1f(u.dpr, state.dpr); gl.uniform1f(u.time, state.time);
    gl.uniform4fv(u.moon, state.moons); gl.uniform4fv(u.storm, state.storms); gl.uniform2fv(u.shepherds, state.shepherds);
    if (bent !== field.revision) {
      gl.activeTexture(gl.TEXTURE0);
      if (cols !== field.cols || rows !== field.rows) {
        cols = field.cols; rows = field.rows;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, field.pixels);
      } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, field.pixels);
      bent = field.revision;
    }
    if (waked !== wakes.revision) {
      gl.activeTexture(gl.TEXTURE1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, sectors, lanes, gl.RGBA, gl.UNSIGNED_BYTE, wakes.pixels);
      waked = wakes.revision;
    }
    if (large) { gl.uniform1f(u.mode, 1); gl.drawElements(gl.LINES, sculpture.threads.length, gl.UNSIGNED_INT, 0); }
    gl.uniform1f(u.mode, 0); gl.drawArrays(gl.POINTS, 0, count);
  };
}
