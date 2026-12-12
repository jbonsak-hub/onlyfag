function createPiWalk(canvas, digits) {
  const context = canvas.getContext('2d', {alpha:false});
  const count = digits.length;
  const x = new Float64Array(count + 1);
  const y = new Float64Array(count + 1);
  const extentX = new Float64Array(count + 1);
  const extentY = new Float64Array(count + 1);
  const directions = Array.from({length:10}, (_, digit) => {
    const angle = digit * Math.PI / 5;
    return [Math.cos(angle), Math.sin(angle)];
  });

  for (let index = 0; index < count; index++) {
    const [dx, dy] = directions[Number(digits[index])];
    x[index + 1] = x[index] + dx;
    y[index + 1] = y[index] + dy;
    extentX[index + 1] = Math.max(extentX[index], Math.abs(x[index + 1]));
    extentY[index + 1] = Math.max(extentY[index], Math.abs(y[index + 1]));
  }

  const light = {
    paper:'#edf5fb',grid:'#b9cfdf',axes:'#8db1ce',trace:'#176394',
    tip:'#fff',origin:'#315a7a',halo:'rgba(9,122,183,.55)'
  };
  const dark = {
    paper:'#101b2f',grid:'#233954',axes:'#365779',trace:'#6bc2f7',
    tip:'#fff',origin:'#a7c9e6',halo:'rgba(83,182,247,.65)'
  };
  let cachedCount = -1, cachedPath;

  function palette(view) {
    const style = view.getComputedStyle(canvas);
    const scheme = style.colorScheme || '';
    const prefersDark = view.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const defaults = scheme.includes('dark') && (!scheme.includes('light') || prefersDark) ? dark : light;
    return Object.fromEntries(Object.entries(defaults).map(([name, color]) => [
      name, style.getPropertyValue('--pi-walk-' + name).trim() || color
    ]));
  }

  function completedPath(completed) {
    if (!cachedPath || completed < cachedCount) {
      cachedPath = new Path2D();
      cachedPath.moveTo(0, 0);
      cachedCount = 0;
    }
    for (let index = cachedCount + 1; index <= completed; index++) cachedPath.lineTo(x[index], y[index]);
    cachedCount = completed;
    return cachedPath;
  }

  function grid(width, height, scale, colors, sx, sy) {
    const cx = width / 2, cy = height / 2;
    const pitch = scale * 2 ** Math.max(0, Math.floor(Math.log2(32 / scale)));
    const opacity = Math.max(0, Math.min(1, (pitch - 16) / 16));

    function lines(offset, period) {
      context.beginPath();
      for (let x = (cx + offset) % period; x < width; x += period) {
        if (Math.abs(cx - x) < .001) continue;
        const column = (Math.floor(x * sx) + .5) / sx;
        context.moveTo(column, 0);
        context.lineTo(column, height);
      }
      for (let y = (cy + offset) % period; y < height; y += period) {
        if (Math.abs(cy - y) < .001) continue;
        const row = (Math.floor(y * sy) + .5) / sy;
        context.moveTo(0, row);
        context.lineTo(width, row);
      }
      context.stroke();
    }

    context.lineWidth = 1;
    context.strokeStyle = colors.grid;
    lines(0, 2 * pitch);
    context.globalAlpha = opacity;
    lines(pitch, 2 * pitch);
    context.globalAlpha = 1;
    context.strokeStyle = colors.axes;
    context.beginPath();
    context.moveTo(cx, 0);
    context.lineTo(cx, height);
    context.moveTo(0, cy);
    context.lineTo(width, cy);
    context.stroke();
  }

  function dot(px, py, radius, fill, outline) {
    context.beginPath();
    context.arc(px, py, radius, 0, Math.PI * 2);
    context.fillStyle = fill;
    context.fill();
    if (outline) {
      context.lineWidth = 1.35;
      context.strokeStyle = outline;
      context.stroke();
    }
  }

  function paint(completed, headX, headY) {
    if (!context) return;
    const {width, height} = canvas.getBoundingClientRect();
    if (width <= 0 || height <= 0) return;
    const view = canvas.ownerDocument.defaultView;
    const density = Math.min(view.devicePixelRatio || 1, 3);
    const pixelWidth = Math.max(1, Math.round(width * density));
    const pixelHeight = Math.max(1, Math.round(height * density));
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    const sx = pixelWidth / width, sy = pixelHeight / height;
    context.setTransform(sx, 0, 0, sy, 0, 0);

    const shortest = Math.min(width, height);
    const padding = Math.min(Math.max(14, shortest * .075), 32, shortest / 3);
    const cx = width / 2, cy = height / 2;
    const startScale = Math.min(shortest * .12, 60);
    const explored = Math.max(
      Math.max(extentX[completed], Math.abs(headX)) / (cx - padding),
      Math.max(extentY[completed], Math.abs(headY)) / (cy - padding)
    );
    // Round the transition out of the close view while keeping the full path inside the margins.
    const scale = startScale / Math.cbrt(1 + (startScale * explored) ** 3);
    const colors = palette(view);
    context.fillStyle = colors.paper;
    context.fillRect(0, 0, width, height);
    grid(width, height, scale, colors, sx, sy);

    context.save();
    context.translate(cx, cy);
    context.scale(scale, -scale);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineWidth = Math.max(.9, Math.min(2.3, scale * .23)) / scale;
    context.strokeStyle = colors.trace;
    context.stroke(completedPath(completed));
    if (headX !== x[completed] || headY !== y[completed]) {
      context.beginPath();
      context.moveTo(x[completed], y[completed]);
      context.lineTo(headX, headY);
      context.stroke();
    }
    context.restore();

    const px = cx + headX * scale, py = cy - headY * scale;
    const halo = context.createRadialGradient(px, py, 0, px, py, 12);
    halo.addColorStop(0, colors.halo);
    halo.addColorStop(1, 'transparent');
    dot(px, py, 12, halo);
    dot(cx, cy, 5.7, colors.paper, colors.origin);
    dot(px, py, 3.2, colors.tip, colors.trace);
  }

  function draw(progress) {
    const current = Math.max(0, Math.min(count, Number(progress) || 0));
    const completed = Math.floor(current);
    const next = Math.min(completed + 1, count);
    const remaining = current - completed;
    const headX = x[completed] + remaining * (x[next] - x[completed]);
    const headY = y[completed] + remaining * (y[next] - y[completed]);
    paint(completed, headX, headY);
    return {
      completed,
      digit: digits[Math.min(completed, count - 1)] ?? null,
      distance: Math.hypot(headX, headY)
    };
  }

  return {draw};
}
