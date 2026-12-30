const path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const radiationIds=['radioaktivitet','stralevern'];
const radiationModules=['radioactivity','radioactivity-questions','chart-practice','decay-lesson','half-life','ionisation-models','isotope-builder','isotope-builder-maps','isotope-data','isotope-grouping','isotope-snapshot','nuclear-energy','nuclear-particles','nuclear-scenes','solar-disc','steam-cycle','radon-series','reaction-practice','smoke-detector-question','nucleon-engine','nuclide-map-data','shielding','dose-model','atom-scenes','background-radiation','bank-path','chain-field','dose-scale','dose-source','figures','nuclear-core','nucleus-tasks','radiation-tasks','radiation-uses','radon-cellar','rays','task-kit'];
const publishedIds=['bolger','fenomener','em','atomer','universet','kommunikasjon',...radiationIds];
const canonicalModules=new Set(['bank-groups','wave-basics','wave-visuals','waves','waves-rainbow','refraction-lab','refraction-examples','examples-dialog','diffraction-lab','resonance-swing','resonance-tuning-forks','flight-doppler','light-doppler','animation-clock','math-presentation','em-spectrum','absorption','light-duality','atom-topic','atom-lab','hydrogen-series','hydrogen-series-quiz','element-spectra','element-spectra-data','spectra-lab','spectra-lab-data',
 'universe-topic','blackbody-viewport','blackbody-lab','cosmology-timeline','cosmology-timeline-visuals','cosmic-plasma','cosmic-solar-system','cosmic-web','redshift-lab','bigbang-evidence','background-radiation-lab','primordial-elements-lab','stellar-lifecycle','stellar-spectra','solar-spectrum-data','green-star-question','star-doppler-question','star-spectrum-question','star-temperature-question',
 'communication','communication-questions','antenna','binart','electron-field','range','lesson-kit','lesson-style','phenomena-kit','phenomena-tasks','phenomena-light','phenomena-waves','phenomena-sound','em-tasks','em-see','em-do','universet-tasks','universet-see','universet-do','wireless-tasks','wireless-see','wireless-do','atom-see','atom-do','bolger-tasks','bolger-shape','bolger-sound',...radiationModules]);
const modulePath=name=>path.join(root,canonicalModules.has(name)?'naturfag/bolger-straling':'prototyper/bolger-straling',name+'.js');
const moduleUrl=name=>pathToFileURL(modulePath(name)).href;
const browserModuleUrl=name=>'/'+(canonicalModules.has(name)?'naturfag/bolger-straling':'prototyper/bolger-straling')+'/'+name+'.js';
const rendererPath=path.join(root,'naturfag/bolger-straling/app.js');
module.exports={root,publishedIds,radiationIds,radiationModules,modulePath,moduleUrl,browserModuleUrl,rendererPath};
