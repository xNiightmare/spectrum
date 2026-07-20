const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const write = process.argv.includes("--write");
const pagesRoot = path.join(root, "site-src", "pages");
const files = [
  ...fs
    .readdirSync(pagesRoot)
    .filter((name) => name.endsWith(".html"))
    .map((name) => `site-src/pages/${name}`),
  "site-src/partials/widgets/contact-sidebar.html",
  "contacto/redi.php",
];

function addSafeExternalRel(tag) {
  if (!/target=["']_blank["']/i.test(tag) || /\brel=["']/i.test(tag)) return tag;
  return tag.replace(/target=(["'])_blank\1/i, 'target="_blank" rel="noopener noreferrer"');
}

function clean(content, relative) {
  let output = content
    .replace(/<!-- Search Popup -->[\s\S]*?<!-- End Header Search -->\s*/gi, "")
    .replace(
      /<a\s+href=["'](?:#)?["']\s+class=["']arrow\s+([^"']*)["']\s*><\/a>/gi,
      '<span class="arrow $1" aria-hidden="true"></span>'
    )
    .replace(/<a\s+href=["']#["']\s*>(\s*<img\b[^>]*>\s*)<\/a>/gi, "$1")
    .replace(/<li>\s*<span class=["']icon fa fa-clock-o["']><\/span>\s*<\/li>/gi, "")
    .replace(/<\/a>>\s*<\/a>/gi, "</a>")
    .replace(/<a\b[^>]*target=["']_blank["'][^>]*>/gi, addSafeExternalRel);

  if (relative.endsWith("pruebas.html")) {
    output = output.replace(/<h5><a href=["']#["']>/gi, '<h5><a href="contact.html">');
  }
  if (relative.endsWith("simposio2025.html")) {
    output = output.replace(
      /<h4><a href=["']["']>Simposio Nacional de Ruido<\/a><\/h4>/i,
      '<h4><a href="simposio2025.html">Simposio Nacional de Ruido</a></h4>'
    );
  }
  return output;
}

const changed = [];
for (const relative of files) {
  const absolute = path.join(root, relative);
  const before = fs.readFileSync(absolute, "utf8");
  const after = clean(before, relative);
  if (before === after) continue;
  changed.push(relative);
  if (write) fs.writeFileSync(absolute, after);
}

const scriptRelative = "js/script.js";
const scriptAbsolute = path.join(root, scriptRelative);
const scriptBefore = fs.readFileSync(scriptAbsolute, "utf8");
const searchStart = scriptBefore.indexOf("\t//Header Search");
const searchEnd = scriptBefore.indexOf("\t//Hidden Sidebar", searchStart);
let scriptAfter = scriptBefore;
if (searchStart >= 0 && searchEnd > searchStart) {
  scriptAfter = scriptBefore.slice(0, searchStart) + scriptBefore.slice(searchEnd);
  changed.push(scriptRelative);
  if (write) fs.writeFileSync(scriptAbsolute, scriptAfter);
}

if (write) {
  const report = {
    generatedAt: new Date().toISOString(),
    changed,
    searchJavascriptBytesRemoved:
      Buffer.byteLength(scriptBefore) - Buffer.byteLength(scriptAfter),
  };
  fs.mkdirSync(path.join(root, "reports"), { recursive: true });
  fs.writeFileSync(
    path.join(root, "reports", "functional-html-cleanup.json"),
    `${JSON.stringify(report, null, 2)}\n`
  );
}

console.log(`${write ? "Cleaned" : "Would clean"} ${changed.length} functional files.`);
