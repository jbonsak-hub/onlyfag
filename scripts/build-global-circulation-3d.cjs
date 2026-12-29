// Give the files of the 3D prototype Global sirkulasjon content versions, so browsers never mix old and new parts.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.resolve(__dirname, '..'), checking = process.argv.includes('--check');
const folder = path.join(root, 'prototyper/global-sirkulasjon'), page = path.join(folder, 'index.html');
const text = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const hash = parts => { const h = crypto.createHash('sha256'); for (const part of parts) h.update(part); return h.digest('hex').slice(0, 12); };

const old = text(page), data = path.join(folder, 'data'), names = fs.readdirSync(data).sort();
const html = old
  .replace(/((?:href|src)=")((?:\.\.\/\.\.\/assets\/geography\/local-circulation\/)?[\w-]+\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g, (_, start, name) => `${start}${name}?v=${hash([text(path.join(folder, name))])}"`)
  .replace(/<html lang="nb"(?: data-version="[a-f0-9]+")?>/, `<html lang="nb" data-version="${hash(names.flatMap(name => [name, fs.readFileSync(path.join(data, name))]))}">`);
if (html !== old) {
  if (checking) throw Error('Run node scripts/build-global-circulation-3d.cjs');
  fs.writeFileSync(page, html);
}
console.log(checking ? 'PASS versions of Global sirkulasjon i 3D' : 'Versioned Global sirkulasjon i 3D');
