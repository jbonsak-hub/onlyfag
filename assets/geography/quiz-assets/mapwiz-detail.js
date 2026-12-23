// Shared by MapWiz and Geokampen. Keep the normal image interactive at all times.
// Only the visible, stationary rectangle needs a high-resolution overlay.
(() => {
  'use strict';
  if (window.MapWizDetail) return;
  let worker, latest = 0, release;
  const base = '/assets/geography/quiz-assets/';
  const inert = () => {};
  function stop() { worker?.terminate(); worker = null; }

  window.MapWizDetail = function (image, water, signal) {
    if (!image || !window.Worker || !window.createImageBitmap || !window.OffscreenCanvas ||
        navigator.connection?.saveData || signal.aborted) return inert;
    const tile = document.createElement('canvas');
    tile.setAttribute('aria-hidden','true');
    tile.style.cssText = 'position:absolute;pointer-events:none;transform-origin:0 0;max-width:none;display:none';
    (water || image).after(tile);
    const layer = tile.getContext('bitmaprenderer');
    if (!layer) { tile.remove(); return inert; }
    let timer, prior;
    function clear() {
      tile.style.display = 'none';
      if (prior) layer.transferFromImageBitmap(null);
      prior = null;
    }
    function dispose() {
      clearTimeout(timer);
      clear();
      tile.remove();
      if (worker) {
        worker.onmessage = null;
        clearTimeout(release);
        release = setTimeout(stop, 30000);
      }
    }
    signal.addEventListener('abort', dispose, {once:true});

    function update({width,height,left,top,vw,vh,zoom}) {
      const id = ++latest;
      clearTimeout(timer);
      if (!image.isConnected) return dispose();
      if (zoom < 1.6 || width * devicePixelRatio < 2300) return clear();
      const src = image.src;
      const waterSrc = water?.src;
      const x = Math.max(0, left / width), y = Math.max(0, top / height);
      const w = Math.min(1, (left + vw) / width) - x;
      const h = Math.min(1, (top + vh) / height) - y;
      if (w <= 0 || h <= 0) return clear();
      // These coordinates are fractions of the complete Mercator raster.
      const css = (a,b,c,d) => {
        // Standalone MapWiz already scrolls the container; Geokampen
        // expresses the same motion through the SVG's changing viewBox.
        tile.style.left = (a * width - (water ? 0 : left)) + 'px';
        tile.style.top = (b * height - (water ? 0 : top)) + 'px';
        tile.style.width = c * width + 'px';
        tile.style.height = d * height + 'px';
      };
      if (prior) {
        if (prior.src !== src || prior.waterSrc !== waterSrc ||
            Math.abs(prior.width / width - 1) > .17) clear();
        else css(...prior.rect);
      }
      timer = setTimeout(async () => {
        if (signal.aborted || id !== latest || !image.isConnected || !image.naturalWidth) return;
        try {
          clearTimeout(release);
          if (!worker) {
            worker = new Worker(base + 'mapwiz-detail-worker.js?v=1');
            worker.onerror = () => { stop(); clear(); };
          }
          const sx = Math.floor(x * image.naturalWidth), sy = Math.floor(y * image.naturalHeight);
          const sw = Math.ceil((x + w) * image.naturalWidth) - sx;
          const sh = Math.ceil((y + h) * image.naturalHeight) - sy;
          const bitmap = await createImageBitmap(image, sx, sy, sw, sh);
          if (!worker || signal.aborted || id !== latest) { bitmap.close(); return; }
          const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(2200000 / (vw * vh)));
          const rect = [sx / image.naturalWidth, sy / image.naturalHeight,
                        sw / image.naturalWidth, sh / image.naturalHeight];
          const output = [Math.ceil(width * rect[2] * dpr), Math.ceil(height * rect[3] * dpr)];
          worker.onmessage = ({data}) => {
            if (data.id !== id || signal.aborted || latest !== id || image.src !== src ||
                water?.src !== waterSrc || !image.isConnected) return data.bitmap?.close();
            if (!data.bitmap) return clear();
            tile.width = data.bitmap.width;
            tile.height = data.bitmap.height;
            layer.transferFromImageBitmap(data.bitmap);
            prior = {width, src, waterSrc, rect};
            css(...rect);
            tile.style.display = 'block';
          };
          worker.postMessage({bitmap,id,rect,output,waterSrc,dark:src.includes('physical-dark-')}, [bitmap]);
        } catch { clear(); }
      }, 105);
    }
    return update;
  };
})();
