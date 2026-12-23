// A 2:1 panorama. The midpoint of the photograph faces 'offset' degrees.
const TAU = 2 * Math.PI, RAD = TAU / 360;
const wrap = n => ((n % 360) + 360) % 360;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const focal = (w, h) => Math.max(.375 * Math.max(w, h), .72 * Math.min(w, h));

function fitImage(image, limit) {
  const w = image.naturalWidth || image.width, h = image.naturalHeight || image.height;
  if (w <= limit && h <= limit) return image;
  const out = document.createElement('canvas');
  out.width = limit;
  out.height = Math.round(h * limit / w);
  out.getContext('2d').drawImage(image, 0, 0, out.width, out.height);
  return out;
}

function renderer(canvas) {
  const gl = canvas.getContext('webgl', {
    antialias: false, depth: false, stencil: false, alpha: false, preserveDrawingBuffer: false
  });
  if (!gl) throw Error('WebGL unavailable');
  const program = gl.createProgram();
  function shader(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(program, s);
    gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER, `
    attribute vec2 position;
    varying vec2 screen;
    void main() {
      screen = position;
      gl_Position = vec4(position, 0., 1.);
    }`);
  shader(gl.FRAGMENT_SHADER, `
    precision highp float;
    varying vec2 screen;
    uniform vec2 size;
    uniform vec3 camera;
    uniform sampler2D photo;
    void main() {
      vec2 ray = screen * size;
      float y = camera.z + ray.y * camera.y;
      float z = camera.y - ray.y * camera.z;
      float longitude = atan(ray.x, z);
      float latitude = atan(y, length(vec2(ray.x, z)));
      vec2 uv = vec2(fract(camera.x + longitude / 6.28318531), .5 - latitude / 3.14159265);
      gl_FragColor = texture2D(photo, uv);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('No panorama shader');
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const attr = gl.getAttribLocation(program, 'position');
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(attr);
  const size = gl.getUniformLocation(program, 'size'), camera = gl.getUniformLocation(program, 'camera');
  const limit = Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return {
    load(image) {
      const src = fitImage(image, limit);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      if (gl.getError() !== gl.NO_ERROR || gl.isContextLost()) throw Error('Texture unavailable');
    },
    draw(w, h, f, u, pitch) {
      gl.viewport(0, 0, w, h);
      gl.uniform2f(size, w / (2 * f), h / (2 * f));
      gl.uniform3f(camera, u, Math.cos(pitch), Math.sin(pitch));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    }
  };
}

// The same perspective projection on machines without a usable WebGL context.
// Interpolate across short spans to avoid two trigonometric calls per pixel.
function software(canvas) {
  const ctx = canvas.getContext('2d', {alpha: false});
  let photo, pixels, frame, iw, ih;
  return {
    load(image) {
      photo = fitImage(image, 4096);
      iw = photo.naturalWidth || photo.width;
      ih = photo.naturalHeight || photo.height;
      const buffer = document.createElement('canvas');
      buffer.width = iw;
      buffer.height = ih;
      const source = buffer.getContext('2d', {willReadFrequently: true});
      source.drawImage(photo, 0, 0);
      try {
        pixels = new Uint32Array(source.getImageData(0, 0, iw, ih).data.buffer);
      } catch {
        pixels = null;
      } finally {
        buffer.width = buffer.height = 0;
      }
    },
    draw(w, h, f, u, pitch) {
      if (!pixels) {
        // Cross-origin photographs without CORS permission can still be
        // displayed in 2D. Wrap them smoothly across the date seam.
        const width = Math.PI * w / Math.atan(w / (2 * f));
        const height = width / 2;
        const y = clamp(h / 2 + height * (pitch / Math.PI - .5), h - height, 0);
        for (let i = -1; i <= 1; i++) ctx.drawImage(photo, w / 2 + (i - u) * width, y, width, height);
        return;
      }
      if (!frame || frame.width !== w || frame.height !== h) frame = ctx.createImageData(w, h);
      const dest = new Uint32Array(frame.data.buffer);
      const c = Math.cos(pitch), s = Math.sin(pitch), centre = u * iw;
      for (let row = 0; row < h; row++) {
        const y = (h / 2 - row - .5) / f, v = s + y * c, z = c - y * s;
        const start = (.5 - w / 2) / f;
        let a = Math.atan2(start, z) * iw / TAU + centre;
        let b = (.5 - Math.atan2(v, Math.sqrt(start * start + z * z)) / Math.PI) * ih;
        for (let x = 0; x < w;) {
          const n = Math.min(Math.abs(z) < .04 ? 1 : 6, w - x);
          const r = (x + n + .5 - w / 2) / f;
          const end = Math.atan2(r, z) * iw / TAU + centre;
          const t = (.5 - Math.atan2(v, Math.sqrt(r * r + z * z)) / Math.PI) * ih;
          const da = (end - a - Math.round((end - a) / iw) * iw) / n, db = (t - b) / n;
          for (let i = 0; i < n; i++, x++) {
            const px = Math.floor(a + i * da + iw) % iw;
            const py = Math.min(ih - 1, Math.floor(b + i * db));
            dest[row * w + x] = pixels[py * iw + px];
          }
          a = end;
          b = t;
        }
      }
      ctx.putImageData(frame, 0, 0);
    },
    dispose() { photo = pixels = frame = null; }
  };
}

// A stitched view may cover only a section of the horizon. Preserve the
// photographer's projection and aspect ratio, and never loop a partial view.
function strip(canvas){
  const ctx=canvas.getContext('2d',{alpha:false});
  let source;
  return {
    load(img){source=img},
    paint(w,h,x,y,width,height,loop){
      ctx.drawImage(source,x,y,width,height);
      if(loop){
        if(x>0)ctx.drawImage(source,x-width,y,width,height);
        if(x+width<w)ctx.drawImage(source,x+width,y,width,height);
      }
    },
    dispose(){source=null}
  };
}

export function createViewer(host, onView = () => {}) {
  let limits, panorama, dragWidth;
  let yaw = 0, start = 0, offset = 0, pitch = 0, mag = 1, last = NaN;
  let canvas, output, image, cpu = false, pending = 0, timer, moving = false;
  const points = new Map();
  const events = new AbortController();
  const {signal} = events;
  const oldTab = host.getAttribute('tabindex');
  if (oldTab === null) host.tabIndex = 0;
  function draw() {
    pending = 0;
    if (signal.aborted || !image || !host.clientWidth || !host.clientHeight) return;
    const width = host.clientWidth, height = host.clientHeight;
    const budget = cpu ? moving ? 360000 : 1750000 : 4600000;
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(budget / (width * height)));
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    if(panorama){
      const aspect=image.naturalWidth/image.naturalHeight;
      const scale=Math.max(1,mag);
      const sw=Math.max(w,h*aspect)*scale,sh=sw/aspect;
      dragWidth=sw/ratio;
      const bound=180*(1-w/sw);
      if(!panorama.loop)yaw=clamp(yaw,-bound,bound);
      const vertical=180*(sh-h)/sw;
      pitch=clamp(pitch,-vertical,vertical);
      const u=panorama.loop?wrap(yaw+180)/360:.5+yaw/360;
      output.paint(w,h,w/2-u*sw,(h-sh)/2+pitch*sw/360,sw,sh,panorama.loop);
      return;
    }
    let focus = focal(w, h) * mag;
    if (limits) {
      // Keep blank zenith/nadir bands outside the visible field. On narrow
      // screens avoid shifting the optical centre too far off the horizon.
      const [above, below] = limits;
      const span = Math.min((above + below) / 2, Math.min(above, below) + 12);
      focus = Math.max(focus, h / (2 * Math.tan(span * RAD)));
      const half = Math.atan(h / (2 * focus)) / RAD;
      pitch = clamp(pitch, half - below, above - half);
    }
    output.draw(w, h, focus, wrap(180 + yaw - offset) / 360, pitch * RAD);
    if (yaw !== last) onView(last = yaw);
  }
  function schedule() {
    if (!pending && !signal.aborted) pending = requestAnimationFrame(draw);
  }
  function update(degrees, elevation = 0, factor = 1) {
    yaw = panorama && !panorama.loop ? yaw+degrees : wrap(yaw + degrees);
    pitch = clamp(pitch + elevation, -85, 85);
    mag = clamp(mag * factor, panorama ? 1 : .8, 6);
    if (cpu) {
      moving = true;
      clearTimeout(timer);
      timer = setTimeout(() => { moving = false; schedule(); }, 130);
    }
    schedule();
  }
  function reset() {
    yaw = start;
    pitch = 0;
    mag = 1;
    schedule();
  }
  const turn = degrees => update(degrees);
  const zoom = factor => update(0, 0, factor);
  function mount(useCPU) {
    output?.dispose();
    canvas?.remove();
    points.clear();
    cpu = useCPU;
    const view = canvas = document.createElement('canvas');
    view.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;user-select:none';
    host.appendChild(view);
    try {
      output = panorama ? strip(canvas) : cpu ? software(canvas) : renderer(canvas);
    } catch (e) {
      if (!cpu) return mount(true);
      throw e;
    }
    if (!cpu) view.addEventListener('webglcontextlost', () => {
      if (view === canvas && !signal.aborted) {
        mount(true);
        if (image) refine(image);
      }
    }, {signal});
    view.addEventListener('pointerdown', e => {
      if (e.button !== 0 || points.size >= 2) return;
      host.focus({preventScroll:true});
      view.setPointerCapture(e.pointerId);
      points.set(e.pointerId, [e.clientX, e.clientY]);
      view.style.cursor = 'grabbing';
    }, {signal});
    view.addEventListener('pointermove', e => {
      const from = points.get(e.pointerId);
      if (!from) return;
      const to = [e.clientX, e.clientY];
      const span = focal(host.clientWidth, host.clientHeight) * mag;
      let pinch = 1;
      if (points.size === 2) {
        const other = [...points.values()].find(p => p !== from);
        const distance = p => Math.max(8, Math.hypot(p[0] - other[0], p[1] - other[1]));
        pinch = distance(to) / distance(from);
      }
      points.set(e.pointerId, to);
      const step = (panorama ? 360/(dragWidth||host.clientWidth) : 1/(span*RAD))/points.size;
      update((from[0] - to[0]) * step, (to[1] - from[1]) * step, pinch);
    }, {signal});
    const release = e => {
      points.delete(e.pointerId);
      if (!points.size) view.style.cursor = 'grab';
    };
    for (const type of ['pointerup','pointercancel','lostpointercapture']) view.addEventListener(type, release, {signal});
    view.addEventListener('wheel', e => {
      e.preventDefault();
      const pixels = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 600 : 1);
      zoom(Math.exp(clamp(-pixels * .002, -.5, .5)));
    }, {passive:false, signal});
  }
  function refine(source) {
    if (signal.aborted) return;
    try {
      output.load(source);
    } catch (e) {
      if (cpu) throw e;
      mount(true);
      output.load(source);
    }
    image = source;
    schedule();
  }
  function set(source, midpoint = 0, bearing = midpoint, coverage, stripView) {
    const remount=!!panorama!==!!stripView;
    panorama=stripView;
    if(remount)mount(false);
    limits = coverage;
    points.clear();
    offset = midpoint;
    start = panorama ? bearing : wrap(bearing);
    last = NaN;
    reset();
    refine(source);
  }
  host.addEventListener('keydown', e => {
    if (e.target !== host || e.altKey || e.metaKey || e.ctrlKey) return;
    const step = (e.shiftKey ? 16 : 5) / mag;
    switch (e.key) {
      case 'ArrowRight': turn(step); break;
      case 'ArrowLeft': turn(-step); break;
      case 'ArrowUp': update(0,step); break;
      case 'ArrowDown': update(0,-step); break;
      case '+': case '=': zoom(1.25); break;
      case '-': zoom(.8); break;
      case 'Home': case '0': reset(); break;
      default: return;
    }
    e.preventDefault();
  }, {signal});
  mount(false);
  const sizing = new ResizeObserver(schedule);
  sizing.observe(host);
  function destroy() {
    events.abort();
    cancelAnimationFrame(pending);
    clearTimeout(timer);
    sizing.disconnect();
    output.dispose();
    canvas.remove();
    if (oldTab === null) host.removeAttribute('tabindex');
    image = null;
    points.clear();
  }
  return {set, refine, reset, turn, zoom, destroy};
}
