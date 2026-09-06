const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const write = process.argv.includes('--write');
const report = JSON.parse(fs.readFileSync(path.join(root, 'reports/asset-audit.json'), 'utf8'));
const archive = path.join(root, 'source-assets/restructure-backup');
function safe(relative) {
  const absolute = path.resolve(root, relative);
  if (!absolute.startsWith(root + path.sep)) throw new Error('Path outside workspace');
  return absolute;
}
function hash(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }
function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (['.git', '.build', '.vscode', 'node_modules', 'reports', 'source-assets', '.impeccable'].includes(entry.name)) return [];
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(file) : /\.(html|php|css|js)$/.test(entry.name) ? [file] : [];
  });
}
const replacements = [];
for (const group of report.duplicateGroups) {
  if (!group.files.every(file => file.startsWith('images/'))) continue;
  const [canonical, ...duplicates] = group.files;
  for (const duplicate of duplicates) {
    if (fs.existsSync(safe(duplicate)) && hash(safe(canonical)) === hash(safe(duplicate))) replacements.push({ from: duplicate, to: canonical });
  }
}
if (write) for (const file of walk(root)) {
  if (file.startsWith(path.join(root, 'tools') + path.sep)) continue;
  const original = fs.readFileSync(file, 'utf8');
  let content = original;
  for (const { from, to } of replacements) content = content.replaceAll(from, to);
  if (content !== original) fs.writeFileSync(file, content);
}
const canonical = new Set(replacements.map(item => item.to));
const removed = [...new Set([
  ...replacements.map(item => item.from),
  ...report.unusedCandidates.filter(item => item.status === 'unused-high-confidence' && !canonical.has(item.relative)).map(item => item.relative),
])].filter(file => fs.existsSync(safe(file)));
let bytes = 0;
for (const relative of removed) {
  const source = safe(relative);
  bytes += fs.statSync(source).size;
  if (write) {
    const backup = path.resolve(archive, relative);
    if (!backup.startsWith(archive + path.sep)) throw new Error('Invalid backup path');
    fs.mkdirSync(path.dirname(backup), { recursive: true });
    if (fs.existsSync(backup) && hash(backup) !== hash(source)) throw new Error('Backup differs');
    fs.copyFileSync(source, backup);
    fs.unlinkSync(source);
  }
}
const result = { removed, replacements, bytes };
if (write) fs.writeFileSync(path.join(root, 'reports/restructure-cleanup.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({ write, files: removed.length, bytes, exactDuplicates: replacements.length }));
