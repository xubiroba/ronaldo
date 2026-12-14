// Executado no submódulo somente durante npm ci.
const fs = require('node:fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const root = require('./package-lock.json').packages[''];
if (pkg.name !== root.name || pkg.version !== root.version || pkg.overrides) {
  throw new Error('Revise as dependências para esta versão do Open Generative AI.');
}
for (const name of ['electron', 'electron-builder', 'vite']) {
  pkg.devDependencies[name] = root.devDependencies[name];
}
pkg.overrides = {
  postcss: '$postcss',
  'react-syntax-highlighter': '16.1.2',
  glob: '14.0.6',
  'minimatch@>=7': '11.0.13',
  tar: '8.1.8',
  '@electron/asar': '4.3.4'
};
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
