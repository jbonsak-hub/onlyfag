(() => {
  const home = document.querySelector('.ellipse-home');
  const sheet = document.getElementById('ellipse-sheet');
  const canvas = document.getElementById('ellipse-canvas');
  const context = canvas.getContext('2d');
  const handles = [...sheet.querySelectorAll('[data-ellipse-handle]')];
  const inclination = -.14;
  const cos = Math.cos(inclination), sin = Math.sin(inclination);
  let eccentricity = .75, angle = -1.12;
  let centerX, centerY, major, minor, frame = 0;
  let dragging = null;

  function project(x, y) {
    return { x: centerX + cos*x - sin*y, y: centerY + sin*x + cos*y };
  }
  function stroke(points, color, width, opacity = 1, dash = []) {
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) context.lineTo(points[i].x, points[i].y);
    context.strokeStyle = color;
    context.lineWidth = width;
    context.globalAlpha = opacity;
    context.setLineDash(dash);
    context.stroke();
  }
  function render() {
    frame = 0;
    const w = sheet.clientWidth, h = sheet.clientHeight;
    if (!w || !h) return;
    const dpr = home.classList.contains('ellipse-printing') ? 2 : Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(w*dpr), height = Math.round(h*dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const styles = getComputedStyle(home);
    const color = key => styles.getPropertyValue('--'+key).trim();
    const ink = color('graphite'), pencil = color('sketch'), red = color('rust'), blue = color('blue');
    context.setTransform(width/w, 0, 0, height/h, 0, 0);
    context.clearRect(0, 0, w, h);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    // Keep the major axis fixed as the foci move. Allow room for a nearly circular ellipse.
    major = Math.max(1, 0.8 * Math.min(w*.40, Math.max(1,h-26)*.475));
    minor = major * Math.sqrt(1 - eccentricity*eccentricity);
    centerX = w*.5;
    centerY = h*.46;
    const focus = major*eccentricity;
    const curve = t => project(major*Math.cos(t), minor*Math.sin(t));
    const axis = (x1, y1, x2, y2, opacity, dash) =>
      stroke([project(x1,y1),project(x2,y2)], pencil, .85, opacity, dash);
    const point = curve(angle), left = project(-focus,0), right = project(focus,0);
    const compact = major < 115;
    // Each line below is a tangent at an actual point on the ellipse. Taken
    // together, the faint pencil lines construct its envelope.
    for (let i = 0; i < 68; i++) {
      const t = i*2*Math.PI/68, x = major*Math.cos(t), y = minor*Math.sin(t);
      const dx = -major*Math.sin(t), dy = minor*Math.cos(t);
      const length = Math.hypot(dx,dy), directionX = dx/length, directionY = dy/length;
      const spread = major*(.14+.21*(.5+.5*Math.sin(2*t+.68)));
      const before = spread*(1+.16*Math.sin(i*11.2)), after = spread*(1+.21*Math.cos(i*2.43));
      stroke([project(x-before*directionX,y-before*directionY),project(x+after*directionX,y+after*directionY)],
        pencil, i%3===0?.85:.62, .25+.14*(.5+.5*Math.cos(i*5.67)));
    }
    axis(-major*1.19,0,major*1.19,0,.48);
    axis(0,-minor-major*.1,0,minor+major*.12,.43,[5,5]);
    for (let i = -5; i <= 5; i++) {
      const x = i*major/5, tick = i===0||Math.abs(i)===5?4:2.3;
      axis(x,-tick,x,tick,.61);
    }
    // The light dimension below the construction spans the entire major axis.
    const dimensionY = minor + major*.14;
    if (project(-major,dimensionY).y+12 < h) {
      axis(-major,dimensionY,major,dimensionY,.44);
      for (const x of [-major,major]) {
        axis(x,dimensionY-6,x,dimensionY+6,.58);
        axis(x,4,x,dimensionY-9,.20,[3,5]);
      }
    }

    const contour = [], graphiteTrace = [];
    for (let i = 0; i <= 260; i++) {
      const t = 2*Math.PI*i/260;
      contour.push(curve(t));
      const offset = .75 + .65*Math.sin(8*t+.8) + .32*Math.cos(19*t);
      graphiteTrace.push(project((major+offset)*Math.cos(t),(minor+offset)*Math.sin(t)));
    }
    stroke(graphiteTrace,pencil,1.45,.39);
    stroke(contour,ink,compact?1.55:1.95);
    // The two legs of the taut thread meet at the point being traced.
    stroke([left,point],blue,compact?1.7:2.15);
    stroke([point,right],red,compact?1.7:2.15);
    const tx = -major*Math.sin(angle), ty = minor*Math.cos(angle);
    const length = Math.hypot(tx,ty), span = major*.40;
    const px = major*Math.cos(angle), py = minor*Math.sin(angle);
    stroke([project(px-span*tx/length,py-span*ty/length),project(px+span*tx/length,py+span*ty/length)],ink,1,.65);
    // Arcs of the two compass circles intersect at the traced point and its
    // reflection in the major axis. Leave just the working portions on the sheet.
    const reflected = project(px,-py);
    for (const [f,tint] of [[left,blue],[right,red]]) {
      const radius = Math.hypot(point.x-f.x,point.y-f.y);
      const arc = Math.min(.43,major*.29/radius);
      context.strokeStyle=tint;context.lineWidth=.9;context.setLineDash([]);
      for (const crossing of [point,reflected]) {
        const theta = Math.atan2(crossing.y-f.y,crossing.x-f.x);
        context.globalAlpha=crossing===point?.37:.21;
        context.beginPath();context.arc(f.x,f.y,radius,theta-arc,theta+arc);context.stroke();
      }
    }
    const locations = { left, right, p:point };
    for (const button of handles) {
      const id = button.dataset.ellipseHandle, where = locations[id], isPoint = id === 'p';
      button.style.left = where.x+'px';
      button.style.top = where.y+'px';
      context.globalAlpha=1;context.setLineDash([]);context.beginPath();
      context.arc(where.x,where.y,isPoint?5.2:4.2,0,2*Math.PI);
      context.fillStyle=isPoint?red:color('sheet');context.fill();
      context.lineWidth=1.8;context.strokeStyle=isPoint?red:ink;context.stroke();
      if(!isPoint){
        context.beginPath();context.arc(where.x,where.y,1.55,0,2*Math.PI);
        context.fillStyle=ink;context.fill();
      }
    }

  }
  function redraw() { if (!frame) frame = requestAnimationFrame(render); }
  function move(which, event) {
    const rect = sheet.getBoundingClientRect();
    const dx = event.clientX - rect.left - centerX, dy = event.clientY - rect.top - centerY;
    const x = cos*dx+sin*dy, y = -sin*dx+cos*dy;
    if (which === 'p') angle = Math.atan2(y/minor,x/major);
    else eccentricity = Math.min(.9,Math.max(.16,(which==='left'?-x:x)/major));
    redraw();
  }
  for (const button of handles) {
    const which = button.dataset.ellipseHandle;
    button.addEventListener('pointerdown', event => {
      if (event.button!==0 || dragging!==null) return;
      // On a small screen two touch targets can overlap near the end of the ellipse.
      const rect = sheet.getBoundingClientRect();
      const x = event.clientX-rect.left, y = event.clientY-rect.top;
      const distance = element => Math.hypot(parseFloat(element.style.left)-x,parseFloat(element.style.top)-y);
      const closest = handles.reduce((nearest, next) => distance(next)<distance(nearest)?next:nearest);
      dragging={id:event.pointerId,which:closest.dataset.ellipseHandle};
      button.setPointerCapture(event.pointerId);
      event.preventDefault();closest.focus({preventScroll:true});
    });
    button.addEventListener('pointermove', event => { if (dragging?.id===event.pointerId) move(dragging.which,event); });
    button.addEventListener('lostpointercapture', () => { dragging=null; });
    button.addEventListener('keydown', event => {
      const sign = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[event.key];
      if (!sign) return;
      event.preventDefault();
      const step = event.shiftKey?3:1;
      if (which==='p') angle+=sign*.045*step;
      else eccentricity=Math.max(.16,Math.min(.9,eccentricity+sign*(which==='left'?-.02:.02)*step));
      redraw();
    });
  }
  window.addEventListener('beforeprint', () => {
    home.classList.add('ellipse-printing');
    render();
  });
  window.addEventListener('afterprint', () => {
    home.classList.remove('ellipse-printing');
    redraw();
  });
  new ResizeObserver(redraw).observe(sheet);
  new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  redraw();
})();
