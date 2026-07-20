const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const sourceRoot = path.join(root, "site-src");
const pagesRoot = path.join(sourceRoot, "pages");
const partialsRoot = path.join(sourceRoot, "partials");
const manifestPath = path.join(sourceRoot, "manifest.json");

function sha256(content) {
  return crypto.createHash("sha256").update(content).digest("hex");
}

function shortHash(content) {
  return sha256(content).slice(0, 12);
}

function ensureDirectory(directory) {
  fs.mkdirSync(directory, { recursive: true });
}

function savePartial(kind, content) {
  const id = shortHash(content);
  const relativePath = path.posix.join("partials", kind, `${id}.html`);
  const destination = path.join(sourceRoot, ...relativePath.split("/"));

  ensureDirectory(path.dirname(destination));
  if (!fs.existsSync(destination)) {
    fs.writeFileSync(destination, content);
  }

  return relativePath;
}

function replaceFragment(template, fragment, partialPath) {
  if (!fragment) return template;
  return template.replace(fragment, `{{> ${partialPath}}}`);
}

ensureDirectory(pagesRoot);
ensureDirectory(partialsRoot);

const pageFiles = fs
  .readdirSync(root)
  .filter((file) => file.toLowerCase().endsWith(".html"))
  .sort();

const manifest = {
  generatedAt: new Date().toISOString(),
  pages: {},
};

for (const file of pageFiles) {
  const original = fs.readFileSync(path.join(root, file), "utf8");
  const header = (original.match(/<header\b[\s\S]*?<\/header>/i) || [])[0];
  const footer = (original.match(/<footer\b[\s\S]*?<\/footer>/i) || [])[0];

  let scripts = "";
  const footerEnd = footer ? original.indexOf(footer) + footer.length : -1;
  if (footerEnd >= 0) {
    const afterFooter = original.slice(footerEnd);
    const scriptsMatch = afterFooter.match(/<script\b[\s\S]*?(?=\s*<\/body>)/i);
    scripts = scriptsMatch ? scriptsMatch[0] : "";
  }

  const partials = {};
  let template = original;

  if (header) {
    partials.header = savePartial("headers", header);
    template = replaceFragment(template, header, partials.header);
  }
  if (footer) {
    partials.footer = savePartial("footers", footer);
    template = replaceFragment(template, footer, partials.footer);
  }
  if (scripts) {
    partials.scripts = savePartial("scripts", scripts);
    template = replaceFragment(template, scripts, partials.scripts);
  }

  fs.writeFileSync(path.join(pagesRoot, file), template);
  manifest.pages[file] = {
    originalSha256: sha256(original),
    partials,
  };
}

fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

const counts = {};
for (const kind of ["headers", "footers", "scripts"]) {
  const directory = path.join(partialsRoot, kind);
  counts[kind] = fs.existsSync(directory)
    ? fs.readdirSync(directory).length
    : 0;
}

console.log(
  `Extracted ${pageFiles.length} pages: ${counts.headers} headers, ` +
    `${counts.footers} footers, ${counts.scripts} script bundles.`
);

