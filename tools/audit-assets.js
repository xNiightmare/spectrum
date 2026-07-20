const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const reportJson = path.join(root, "reports", "asset-audit.json");
const reportMarkdown = path.join(root, "reports", "asset-audit.md");
const assetExtensions = new Set([
  ".avif",
  ".bmp",
  ".eot",
  ".gif",
  ".ico",
  ".jpeg",
  ".jpg",
  ".mov",
  ".mp4",
  ".otf",
  ".pdf",
  ".png",
  ".psd",
  ".svg",
  ".ttf",
  ".webm",
  ".webp",
  ".woff",
  ".woff2",
]);
const textExtensions = new Set([
  ".css",
  ".html",
  ".js",
  ".less",
  ".php",
  ".phps",
]);
const excludedTopLevel = new Set([
  ".build",
  ".git",
  ".vscode",
  "node_modules",
  "reports",
  "site-src",
  "source-assets",
  "tools",
]);
const protectedPrefixes = [
  "mnfv/uploads/",
  "mnfv/vendor/",
  "contacto/easy_contact/",
  "ensayo/contacto/easy_contact/",
];

function walk(directory, relative = "") {
  const entries = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!relative && excludedTopLevel.has(entry.name)) continue;
    const childRelative = path.posix.join(relative, entry.name);
    const childAbsolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      entries.push(...walk(childAbsolute, childRelative));
    } else if (entry.isFile()) {
      entries.push({ absolute: childAbsolute, relative: childRelative });
    }
  }
  return entries;
}

function walkGeneratedPages() {
  const directory = path.join(root, ".build", "site");
  if (!fs.existsSync(directory)) return [];
  return fs
    .readdirSync(directory)
    .filter((file) => file.toLowerCase().endsWith(".html"))
    .map((file) => ({
      absolute: path.join(directory, file),
      relative: file,
      generated: true,
    }));
}

function normalizeReference(reference, source) {
  let value = reference
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .replace(/&amp;/g, "&");
  if (
    !value ||
    /^(?:[a-z]+:|\/\/|#)/i.test(value) ||
    value.includes("<?") ||
    value.includes("{{")
  ) {
    return null;
  }

  value = value.split("#", 1)[0].split("?", 1)[0];
  if (!value) return null;

  const base = source.generated ? "" : path.posix.dirname(source.relative);
  const normalized = value.startsWith("/")
    ? path.posix.normalize(value.slice(1))
    : path.posix.normalize(path.posix.join(base, value));

  return normalized.startsWith("../") ? null : normalized;
}

function extractReferences(content) {
  const references = [];
  for (const match of content.matchAll(
    /\b(?:href|poster|src)\s*=\s*["']([^"']+)["']/gi
  )) {
    references.push(match[1]);
  }
  for (const match of content.matchAll(/\bsrcset\s*=\s*["']([^"']+)["']/gi)) {
    for (const candidate of match[1].split(",")) {
      references.push(candidate.trim().split(/\s+/, 1)[0]);
    }
  }
  for (const match of content.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)) {
    references.push(match[2]);
  }
  return references;
}

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${bytes} B`;
}

const publicFiles = walk(root);
const assets = publicFiles
  .filter((file) => assetExtensions.has(path.extname(file.relative).toLowerCase()))
  .map((file) => {
    const stat = fs.statSync(file.absolute);
    return {
      ...file,
      extension: path.extname(file.relative).toLowerCase(),
      basename: path.posix.basename(file.relative).toLowerCase(),
      bytes: stat.size,
    };
  });

const referenceSources = [
  ...publicFiles.filter((file) => {
    const extension = path.extname(file.relative).toLowerCase();
    if (!textExtensions.has(extension)) return false;
    return !(extension === ".html" && !file.relative.includes("/"));
  }),
  ...walkGeneratedPages(),
];

const resolvedReferences = new Set();
const corpusParts = [];
for (const source of referenceSources) {
  const content = fs.readFileSync(source.absolute, "utf8");
  corpusParts.push(content.toLowerCase().replaceAll("\\", "/"));
  for (const reference of extractReferences(content)) {
    const normalized = normalizeReference(reference, source);
    if (normalized) resolvedReferences.add(normalized.toLowerCase());
  }
}
const corpus = corpusParts.join("\n");

const basenameCounts = new Map();
for (const asset of assets) {
  basenameCounts.set(asset.basename, (basenameCounts.get(asset.basename) || 0) + 1);
}

for (const asset of assets) {
  const relativeLower = asset.relative.toLowerCase();
  const exactReference = resolvedReferences.has(relativeLower);
  const literalPath = corpus.includes(relativeLower);
  const basenameMention = corpus.includes(asset.basename);
  const protectedRuntime = protectedPrefixes.some((prefix) =>
    relativeLower.startsWith(prefix)
  );
  const designSource = asset.extension === ".psd";

  asset.reference = {
    exact: exactReference,
    literalPath,
    basenameMention,
  };
  asset.status =
    exactReference || literalPath
      ? "referenced"
      : protectedRuntime
        ? "protected-runtime"
        : designSource
          ? "design-source"
          : basenameMention
            ? "ambiguous"
            : basenameCounts.get(asset.basename) === 1
              ? "unused-high-confidence"
              : "unused-duplicate-name";
}

const duplicateMap = new Map();
for (const asset of assets) {
  const hash = sha256(asset.absolute);
  const group = duplicateMap.get(hash) || [];
  group.push(asset);
  duplicateMap.set(hash, group);
}
const duplicateGroups = [...duplicateMap.values()]
  .filter((group) => group.length > 1)
  .map((group) => ({
    bytesEach: group[0].bytes,
    recoverableBytes: group[0].bytes * (group.length - 1),
    files: group.map((asset) => asset.relative),
  }))
  .sort((a, b) => b.recoverableBytes - a.recoverableBytes);

const byExtension = {};
const byStatus = {};
for (const asset of assets) {
  const extension = (byExtension[asset.extension] ||= {
    count: 0,
    bytes: 0,
  });
  extension.count++;
  extension.bytes += asset.bytes;

  const status = (byStatus[asset.status] ||= { count: 0, bytes: 0 });
  status.count++;
  status.bytes += asset.bytes;
}

const largeFiles = assets
  .filter((asset) => asset.bytes >= 1024 * 1024)
  .sort((a, b) => b.bytes - a.bytes)
  .map(({ relative, bytes, status }) => ({ relative, bytes, status }));
const unusedCandidates = assets
  .filter((asset) =>
    ["unused-high-confidence", "unused-duplicate-name"].includes(asset.status)
  )
  .sort((a, b) => b.bytes - a.bytes)
  .map(({ relative, bytes, extension, status }) => ({
    relative,
    bytes,
    extension,
    status,
  }));
const designSources = assets
  .filter((asset) => asset.status === "design-source")
  .sort((a, b) => b.bytes - a.bytes)
  .map(({ relative, bytes }) => ({ relative, bytes }));

const totalBytes = assets.reduce((sum, asset) => sum + asset.bytes, 0);
const report = {
  generatedAt: new Date().toISOString(),
  assetCount: assets.length,
  totalBytes,
  byExtension,
  byStatus,
  duplicateGroups,
  largeFiles,
  designSources,
  unusedCandidates,
};

fs.mkdirSync(path.dirname(reportJson), { recursive: true });
fs.writeFileSync(reportJson, `${JSON.stringify(report, null, 2)}\n`);

const extensionRows = Object.entries(byExtension)
  .sort((a, b) => b[1].bytes - a[1].bytes)
  .map(
    ([extension, data]) =>
      `| ${extension || "(sin extensión)"} | ${data.count} | ${formatBytes(data.bytes)} |`
  )
  .join("\n");
const statusRows = Object.entries(byStatus)
  .sort((a, b) => b[1].bytes - a[1].bytes)
  .map(
    ([status, data]) =>
      `| ${status} | ${data.count} | ${formatBytes(data.bytes)} |`
  )
  .join("\n");
const candidateRows = unusedCandidates
  .slice(0, 80)
  .map(
    (asset) =>
      `| \`${asset.relative}\` | ${asset.extension} | ${formatBytes(asset.bytes)} | ${asset.status} |`
  )
  .join("\n");
const largeRows = largeFiles
  .map(
    (asset) =>
      `| \`${asset.relative}\` | ${formatBytes(asset.bytes)} | ${asset.status} |`
  )
  .join("\n");

const markdown = `# Auditoría de recursos

Generada: ${report.generatedAt}

## Resumen

- Recursos analizados: ${assets.length}
- Tamaño total: ${formatBytes(totalBytes)}
- Candidatos sin referencia: ${unusedCandidates.length}
- Grupos de duplicados exactos: ${duplicateGroups.length}
- Archivos de 1 MB o más: ${largeFiles.length}
- Fuentes de diseño PSD: ${designSources.length}

## Por tipo

| Tipo | Archivos | Tamaño |
| --- | ---: | ---: |
${extensionRows}

## Por clasificación

| Clasificación | Archivos | Tamaño |
| --- | ---: | ---: |
${statusRows}

## Archivos grandes

| Archivo | Tamaño | Clasificación |
| --- | ---: | --- |
${largeRows || "| — | — | — |"}

## Principales candidatos sin referencia

| Archivo | Tipo | Tamaño | Clasificación |
| --- | --- | ---: | --- |
${candidateRows || "| — | — | — | — |"}

El reporte completo, incluidos todos los grupos duplicados, está en
\`reports/asset-audit.json\`.
`;

fs.writeFileSync(reportMarkdown, markdown);
console.log(
  `${assets.length} assets audited (${formatBytes(totalBytes)}); ` +
    `${unusedCandidates.length} unused candidates, ` +
    `${duplicateGroups.length} duplicate groups.`
);
