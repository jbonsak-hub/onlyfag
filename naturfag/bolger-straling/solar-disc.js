// The photosphere and each bundle of plasma loops are drawn only once, in local
// solar coordinates. Playback and scrubbing sample the same deterministic Sun.
const tau = Math.PI * 2;
function layer(width, height = width) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d');
}

function photosphere(random) {
  const size = 400;
  const ctx = layer(size), image = ctx.createImageData(size, size);
  const data = image.data;
  const field = new Float32Array(65536);
  for (let k = 0; k < field.length; k++) field[k] = random()*2 - 1;
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y);
    const a = i & 255, b = (i + 1) & 255, c = (j & 255) << 8, d = ((j + 1) & 255) << 8;
    let u = x - i, v = y - j;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    return (field[c + a] * (1 - u) + field[c + b] * u) * (1 - v)
      + (field[d + a] * (1 - u) + field[d + b] * u) * v;
  }
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = (2*i + 1) / size - 1, y = (2*j + 1) / size - 1;
      const z2 = 1 - x*x - y*y;
      if (z2 < 0) continue;
      const z = Math.sqrt(z2);
      // Foreshorten granules towards the limb, then distort the surface field.
      const u = 2*x / (1 + z), v = 2*y / (1 + z);
      const turbulence = noise(74*u, 74*v), grain = field[(i + 419*j) & 65535];
      const p = 5*u + .45*noise(7*u, 7*v) + .12*turbulence + .03*grain;
      const q = 5*v + .48*noise(7*v, -7*u) + .09*grain;
      const convection = noise(p, q) + .55*noise(3*p, 3*q);
      const ridge = Math.abs(noise(1.3*p, 1.3*q) + .12*turbulence);
      const plage = Math.max(0, convection - .45) / (1 + 32*ridge*ridge);
      const intensity = .38 + .48*z + .2*convection + .13*turbulence + .14*grain + 1.45*plage;
      const k = 4*(j*size + i);
      data[k] = 93 + 218*intensity;
      data[k+1] = 10 + 155*intensity;
      data[k+2] = Math.max(0, intensity - .55)**2 * 155;
      data[k+3] = Math.min(1, .25*size*z2)*255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return ctx.canvas;
}

function corona(random) {
  const ctx = layer(640);
  ctx.scale(.625, .625);
  ctx.translate(512, 512);
  const halo = ctx.createRadialGradient(0,0,252,0,0,512);
  for (const [stop, color] of [[0,'#ffab4700'],[.015,'#ffbc54ee'],[.03,'#ff8221af'],[.08,'#ff56094a'],[.18,'#ff5e1524'],[.45,'#ff5e150d'],[1,'#ff5e1500']]) {
    halo.addColorStop(stop, color);
  }
  ctx.fillStyle = halo;
  ctx.fillRect(-512,-512,1024,1024);
  for (let k = 0; k < 2; k++) {
    ctx.strokeStyle = k ? '#ffe07346' : '#ff530f36';
    ctx.beginPath();
    for (let i = 0; i < 810; i++) {
      const a = random()*tau, h = 1 + 15 * random()**4 * (.68 + .32*Math.sin(23*a));
      const c = Math.cos(a), s = Math.sin(a);
      ctx.moveTo(255*c,255*s);
      ctx.lineTo((256 + h)*c - .2*h*s, (256 + h)*s + .2*h*c);
    }
    ctx.stroke();
  }
  return ctx.canvas;
}

// Each prominence comprises a family of overlapping, luminous plasma arcs.
function prominence(random, lean) {
  const ctx = layer(270, 160);
  ctx.translate(112, 135);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 32; i++) {
    const height = 29 + 81*random(), drift = lean + 25*random();
    const width = 20 + 44*random(), phase = random()*tau;
    ctx.beginPath();
    for (let j = 0; j <= 52; j++) {
      const a = j / 52 * Math.PI, t = Math.sin(a);
      const ripple = 2*Math.sin(phase + 11*a) + random()*3;
      const x = (width + ripple)*Math.cos(a) + drift*t*t;
      const y = 15 - (height + ripple)*t + 10*Math.sin(3*a + lean);
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#ff390c0c';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = '#ffad5980';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  return ctx.canvas;
}

export function createSun() {
  let seed = 7051;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const disc = photosphere(random), halo = corona(random);
  const plumes = [56,-16,7].map(lean => prominence(random, lean));
  // Angle from the north pole, signed width, and loop height.
  const loops = [
    [-1.05,.7,.5],[-.92,.76,.33],[-.28,.47,.18],[.65,.91,.82],[.83,.61,.46],
    [1.68,.22,.2],[2.51,.56,.4],[2.68,.28,.45],[3.47,-.71,.51],[3.61,.85,.25],[4.1,.16,.23]
  ];
  // Soft emission where the loops meet the surface.
  const flare = layer(128);
  const glow = flare.createRadialGradient(64,64,0,64,64,64);
  glow.addColorStop(0,'#fffbcf');
  glow.addColorStop(.17,'#ffed78b0');
  glow.addColorStop(.55,'#ff993137');
  glow.addColorStop(1,'#ff8b1600');
  flare.fillStyle = glow;
  flare.fillRect(0,0,128,128);
  const sources = [[.5,-.82],[-.75,-.52],[-.82,.07],[.44,.15],[.65,.69],[-.6,.26]];
  return function drawSun(ctx, x, y, radius, time = 0) {
    if (!(radius > 0)) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(radius,radius);
    ctx.drawImage(halo,-2,-2,4,4);
    loops.forEach(([angle,width,height],i) => {
      ctx.save();
      ctx.rotate(angle);
      ctx.translate(0,-.996);
      const phase = 1.6*time + angle*4;
      ctx.transform(width*.003,0,height*.00025*Math.cos(phase),height*.003*(1 + .18*Math.sin(phase)),0,0);
      ctx.globalAlpha *= .8 + .14*Math.sin(time*1.8 + angle);
      ctx.drawImage(plumes[i % plumes.length],-112,-135);
      ctx.restore();
    });
    ctx.drawImage(disc,-1,-1,2,2);
    ctx.globalCompositeOperation = 'lighter';
    const alpha = ctx.globalAlpha;
    sources.forEach(([u,v],i) => {
      const strength = .5 + .5*Math.sin(2.2*time + i*2.3);
      ctx.globalAlpha = alpha*(.1 + .45*strength**3);
      ctx.drawImage(flare.canvas,u-.17,v-.17,.34,.34);
    });
    ctx.restore();
  };
}
