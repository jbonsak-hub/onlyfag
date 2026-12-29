// Print the site's public-domain Natural Earth land polygons as JSON, for build-local-circulation-maps.py.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../assets/geography/core.js'),'utf8');

function declaration(name){const start=source.search(new RegExp('const '+name+'\\s*='));let quote=null,escaped=false;for(let i=start;i<source.length;i++){const c=source[i];if(quote){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c===quote)quote=null;}else if(c==='"'||c==="'")quote=c;else if(c===';')return source.slice(start,i+1).replace(/^const/,'var');}throw Error(name);}
const box={atob:s=>Buffer.from(s,'base64').toString('binary')};vm.createContext(box);for(const name of ['COUNTRY_MAP_FILL_B64','COUNTRY_MAP_FILL_NAMES'])vm.runInContext(declaration(name),box);vm.runInContext(source.slice(source.indexOf('function countryMapDecodeCompactPolygon('),source.indexOf('function countryMapLandData(')),box);const world=vm.runInContext('countryMapDecodeCompactPolygon(COUNTRY_MAP_FILL_B64,COUNTRY_MAP_FILL_NAMES)',box);
process.stdout.write(JSON.stringify(world.features.map(f=>({n:f.properties.name,p:f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates}))));
