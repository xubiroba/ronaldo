// Não auditar o lock upstream restaurado. Use a árvore gerada pelo npm ci.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {spawnSync} = require('node:child_process');
const expected = require('./package-lock.json');
const localLock = 'node_modules/.package-lock.json';
if (!fs.existsSync(localLock)) {
  throw new Error('Execute estudio.ps1 instalar antes de abrir o estúdio.');
}
const installed = JSON.parse(fs.readFileSync(localLock, 'utf8'));
const root = expected.packages[''];
const errors = [];
for (const [name, info] of Object.entries(installed.packages)) {
  if (!name) continue;
  const pinned = expected.packages[name];
  if (!pinned || info.version !== pinned.version || info.integrity !== pinned.integrity ||
      info.resolved !== pinned.resolved) {
    errors.push(name);
    continue;
  }
  // Uma atualização só do lock pode deixar a versão antiga no disco.
  const manifest = path.join(name, 'package.json');
  if (!fs.existsSync(manifest) ||
      (pinned.version && JSON.parse(fs.readFileSync(manifest, 'utf8')).version !== pinned.version)) {
    errors.push(name);
  }
}
for (const [name, info] of Object.entries(expected.packages)) {
  if (name && !info.optional && !info.os && !info.cpu && !installed.packages[name]) {
    errors.push(name);
  }
}
if (errors.length) {
  throw new Error('Execute estudio.ps1 instalar. Versões divergentes em ' + errors.length + ' pacotes.');
}
if (process.argv.includes('--local')) process.exit(0);
installed.packages[''] = root;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-video-'));
try {
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(root));
  fs.writeFileSync(path.join(dir, 'package-lock.json'), JSON.stringify(installed));
  const result = spawnSync('npm audit --include=dev --audit-level=low', {
    cwd: dir, shell: true, stdio: 'inherit'
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  fs.unlinkSync(path.join(dir, 'package.json'));
  fs.unlinkSync(path.join(dir, 'package-lock.json'));
  fs.rmdirSync(dir);
}
