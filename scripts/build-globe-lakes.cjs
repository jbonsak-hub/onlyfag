// Run with Node and sharp. Rasterise the same Natural Earth outlines used by
// the water quiz, transforming its 1000 x 540 plot (84 N to 70 S) to WGS84.
// This is a coverage field, with no names, markers or exaggerated strokes.
const path=require('node:path');
const sharp=require('sharp');
const geo=path.resolve(__dirname,'../assets/geography');
const {regions}=require(path.join(geo,'physical-maps/world-water-v2-4922430d0e6b.json'));
// Leave seasonally variable or receding shores, and the Caspian Sea's
// separate bathymetry, to the underlying imagery.
const skip=new Set(['Great Salt Lake','Caspian Sea','Aral Sea','Dead Sea','Lake Chad','Tonlé Sap','Lake Eyre']);
const outlines=regions.lakes.states.filter(lake=>!skip.has(lake.en))
  .map(lake=>`<path d="${lake.d}"/>`).join('');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="4096" height="2048"
  preserveAspectRatio="none" viewBox="0 ${-6*540/154} 1000 ${180*540/154}" fill-rule="evenodd">${outlines}</svg>`;
sharp(Buffer.from(svg)).extractChannel('alpha').png({palette:true,colours:16,dither:0})
  .toFile(path.join(geo,'physical-globe/lake-coverage.png'))
  .catch(error=>{console.error(error);process.exitCode=1;});
