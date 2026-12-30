/* Pakker oppgavemotoren til nettleseren.
   node scripts/geokampen/pakk.mjs <mappe med node_modules (esbuild)> [--check]
   Må kjøres på nytt når services/geography-scores/geokamp-*.mjs, data.json, stedene i JB eller Gateblikk endres i repoet. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import gaater from '../../services/geography-scores/monster-puzzles.json' with { type: 'json' };
const rot = path.resolve(import.meta.dirname, '../..'), nm = path.resolve(process.argv[2]), esbuild = createRequire(path.join(nm, 'x.js'))('esbuild'), ut = path.join(rot, 'assets/geography/geokampen/motor.js');
const ubrukt = ['kommuner', 'kommunerOslo54', 'kommunerOslo30', 'bydeler35', 'bydeler57', 'bydeler28', 'mapwizAdditions', 'mapwizExpansion', 'kartWaterGroups', 'kartPhysical', 'names'];
const slank = { name: 'slank', setup(b) { b.onLoad({ filter: /geography-scores\/data\.json$/ }, a => { const d = JSON.parse(fs.readFileSync(a.path, 'utf8')); for (const k of ubrukt) d[k] = Array.isArray(d[k]) ? [] : {}; return { contents: JSON.stringify(d), loader: 'json' }; }); } };
const r = await esbuild.build({ entryPoints: [path.join(rot, 'services/geography-scores/geokamp-nettleser.mjs')], bundle: true, format: 'esm', minify: true, charset: 'utf8', target: 'es2021', write: false, plugins: [slank], logLevel: 'warning', legalComments: 'none' });
const kode = '/* Bygd av scripts/geokampen/pakk.mjs. Ikke rediger. */\n' + r.outputFiles[0].text;
// Hvor mange oppgaver hver øvelse har i hvert område. Oppstarten trenger bare dette, ikke hele motoren.
const { tilbud, OMRADER } = await import(path.join(rot, 'services/geography-scores/geokamp-motor.mjs')), tilbudfil = path.join(rot, 'assets/geography/geokampen/data/tilbud.json');
const tekst = JSON.stringify({ v: createHash('sha1').update(kode).digest('hex').slice(0, 6), ...Object.fromEntries(Object.keys(OMRADER).map(o => [o, tilbud(o)])) });
// Globle finnes bare i eldre koder. Oppgaven viser til plassen landet har i denne lista.
const globlefil = path.join(rot, 'assets/geography/geokampen/data/globle.json'), globle = JSON.stringify(Object.entries(gaater.names));
if (process.argv.includes('--check')) { if (fs.readFileSync(globlefil, 'utf8') !== globle) { console.error('globle.json er utdatert.'); process.exit(1); } if (fs.readFileSync(tilbudfil, 'utf8') !== tekst) { console.error('tilbud.json er utdatert.'); process.exit(1); } if (fs.readFileSync(ut, 'utf8') !== kode) { console.error('motor.js er utdatert. Kjør scripts/geokampen/pakk.mjs.'); process.exit(1); } console.log('motor.js er oppdatert'); }
else { fs.writeFileSync(ut, kode); fs.writeFileSync(tilbudfil, tekst); fs.writeFileSync(globlefil, globle); console.log('motor.js', (kode.length / 1024).toFixed(0) + ' kB'); }
