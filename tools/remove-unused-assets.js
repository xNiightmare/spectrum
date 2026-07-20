const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const reportPath = path.join(root, "reports", "asset-audit.json");
const manifestPath = path.join(root, "reports", "removed-unused-assets.json");
const sourceAssetsRoot = path.join(root, "source-assets");
const write = process.argv.includes("--write");

if (!fs.existsSync(reportPath)) {
  throw new Error("Run npm run assets:audit before this cleanup.");
}

const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
const candidates = report.unusedCandidates || [];
const designSources = report.designSources || [];

function safePublicPath(relative) {
  const absolute = path.resolve(root, relative);
  const relativeToRoot = path.relative(root, absolute);
  if (
    !relative ||
    relativeToRoot.startsWith("..") ||
    path.isAbsolute(relativeToRoot) ||
    relativeToRoot.split(path.sep).includes("source-assets")
  ) {
    throw new Error(`Unsafe asset path: ${relative}`);
  }
  return absolute;
}

function removeEmptyParents(startDirectory) {
  let current = startDirectory;
  while (current !== root && fs.existsSync(current)) {
    if (fs.readdirSync(current).length > 0) break;
    fs.rmdirSync(current);
    current = path.dirname(current);
  }
}

const missing = [];
const removed = [];
const moved = [];

for (const asset of candidates) {
  const absolute = safePublicPath(asset.relative);
  if (!fs.existsSync(absolute)) {
    missing.push(asset.relative);
    continue;
  }
  removed.push({
    relative: asset.relative,
    bytes: fs.statSync(absolute).size,
    status: asset.status,
  });
  if (write) {
    fs.unlinkSync(absolute);
    removeEmptyParents(path.dirname(absolute));
  }
}

for (const asset of designSources) {
  const source = safePublicPath(asset.relative);
  if (!fs.existsSync(source)) {
    missing.push(asset.relative);
    continue;
  }
  const destinationRelative = path.join("psd", asset.relative);
  const destination = path.join(sourceAssetsRoot, destinationRelative);
  moved.push({
    from: asset.relative,
    to: path.relative(root, destination).replaceAll(path.sep, "/"),
    bytes: fs.statSync(source).size,
  });
  if (write) {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.renameSync(source, destination);
    removeEmptyParents(path.dirname(source));
  }
}

const result = {
  generatedAt: new Date().toISOString(),
  mode: write ? "write" : "preview",
  sourceAuditGeneratedAt: report.generatedAt,
  removed,
  moved,
  missing,
  removedBytes: removed.reduce((sum, asset) => sum + asset.bytes, 0),
  movedBytes: moved.reduce((sum, asset) => sum + asset.bytes, 0),
};

if (write) {
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, `${JSON.stringify(result, null, 2)}\n`);
}

console.log(
  `${write ? "Removed" : "Would remove"} ${removed.length} files ` +
    `(${(result.removedBytes / 1024 / 1024).toFixed(2)} MB); ` +
    `${write ? "moved" : "would move"} ${moved.length} PSD files; ` +
    `${missing.length} missing.`
);

