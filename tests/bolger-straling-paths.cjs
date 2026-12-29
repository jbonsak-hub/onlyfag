const path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const radiationIds=['radioaktivitet','stralevern'];
const radiationModules=['radioactivity','radioactivity-questions','chart-practice','decay-lesson','half-life','ionisation-models','isotope-builder','isotope-builder-maps','isotope-data','isotope-grouping','isotope-snapshot','nuclear-energy','nuclear-particles','nuclear-scenes','solar-disc','steam-cycle','nuclide-intro','radon-series','reaction-practice','smoke-detector-question','nucleon-engine','nuclide-map-data','shielding','dose-model','nuclear-lab','nuclear-lab-fission','nuclear-lab-fusion'];
const publishedIds=['bolger','fenomener','em','atomer','universet','kommunikasjon',...radiationIds];
// Lessons without a question bank or concept list of their own.
const lessonIds=['radioaktivitet2'];
const menuIds=publishedIds.flatMap(id=>id==='radioaktivitet'?[id,...lessonIds]:[id]);
const canonicalModules=new Set(['wave-basics','wave-visuals','waves','waves-rainbow','refraction-lab','refraction-examples','examples-dialog','diffraction-lab','resonance-swing','resonance-tuning-forks','flight-doppler','light-doppler','animation-clock','math-presentation','em-spectrum','absorption','light-duality','atom-topic','atom-lab','hydrogen-series','hydrogen-series-quiz','element-spectra','element-spectra-data','spectra-lab','spectra-lab-data',
 'universe-topic','blackbody-viewport','blackbody-lab','cosmology-timeline','cosmology-timeline-visuals','cosmic-plasma','cosmic-solar-system','cosmic-web','redshift-lab','bigbang-evidence','background-radiation-lab','primordial-elements-lab','stellar-lifecycle','stellar-spectra','solar-spectrum-data','green-star-question','star-doppler-question','star-spectrum-question','star-temperature-question',
 'communication','communication-questions','antenna','binart','electron-field','range',...radiationModules]);
const modulePath=name=>path.join(root,canonicalModules.has(name)?'naturfag/bolger-straling':'prototyper/bolger-straling',name+'.js');
const moduleUrl=name=>pathToFileURL(modulePath(name)).href;
const browserModuleUrl=name=>'/'+(canonicalModules.has(name)?'naturfag/bolger-straling':'prototyper/bolger-straling')+'/'+name+'.js';
const rendererPath=path.join(root,'naturfag/bolger-straling/app.js');
module.exports={root,publishedIds,lessonIds,menuIds,radiationIds,radiationModules,modulePath,moduleUrl,browserModuleUrl,rendererPath};
