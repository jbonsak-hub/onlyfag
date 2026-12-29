// Give each file in Lokal sirkulasjon a content version; the geography page also versions the frame.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.resolve(__dirname, '..'), checking = process.argv.includes('--check');
const folder = 'assets/geography/local-circulation/', model = 'geografi/lokal-sirkulasjon.html', host = 'geografi.html';
const read = name => fs.readFileSync(path.join(root, name), 'utf8').replace(/\r\n/g, '\n');
const hash = data => crypto.createHash('sha256').update(data).digest('hex').slice(0, 12);
const versions = new Map(fs.readdirSync(path.join(root, folder)).map(name =>
  [name, hash(name.endsWith('.webp') ? fs.readFileSync(path.join(root, folder, name)) : read(folder + name))]));
const version = html => html.replace(/((?:\.\.\/)?assets\/geography\/local-circulation\/)([\w-]+\.(?:css|js|webp))(?:\?v=[a-f0-9]+)?/g, (_, prefix, name) => {
  if (!versions.has(name)) throw Error('Missing file: ' + folder + name);
  return prefix + name + '?v=' + versions.get(name);
});

const newModel = version(read(model));
const newHost = version(read(host)).replace(/(data-src="geografi\/lokal-sirkulasjon\.html)(?:\?v=[a-f0-9]+)?"/g, (_, start) => start + '?v=' + hash(newModel) + '"');
for (const [file, content] of [[model, newModel], [host, newHost]]) {
  if (read(file) === content) continue;
  if (checking) throw Error('Run node scripts/build-local-circulation-assets.cjs');
  fs.writeFileSync(path.join(root, file), content);
}
console.log(checking ? 'PASS local circulation versions' : 'Versioned local circulation files and iframe');
