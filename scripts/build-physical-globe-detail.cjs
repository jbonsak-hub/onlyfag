#!/usr/bin/env node
// node scripts/build-physical-globe-detail.cjs /path/to/raw-data
// Requires GDAL (gdal_rasterize), Node 24 and sharp 0.35.5. Input URLs and
// attributions are in assets/geography/physical-globe/sources.txt.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const sharp = require('sharp');
const root = path.join(__dirname, '../assets/geography');
const globe = path.join(root, 'physical-globe');
const out = path.join(globe, 'detail');
const dir = process.argv[2];
if (!dir) throw Error('Pass a directory with the three Natural Earth source files.');
const width = 21600, height = 10800, side = 900, bleed = 2, edge = side + 2 * bleed;
const N = width * height;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const byte = x => clamp(Math.round(x), 0, 255);
sharp.concurrency(3);
sharp.cache(false);

function input(file, expected) {
  if (createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== expected)
    throw Error('Unexpected source data: ' + file);
  return file;
}
const terrain = input(path.join(dir, 'terrain.tif'), '020b935ef3aabadf661a08f344b1bb6b56fdc8d36953a2f27b88f32380b5a847');
const land = input(path.join(dir, 'land.geojson'), '1ac90796408bc6ad6911d69448485d3c4dbf2190370080368a09976e1c9f7416');
const rivers = input(path.join(dir, 'rivers_lake_centerlines.geojson'), 'bb854a900ecbd3b408df46d5e16e3e0f974ba55993f9d8b5c26e855273c0905a');
const lakes = input(path.join(root, 'sources/mapwiz-world/lakes-10m-f69176a4efac.geojson.gz'), 'f69176a4efacf26ccdd40e46673f082a8429359e87afffe7bafeb28a83c370d1');
const atlas = input(path.join(globe, 'earth-relief.webp'), 'bc78f1e44caf4ac6783a2fdceee7059f8c013eb6fe80f7266d69702da32709b8');

// Use four coverage samples per output pixel, on precisely the WGS84 grid
// of the 1 arc-minute relief. Lake polygons override the continent fill.
function coastline() {
  const work = fs.mkdtempDisposableSync(path.join(require('node:os').tmpdir(), 'globe-gdal-'));
  const raw = path.join(work.path, 'mask.raw');
  const run = args => execFileSync('gdal_rasterize', ['-q', ...args, raw]);
  let sub;
  try {
    run(['-te', '-180', '-90', '180', '90', '-ts', String(width*2), String(height*2),
         '-ot', 'Byte', '-of', 'ENVI', '-burn', '1', land]);
    run(['-burn', '2', '/vsigzip/' + path.resolve(lakes)]);
    sub = fs.readFileSync(raw);
  } finally {
    work.remove();
  }
  if (sub.length !== N*4) throw Error('Unexpected GDAL output size');
  const ground = Buffer.alloc(N), lake = Buffer.alloc(N);
  for (let y=0; y<height; ++y) {
    for (let x=0; x<width; ++x) {
      const i = y*width+x, p = 4*y*width+2*x;
      const a=sub[p], b=sub[p+1], c=sub[p+2*width], d=sub[p+2*width+1];
      ground[i] = Math.round(((a===1)+(b===1)+(c===1)+(d===1))*63.75);
      lake[i] = Math.round(((a===2)+(b===2)+(c===2)+(d===2))*63.75);
    }
  }
  return { ground, lake };
}

// Antialiased river strokes in geographic coordinates. Draw the entire
// network before subdivision so a line has no caps at tile boundaries.
function riverCoverage() {
  const ink = Buffer.alloc(N);
  const { features } = JSON.parse(fs.readFileSync(rivers));
  for (const { geometry, properties } of features) {
    if (properties.featurecla !== 'River' || properties.scalerank > 6) continue;
    const radius = 1.05 - .098*properties.scalerank;
    const strength = 242 - 16*properties.scalerank;
    const lines = geometry.type === 'LineString' ? [geometry.coordinates] : geometry.coordinates;
    for (const line of lines) {
      let ax, ay;
      for (const [lon,lat] of line) {
        const bx=(lon+180)*60-.5, by=(90-lat)*60-.5;
        if (ax !== undefined && Math.abs(bx-ax)<width*.5) {
          const dx=bx-ax, dy=by-ay, n=dx*dx+dy*dy || 1;
          for (let y=Math.ceil(Math.min(ay,by)-1.5); y<=Math.max(ay,by)+1.5; ++y) {
            for (let x=Math.ceil(Math.min(ax,bx)-1.5); x<=Math.max(ax,bx)+1.5; ++x) {
              const t=clamp(((x-ax)*dx+(y-ay)*dy)/n,0,1);
              const dist=Math.hypot(x-ax-t*dx, y-ay-t*dy);
              const i=y*width+x;
              ink[i]=Math.max(ink[i], byte(strength*clamp(radius+.5-dist,0,1)));
            }
          }
        }
        ax=bx; ay=by;
      }
    }
  }
  return ink;
}

function smooth(channel, sigma) {
  return sharp(channel, {raw:{width,height,channels:1}}).blur(sigma).greyscale().raw().toBuffer();
}

// A shoreline partly covers the old overview pixels. Carry inland colours
// outwards over those mixed pixels before applying the more precise outline.
// This keeps e.g. the sandy shores of the Red Sea the colour of the desert.
async function landColours(shore) {
  const rgb = await sharp(atlas).raw().toBuffer();
  const w = 4096, h = 2048, scale = width/w;
  const valid = Buffer.alloc(w*h);
  const coast = [];
  for (let i=0; i<valid.length; ++i) {
    const x = i%w, y = Math.floor(i/w);
    const p = Math.floor((y+.5)*scale)*width+Math.floor((x+.5)*scale);
    const blue = rgb[3*i+2] > rgb[3*i+1]+4 && rgb[3*i+2]>rgb[3*i]+13;
    if (shore[p]>247 && !blue) valid[i]=1;
    else coast.push(i);
  }
  for (let step=2; step<=7; ++step) {
    for (const i of coast) {
      if (valid[i]) continue;
      let n=0, r=0, g=0, b=0;
      for (let dy=-1; dy<=1; ++dy) {
        for (let dx=-1; dx<=1; ++dx) {
          const k=i+dy*w+dx+(i%w+dx<0 ? w : (i%w+dx>=w ? -w : 0));
          if (!valid[k] || valid[k]>=step) continue;
          n++; r+=rgb[3*k]; g+=rgb[3*k+1]; b+=rgb[3*k+2];
        }
      }
      if (n) {
        valid[i]=step;
        rgb[3*i]=Math.round(r/n); rgb[3*i+1]=Math.round(g/n); rgb[3*i+2]=Math.round(b/n);
      }
    }
  }
  return sharp(rgb,{raw:{width:w,height:h,channels:3}}).resize(width,height).raw().toBuffer();
}

async function render() {
  const { ground, lake } = coastline();
  const river = riverCoverage();
  const source = await sharp(terrain).greyscale().raw().toBuffer();
  // Suppress the change in baseline grey from ocean to land before
  // extracting fine relief, to avoid a false ridge all along the coast.
  for (let i=0; i<N; ++i) source[i] = Math.max(0, source[i] - Math.round(ground[i]*.22));
  const base = await smooth(source, 2.75);
  const shore = await smooth(ground, 3.1);
  const colour = await landColours(shore);
  const rgb = await sharp(atlas).resize(width,height).raw().toBuffer();
  for (let i=0; i<N; ++i) {
    const j=3*i;
    let r=rgb[j], g=rgb[j+1], b=rgb[j+2];
    const detail = source[i]-base[i];
    const area=ground[i]/255, water=lake[i]/255;
    let landR=colour[j], landG=colour[j+1], landB=colour[j+2];
    if (area>0) {
      // Tiny islands more than six overview pixels from the nearest pure
      // land sample need a fallback colour rather than the surrounding sea.
      const blue=clamp((landB-landG+10)/25,0,1)*clamp((landB-landR)/38,0,1);
      const pale=clamp((landR-155)/75,0,1);
      const correction=blue*(1-pale);
      landR+=(84-landR)*correction;
      landG+=(118-landG)*correction;
      landB+=(62-landB)*correction;
      const light=detail*(1.25-Math.min(.43, Math.abs(detail)*.015));
      landR+=light; landG+=light; landB+=light;
      const flow=river[i]/255;
      landR+=(34-landR)*flow;
      landG+=(126-landG)*flow;
      landB+=(172-landB)*flow;
    }
    if (area<1) {
      // Preserve the overview's water colour away from shore, replacing
      // any residual land colour where the vector mask reveals open water.
      const coast=clamp(shore[i]/76,0,1);
      const replace=clamp((19-b+g)/22,0,1);
      const tint=Math.max(coast*.8, replace);
      const light=clamp(detail*(3.4-2.5*coast),-35,35);
      r+=(63-r)*tint+light; g+=(131-g)*tint+light; b+=(167-b)*tint+light;
      const mix=water/(1-area);
      r+=(31-r)*mix; g+=(88-g)*mix; b+=(122-b)*mix;
    }
    rgb[j]=byte(r+(landR-r)*area);
    rgb[j+1]=byte(g+(landG-g)*area);
    rgb[j+2]=byte(b+(landB-b)*area);
  }
  return rgb;
}

async function save(rgb,x,y) {
  const pixels = Buffer.allocUnsafe(edge*edge*3);
  for (let row=0; row<edge; ++row) {
    const lat = clamp(y*side+row-bleed,0,height-1);
    let start = (x*side+width-bleed)%width;
    let count = 0;
    while (count<edge) {
      const left = (lat*width+start)*3;
      const n = Math.min(width-start,edge-count);
      rgb.copy(pixels, (row*edge+count)*3, left, left+n*3);
      count+=n;
      start=0;
    }
  }
  const image=sharp(pixels,{ raw:{width:edge,height:edge,channels:3} });
  const info=await image.webp({quality:86, effort:5}).toFile(path.join(out,x+'-'+y+'.webp'));
  return info.size;
}

(async () => {
  fs.mkdirSync(out,{recursive:true});
  const rgb=await render();
  let bytes=0;
  for (let y=0; y<height/side; ++y) {
    const row=await Promise.all(Array.from({length:width/side},(_,x)=>save(rgb,x,y)));
    bytes+=row.reduce((a,b)=>a+b,0);
    console.log('Row', y, 'complete,', bytes, 'bytes so far.');
  }
})();
