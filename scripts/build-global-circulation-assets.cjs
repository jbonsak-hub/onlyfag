// Give each file in Global sirkulasjon a content version; the geography page also versions the frame.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.resolve(__dirname, '..'), checking = process.argv.includes('--check');
const data = 'assets/geography/global-circulation/data/', model = 'geografi/global-sirkulasjon.html', host = 'geografi.html';
const bytes = name => fs.readFileSync(path.join(root, name)), read = name => bytes(name).toString('utf8').replace(/\r\n/g, '\n');
const hash = parts => { const h = crypto.createHash('sha256'); for (const part of parts) h.update(part); return h.digest('hex').slice(0, 12); };

// The map and climate files share one version, read by data.js.
const layers = hash(fs.readdirSync(path.join(root, data)).sort().flatMap(name => [name, bytes(data + name)]));
const newModel = read(model)
  .replace(/(\.\.\/)(assets\/geography\/(?:local|global)-circulation\/[\w-]+\.(?:css|js))(?:\?v=[a-f0-9]+)?/g, (_, up, name) => `${up}${name}?v=${hash([read(name)])}`)
  .replace(/<html lang="nb"(?: data-version="[a-f0-9]+")?>/, `<html lang="nb" data-version="${layers}">`);
const newHost = read(host).replace(/(data-src="geografi\/global-sirkulasjon\.html)(?:\?v=[a-f0-9]+)?"/g, (_, start) => `${start}?v=${hash([newModel])}"`);
for (const [file, content] of [[model, newModel], [host, newHost]]) {
  if (read(file) === content) continue;
  if (checking) throw Error('Run node scripts/build-global-circulation-assets.cjs');
  fs.writeFileSync(path.join(root, file), content);
}
console.log(checking ? 'PASS global circulation versions' : 'Versioned global circulation files and iframe');
