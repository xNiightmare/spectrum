const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const write = process.argv.includes("--write");
const quarantineRoot = path.join(root, "source-assets", "quarantine", "responsive-legacy");
const stylesheets = ["css/style.css", "css/responsive.css"];
const pageFiles = fs
  .readdirSync(path.join(root, "site-src", "pages"))
  .filter((name) => name.endsWith(".html"))
  .map((name) => `site-src/pages/${name}`);
const documents = [...pageFiles, "contacto/redi.php"];
const unusedSelectorPatterns = [
  /\.header-style-(?:two|three|four|five)\b/i,
  /\.header-top-(?:two|three|four)\b/i,
  /\.(?:shop-section|shop-single-section|shop-page|shop-form|shop-list)\b/i,
  /\.(?:product-details|product-block)\b/i,
  /\.(?:cart-box|cart-section|cart-total-box|checkout-page)\b/i,
  /\.(?:login-section|register-section)\b/i,
  /\.about-section-two\b/i,
  /\.banner-section-(?:two|three|four)\b/i,
  /\.fluid-section-one\b/i,
  /\.call-to-action-section-two\b/i,
  /\.cases-section(?:-two)?\b/i,
  /\.(?:team-section(?:-two)?|team-block(?:-two)?)\b/i,
  /\.(?:testimonial-section|testimonial-block)\b/i,
  /\.(?:technology-section|technology-block)\b/i,
  /\.counter-section\b/i,
  /\.appointment-section\b/i,
  /\.(?:pricing-section|price-block)\b/i,
  /\.(?:faq-section|faq-form|accordion-box)\b/i,
  /\.coming-soon\b/i,
  /\.services-page-section\b/i,
  /\.(?:blog-page-section|blog-detail|blog-list)\b/i,
  /\.(?:comments-area|comment-form|styled-pagination)\b/i,
  /\.(?:clock-wrapper|time-counter|quantity-spinner|bootstrap-touchspin)\b/i,
  /\.(?:search-popup|search-box-outer)\b/i,
];

function findDelimiter(text, start) {
  let quote = "";
  for (let index = start; index < text.length; index++) {
    const char = text[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === "{" || char === ";") return { index, char };
  }
  return null;
}

function findClosingBrace(text, opening) {
  let depth = 1;
  let quote = "";
  for (let index = opening + 1; index < text.length; index++) {
    const char = text[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) return index;
  }
  throw new Error("Unbalanced CSS braces.");
}

function splitSelectors(header) {
  const selectors = [];
  let start = 0;
  let depth = 0;
  let quote = "";
  for (let index = 0; index < header.length; index++) {
    const char = header[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = "";
    } else if (char === '"' || char === "'") quote = char;
    else if (char === "(" || char === "[") depth++;
    else if (char === ")" || char === "]") depth--;
    else if (char === "," && depth === 0) {
      selectors.push(header.slice(start, index).trim());
      start = index + 1;
    }
  }
  selectors.push(header.slice(start).trim());
  return selectors.filter(Boolean);
}

function pruneContainer(text, stats) {
  let output = "";
  let position = 0;
  while (position < text.length) {
    const delimiter = findDelimiter(text, position);
    if (!delimiter) {
      output += text.slice(position);
      break;
    }
    if (delimiter.char === ";") {
      output += text.slice(position, delimiter.index + 1);
      position = delimiter.index + 1;
      continue;
    }
    const header = text.slice(position, delimiter.index).trim();
    const closing = findClosingBrace(text, delimiter.index);
    const body = text.slice(delimiter.index + 1, closing);
    if (/^@(?:media|supports|layer|container)\b/i.test(header)) {
      const inner = pruneContainer(body, stats).trim();
      if (inner) output += `\n${header}{\n${inner}\n}\n`;
    } else if (header.startsWith("@")) {
      output += `\n${header}{${body}}\n`;
    } else {
      const selectors = splitSelectors(header);
      const kept = selectors.filter(
        (selector) => !unusedSelectorPatterns.some((pattern) => pattern.test(selector))
      );
      stats.removedSelectors += selectors.length - kept.length;
      if (kept.length) output += `\n${kept.join(",\n")}{${body}}\n`;
    }
    position = closing + 1;
  }
  return output;
}

function pruneCss(content) {
  const withoutComments = content.replace(/\/\*[\s\S]*?\*\//g, "");
  const stats = { removedSelectors: 0 };
  const result = pruneContainer(withoutComments, stats)
    .replace(/[ \t]+\r?\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim() + "\n";
  return { content: result, ...stats };
}

function cleanDocument(content) {
  return content
    .replace(/^\s*<meta[^>]+http-equiv=["']X-UA-Compatible["'][^>]*>\s*\r?\n/gim, "")
    .replace(/^\s*<!--\[if lt IE 9\]>[\s\S]*?<!\[endif\]-->\s*\r?\n/gim, "");
}

function backup(relative, content) {
  const destination = path.join(quarantineRoot, relative);
  if (fs.existsSync(destination)) return;
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, content);
}

const report = {
  generatedAt: new Date().toISOString(),
  stylesheets: [],
  documentsChanged: [],
  removedAsset: null,
  backupRoot: path.relative(root, quarantineRoot).replaceAll(path.sep, "/"),
};

for (const relative of stylesheets) {
  const absolute = path.join(root, relative);
  const before = fs.readFileSync(absolute, "utf8");
  const result = pruneCss(before);
  report.stylesheets.push({
    file: relative,
    selectorsRemoved: result.removedSelectors,
    bytesRemoved: Buffer.byteLength(before) - Buffer.byteLength(result.content),
  });
  if (write && before !== result.content) {
    backup(relative, before);
    fs.writeFileSync(absolute, result.content);
  }
}

for (const relative of documents) {
  const absolute = path.join(root, relative);
  const before = fs.readFileSync(absolute, "utf8");
  const after = cleanDocument(before);
  if (before === after) continue;
  report.documentsChanged.push(relative);
  if (write) fs.writeFileSync(absolute, after);
}

const respondPath = path.join(root, "js", "respond.js");
if (fs.existsSync(respondPath)) {
  report.removedAsset = "js/respond.js";
  if (write) {
    const destination = path.join(quarantineRoot, "js", "respond.js");
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.renameSync(respondPath, destination);
  }
}

if (write) {
  fs.mkdirSync(path.join(root, "reports"), { recursive: true });
  fs.writeFileSync(
    path.join(root, "reports", "responsive-legacy-pruning.json"),
    `${JSON.stringify(report, null, 2)}\n`
  );
}

const bytes = report.stylesheets.reduce((sum, item) => sum + item.bytesRemoved, 0);
const selectors = report.stylesheets.reduce((sum, item) => sum + item.selectorsRemoved, 0);
console.log(
  `${write ? "Removed" : "Would remove"} ${selectors} unused selector branches, ` +
    `${bytes} CSS bytes, ${report.documentsChanged.length} legacy document blocks` +
    `${report.removedAsset ? ", and js/respond.js" : ""}.`
);
