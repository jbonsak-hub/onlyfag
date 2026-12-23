const fs = require('node:fs');
const path = require('node:path');
const page = name => JSON.stringify(fs.readFileSync(path.join(__dirname, '_templates', name + '.html'), 'utf8'));
fs.writeFileSync(path.join(__dirname, 'pages.mjs'),
  "export const login = message => "+page('login')+".replace('__ERROR__',message);\n"+
  "export const dashboard = "+page('dashboard')+";\n");
